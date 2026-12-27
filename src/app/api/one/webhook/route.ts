/**
 * Stripe tells Wisdawn when a Wisdawn One payment succeeds or a membership ends. The message is checked with
 * STRIPE_WEBHOOK_SECRET (Stripe's signature, at most five minutes old) before anything is written, then the
 * membership is recorded with the cloud's service key. Point Stripe's webhook at /api/one/webhook with the events
 * checkout.session.completed, customer.subscription.updated, customer.subscription.deleted and invoice.paid
 * (invoice.paid writes the receipt the learner sees in Wisdawn One).
 */
import { verified } from "@/lib/server/stripe-signature";
import { admin, adminReady } from "@/lib/server/supabase-admin";

type Meta = { plan?: string; user?: string };
type Invoice = {
  id?: string;
  number?: string | null;
  subscription?: string | null;
  amount_paid?: number;
  tax?: number | null;
  currency?: string;
  created?: number;
  status_transitions?: { paid_at?: number | null };
  subscription_details?: { metadata?: Meta } | null;
  parent?: { subscription_details?: { metadata?: Meta; subscription?: string } | null } | null;
  lines?: { data?: { description?: string | null; period?: { end?: number } }[] };
};
type Obj = { id?: string; customer?: string; subscription?: string; status?: string; metadata?: { plan?: string; user?: string }; client_reference_id?: string; current_period_end?: number; cancel_at?: number | null };

const PLANS = ["monthly", "yearly", "family", "teams"];
/** Every write is checked: if one fails, Wisdawn answers with an error so Stripe sends the event again later. */
class WriteFailed extends Error {}
async function write(path: string, init: RequestInit) {
  const r = await admin(path, init).catch(() => null);
  if (!r?.ok) throw new WriteFailed(path.split("?")[0]);
  return r;
}
const ok = (extra: Record<string, unknown> = {}) => Response.json({ ok: true, ...extra });

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !adminReady()) return Response.json({ error: "not set up" }, { status: 503 });
  const body = await req.text();
  if (!verified(body, req.headers.get("stripe-signature"), secret)) return Response.json({ error: "bad signature" }, { status: 400 });
  let event: { type?: string; data?: { object?: Obj } };
  try {
    event = JSON.parse(body) as typeof event;
  } catch {
    return Response.json({ error: "malformed event" }, { status: 400 });
  }
  const o = event.data?.object;
  if (!event.type || !o || typeof o !== "object") return Response.json({ error: "malformed event" }, { status: 400 });
  const plan = PLANS.includes(o.metadata?.plan ?? "") ? o.metadata!.plan! : "monthly";
  try {
    if (event.type === "checkout.session.completed" && o.subscription) {
      const user = o.metadata?.user ?? o.client_reference_id;
      if (!user) return ok({ skipped: "no account" });
      // Upsert on the subscription: a repeated event changes nothing.
      await write("royal_customers?on_conflict=stripe_subscription", {
        method: "POST",
        headers: { prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({ user_id: user, plan, source: "stripe", stripe_customer: o.customer ?? null, stripe_subscription: o.subscription, status: "active", ends_at: null }),
      });
    } else if ((event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") && o.id) {
      const gone = event.type === "customer.subscription.deleted";
      const status = gone ? "canceled" : (o.status ?? null);
      const ends = gone || o.status === "canceled" || o.status === "unpaid" ? new Date().toISOString() : o.cancel_at ? new Date(o.cancel_at * 1000).toISOString() : null;
      const r = await write(`royal_customers?stripe_subscription=eq.${encodeURIComponent(o.id)}`, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify({ status, ends_at: ends }) });
      const changed = ((await r.json().catch(() => [])) as unknown[]).length;
      // Events can arrive out of order: if the membership isn't recorded yet, record it from the subscription itself.
      if (!changed && o.metadata?.user)
        await write("royal_customers?on_conflict=stripe_subscription", {
          method: "POST",
          headers: { prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({ user_id: o.metadata.user, plan, source: "stripe", stripe_customer: o.customer ?? null, stripe_subscription: o.id, status, ends_at: ends }),
        });
      else if (!changed) return ok({ skipped: "not a Wisdawn subscription" });
    } else if (event.type === "invoice.paid") {
      const inv = o as unknown as Invoice;
      const meta = inv.subscription_details?.metadata ?? inv.parent?.subscription_details?.metadata ?? {};
      const sub = inv.subscription ?? inv.parent?.subscription_details?.subscription ?? null;
      let user = meta.user ?? null;
      if (!user && sub) {
        const r = await write(`royal_customers?select=user_id&stripe_subscription=eq.${encodeURIComponent(sub)}`, { method: "GET" });
        user = ((await r.json().catch(() => [])) as { user_id: string }[])[0]?.user_id ?? null;
      }
      if (inv.id && typeof inv.amount_paid === "number" && inv.currency) {
        const line = inv.lines?.data?.[0];
        const p = PLANS.includes(meta.plan ?? "") ? meta.plan! : null;
        const paid = inv.status_transitions?.paid_at ?? inv.created ?? Math.floor(Date.now() / 1000);
        // Upsert on the invoice id: the same receipt is never written twice.
        await write("payment_receipts?on_conflict=id", {
          method: "POST",
          headers: { prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({
            id: inv.id,
            user_id: user,
            number: inv.number ?? null,
            description: (line?.description || `Wisdawn One${p ? ` ${p}` : ""}`).slice(0, 200),
            plan: p,
            amount_cents: inv.amount_paid,
            tax_cents: Math.max(0, inv.tax ?? 0),
            currency: inv.currency.toUpperCase(),
            paid_at: new Date(paid * 1000).toISOString(),
            period_end: line?.period?.end ? new Date(line.period.end * 1000).toISOString() : null,
          }),
        });
      }
    }
  } catch (e) {
    // 500 makes Stripe retry the event (with backoff, for up to three days).
    return Response.json({ error: e instanceof WriteFailed ? `write failed: ${e.message}` : "server error" }, { status: 500 });
  }
  return ok();
}

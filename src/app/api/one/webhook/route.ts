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

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !adminReady()) return Response.json({ error: "not set up" }, { status: 503 });
  const body = await req.text();
  if (!verified(body, req.headers.get("stripe-signature"), secret)) return Response.json({ error: "bad signature" }, { status: 400 });
  const event = JSON.parse(body) as { type: string; data: { object: Obj } };
  const o = event.data.object;
  const plan = ["monthly", "yearly", "family", "teams"].includes(o.metadata?.plan ?? "") ? o.metadata!.plan! : "monthly";
  if (event.type === "checkout.session.completed" && o.subscription) {
    const user = o.metadata?.user ?? o.client_reference_id;
    if (!user) return Response.json({ ok: true });
    await admin("royal_customers?on_conflict=stripe_subscription", {
      method: "POST",
      headers: { prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ user_id: user, plan, source: "stripe", stripe_customer: o.customer ?? null, stripe_subscription: o.subscription, status: "active", ends_at: null }),
    });
  } else if (event.type === "customer.subscription.updated" && o.id) {
    const ends = o.status === "canceled" || o.status === "unpaid" ? new Date().toISOString() : o.cancel_at ? new Date(o.cancel_at * 1000).toISOString() : null;
    await admin(`royal_customers?stripe_subscription=eq.${encodeURIComponent(o.id)}`, { method: "PATCH", body: JSON.stringify({ status: o.status ?? null, ends_at: ends }) });
  } else if (event.type === "invoice.paid") {
    const inv = event.data.object as unknown as Invoice;
    const meta = inv.subscription_details?.metadata ?? inv.parent?.subscription_details?.metadata ?? {};
    const sub = inv.subscription ?? inv.parent?.subscription_details?.subscription ?? null;
    let user = meta.user ?? null;
    if (!user && sub) {
      const r = await admin(`royal_customers?select=user_id&stripe_subscription=eq.${encodeURIComponent(sub)}`);
      user = r.ok ? (((await r.json()) as { user_id: string }[])[0]?.user_id ?? null) : null;
    }
    if (inv.id && typeof inv.amount_paid === "number" && inv.currency) {
      const line = inv.lines?.data?.[0];
      const p = ["monthly", "yearly", "family", "teams"].includes(meta.plan ?? "") ? meta.plan! : null;
      const paid = inv.status_transitions?.paid_at ?? inv.created ?? Math.floor(Date.now() / 1000);
      await admin("payment_receipts?on_conflict=id", {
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
  } else if (event.type === "customer.subscription.deleted" && o.id) {
    await admin(`royal_customers?stripe_subscription=eq.${encodeURIComponent(o.id)}`, { method: "PATCH", body: JSON.stringify({ status: "canceled", ends_at: new Date().toISOString() }) });
  }
  return Response.json({ ok: true });
}

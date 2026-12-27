/**
 * Wisdawn One payments with Razorpay (UPI, cards, netbanking, wallets in India). Server only: the key secret and
 * webhook secret are read from the server's environment and never sent to the browser or logged. The key id is
 * public by design (Razorpay's checkout needs it). Prices are set by the owner in paise (RAZORPAY_AMOUNT_MONTHLY=19900
 * is ₹199); the browser never chooses an amount.
 *
 * A payment counts only when Razorpay's signature checks out AND Razorpay itself confirms the payment is captured for
 * the right order and amount. Recording is idempotent: the payment id is the receipt id, so a payment is never counted
 * twice (the browser confirmation and the webhook can both arrive).
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { admin, adminReady } from "@/lib/server/supabase-admin";

export const PLANS = ["monthly", "yearly", "family", "teams"] as const;
export type Plan = (typeof PLANS)[number];
const DAYS: Record<Plan, number> = { monthly: 31, yearly: 366, family: 31, teams: 31 };
const API = "https://api.razorpay.com/v1";

const env = (n: string) => (process.env[n] ?? "").trim();
export const razorpayKeyId = () => env("RAZORPAY_KEY_ID");
const secret = () => env("RAZORPAY_KEY_SECRET");

/** Price of a plan in paise, or 0 when the owner hasn't set one. */
export function amountFor(plan: string): number {
  if (!PLANS.includes(plan as Plan)) return 0;
  const n = Number(env(`RAZORPAY_AMOUNT_${plan.toUpperCase()}`));
  return Number.isInteger(n) && n >= 100 && n <= 50_000_000 ? n : 0;
}
export const razorpayReady = () => Boolean(razorpayKeyId() && secret() && adminReady());
export const razorpayPlans = () => Object.fromEntries(PLANS.map((p) => [p, razorpayReady() && amountFor(p) > 0])) as Record<Plan, boolean>;

const auth = () => `Basic ${Buffer.from(`${razorpayKeyId()}:${secret()}`).toString("base64")}`;

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
/** The checkout's signature: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
export function checkoutSignatureOk(orderId: string, paymentId: string, signature: string, key = secret()) {
  if (!key || !orderId || !paymentId || !signature) return false;
  return safeEqual(createHmac("sha256", key).update(`${orderId}|${paymentId}`).digest("hex"), signature);
}
/** A webhook's signature: HMAC-SHA256 of the raw body with the webhook secret. */
export function webhookSignatureOk(rawBody: string, signature: string, key = env("RAZORPAY_WEBHOOK_SECRET")) {
  if (!key || !signature) return false;
  return safeEqual(createHmac("sha256", key).update(rawBody).digest("hex"), signature);
}

export async function createOrder(plan: Plan, userId: string) {
  const amount = amountFor(plan);
  const r = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { authorization: auth(), "content-type": "application/json" },
    body: JSON.stringify({ amount, currency: "INR", receipt: `one-${plan}-${Date.now().toString(36)}`, notes: { plan, user: userId, product: "Wisdawn One" } }),
    cache: "no-store",
  });
  if (!r.ok) return null;
  const j = (await r.json()) as { id?: string; amount?: number; currency?: string };
  return j.id ? { id: j.id, amount: j.amount ?? amount, currency: j.currency ?? "INR" } : null;
}

type Payment = { id: string; order_id?: string; status?: string; amount?: number; currency?: string; created_at?: number; notes?: { plan?: string; user?: string } };
type Order = { id: string; amount?: number; notes?: { plan?: string; user?: string } };

async function get<T>(path: string): Promise<T | null> {
  const r = await fetch(`${API}/${path}`, { headers: { authorization: auth() }, cache: "no-store" });
  return r.ok ? ((await r.json()) as T) : null;
}

/**
 * Confirms a payment with Razorpay and turns the membership on. Returns "ok", "pending" (not captured yet) or "bad".
 * `expectUser` (from the signed-in browser) must match the user the order was made for.
 */
export async function confirmAndActivate(paymentId: string, expectUser?: string): Promise<"ok" | "pending" | "bad"> {
  const pay = await get<Payment>(`payments/${encodeURIComponent(paymentId)}`);
  if (!pay?.order_id) return "bad";
  const order = await get<Order>(`orders/${encodeURIComponent(pay.order_id)}`);
  if (!order) return "bad";
  const plan = PLANS.includes(order.notes?.plan as Plan) ? (order.notes!.plan as Plan) : null;
  const user = order.notes?.user ?? null;
  if (!plan || !user || (expectUser && expectUser !== user)) return "bad";
  if (pay.amount !== order.amount || (pay.currency ?? "INR") !== "INR") return "bad";
  if (pay.status === "authorized") return "pending"; // Razorpay captures it automatically (dashboard setting)
  if (pay.status !== "captured") return pay.status === "failed" ? "bad" : "pending";
  // Already recorded? Then nothing more to do.
  const seen = await admin(`payment_receipts?select=id&id=eq.${encodeURIComponent(pay.id)}`);
  if (seen.ok && ((await seen.json()) as unknown[]).length) return "ok";
  const paidAt = new Date((pay.created_at ?? Math.floor(Date.now() / 1000)) * 1000);
  // A new period starts when the current one ends (paying early never loses days).
  const cur = await admin(`royal_customers?select=ends_at&user_id=eq.${encodeURIComponent(user)}&source=eq.razorpay&order=ends_at.desc&limit=1`);
  const last = cur.ok ? (((await cur.json()) as { ends_at: string | null }[])[0]?.ends_at ?? null) : null;
  const from = last && new Date(last) > new Date() ? new Date(last) : new Date();
  const ends = new Date(from.getTime() + DAYS[plan] * 86_400_000);
  const rec = await admin("payment_receipts?on_conflict=id", {
    method: "POST",
    headers: { prefer: "resolution=ignore-duplicates" },
    body: JSON.stringify({ id: pay.id, user_id: user, number: pay.order_id, description: `Wisdawn One ${plan}`, plan, amount_cents: pay.amount, tax_cents: 0, currency: "INR", paid_at: paidAt.toISOString(), period_end: ends.toISOString() }),
  });
  if (!rec.ok) return "pending";
  const m = await admin("royal_customers", { method: "POST", body: JSON.stringify({ user_id: user, plan, source: "razorpay", status: "active", started_at: new Date().toISOString(), ends_at: ends.toISOString() }) });
  return m.ok ? "ok" : "pending";
}

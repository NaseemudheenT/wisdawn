/**
 * Starts a Wisdawn One payment with Razorpay: makes an order for the plan at the owner's price (the browser never
 * chooses the amount) and returns what Razorpay's checkout needs. The learner must be signed in.
 */
import { amountFor, createOrder, PLANS, razorpayKeyId, razorpayReady, type Plan } from "@/lib/server/razorpay";
import { userFrom } from "@/lib/server/supabase-admin";
import { rateLimit, tooMany } from "@/lib/server/rate-limit";

export async function POST(req: Request) {
  const limited = rateLimit(req, "rzp-order", 10);
  if (!limited.ok) return tooMany(limited.retryAfter);
  const { plan } = ((await req.json().catch(() => ({}))) ?? {}) as { plan?: string };
  if (!razorpayReady() || !PLANS.includes(plan as Plan) || !amountFor(plan!)) return Response.json({ error: "Payments for this plan aren't open yet." }, { status: 503 });
  const user = await userFrom(req);
  if (!user) return Response.json({ error: "Sign in to your Wisdawn account first." }, { status: 401 });
  const order = await createOrder(plan as Plan, user.id);
  if (!order) return Response.json({ error: "The payment couldn't be started. Try again." }, { status: 502 });
  return Response.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: razorpayKeyId(), name: "Wisdawn", description: `Wisdawn One ${plan}` }, { headers: { "cache-control": "no-store" } });
}

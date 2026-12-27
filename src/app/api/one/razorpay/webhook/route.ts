/**
 * Razorpay's webhook (payment.captured, order.paid): turns the membership on even if the learner closed the page
 * before the browser could confirm. Point the webhook at https://wisdawn-mu.vercel.app/api/one/razorpay/webhook with
 * the secret in RAZORPAY_WEBHOOK_SECRET. Only requests signed with that secret are accepted.
 */
import { confirmAndActivate, razorpayReady, webhookSignatureOk } from "@/lib/server/razorpay";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!webhookSignatureOk(raw, req.headers.get("x-razorpay-signature") ?? "")) return Response.json({ error: "bad signature" }, { status: 400 });
  if (!razorpayReady()) return Response.json({ ok: false }, { status: 503 });
  let ev: { event?: string; payload?: { payment?: { entity?: { id?: string } } } };
  try {
    ev = JSON.parse(raw);
  } catch {
    return Response.json({ error: "bad body" }, { status: 400 });
  }
  const id = ev.payload?.payment?.entity?.id;
  if ((ev.event === "payment.captured" || ev.event === "order.paid") && id) {
    const r = await confirmAndActivate(id);
    // "pending" asks Razorpay to send it again later.
    if (r === "pending") return Response.json({ ok: false }, { status: 503 });
  }
  return Response.json({ ok: true });
}

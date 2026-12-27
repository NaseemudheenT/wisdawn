/**
 * Called by the browser after Razorpay's checkout says "paid". Checks Razorpay's signature, then asks Razorpay
 * whether the payment is really captured for this order and amount, then turns the membership on.
 */
import { checkoutSignatureOk, confirmAndActivate, razorpayReady } from "@/lib/server/razorpay";
import { userFrom } from "@/lib/server/supabase-admin";

export async function POST(req: Request) {
  if (!razorpayReady()) return Response.json({ error: "Payments aren't open yet." }, { status: 503 });
  const b = ((await req.json().catch(() => ({}))) ?? {}) as { razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string };
  const user = await userFrom(req);
  if (!user) return Response.json({ error: "Sign in to your Wisdawn account first." }, { status: 401 });
  if (!checkoutSignatureOk(String(b.razorpay_order_id ?? ""), String(b.razorpay_payment_id ?? ""), String(b.razorpay_signature ?? ""))) return Response.json({ error: "This payment couldn't be confirmed." }, { status: 400 });
  const result = await confirmAndActivate(String(b.razorpay_payment_id), user.id);
  if (result === "bad") return Response.json({ error: "This payment couldn't be confirmed." }, { status: 400 });
  return Response.json({ ok: true, active: result === "ok" }, { headers: { "cache-control": "no-store" } });
}

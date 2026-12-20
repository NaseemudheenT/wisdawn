/**
 * Starts a Wisdawn One payment with Stripe Checkout (cards, UPI where Stripe offers it, Apple Pay and Google Pay).
 * Needs STRIPE_SECRET_KEY and a price for the plan (STRIPE_PRICE_MONTHLY / _YEARLY / _FAMILY / _TEAMS) on the
 * server. The learner must be signed in (the membership belongs to their Wisdawn account). Nothing is charged here:
 * Stripe's own page takes the payment, and the webhook records the membership.
 */
import { userFrom } from "@/lib/server/supabase-admin";

const PRICES: Record<string, string | undefined> = {
  monthly: process.env.STRIPE_PRICE_MONTHLY,
  yearly: process.env.STRIPE_PRICE_YEARLY,
  family: process.env.STRIPE_PRICE_FAMILY,
  teams: process.env.STRIPE_PRICE_TEAMS,
};

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const { plan } = ((await req.json().catch(() => ({}))) ?? {}) as { plan?: string };
  const price = PRICES[plan ?? ""];
  if (!key || !price) return Response.json({ error: "Payments for this plan aren't open yet." }, { status: 503 });
  const user = await userFrom(req);
  if (!user) return Response.json({ error: "Sign in to your Wisdawn account with Face ID or your passkey first." }, { status: 401 });
  const origin = new URL(req.url).origin;
  const form = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": price,
    "line_items[0][quantity]": "1",
    success_url: `${origin}/one?joined=1`,
    cancel_url: `${origin}/one`,
    client_reference_id: user.id,
    "metadata[plan]": plan!,
    "metadata[user]": user.id,
    "subscription_data[metadata][plan]": plan!,
    "subscription_data[metadata][user]": user.id,
    allow_promotion_codes: "true",
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" }, body: form });
  const j = (await r.json()) as { url?: string; error?: { message?: string } };
  if (!r.ok || !j.url) return Response.json({ error: j.error?.message ?? "The payment page couldn't be opened." }, { status: 502 });
  return Response.json({ url: j.url });
}

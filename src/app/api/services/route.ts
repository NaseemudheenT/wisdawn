/**
 * Which Wisdawn services are switched on for this site (true or false only; no key or value is ever shown):
 * the AI service (Wis, Writing Tools, reading timetable photos), Wisdawn One payments (Stripe and Razorpay), and notifications while
 * Wisdawn is closed. Used by the Wisdawn One page and the owner console.
 */
import { aiReady } from "@/lib/server/ai";
import { adminReady } from "@/lib/server/supabase-admin";
import { razorpayPlans, razorpayReady } from "@/lib/server/razorpay";

export function GET() {
  const prices = { monthly: Boolean(process.env.STRIPE_PRICE_MONTHLY), yearly: Boolean(process.env.STRIPE_PRICE_YEARLY), family: Boolean(process.env.STRIPE_PRICE_FAMILY), teams: Boolean(process.env.STRIPE_PRICE_TEAMS) };
  return Response.json(
    {
      ai: aiReady(),
      payments: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET) && adminReady() && Object.values(prices).some(Boolean),
      prices,
      razorpay: razorpayReady(),
      razorpayPlans: razorpayPlans(),
      push: Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) && adminReady(),
      cloudAdmin: adminReady(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}

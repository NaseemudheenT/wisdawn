import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { Crown } from "@/components/art/objects";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Subscription" };

const free = ["The full course, Pre-A1 to C2", "All lessons, exercises and explanations", "Practice labs, stories and grammar library", "Unit exams and level assessments", "Daily AI tutor questions"];
const plus = ["Unlimited AI tutor and conversation practice", "Detailed speaking and writing feedback", "Offline lessons and downloads", "Full score reports and certificate PDFs", "No ads"];

export default function SubscriptionPage() {
  return (
    <>
      <PageHeader back={{ href: "/settings", label: "Settings" }} title="Subscription" description="Learning content is never locked behind a payment. Plus adds more AI practice and extra tools." />
      <ScreenState skeleton="detail">
        <section className="relative mb-8 overflow-hidden rounded-xl border border-line-strong p-8 text-center [background:radial-gradient(ellipse_at_top,rgb(255_200_60/0.25),transparent_55%),linear-gradient(150deg,#3b1d9e,#1b1c6b_60%,#0f1446)] glow">
          <Crown size={72} className="mx-auto animate-float" />
          <h2 className="mt-3 font-display text-display font-[700] text-gold">Unlock Premium</h2>
          <p className="mt-1 text-white/85">Get the full experience, on top of a complete free course.</p>
          <ul className="mx-auto mt-5 grid max-w-sm gap-2 text-left text-small text-white">
            {plus.slice(0, 4).map((f) => (
              <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />{f}</li>
            ))}
          </ul>
          <a href="#plans" className="bg-brand glow mt-6 inline-flex h-12 items-center gap-2 rounded-full px-7 font-bold">
            Compare plans <ArrowRight className="size-4" aria-hidden />
          </a>
        </section>
        <div id="plans" className="mb-8 grid scroll-mt-24 gap-4 md:grid-cols-2">
          <Card className="border-2 border-ink p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-h2 font-[700]">Free</h2>
              <Badge tone="ink">Current plan</Badge>
            </div>
            <ul className="mt-5 space-y-2.5">
              {free.map((f) => (
                <li key={f} className="flex gap-2 text-small"><Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />{f}</li>
              ))}
            </ul>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-h2 font-[700]">Plus</h2>
              <Badge tone="hl">Price set before launch</Badge>
            </div>
            <p className="mt-1 text-small text-fg-2">Everything in Free, plus:</p>
            <ul className="mt-4 space-y-2.5">
              {plus.map((f) => (
                <li key={f} className="flex gap-2 text-small"><Check className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />{f}</li>
              ))}
            </ul>
            <Button className="mt-6" block disabled>
              Payments open at launch
            </Button>
          </Card>
        </div>
        <h2 className="mb-3 font-display text-h3 font-[700]">Billing history</h2>
        <EmptyState title="No payments yet" body="Receipts appear here. On iPhone and Android, subscriptions are managed in the App Store or Google Play." />
      </ScreenState>
    </>
  );
}

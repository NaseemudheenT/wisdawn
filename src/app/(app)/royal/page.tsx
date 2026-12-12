import type { Metadata } from "next";
import { Check, Crown, Infinity as InfinityIcon, MessagesSquare, ScrollText, Sparkles, Trophy, WifiOff } from "lucide-react";
import { Crown as CrownArt } from "@/components/art/objects";

export const metadata: Metadata = { title: "Wisdawn Royal" };

const perks = [
  { icon: MessagesSquare, title: "Unlimited AI tutor", body: "Ask anything, any time, and practise conversations." },
  { icon: ScrollText, title: "Certificates for every level", body: "PDF certificates with a verification code and QR." },
  { icon: InfinityIcon, title: "Unlimited mock exams", body: "Timed exams with a score for every unit." },
  { icon: Sparkles, title: "Personal practice", body: "Lessons built from your own mistakes and words." },
  { icon: Trophy, title: "Royal league and crown", body: "A gold crown on your profile and the Royal league." },
  { icon: WifiOff, title: "Learn anywhere", body: "Books and lessons that keep working offline." },
];

const plans = [
  { id: "monthly", name: "Monthly", price: process.env.NEXT_PUBLIC_ROYAL_MONTHLY_PRICE || "₹299 a month", url: process.env.NEXT_PUBLIC_ROYAL_MONTHLY_URL },
  { id: "yearly", name: "Yearly", price: process.env.NEXT_PUBLIC_ROYAL_YEARLY_PRICE || "₹2,499 a year", url: process.env.NEXT_PUBLIC_ROYAL_YEARLY_URL, best: true },
  { id: "family", name: "Family (6 people)", price: process.env.NEXT_PUBLIC_ROYAL_FAMILY_PRICE || "₹3,999 a year", url: process.env.NEXT_PUBLIC_ROYAL_FAMILY_URL },
];

export default function RoyalPage() {
  return (
    <div className="grid gap-10">
      <section className="royal-hero relative overflow-hidden rounded-[32px] px-8 py-12 text-center text-white">
        <CrownArt size={96} className="mx-auto animate-float" />
        <h1 className="mt-4 font-brand text-[clamp(2.4rem,5vw,3.6rem)] font-[700] leading-tight">Wisdawn Royal</h1>
        <p className="mx-auto mt-2 max-w-[44ch] text-[1.15rem] font-semibold text-white/85">Everything in Wisdawn, with no limits. For learners who mean it.</p>
      </section>
      <section aria-labelledby="perks" className="grid gap-4">
        <h2 id="perks" className="font-display text-h2 font-[700]">What you get</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {perks.map((p) => (
            <li key={p.title} className="glass flex gap-4 rounded-2xl p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(160deg,#ffd86b,#e89a0c)] text-[#3b2600] shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]">
                <p.icon className="size-6" aria-hidden />
              </span>
              <span>
                <span className="block font-bold">{p.title}</span>
                <span className="block text-small text-fg-2">{p.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="plans" className="grid gap-4">
        <h2 id="plans" className="font-display text-h2 font-[700]">Choose your plan</h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {plans.map((p) => (
            <li key={p.id} className={p.best ? "glass relative grid gap-4 rounded-3xl border-2 border-[#e8a20c] p-6" : "glass relative grid gap-4 rounded-3xl p-6"}>
              {p.best ? <span className="absolute -top-3 left-6 rounded-full bg-[#e8a20c] px-3 py-1 text-caption font-bold text-[#2b1a00]">Best value</span> : null}
              <div className="flex items-center gap-2">
                <Crown className="size-5 text-[#c98700]" aria-hidden />
                <p className="font-display text-h3 font-[700]">{p.name}</p>
              </div>
              <p className="font-display text-h2 font-[700]">{p.price}</p>
              <ul className="grid gap-1 text-small font-semibold text-fg-2">
                {["All Royal features", "Cancel any time", "7 days free to try"].map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <Check className="size-4 text-ok" aria-hidden /> {x}
                  </li>
                ))}
              </ul>
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener" className="grid h-12 place-items-center rounded-xl bg-[linear-gradient(180deg,#ffcf4a,#e89a0c)] font-bold text-[#2b1a00] shadow-[0_4px_0_#b06f00]">
                  Start free trial
                </a>
              ) : (
                <span className="grid h-12 place-items-center rounded-xl border-2 border-dashed border-line-strong font-bold text-fg-2">Opening soon</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

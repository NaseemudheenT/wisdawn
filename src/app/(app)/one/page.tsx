import type { Metadata } from "next";
import { MemberBanner, PlanButton } from "@/components/one/plan-button";
import { ReceiptsPanel } from "@/components/one/receipts";
import { ClientOnly } from "@/components/tools/client-only";
import { AudioLines, BadgeCheck, BookOpen, Check, Download, GraduationCap, Infinity as InfinityIcon, Layers, Palette, ShieldCheck, Sparkles, Users, Video, WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "Wisdawn One" };

/**
 * Wisdawn One: the membership that opens all of Wisdawn. Prices come from the owner's settings. Joining opens
 * Stripe Checkout (or a payment link the owner set); until payments are connected the plans say "Opening soon".
 * Nothing is charged on this page.
 */
const perks = [
  { icon: Layers, title: "Up to 5 courses at once", body: "Take five courses side by side instead of three." },
  { icon: AudioLines, title: "Unlimited Wis", body: "Ask, practise conversations and get help with work, with no daily limit." },
  { icon: Palette, title: "Pro design and export", body: "Posters, decks and reels without the “Made with Wisdawn” mark, in full quality." },
  { icon: Video, title: "Longer, larger meetings", body: "Bigger rooms and longer calls with friends, groups and classes." },
  { icon: GraduationCap, title: "Certificates for every level", body: "Verifiable certificates with a QR code, ready for your CV." },
  { icon: InfinityIcon, title: "Unlimited mock exams", body: "Timed exams with a full score report for every unit." },
  { icon: Sparkles, title: "Personal practice", body: "Lessons built from your own mistakes, words and goals." },
  { icon: BookOpen, title: "The whole library", body: "Every book and story, with audio." },
  { icon: WifiOff, title: "Learn anywhere", body: "Lessons and books that keep working offline." },
  { icon: Download, title: "Your work, exported", body: "Study Desk work as Word and PDF, without limits." },
  { icon: ShieldCheck, title: "Priority safety and support", body: "Faster help from the Wisdawn team." },
  { icon: BadgeCheck, title: "A One mark on your Wisdawn account", body: "A quiet mark on your account card and profile." },
];

const plans = [
  { id: "monthly", name: "Monthly", price: process.env.NEXT_PUBLIC_ROYAL_MONTHLY_PRICE || "₹299 a month", url: process.env.NEXT_PUBLIC_ROYAL_MONTHLY_URL, for: "One person" },
  { id: "yearly", name: "Yearly", price: process.env.NEXT_PUBLIC_ROYAL_YEARLY_PRICE || "₹2,499 a year", url: process.env.NEXT_PUBLIC_ROYAL_YEARLY_URL, for: "One person, two months free", best: true },
  { id: "family", name: "Family", price: process.env.NEXT_PUBLIC_ROYAL_FAMILY_PRICE || "₹3,999 a year", url: process.env.NEXT_PUBLIC_ROYAL_FAMILY_URL, for: "Up to 6 people" },
  { id: "teams", name: "Schools and teams", price: process.env.NEXT_PUBLIC_ROYAL_TEAMS_PRICE || "Per seat", url: process.env.NEXT_PUBLIC_ROYAL_TEAMS_URL, for: "Classes, universities and companies" },
];

export default function WisdawnOnePage() {
  return (
    <div className="grid gap-10">
      <section className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(120%_90%_at_85%_0%,#3d52e6,transparent_60%),radial-gradient(90%_70%_at_0%_100%,#5b3fd8,transparent_65%),linear-gradient(160deg,#1b2a9e,#121a5c_55%,#0b1040)] px-8 py-14 text-center text-white">
        <span className="mx-auto grid size-20 place-items-center rounded-[26px] bg-white/10 ring-1 ring-white/25 backdrop-blur">
          <span className="font-display text-[44px] font-[700] leading-none">1</span>
        </span>
        <h1 className="mt-5 font-brand text-[clamp(2.4rem,5vw,3.8rem)] font-[700] leading-tight">Wisdawn One</h1>
        <p className="mx-auto mt-2 max-w-[48ch] text-[1.15rem] font-semibold text-white/85">One membership for all of Wisdawn: more courses, unlimited Wis, Pro design, bigger meetings and every certificate.</p>
      </section>

      <MemberBanner />
      <ClientOnly>
        <ReceiptsPanel />
      </ClientOnly>
      <section aria-labelledby="perks" className="grid gap-4">
        <h2 id="perks" className="font-display text-h2 font-[700]">Everything in One</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {perks.map((p) => (
            <li key={p.title} className="glass flex gap-4 rounded-2xl p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white">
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
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <li key={p.id} className={p.best ? "glass relative grid content-start gap-4 rounded-3xl border-2 border-[#2234b8] p-6" : "glass relative grid content-start gap-4 rounded-3xl p-6"}>
              {p.best ? <span className="absolute -top-3 left-6 rounded-full bg-[#2234b8] px-3 py-1 text-caption font-bold text-white">Best value</span> : null}
              <div>
                <p className="font-display text-h3 font-[700]">{p.name}</p>
                <p className="text-small font-semibold text-fg-2">{p.for}</p>
              </div>
              <p className="font-display text-h2 font-[700]">{p.price}</p>
              <ul className="grid gap-1 text-small font-semibold text-fg-2">
                {["Everything in One", "Cancel any time", ...(process.env.NEXT_PUBLIC_ONE_TRIAL_DAYS ? [`${process.env.NEXT_PUBLIC_ONE_TRIAL_DAYS} days free to try`] : [])].map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <Check className="size-4 text-[#2234b8]" aria-hidden /> {x}
                  </li>
                ))}
              </ul>
              <PlanButton plan={p.id} link={p.url} label={p.id === "teams" ? "Talk to us" : "Join Wisdawn One"} />
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 text-caption font-semibold text-fg-3">
          <Users className="size-4" aria-hidden /> Payments are taken by Stripe on its own secure page. Your membership belongs to your Wisdawn account and works on every device.
        </p>
      </section>
    </div>
  );
}

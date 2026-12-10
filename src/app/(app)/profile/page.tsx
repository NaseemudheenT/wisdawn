import type { Metadata } from "next";
import Link from "next/link";
import { Award, BarChart3, ChevronRight, History, LifeBuoy, Medal, RotateCcw, Settings, Users } from "lucide-react";
import { learner } from "@/data/learner";
import { achievements, friends } from "@/data/gamification";
import { ScreenState } from "@/components/shell/preview";
import { GlowIcon, PersonAvatar, type GlowTone } from "@/components/art/objects";

export const metadata: Metadata = { title: "Profile" };

const menu: { href: string; label: string; icon: typeof Award; tone: GlowTone }[] = [
  { href: "/achievements", label: "My achievements", icon: Medal, tone: "gold" },
  { href: "/certificates", label: "My certificates", icon: Award, tone: "violet" },
  { href: "/profile/stats", label: "Progress analytics", icon: BarChart3, tone: "cyan" },
  { href: "/profile/history", label: "Course history", icon: History, tone: "blue" },
  { href: "/friends", label: "Friends", icon: Users, tone: "pink" },
  { href: "/settings", label: "Settings", icon: Settings, tone: "teal" },
  { href: "mailto:support@englora.app", label: "Help and support", icon: LifeBuoy, tone: "green" },
];

export default function ProfilePage() {
  const earned = achievements.filter((a) => a.earned).length;
  return (
    <ScreenState skeleton="dashboard">
      <div className="mx-auto grid max-w-3xl gap-6">
        <section className="glass relative overflow-hidden rounded-xl px-6 pb-6 pt-8 text-center">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,rgb(124_77_255/0.45),transparent_70%)]" aria-hidden />
          <div className="relative mx-auto w-fit">
            <PersonAvatar look={learner.look} name={learner.name} size={112} ring />
            <span className="bg-gold absolute -right-10 top-2 rounded-full px-3 py-1 text-caption font-bold shadow-[0_6px_18px_-6px_rgb(255_180_40/0.9)]">
              Pre-A1 learner
            </span>
          </div>
          <h1 className="mt-4 font-display text-h1 font-[700]">{learner.name}</h1>
          <p className="text-fg-2">
            @{learner.handle}, {learner.totalXp.toLocaleString("en-GB")} XP, {friends.length} friends
          </p>
          <dl className="mt-6 grid grid-cols-3 divide-x divide-line">
            {[
              [learner.streak, "Day streak"],
              [learner.totalXp.toLocaleString("en-GB"), "Total XP"],
              [earned, "Achievements"],
            ].map(([v, k]) => (
              <div key={String(k)}>
                <dt className="sr-only">{k}</dt>
                <dd className="font-display text-h1 font-[700] tabular">{v}</dd>
                <dd className="text-small text-fg-2" aria-hidden>
                  {k}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <nav aria-label="Profile" className="glass divide-y divide-line overflow-hidden rounded-xl">
          {menu.map((m) => (
            <Link key={m.href} href={m.href} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-subtle">
              <GlowIcon tone={m.tone} size={38}>
                <m.icon className="size-full" aria-hidden />
              </GlowIcon>
              <span className="flex-1 font-semibold">{m.label}</span>
              <ChevronRight className="size-5 text-fg-3" aria-hidden />
            </Link>
          ))}
        </nav>

        <Link href="/setup" className="glass flex items-center justify-center gap-2 rounded-xl py-3.5 font-bold text-fg-2 hover:bg-subtle hover:text-fg">
          <RotateCcw className="size-5" aria-hidden /> Change my setup
        </Link>
      </div>
    </ScreenState>
  );
}

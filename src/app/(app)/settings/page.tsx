import type { Metadata } from "next";
import Link from "next/link";
import { Bell, ChevronRight, CreditCard, Globe, LifeBuoy, Palette, ShieldCheck, Target, Volume2 } from "lucide-react";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { learner } from "@/data/learner";
import { Field, Select, Switch } from "@/components/ui/fields";
import { PageHeader, RowLink } from "@/components/ui/primitives";
import { AccountFields, AppearanceSettings, DangerZone, SettingsSection } from "@/components/account/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <ScreenState skeleton="form">
        <div className="grid gap-5">
          <nav aria-label="Settings" className="glass divide-y divide-line overflow-hidden rounded-xl">
            {(
              [
                { href: "#appearance", label: "Appearance", value: "Dark mode", icon: Palette, tone: "violet" },
                { href: "/settings/notifications", label: "Notifications", value: "On", icon: Bell, tone: "gold" },
                { href: "#learning", label: "Explanation language", value: learner.supportLanguage, icon: Globe, tone: "blue" },
                { href: "#learning", label: "Learning goal", value: learner.goal, icon: Target, tone: "green" },
                { href: "#learning", label: "Audio", value: "Normal speed", icon: Volume2, tone: "pink" },
                { href: "/settings/privacy", label: "Privacy", value: "Friends only", icon: ShieldCheck, tone: "teal" },
                { href: "/settings/subscription", label: "Subscription", value: "Free", icon: CreditCard, tone: "orange" },
              ] as { href: string; label: string; value: string; icon: typeof Bell; tone: GlowTone }[]
            ).map((r) => (
              <Link key={r.label} href={r.href} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-subtle">
                <GlowIcon tone={r.tone} size={38}>
                  <r.icon className="size-full" aria-hidden />
                </GlowIcon>
                <span className="flex-1 font-semibold">{r.label}</span>
                <span className="hidden max-w-[45%] truncate text-small text-fg-2 sm:block">{r.value}</span>
                <ChevronRight className="size-5 text-fg-3" aria-hidden />
              </Link>
            ))}
          </nav>
          <AccountFields />
          <div id="learning" className="scroll-mt-24" />
          <SettingsSection title="Learning" description="Changes apply from your next lesson.">
            <Field label="Daily goal">
                <Select defaultValue="50">
                  <option value="10">Casual, 10 XP</option>
                  <option value="20">Regular, 20 XP</option>
                  <option value="30">Serious, 30 XP</option>
                  <option value="50">Intense, 50 XP</option>
                </Select>
            </Field>
            <Field label="Explanations in">
                <Select defaultValue="hi">
                  <option value="en">English only</option>
                  <option value="hi">{learner.supportLanguage}</option>
                  <option value="ta">Tamil</option>
                  <option value="ar">Arabic</option>
                  <option value="es">Spanish</option>
                </Select>
            </Field>
            <Field label="Accent for audio">
                <Select defaultValue="none">
                  <option value="none">No preference</option>
                  <option value="uk">British English</option>
                  <option value="us">American English</option>
                  <option value="au">Australian English</option>
                  <option value="in">Indian English</option>
                </Select>
            </Field>
            <Field label="Spelling">
                <Select defaultValue="both">
                  <option value="both">Accept British and American</option>
                  <option value="uk">British (colour, organise)</option>
                  <option value="us">American (color, organize)</option>
                </Select>
            </Field>
            <Switch defaultChecked label="Speaking exercises" description="Turn off when you can't use a microphone" />
            <Switch defaultChecked label="Listening exercises" description="Turn off when you can't use sound" />
            <Switch label="Timers in challenges" description="Off by default. You'll never lose points for taking your time in lessons." />
          </SettingsSection>
          <div id="appearance" className="scroll-mt-24" />
          <AppearanceSettings />
          <RowLink href="mailto:support@proverba.app" icon={<LifeBuoy className="size-5 text-ink" aria-hidden />} title="Help and support" description="Questions, problems or a mistake in a lesson" className="border border-line bg-surface" />
          <DangerZone />
        </div>
      </ScreenState>
    </>
  );
}

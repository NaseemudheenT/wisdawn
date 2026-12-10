import type { Metadata } from "next";
import { Bell, CreditCard, LifeBuoy, ShieldCheck } from "lucide-react";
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
          <div className="grid gap-2 sm:grid-cols-3">
            <RowLink href="/settings/notifications" icon={<Bell className="size-5 text-ink" aria-hidden />} title="Notifications" className="border border-line bg-surface" />
            <RowLink href="/settings/privacy" icon={<ShieldCheck className="size-5 text-ink" aria-hidden />} title="Privacy" className="border border-line bg-surface" />
            <RowLink href="/settings/subscription" icon={<CreditCard className="size-5 text-ink" aria-hidden />} title="Subscription" className="border border-line bg-surface" />
          </div>
          <AccountFields />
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
          <AppearanceSettings />
          <RowLink href="mailto:support@proverba.app" icon={<LifeBuoy className="size-5 text-ink" aria-hidden />} title="Help and support" description="Questions, problems or a mistake in a lesson" className="border border-line bg-surface" />
          <DangerZone />
        </div>
      </ScreenState>
    </>
  );
}

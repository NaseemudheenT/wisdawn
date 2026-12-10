import type { Metadata } from "next";
import { Field, Select, Switch } from "@/components/ui/fields";
import { PageHeader } from "@/components/ui/primitives";
import { SettingsSection } from "@/components/account/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Notification settings" };

export default function NotificationSettingsPage() {
  return (
    <>
      <PageHeader back={{ href: "/settings", label: "Settings" }} title="Notifications" description="We send one study reminder a day at most, and never guilt-trip you about a missed day." />
      <ScreenState skeleton="form">
        <div className="grid gap-5">
          <SettingsSection title="Study reminders">
            <Field label="Daily reminder time">
                <Select defaultValue="19:30">
                  {["Off", "07:00", "08:00", "12:30", "18:00", "19:30", "21:00"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
            </Field>
            <Switch defaultChecked label="Streak reminder" description="Only if you haven't studied by your reminder time" />
            <Switch defaultChecked label="Review reminders" description="When words or rules are due" />
            <Switch defaultChecked label="Quests and missions" description="New weekly quests and ones about to end" />
          </SettingsSection>
          <SettingsSection title="Progress and social">
            <Switch defaultChecked label="Achievements and milestones" />
            <Switch defaultChecked label="League results" description="Sunday evening, once a week" />
            <Switch label="Friend activity" description="When friends send challenges or pass you" />
          </SettingsSection>
          <SettingsSection title="Channels">
            <Switch defaultChecked label="Push notifications" />
            <Switch label="Email" description="A weekly progress summary" />
            <Field label="Quiet hours" hint="No notifications in this window.">
                <Select defaultValue="22-7">
                  <option value="22-7">22:00 to 07:00</option>
                  <option value="23-8">23:00 to 08:00</option>
                  <option value="none">None</option>
                </Select>
            </Field>
          </SettingsSection>
          <SettingsSection title="Account security" description="Sign-ins from new devices and password changes. These can't be turned off.">
            <Switch checked disabled label="Security alerts" description="Always on, by email" />
          </SettingsSection>
        </div>
      </ScreenState>
    </>
  );
}

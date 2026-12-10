import type { Metadata } from "next";
import { Field, Select, Switch } from "@/components/ui/fields";
import { PageHeader } from "@/components/ui/primitives";
import { DangerZone, RecordingsControl, SettingsSection } from "@/components/account/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader back={{ href: "/settings", label: "Settings" }} title="Privacy" description="You decide who sees your progress and what happens to your voice recordings." />
      <ScreenState skeleton="form">
        <div className="grid gap-5">
          <SettingsSection title="Profile">
            <Field label="Who can see my profile">
                <Select defaultValue="friends">
                  <option value="everyone">Everyone on Proverba</option>
                  <option value="friends">Friends only</option>
                  <option value="me">Only me</option>
                </Select>
            </Field>
            <Switch defaultChecked label="Take part in leagues" description="Turning this off removes you from leaderboards. Your XP still counts for you." />
            <Switch defaultChecked label="Show my streak to friends" />
            <Switch defaultChecked label="Allow challenge invitations" />
          </SettingsSection>
          <SettingsSection title="Voice and AI" description="Recordings are used only to give you feedback and are never used for advertising.">
            <RecordingsControl />
            <Switch label="Help improve speech feedback" description="Share anonymised recordings to improve accuracy. Off unless you turn it on." />
          </SettingsSection>
          <SettingsSection title="Personalisation">
            <Switch defaultChecked label="Personalised recommendations" description="Uses your answers to choose practice. Turning off gives the standard course order." />
            <Switch label="Product analytics" description="Anonymous usage data that helps us find confusing lessons" />
          </SettingsSection>
          <SettingsSection title="Blocked people">
            <p className="text-small text-fg-2">You haven&apos;t blocked anyone.</p>
          </SettingsSection>
          <DangerZone />
        </div>
      </ScreenState>
    </>
  );
}

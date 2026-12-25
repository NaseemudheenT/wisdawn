import type { Metadata } from "next";
import { H, LegalPage } from "@/components/legal/legal-page";
import { FeedbackForm } from "@/components/account/help-feedback";

export const metadata: Metadata = { title: "Help and feedback", description: "Answers to common questions, and a way to write to the Wisdawn team without an email address." };

const FAQ: [string, string][] = [
  ["How do I sign in on a new device?", "Open Settings, Wisdawn account, and choose Sign in with Face ID or a passkey. If your passkey is saved in iCloud Keychain or Google Password Manager it is already on your other devices; otherwise add the new device from a device that is signed in."],
  ["Where is my progress?", "When you are signed in, progress saves to your account by itself and comes back on any device after Face ID. Without an account it stays on this device."],
  ["How do I add a friend?", "Search their Wisdawn ID or number in the top search bar, or scan the QR code on the back of their Wisdawn account card."],
  ["Does Wisdawn work offline?", "Yes. Pages you have opened, lessons and pictures keep working with no internet. Messages and calls need a connection."],
  ["How do updates work?", "Updates install by themselves: when a new version is ready, Wisdawn switches over the next time you open a page. Settings, About shows your version."],
  ["How do I delete my account?", "Settings, Wisdawn account, Delete account. It removes the account and everything stored in it straight away, after a Face ID check."],
];

export default function HelpPage() {
  return (
    <LegalPage title="Help and feedback" updated="25 December 2026">
      <H>Common questions</H>
      <div className="grid gap-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="rounded-2xl bg-subtle/60 px-4 py-3">
            <summary className="cursor-pointer font-bold">{q}</summary>
            <p className="mt-2 text-fg-2">{a}</p>
          </details>
        ))}
      </div>
      <H>Write to us</H>
      <p className="text-fg-2">Questions, problems, ideas, privacy or safety. No email address needed.</p>
      <FeedbackForm />
    </LegalPage>
  );
}

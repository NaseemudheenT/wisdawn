import type { Metadata } from "next";
import { H, LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="12 December 2026">
      <p>Wisdawn is built so that your learning belongs to you. This policy explains what information the app uses, where it is kept and the choices you have.</p>
      <H>What we keep, and where</H>
      <p>Your profile (name, Wisdawn ID, date of birth, gender, language, country, goals and avatar), your progress, notes, saved words, books and music are stored in your browser on your own device. They are not sent to Wisdawn&apos;s servers. If you clear your browser data or delete the app, they are removed unless you have saved a backup.</p>
      <H>Face ID, Touch ID and passkeys</H>
      <p>When you sign in with Face ID, a fingerprint or a device PIN, the check happens on your device. Your face or fingerprint never leaves it and is never seen by Wisdawn. The app only keeps a passkey reference that lets your device confirm it is you.</p>
      <H>Encrypted backups</H>
      <p>Backups are encrypted on your device with AES-256 and a password that only you know. We cannot open them or recover a lost password.</p>
      <H>Services that receive text</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Spelling and grammar checking sends the text you are checking to LanguageTool.</li>
        <li>Word meanings are looked up in the open Free Dictionary API; only the word is sent.</li>
        <li>When the AI tutor is switched on, your messages, first name, age group, language and level are sent to our AI provider to write the reply. They are not used to identify you.</li>
      </ul>
      <H>Children</H>
      <p>Learners under 13 should set up Wisdawn with a parent or guardian. For children, the app offers age-appropriate content, hides grown-up words and keeps the tutor simple and safe. Their information stays on the family&apos;s device.</p>
      <H>Notifications</H>
      <p>Reminders only appear if you turn them on and allow notifications. You can turn them off at any time in Settings.</p>
      <H>Your choices</H>
      <p>In Settings you can download your progress, save or restore an encrypted backup, reset your progress or delete everything. Deleting removes all Wisdawn data from this device.</p>
      <H>Contact</H>
      <p>Questions about privacy: support@wisdawn.app. If this policy changes, we will show the new date at the top of this page.</p>
    </LegalPage>
  );
}

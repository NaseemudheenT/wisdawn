import type { Metadata } from "next";
import Link from "next/link";
import { H, LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Child safety", description: "How Wisdawn keeps children and teenagers safe: who they can talk to, what Wis shows them and how to report a problem." };

export default function SafetyPage() {
  return (
    <LegalPage title="Child safety" updated="25 December 2026">
      <p>Wisdawn is used by children, teenagers and adults. These protections are built into the app and are on for everyone. They cannot be turned off.</p>

      <H>Who children can talk to</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Every account has an age group (child, teen or adult) worked out on the device from the date of birth given at setup. The date of birth itself is never uploaded.</li>
        <li>People under 18 can only message, call, meet or share a group with other people under 18. Adults cannot reach them, and the database itself enforces this.</li>
        <li>Nobody can message anyone who hasn&apos;t accepted their friend request.</li>
        <li>Children&apos;s reels are shown only to their own class and never go public.</li>
        <li>In young learners&apos; chats, flirting and dating talk, phone numbers, addresses, other apps and meeting up are stopped on the device before they are sent, with a reminder to talk to a parent or teacher.</li>
      </ul>

      <H>What Wis shows</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>For children, Wis keeps answers simple and age-appropriate and hides grown-up words.</li>
        <li>WisTalk checks photos and videos for adult content on the device before they are sent and again before they are shown.</li>
      </ul>

      <H>Reporting and blocking</H>
      <p>
        Anyone can block a person or report a message in WisTalk. Reports reach the Wisdawn team, who can remove content and close accounts. If you are
        worried about a child, choose Safety in <Link href="/help" className="font-bold underline">Help and feedback</Link>. If a child is in danger,
        contact your local emergency number first.
      </p>

      <H>For parents and guardians</H>
      <p>Set up Wisdawn together with children under 13. Guardians can follow a child&apos;s class with a class code, and you can see every friend on the child&apos;s Friends page.</p>
    </LegalPage>
  );
}

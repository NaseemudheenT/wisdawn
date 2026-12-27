import type { Metadata } from "next";
import Link from "next/link";
import { H, LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Terms of use", description: "The short rules for using Wisdawn, WisTalk, certificates and Wisdawn One." };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="25 December 2026">
      <p>Welcome to Wisdawn. By using the app you agree to these terms. Please read them; they are short.</p>

      <H>Using Wisdawn</H>
      <p>
        Wisdawn is for learning, for people of every age. Use it kindly and lawfully: do not try to break the app or get around its safety features, do not
        use someone else&apos;s account, and do not use Wis to create harmful content. Learners under 13 should use Wisdawn with a parent or guardian.
      </p>

      <H>Your account</H>
      <p>
        One person, one account. You sign in with Face ID, a fingerprint, a device PIN, a passkey, or your Wisdawn ID and a password you choose. Keep your password to yourself. Your Wisdawn ID and number
        are given to you and cannot be changed. Keep your devices locked: anyone who can unlock them can open your account.
      </p>

      <H>WisTalk, WisMeeting and Campus</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Wisdawn is a professional, international community. Friendship, networking and respectful romance between adults are welcome; explicit sexual content, requests for intimate photos, bullying, threats, hate and spam are not. Messages that break these rules are stopped on your device before they are sent.</li>
        <li>People under 18 can only talk with other people under 18. Never ask a child to move to another app or to keep a secret.</li>
        <li>Campus is for learning: study groups, study meetings and class work.</li>
        <li>Report anything that breaks these rules. We may remove content and suspend or close accounts that break them, and we report child safety concerns to the authorities where the law requires it.</li>
      </ul>

      <H>Certificates</H>
      <p>
        Wisdawn certificates record that you completed a level and passed its final assessment, with the score and date. Each has a code anyone can check
        on the verify page. Levels are estimates aligned with frameworks such as the CEFR; they are not official examination results.
      </p>

      <H>Content</H>
      <p>
        Lessons, characters, artwork, music and the Wisdawn name and logo belong to Wisdawn. Classic books in the library are our own retellings of public
        domain works. What you create and add yourself stays yours; by sharing it in Wisdawn you let the people you share it with see it there.
      </p>

      <H>Space imagery credits</H>
      <p>
        The opening film is drawn live in your browser. Planet maps of Mercury, Earth, Mars, Jupiter, Saturn and its rings, Neptune and the Moon are by{" "}
        <a href="https://www.solarsystemscope.com/textures/" className="font-bold underline" target="_blank" rel="noreferrer">Solar System Scope</a>, based on NASA imagery,
        used under the <a href="https://creativecommons.org/licenses/by/4.0/" className="font-bold underline" target="_blank" rel="noreferrer">CC BY 4.0</a> licence (resized
        and converted). The star map, Pluto, Io and Titan come from NASA (NASA 3D Resources); NASA does not endorse Wisdawn. Clouds, nebulae, the black hole and the music
        are made by Wisdawn.
      </p>

      <H>Wisdawn One</H>
      <p>
        The price and billing period are shown before you pay, and payment is handled by Stripe. You can cancel at any time; you keep Wisdawn One until the
        end of the period you paid for. Where the law gives you a right to a refund, we honour it.
      </p>

      <H>Wis, the AI tutor</H>
      <p>Wis is helpful but can make mistakes. Check important information, and do not share passwords or private details with it.</p>

      <H>Availability</H>
      <p>We work to keep Wisdawn running and update it often; updates install by themselves. We may change or stop a feature, and we will say so in the app before removing anything you rely on.</p>

      <H>Changes and contact</H>
      <p>
        We may update these terms; the date at the top shows the latest version. Questions go through{" "}
        <Link href="/help" className="font-bold underline">Help and feedback</Link>. See also the <Link href="/privacy" className="font-bold underline">privacy policy</Link> and{" "}
        <Link href="/safety" className="font-bold underline">child safety</Link>.
      </p>
    </LegalPage>
  );
}

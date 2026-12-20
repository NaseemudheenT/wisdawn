import type { Metadata } from "next";
import { H, LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="12 December 2026">
      <p>Welcome to Wisdawn. By using the app you agree to these terms. Please read them; they are short.</p>
      <H>Using Wisdawn</H>
      <p>Wisdawn is for learning. Use it kindly and lawfully: do not try to break the app, misuse other people&apos;s accounts on a shared device, or use the tutor to create harmful content. Learners under 13 should use Wisdawn with a parent or guardian.</p>
      <H>Your account</H>
      <p>Your account lives on your device and is protected by your Wisdawn ID and, if you choose, Face ID, a fingerprint, a device PIN or a passkey. Keep your device and backup password safe; we cannot recover them for you.</p>
      <H>Certificates</H>
      <p>Wisdawn certificates record that you completed a level and passed its final assessment, with the score and date. Each has a code that anyone can check on the verify page. The level is an estimate aligned with the Common European Framework of Reference (CEFR); it is not an official CEFR examination result.</p>
      <H>Content</H>
      <p>Lessons, characters, artwork, music and the Wisdawn name and logo belong to Wisdawn. Classic books in the library are our own simplified retellings of works that are in the public domain. Books and music you add yourself remain yours and stay on your device.</p>
      <H>Wisdawn One</H>
      <p>If you subscribe to Wisdawn One, the price and billing period are shown before you pay. You can cancel at any time; you keep Wisdawn One until the end of the period you paid for.</p>
      <H>The AI tutor</H>
      <p>The tutor is helpful but can make mistakes. Check important information, and do not share passwords or private details with it.</p>
      <H>Changes and contact</H>
      <p>We improve Wisdawn often and may update these terms; the date at the top shows the latest version. Questions: support@wisdawn.app.</p>
    </LegalPage>
  );
}

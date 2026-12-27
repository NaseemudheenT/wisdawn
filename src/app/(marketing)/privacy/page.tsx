import type { Metadata } from "next";
import Link from "next/link";
import { H, LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Privacy policy", description: "What Wisdawn keeps, where it is kept, who can see it and the choices you have." };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="25 December 2026">
      <p>Wisdawn is built so that your learning belongs to you. This policy explains what the app keeps, where it is kept, who can see it and the choices you have. It covers the Wisdawn app at wisdawn-mu.vercel.app.</p>

      <H>Your Wisdawn account</H>
      <p>
        Wisdawn accounts use no email address. You sign in with Face ID, a fingerprint, your device PIN or a passkey, or with your Wisdawn ID and a
        password you choose. A face or fingerprint check happens on your own device: it never leaves it and Wisdawn never sees it. Our sign-in provider
        keeps only the public part of your passkey, and keeps a password only in scrambled (hashed) form, never readable, even by Wisdawn.
      </p>
      <p>Each account has a Wisdawn ID (a name such as @maya.silverfox) and a Wisdawn number. Neither can be changed, and they are how friends find you.</p>

      <H>What we keep, and where</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>On your device: your profile (name, date of birth, language, country, goals and avatar), lessons, notes, saved words, books and settings.</li>
        <li>
          In your Wisdawn account, when you sign in: your Wisdawn ID and number, display name, avatar, level, country and age group (child, teen or adult),
          your friends list and when you were last active. A private copy of your progress and settings (including your profile) is also saved so it
          follows you to every device. Only you can open that copy; other people never see it.
        </li>
        <li>Other people, and the owner&apos;s tools, see your age group only, never your date of birth.</li>
      </ul>

      <H>WisTalk: messages and calls</H>
      <p>
        Messages in WisTalk are end-to-end encrypted: they are locked on your device and can only be opened by the people in the chat. Wisdawn&apos;s
        servers store them locked and cannot read them. Voice and video calls connect your devices directly where possible; when a direct link is not
        possible they pass through a relay server, still encrypted. Notifications never show message text.
      </p>
      <p>You can only talk with people who accepted your friend request. You can block and report anyone. A report sends us the message you reported and the reason you chose; nothing else from the chat.</p>

      <H>Who can see what</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Other people see your Wisdawn ID, name, avatar, level and country, and only if you are discoverable or already friends.</li>
        <li>
          The Wisdawn owner can see a list of accounts (Wisdawn ID, number, name, age group, country, level, when the account joined and was last active,
          friend count and membership) to run and protect the service. While you use Wisdawn signed in, the app tells
          Wisdawn every few minutes that you are here, so the owner can also see when you were last on Wisdawn, the kind of
          device (for example &ldquo;iPad, Safari&rdquo;) and where your connection comes from: the country for everyone, and the city
          for adults (worked out from your internet address, never from GPS). The owner can never read your messages or see your face, fingerprint or passkey.
        </li>
        <li>We never sell your information and never show advertising based on it.</li>
      </ul>

      <H>Services that help run Wisdawn</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Supabase stores accounts, progress, friends and locked messages. Vercel hosts the app.</li>
        <li>
          When Wis, the tutor, Writing Tools, AI reels or timetable reading use AI, what you send (your message and recent
          conversation, the text or photo you chose, and your age group, language, course and level) leaves Wisdawn and is
          processed by one of our AI providers to write the reply: Google (Gemini API), OpenRouter (which passes the request
          to the model provider it picks), Groq or Anthropic, whichever is connected and answering. Your messages do not stay
          only inside Wisdawn.
        </li>
        <li>
          Some of these services, on their free plans, may keep requests and use them to improve their products, and people
          at those companies may read them. For those services Wisdawn leaves out your name, where you study, your own words
          about your dream and anything shown on private screens (chats, meetings, friends, account). Don&apos;t share
          sensitive personal details with Wis.
        </li>
        <li>Learners under 18 (and anyone whose age Wisdawn doesn&apos;t know) are never sent to Google&apos;s Gemini API, because Google&apos;s terms don&apos;t allow it for under-18s.</li>
        <li>Spelling and grammar checking sends the text you check to LanguageTool. Word meanings send only the word to the Free Dictionary API.</li>
        <li>Wisdawn One payments are handled by Stripe or Razorpay. We never see or store your card number or UPI PIN.</li>
        <li>Call relays (when used) are provided by Cloudflare and carry only encrypted call data.</li>
      </ul>

      <H>Children</H>
      <p>
        Wisdawn is for all ages. Learners under 13 should set up Wisdawn with a parent or guardian. Children and teenagers can only talk with other people
        under 18, never with adults they don&apos;t know; their reels stay in their class; Wis keeps its answers age-appropriate, and WisTalk hides adult images.
        Read more on the <Link href="/safety" className="font-bold underline">child safety</Link> page.
      </p>

      <H>Notifications and permissions</H>
      <p>Wisdawn only asks for the camera, microphone, location or notifications when you use a feature that needs them, and you can turn each one off at any time in your device settings.</p>

      <H>Working offline</H>
      <p>So Wisdawn works with no internet, pages you have opened, the app&apos;s code and pictures are kept on your device. Messages and account data are never stored this way.</p>

      <H>Your choices</H>
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Settings lets you download your progress, turn discoverability off, block people, reset your progress or delete everything on this device.</li>
        <li>Settings, Wisdawn account, Delete account removes your account and everything stored in it (profile, progress copy, friends, keys and messages you sent) straight away. It cannot be undone. Payment records, if any, are kept without the link to your account, as accounting law requires.</li>
      </ul>

      <H>Contact</H>
      <p>
        Questions about privacy go through <Link href="/help" className="font-bold underline">Help and feedback</Link> (choose Privacy); no email is
        needed. If this policy changes, the new date appears at the top of this page.
      </p>
    </LegalPage>
  );
}

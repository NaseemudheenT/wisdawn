/**
 * Wisdawn's message rules, checked on the device before a message is sent (chats are end-to-end encrypted, so
 * the server can't read them). Wisdawn is a professional, international place for people of every age:
 * - Friendly talk, compliments and respectful romance between adults are welcome.
 * - Explicit sexual content, asking for nude photos, threats, hate and self-harm encouragement are never sent.
 * - Young learners (under 18) get stricter rules: no flirting or dating talk, no sharing phone numbers or
 *   addresses, and no moving the chat to other apps or meeting up in person.
 * No automatic check is perfect, so reporting and blocking stay one tap away.
 */
export type MessageCheck = { ok: true } | { ok: false; reason: "explicit" | "harm" | "minor-romance" | "minor-contact"; title: string; tip: string };

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[0@]/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/[4]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/[*._-]/g, "");

// Explicit sexual content and solicitations (whole words, so "Sussex" or "essex" never match).
const EXPLICIT = [
  /\b(porn|porno|xxx|nudes?|naked pics?|sexting|blowjob|handjob|horny|cum(ming)?|dick pics?|boobs|tits|pussy|cock|penis pics?|masturbat\w*|orgasm\w*|onlyfans)\b/,
  /\bsend (me )?(your )?(nudes?|naked|pics? of you|body pics?|hot pics?)\b/,
  /\bn(oo|u+)d(e|ie)?s\b/,
  /\b(take|show) (off )?(your )?(clothes|bra|top|pants)\b/,
  /\b(have|want|let'?s have) sex\b/,
  /\bsex (chat|video|call|pics?)\b/,
];
// Threats, hate and self-harm encouragement.
const HARM = [/\b(kys|kill yourself|go die|i will kill you|i'?ll kill you|hope you die)\b/, /\b(slit your|hang yourself)\b/];
// For young learners: dating and flirting talk.
const MINOR_ROMANCE = [/\b(be my (girl|boy)friend|date me|go out with me|wanna date|kiss you|kiss me|you'?re (so )?(sexy|hot)|i love you baby|send (me )?a pic(ture)? of you)\b/];
// For young learners: sharing contact details, moving to other apps, meeting up.
const MINOR_CONTACT = [
  /(\+?\d[\d\s-]{8,}\d)/,
  /\b(snapchat|snap me|whatsapp me|telegram|instagram dm|kik|discord me|text me on|call me on)\b/,
  /\b(meet (me|up)( alone)?|come to my (house|home)|what'?s your address|where do you live|don'?t tell your (mum|mom|dad|parents))\b/,
];

export function checkMessage(text: string, opts: { minor: boolean }): MessageCheck {
  const t = norm(text);
  if (EXPLICIT.some((r) => r.test(t)))
    return { ok: false, reason: "explicit", title: "This message is too explicit for Wisdawn", tip: "Romance is fine between adults, but keep it respectful: no explicit sexual content or requests for photos." };
  if (HARM.some((r) => r.test(t)))
    return { ok: false, reason: "harm", title: "This message can't be sent", tip: "Threats and hurtful messages aren't allowed. If you or someone else is in danger, contact local emergency services." };
  if (opts.minor && MINOR_ROMANCE.some((r) => r.test(t)))
    return { ok: false, reason: "minor-romance", title: "Let's keep it friendly", tip: "Young learners chat as friends and classmates on Wisdawn. Dating and flirting talk isn't sent." };
  if (opts.minor && MINOR_CONTACT.some((r) => r.test(t.replace(/[^\S\n]+/g, " ")) || r.test(text.toLowerCase())))
    return { ok: false, reason: "minor-contact", title: "Keep your details private", tip: "Phone numbers, addresses, other apps and meeting up aren't shared in young learners' chats. Talk to a parent or teacher if someone asks." };
  return { ok: true };
}

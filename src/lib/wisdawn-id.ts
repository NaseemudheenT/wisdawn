/**
 * Wisdawn IDs. Every account gets one, made by Wisdawn and never edited: the learner's first name, a dot and
 * two words joined together, letters only and no numbers, e.g. amira.silverlark. Many people share a name, so
 * the words make each ID unique (over 2,000 pairs per name, then three-word IDs). The Wisdawn cloud checks
 * uniqueness across every account (see supabase/migrations/20261214000000_wisdawn_ids.sql, which uses the
 * same word lists). One ID is reserved for the owner and gives the owner console.
 */
export const OWNER_ID = "naseemudheen";

export const ID_ADJECTIVES = [
  "amber", "azure", "bold", "brave", "bright", "calm", "clever", "coral", "cosmic", "crimson", "crystal", "daring",
  "dawn", "eager", "ember", "gentle", "golden", "grand", "happy", "honest", "ivory", "jade", "jolly", "keen",
  "kind", "lively", "lucky", "lunar", "maple", "merry", "misty", "noble", "ocean", "pearl", "polar", "proud",
  "quiet", "rapid", "royal", "ruby", "silver", "solar", "sunny", "swift", "true", "velvet", "vivid", "wise",
];

export const ID_NOUNS = [
  "arrow", "aspen", "badger", "bloom", "brook", "cedar", "comet", "crane", "crown", "dolphin", "eagle", "falcon",
  "fern", "finch", "fox", "glade", "harbor", "hawk", "heron", "lark", "leaf", "lion", "lotus", "lynx",
  "meadow", "moon", "oak", "orbit", "otter", "owl", "panda", "peak", "pine", "quill", "raven", "reef",
  "river", "robin", "sage", "spark", "star", "stone", "summit", "tiger", "valley", "willow", "wolf", "wren",
];

/** The name part: the first name in plain lowercase letters (accents removed), up to 12. */
export function idNamePart(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  const plain = first
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .slice(0, 12);
  return plain.length >= 2 ? plain : "learner";
}

/** A Wisdawn ID in the current form (or the owner's). */
export function isWisdawnId(h: string | undefined | null): h is string {
  return Boolean(h) && (h === OWNER_ID || /^[a-z]{2,12}\.[a-z]{6,24}$/.test(h!));
}

/** Make a new ID for this name that is not in `taken`. Not for the owner. */
export function makeWisdawnId(name: string, taken: Set<string>, rnd: () => number = Math.random): string {
  const base = idNamePart(name);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  for (let i = 0; i < 200; i++) {
    const id = `${base}.${pick(ID_ADJECTIVES)}${pick(ID_NOUNS)}`;
    if (id !== OWNER_ID && !taken.has(id)) return id;
  }
  for (;;) {
    const id = `${base}.${pick(ID_ADJECTIVES)}${pick(ID_ADJECTIVES)}${pick(ID_NOUNS)}`;
    if (!taken.has(id)) return id;
  }
}

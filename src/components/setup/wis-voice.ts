/**
 * Setting up Wisdawn by voice: what Wis hears on each setup step is turned into answers here, on the device, with no
 * AI service involved. Each step understands the answers it asks for ("my name is Aisha", "12 March 2010", "I'm a
 * boy from India and I speak Malayalam", "football and music", "a doctor", "15 minutes in the evening") and a few
 * words that work everywhere ("next", "back", "repeat", "stop listening"). Pure functions, so they are unit tested.
 */

export type Nav = "next" | "back" | "repeat" | "quiet";

export type VoiceAnswer = {
  nav?: Nav;
  name?: string;
  day?: string;
  month?: string;
  year?: string;
  gender?: string;
  country?: string;
  native?: string;
  status?: string;
  hobbies?: string[];
  dream?: string;
  dreamNote?: string;
  picks?: string[];
  level?: string;
  minutes?: number;
  studyTime?: string;
};

export type Option = { id: string; label: string };

/** What each step can choose from (the same lists the screen shows). */
export type VoiceOptions = {
  genders: Option[];
  countries: string[];
  languages: string[];
  study: Option[];
  hobbies: Option[];
  dreams: Option[];
  combos: { id: string; name: string; courses: string[] }[];
  courses: Option[];
  levels: Option[];
  minutes: number[];
  times: Option[];
  courseLimit: number;
};

const clean = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

const NAV: [RegExp, Nav][] = [
  [/^(?:ok(?:ay)? )?(?:next|continue|go on|carry on|move on|done|that's it|that is it|skip|next one|next please)$/, "next"],
  [/^(?:go )?back$|^previous$|^go to the last one$/, "back"],
  [/^(?:repeat|say (?:that|it) again|what did you say|pardon|sorry what)$/, "repeat"],
  [/^(?:stop|stop listening|be quiet|quiet|i'll tap|i will tap|no voice|mute)$/, "quiet"],
];

/** "next", "back", "repeat", "stop listening": only when that is all that was said. */
export function navOf(said: string): Nav | undefined {
  const t = clean(said).trim().replace(/ please$/, "");
  for (const [re, nav] of NAV) if (re.test(t)) return nav;
  return undefined;
}

const NOT_NAMES = new Set(["a", "an", "the", "is", "am", "my", "name", "i", "im", "i'm", "called", "call", "me", "it's", "its", "this", "hi", "hello", "hey", "wis", "and", "from", "years", "old"]);

/** "My name is Aisha", "I'm Aisha Khan", "call me Sam", or just "Aisha". */
export function nameOf(said: string): string | undefined {
  const t = clean(said).trim();
  const m = /(?:my name is|my name's|name is|i am|i'm|im|call me|it's|it is|this is|i'm called|they call me)\s+(.+)$/.exec(t);
  const rest = (m ? m[1] : t).split(" ").filter((w) => w && !NOT_NAMES.has(w));
  const words = rest.slice(0, m ? 3 : 2).filter((w) => /^[a-z][a-z'-]*$/.test(w));
  if (!words.length || (!m && rest.length > 3)) return undefined;
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const ORD: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13,
  fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30,
};
const UNITS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const TEENS: Record<string, number> = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** Spoken years: "two thousand and ten", "twenty ten", "nineteen ninety nine", "two thousand eight". */
function spokenYear(t: string): number | undefined {
  const w = t.split(" ");
  const small = (i: number): [number, number] | undefined => {
    if (TEENS[w[i]] !== undefined) return [TEENS[w[i]], 1];
    if (TENS[w[i]] !== undefined) return UNITS[w[i + 1]] !== undefined ? [TENS[w[i]] + UNITS[w[i + 1]], 2] : [TENS[w[i]], 1];
    if (UNITS[w[i]] !== undefined) return [UNITS[w[i]], 1];
    if (w[i] === "oh" && UNITS[w[i + 1]] !== undefined) return [UNITS[w[i + 1]], 2];
    return undefined;
  };
  for (let i = 0; i < w.length; i++) {
    if (w[i] === "two" && w[i + 1] === "thousand") {
      let j = i + 2;
      if (w[j] === "and") j++;
      const s = small(j);
      return 2000 + (s ? s[0] : 0);
    }
    if (w[i] === "nineteen" || w[i] === "twenty") {
      const s = small(i + 1);
      if (s && (s[0] >= 10 || w[i + 1] === "oh")) return (w[i] === "nineteen" ? 1900 : 2000) + s[0];
    }
  }
  return undefined;
}

/** A birthday: "12 March 2010", "March 12th, 2010", "the twelfth of March two thousand and ten", "12/03/2010". */
export function birthdayOf(said: string, nowYear: number): { day?: string; month?: string; year?: string } {
  const t = clean(said).trim();
  const out: { day?: string; month?: string; year?: string } = {};
  const slash = /\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/.exec(said);
  if (slash) {
    let [d, m] = [Number(slash[1]), Number(slash[2])];
    if (m > 12 && d <= 12) [d, m] = [m, d];
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12) return { day: String(d), month: String(m), year: slash[3] };
  }
  const mi = MONTHS.findIndex((m) => new RegExp(`\\b${m}\\b|\\b${m.slice(0, 3)}\\b`).test(t));
  if (mi >= 0) out.month = String(mi + 1);
  const y4 = /\b(19\d{2}|20\d{2})\b/.exec(t);
  const year = y4 ? Number(y4[1]) : spokenYear(t);
  if (year && year <= nowYear && year >= nowYear - 110) out.year = String(year);
  const rest = y4 ? t.replace(y4[0], " ") : t;
  const dm = /\b(\d{1,2})(?:st|nd|rd|th)?\b/.exec(rest);
  if (dm && Number(dm[1]) >= 1 && Number(dm[1]) <= 31) out.day = String(Number(dm[1]));
  else {
    const w = rest.split(" ");
    for (let i = 0; i < w.length; i++) {
      const tens = w[i] === "twenty" ? 20 : w[i] === "thirty" ? 30 : 0;
      if (tens && ORD[w[i + 1]] && ORD[w[i + 1]] < 10) {
        out.day = String(tens + ORD[w[i + 1]]);
        break;
      }
      if (w[i] === "twenty-first" || w[i] === "thirty-first") {
        out.day = w[i] === "twenty-first" ? "21" : "31";
        break;
      }
      const m2 = /^(twenty|thirty)-(\w+)$/.exec(w[i]);
      if (m2 && ORD[m2[2]]) {
        out.day = String((m2[1] === "twenty" ? 20 : 30) + ORD[m2[2]]);
        break;
      }
      if (ORD[w[i]]) {
        out.day = String(ORD[w[i]]);
        break;
      }
    }
  }
  return out;
}

/** The longest option named in what was said (so "Papua New Guinea" beats "Guinea"). */
function longest(said: string, list: string[], extra: Record<string, string> = {}): string | undefined {
  const t = clean(said);
  let best: string | undefined;
  for (const item of list) {
    const k = clean(item).trim();
    if (t.includes(` ${k} `) && (!best || k.length > clean(best).trim().length)) best = item;
  }
  if (best) return best;
  for (const [alias, item] of Object.entries(extra)) if (t.includes(` ${alias} `) && list.includes(item)) return item;
  return undefined;
}

const COUNTRY_ALIASES: Record<string, string> = {
  usa: "United States",
  "u s a": "United States",
  america: "United States",
  "the us": "United States",
  "united states of america": "United States",
  uk: "United Kingdom",
  "u k": "United Kingdom",
  england: "United Kingdom",
  britain: "United Kingdom",
  "great britain": "United Kingdom",
  scotland: "United Kingdom",
  wales: "United Kingdom",
  uae: "United Arab Emirates",
  emirates: "United Arab Emirates",
  dubai: "United Arab Emirates",
  holland: "Netherlands",
  korea: "South Korea",
  kerala: "India",
  "tamil nadu": "India",
};

const LANGUAGE_ALIASES: Record<string, string> = { chinese: "Chinese (Mandarin)", mandarin: "Chinese (Mandarin)", farsi: "Persian", tagalog: "Filipino" };

/** "I'm a girl", "a boy from India", "I speak Malayalam", "female, Kenya, Swahili". */
export function aboutOf(said: string, o: VoiceOptions): { gender?: string; country?: string; native?: string } {
  const t = clean(said);
  const out: { gender?: string; country?: string; native?: string } = {};
  const pick = (id: string) => (o.genders.some((g) => g.id === id) ? id : undefined);
  if (/ (?:non ?binary|non-binary|they them) /.test(t)) out.gender = pick("nonbinary");
  else if (/ (?:prefer not|rather not|don't want to say|not say) /.test(t)) out.gender = pick("unsaid");
  else if (/ (?:girl|female|woman|lady|she her) /.test(t)) out.gender = pick("female");
  else if (/ (?:boy|male|man|guy|he him) /.test(t)) out.gender = pick("male");
  const country = longest(said, o.countries, COUNTRY_ALIASES);
  const lang = /(?:speak|language is|language's|mother tongue is|first language|native language)\s+([a-z ()-]+)/.exec(t);
  const native = longest(lang ? lang[1] : said, o.languages, LANGUAGE_ALIASES);
  if (country) out.country = country;
  if (native && (lang || native !== country)) out.native = native;
  return out;
}

const STUDY_WORDS: [RegExp, string][] = [
  [/ (?:university|uni|campus) /, "university"],
  [/ (?:college) /, "college"],
  [/ (?:school|class \d+|grade \d+|year \d+) /, "school"],
  [/ (?:work|working|job|office|employed) /, "working"],
  [/ (?:my own|myself|on my own|self|home) /, "self"],
];

export function studyOf(said: string, o: VoiceOptions): string | undefined {
  const t = clean(said);
  for (const [re, id] of STUDY_WORDS) if (re.test(t) && o.study.some((s) => s.id === id)) return id;
  return undefined;
}

/** Every option whose label (or id) was said: "football, music and drawing". */
function allSaid(said: string, list: Option[]): string[] {
  const t = clean(said);
  return list.filter((x) => t.includes(` ${clean(x.label).trim()} `) || t.includes(` ${clean(x.id).trim()} `)).map((x) => x.id);
}

export function dreamOf(said: string, o: VoiceOptions): { dream?: string; dreamNote?: string } {
  const t = clean(said).trim();
  const ids = allSaid(said, o.dreams);
  const want = /^(?:i want to (?:be|become)|i'd like to be|i would like to be|my dream is(?: to be(?:come)?)?|to be(?:come)?|become|be)\s+(?:an? )?/;
  if (!ids.length) {
    if (/not sure|don't know|no idea/.test(t) && o.dreams.some((d) => d.id === "unsure")) return { dream: "unsure", dreamNote: "Still finding out" };
    return {};
  }
  const label = o.dreams.find((d) => d.id === ids[0])?.label ?? ids[0];
  const words = t.split(" ").length;
  const note = words >= 4 ? t.replace(want, "").replace(/^./, (c) => c.toUpperCase()) : `Become a ${label.toLowerCase()}`;
  return { dream: ids[0], dreamNote: note.slice(0, 140) };
}

/** A combo ("science stream") or courses by name ("English and coding"), up to the course limit, in the order said. */
export function coursesOf(said: string, o: VoiceOptions): string[] | undefined {
  const t = clean(said);
  const combo = o.combos.find((c) => t.includes(` ${clean(c.name).trim()} `));
  if (combo) return combo.courses.slice(0, o.courseLimit);
  const hits = o.courses
    .map((c) => ({ id: c.id, at: t.indexOf(` ${clean(c.label).trim()} `) }))
    .filter((c) => c.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((c) => c.id);
  return hits.length ? hits.slice(0, o.courseLimit) : undefined;
}

export function levelOf(said: string, o: VoiceOptions): string | undefined {
  const t = clean(said);
  const by = (id: string) => (o.levels.some((l) => l.id === id) ? id : undefined);
  if (/ (?:new|never|nothing|beginner|zero|no idea|start from the start|from scratch) /.test(t)) return by("zero");
  if (/ (?:confident|fluent|advanced|very good|regularly|well|expert) /.test(t)) return by("confident");
  if (/ (?:a little|a bit|few|some words|tried|basic|basics) /.test(t)) return by("few");
  if (/ (?:simple|small|casual|okay|ok|intermediate|some) /.test(t)) return by("simple");
  return undefined;
}

const NUMBER_WORDS: Record<string, number> = { five: 5, ten: 10, fifteen: 15, twenty: 20, thirty: 30, "forty five": 45, "forty-five": 45, "half an hour": 30, "an hour": 60, "quarter of an hour": 15 };

export function rhythmOf(said: string, o: VoiceOptions): { minutes?: number; studyTime?: string } {
  const t = clean(said);
  const out: { minutes?: number; studyTime?: string } = {};
  let n: number | undefined;
  const d = /(\d{1,3})\s*(?:min|mins|minutes|minute)?/.exec(t);
  if (d) n = Number(d[1]);
  else for (const [w, v] of Object.entries(NUMBER_WORDS)) if (t.includes(` ${w} `)) n = v;
  if (n !== undefined && n > 0) out.minutes = o.minutes.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a), o.minutes[0]);
  const time = o.times.find((x) => t.includes(` ${x.id} `) || (x.id === "night" && / (?:tonight|late) /.test(t)));
  if (time) out.studyTime = time.id;
  return out;
}

/** Everything Wis can take from one thing said on a given step. */
export function hear(step: string, said: string, o: VoiceOptions, nowYear = new Date().getFullYear()): VoiceAnswer {
  const nav = navOf(said);
  if (nav) return { nav };
  switch (step) {
    case "name": {
      const name = nameOf(said);
      return name ? { name } : {};
    }
    case "birthday":
      return birthdayOf(said, nowYear);
    case "you":
      return aboutOf(said, o);
    case "study": {
      const status = studyOf(said, o);
      return status ? { status } : {};
    }
    case "hobbies": {
      const hobbies = allSaid(said, o.hobbies);
      return hobbies.length ? { hobbies } : {};
    }
    case "dream":
      return dreamOf(said, o);
    case "course": {
      const picks = coursesOf(said, o);
      return picks ? { picks } : {};
    }
    case "level": {
      const level = levelOf(said, o);
      return level ? { level } : {};
    }
    case "rhythm":
      return rhythmOf(said, o);
    default:
      return {};
  }
}

/** Did Wis understand anything on this step? */
export const understood = (a: VoiceAnswer) => Object.keys(a).some((k) => k !== "nav" && a[k as keyof VoiceAnswer] !== undefined);

/**
 * Wis, Wisdawn's assistant: understanding what someone asked. This part is pure (no browser APIs) so it can be
 * tested: it turns a sentence into an action. Questions it can't act on go to Wisdawn AI, or to an encyclopedia
 * summary when the AI isn't switched on.
 */
import { courses } from "./courses";
import { volumeCommand } from "./app-volume";
import { APP_LANGUAGES } from "./languages";

export type WisAction =
  | { kind: "time"; zone?: string; city?: string }
  | { kind: "date" }
  | { kind: "go"; href: string; label: string }
  | { kind: "phase"; to: "morning" | "day" | "evening" | "night" | "auto" | "light" | "dark" }
  | { kind: "course"; id: string; name: string }
  | { kind: "language"; code: string; name: string }
  | { kind: "music"; on: boolean; mood?: "calm" | "focus" | "dawn" | "night" | "joy" }
  | { kind: "focus"; minutes: number }
  | { kind: "stop-focus" }
  | { kind: "help" }
  | { kind: "bye" }
  | { kind: "thanks" }
  | { kind: "setting"; key: "sound" | "text" | "motion" | "wake" | "life"; on: boolean; label: string }
  | { kind: "weather"; to: "auto" | "clear" | "cloudy" | "rain" | "snow" | "storm" | "fog" }
  | { kind: "forecast" }
  | { kind: "world"; to: "auto" | "space" | "ocean" }
  | { kind: "volume"; to: "up" | "down" | "mute" | "unmute" | "set"; value?: number }
  | { kind: "founder" }
  | { kind: "hello" }
  | { kind: "ask"; question: string; topic?: string };

const PLACES: { words: RegExp; href: string; label: string }[] = [
  { words: /\b(home|dashboard|start page)\b/, href: "/home", label: "Home" },
  { words: /\b(campus|my space|private (page|space))\b/, href: "/campus", label: "Campus" },
  { words: /\b(wistalk|chats?|messages?|call (a )?friend|my friends|groups?)\b/, href: "/wistalk", label: "WisTalk" },
  { words: /\b(planner|calendar|timetable|reminders?|schedule)\b/, href: "/campus?tab=planner", label: "the planner" },
  { words: /\b(syllabus|my subjects|topics tracker)\b/, href: "/campus?tab=syllabus", label: "your syllabus" },
  { words: /\b(school (news|notices?|updates?)|circulars?|notices?)\b/, href: "/campus", label: "your school's notices" },
  { words: /\b(study desk|desk|homework|assignments?|my projects?|essay)\b/, href: "/desk", label: "the Study Desk" },
  { words: /\b(learn|lessons?|my course)\b/, href: "/learn", label: "Learn" },
  { words: /\b(all courses|courses|course list|catalog(ue)?)\b/, href: "/courses", label: "Courses" },
  { words: /\bpractis?ce\b/, href: "/practice", label: "Practice" },
  { words: /\b(live class|video call|meeting|meet)\b/, href: "/campus?tab=meetings", label: "Meetings" },
  { words: /\b(classes|classroom|my class)\b/, href: "/classes", label: "Classes" },
  { words: /\b(reels?|shorts|videos?)\b/, href: "/reels", label: "Reels" },
  { words: /\b(library|books?|reading|read)\b/, href: "/books", label: "Library" },
  { words: /\b(ocean dive|ocean|deep sea|under ?water|dive)\b/, href: "/explore/ocean", label: "Ocean dive" },
  { words: /\b(smart ?board|white ?board|board)\b/, href: "/board", label: "Smart board" },
  { words: /\b(settings|preferences)\b/, href: "/settings", label: "Settings" },
  { words: /\b(profile|my account|account)\b/, href: "/profile", label: "Profile" },
  { words: /\bfriends?\b/, href: "/friends", label: "Friends" },
  { words: /\bnotifications?\b/, href: "/notifications", label: "Notifications" },
  { words: /\bcertificates?\b/, href: "/certificates", label: "Certificates" },
  { words: /\btranscript\b/, href: "/transcript", label: "Transcript" },
  { words: /\b(dictionary|meaning of words)\b/, href: "/dictionary", label: "Dictionary" },
  { words: /\b(notebook|notes)\b/, href: "/notebook", label: "Notebook" },
  { words: /\b(shop|rewards|store)\b/, href: "/rewards", label: "Shop" },
  { words: /\b(premium|royal|wisdawn one|membership|subscription|plans?)\b/, href: "/one", label: "Wisdawn One" },
  { words: /\b(missions?|quests?)\b/, href: "/quests", label: "Missions" },
  { words: /\b(achievements?|badges?)\b/, href: "/achievements", label: "Achievements" },
  { words: /\b(progress|stats|statistics)\b/, href: "/profile/stats", label: "Progress" },
  { words: /\b(wisdawn ai|wis ai|ai chat|assistant page|chat page)\b/, href: "/wis", label: "Wis AI" },
  { words: /\b(verify|check a certificate)\b/, href: "/verify", label: "Certificate check" },
];

/** Cities people ask the time in, with their time zones. */
export const CITY_ZONES: Record<string, string> = {
  london: "Europe/London", paris: "Europe/Paris", madrid: "Europe/Madrid", rome: "Europe/Rome", berlin: "Europe/Berlin",
  dubai: "Asia/Dubai", "abu dhabi": "Asia/Dubai", riyadh: "Asia/Riyadh", cairo: "Africa/Cairo", nairobi: "Africa/Nairobi", lagos: "Africa/Lagos",
  delhi: "Asia/Kolkata", "new delhi": "Asia/Kolkata", mumbai: "Asia/Kolkata", kochi: "Asia/Kolkata", india: "Asia/Kolkata", bangalore: "Asia/Kolkata", chennai: "Asia/Kolkata",
  karachi: "Asia/Karachi", dhaka: "Asia/Dhaka", singapore: "Asia/Singapore", jakarta: "Asia/Jakarta", "kuala lumpur": "Asia/Kuala_Lumpur",
  tokyo: "Asia/Tokyo", seoul: "Asia/Seoul", beijing: "Asia/Shanghai", shanghai: "Asia/Shanghai", "hong kong": "Asia/Hong_Kong",
  sydney: "Australia/Sydney", melbourne: "Australia/Melbourne", auckland: "Pacific/Auckland",
  "new york": "America/New_York", washington: "America/New_York", toronto: "America/Toronto", chicago: "America/Chicago",
  "los angeles": "America/Los_Angeles", "san francisco": "America/Los_Angeles", "mexico city": "America/Mexico_City", "sao paulo": "America/Sao_Paulo", moscow: "Europe/Moscow", istanbul: "Europe/Istanbul",
};

const COURSE_WORDS: Record<string, string> = { python: "coding", programming: "coding", code: "coding", finance: "money", ocean: "oceans", sea: "oceans", ai: "technology", tech: "technology", health: "body", earth: "climate", society: "civics", law: "civics", logic: "thinking" };

/** Remove the wake word and polite filler. */
export function cleanCommand(raw: string) {
  return raw
    .toLowerCase()
    .replace(/[“”"'’]/g, "")
    .replace(/^\s*(hey|hi|ok|okay|hello)?\s*,?\s*(wis|wiz|whiz|wisdawn)\b[\s,!.]*/i, "")
    .replace(/\b(please|can you|could you|would you|for me|now)\b/g, " ")
    .replace(/[?!.]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function understand(raw: string): WisAction {
  const t = cleanCommand(raw);
  // Just "Hey Wis" is a hello, not a request for the help list.
  if (!t) return { kind: "hello" };
  if (/^(thank you|thanks|thank you so much|thanks a lot|thx)$/.test(t)) return { kind: "thanks" };
  if (/^(bye|goodbye|close|dismiss|stop listening)$/.test(t)) return { kind: "bye" };
  if (/\b(what (can|do) you do|help me use|how do (i|you) use|show me what you can do)\b|^help$/.test(raw.toLowerCase().replace(/[?!.]+$/, "").trim()) || /^help$/.test(t)) return { kind: "help" };

  // The app's volume: "turn the volume down", "louder", "mute", "volume 40"
  const vol = volumeCommand(t);
  if (vol) return { kind: "volume", to: vol.kind, value: vol.value };

  // Time and date
  const inCity = /\btime\b.*\bin ([a-z ]+)$/.exec(t);
  if (inCity) {
    const city = inCity[1].trim();
    if (CITY_ZONES[city]) return { kind: "time", zone: CITY_ZONES[city], city };
  }
  if (/\b(what('?s| is) the time|what time is it|current time|time now|^time$)\b/.test(t)) return { kind: "time" };
  if (/\b(what('?s| is) (the |today'?s )?date|what day is (it|today)|today'?s date|^date$)\b/.test(t)) return { kind: "date" };

  // Time of day and appearance
  const phaseWord = /\b(morning|noon|afternoon|daytime|day|evening|sunset|night|dark|light|auto(matic)?)\b/.exec(t)?.[1];
  if (phaseWord && (/\b(turn|make|switch|change|set|go|put)\b/.test(t) || /^(morning|evening|night|sunset|dark mode|light mode)$/.test(t)) && !/\b(course|language)\b/.test(t)) {
    const to = /morning/.test(phaseWord) ? "morning" : /(noon|afternoon|daytime|^day$)/.test(phaseWord) ? "day" : /(evening|sunset)/.test(phaseWord) ? "evening" : phaseWord === "night" ? "night" : phaseWord === "dark" ? "dark" : phaseWord === "light" ? "light" : "auto";
    return { kind: "phase", to };
  }

  // Small talk and who made Wisdawn
  if (/^(hi|hello|hey|hiya|yo|sup|what'?s up|wassup|good (morning|afternoon|evening))( there| wis)?$/.test(t)) return { kind: "hello" };
  if (
    /\b(who (made|built|created|founded|owns|started|developed|designed|invented|programmed|coded|is behind)|founder of|creator of|owner of|made by who|built by who)\b.*\b(wisdawn|this app|the app|you)\b/.test(t) ||
    /\bwho('?s| is| are) (your|the|wisdawn'?s?) (founder|founders|creator|creators|owner|boss|maker|developer|ceo)\b/.test(t) ||
    /\b(your|wisdawn'?s?|the app'?s?) (founder|creator|owner|maker|developer)\b/.test(t) ||
    /^(the )?founder\??$/.test(t)
  )
    return { kind: "founder" };

  // Switches: turn things on and off
  const on = /\b(turn on|switch on|enable|start|unmute|on)\b/.test(t) && !/\b(turn off|switch off|disable|stop|mute|off)\b/.test(t);
  const off = /\b(turn off|switch off|disable|stop|mute|off)\b/.test(t);
  if (on || off) {
    const which: [RegExp, "sound" | "text" | "motion" | "wake" | "life", string][] = [
      [/\b(sound effects?|sfx|clicks?|button sounds?)\b/, "sound", "Sound effects"],
      [/\b(larger|bigger|big) (text|font|letters)\b/, "text", "Larger text"],
      [/\b(calm|reduced?|less) motion\b|\banimations?\b/, "motion", "Calm motion"],
      [/\bhey wis\b|\bwake word\b|\blistening\b/, "wake", "Hey Wis"],
      [/\blive city\b|\bboats\b|\btraffic\b/, "life", "Live city"],
    ];
    const hit = which.find(([re]) => re.test(t));
    if (hit) {
      // "calm motion on" means less movement; "animations off" means the same
      const want = hit[1] === "motion" && /\banimations?\b/.test(t) ? !on : on;
      return { kind: "setting", key: hit[1], on: want, label: hit[2] };
    }
  }

  // The real weather outside ("what's the weather?", "is it going to rain?")
  if (/\b(what('?s| is) the weather|how('?s| is) the weather|weather (today|now|like|outside|forecast)|weather report|the forecast|is it (raining|going to rain|cold|hot|sunny|snowing)|will it rain|temperature (outside|today|now)|how (hot|cold) is it)\b/.test(t)) return { kind: "forecast" };

  // Weather and worlds
  const wx = /\b(make it|turn it|set( the)? weather( to)?|let it|i want|show)\b.*\b(rain|raining|snow|snowing|storm|thunder|fog|foggy|cloudy|clouds|clear|sunny|real weather|live weather)\b/.exec(t) ?? /^(rain|snow|storm|fog|clear sky|sunny)$/.exec(t);
  if (wx) {
    const w = wx[wx.length - 1] ?? wx[0];
    const to = /rain/.test(w) ? "rain" : /snow/.test(w) ? "snow" : /storm|thunder/.test(w) ? "storm" : /fog/.test(w) ? "fog" : /cloud/.test(w) ? "cloudy" : /real|live/.test(w) ? "auto" : "clear";
    return { kind: "weather", to };
  }
  const world = /\b(take me to|go to|show|put me in|switch to)\b.*\b(space|the ocean|ocean|under ?water)\b/.exec(t);
  if (world && /\b(world|background|behind)\b/.test(t)) return { kind: "world", to: /space/.test(world[2]) ? "space" : "ocean" };
  if (/\b(normal|default|usual|my course'?s?) (background|world)\b/.test(t)) return { kind: "world", to: "auto" };

  // Music and focus
  const mood = /\b(calm|focus|dawn|morning|night|sleepy|joy|happy|lively)\b.*\bmusic\b|\bmusic\b.*\b(calm|focus|dawn|morning|night|joy|happy|lively)\b/.exec(t);
  if (mood && /\b(play|start|put on|turn on|switch|change)\b/.test(t)) {
    const w = mood[1] ?? mood[2];
    return { kind: "music", on: true, mood: /focus/.test(w) ? "focus" : /(dawn|morning)/.test(w) ? "dawn" : /(night|sleepy)/.test(w) ? "night" : /(joy|happy|lively)/.test(w) ? "joy" : "calm" };
  }
  if (/\b(play|start|turn on)\b.*\b(music|calm sounds?|ambient)\b/.test(t)) return { kind: "music", on: true };
  if (/\b(stop|pause|turn off)\b.*\b(music|sounds?|ambient)\b/.test(t)) return { kind: "music", on: false };
  const focus = /\b(start|begin)?\s*(a )?focus( timer| session)?( for)? ?(\d+)?/.exec(t);
  if (/\bfocus\b/.test(t) && !/\bstop\b/.test(t) && focus) return { kind: "focus", minutes: Math.max(1, Math.min(120, Number(focus[5] ?? 25))) };
  if (/\bstop\b.*\b(focus|timer)\b/.test(t)) return { kind: "stop-focus" };

  // Interface language
  const lang = /\b(change|set|switch)\b.*\blanguage\b.*\bto ([a-z]+)/.exec(t) ?? /\b(speak|use) ([a-z]+)( language)?$/.exec(t);
  if (lang) {
    const name = lang[2];
    const l = APP_LANGUAGES.find((x) => x.english.toLowerCase() === name || x.code === name);
    if (l) return { kind: "language", code: l.code, name: l.english };
  }

  // Courses
  const ct = t.replace(/\s+course$/, "");
  const course = /\b(?:switch|change|start|open|go|move|take me|begin)\b(?: to)?(?: the)? ([a-z& ]+)$/.exec(ct) ?? /\b(?:learn|study) ([a-z& ]+)$/.exec(ct);
  if (course && (/\b(course|switch|change|learn|study|start|begin)\b/.test(t))) {
    const words = course[1].trim();
    const id = COURSE_WORDS[words] ?? COURSE_WORDS[words.split(" ")[0]] ?? words;
    const c = courses.find((x) => x.live && (x.id === id || x.name.toLowerCase() === id || x.name.toLowerCase().startsWith(id.split(" ")[0])));
    if (c) return { kind: "course", id: c.id, name: c.name };
  }

  // Going somewhere in the app
  if (/\b(go to|open|show( me)?|take me to|navigate to|bring up|launch)\b/.test(t)) {
    const where = PLACES.find((p) => p.words.test(t));
    if (where) return { kind: "go", href: where.href, label: where.label };
    const c = courses.find((x) => x.live && t.includes(x.name.toLowerCase().split(" ")[0]));
    if (c) return { kind: "course", id: c.id, name: c.name };
  }

  // Anything else is a question
  const topic = /^(what|who|where) (is|are|was|were) (an? |the )?(.+)$/.exec(t)?.[4] ?? /^(tell me about|explain|define|teach me about|teach me) (an? |the )?(.+)$/.exec(t)?.[3];
  return { kind: "ask", question: raw.replace(/^\s*(hey\s+)?(wis|wisdawn)\b[\s,]*/i, "").trim(), topic: topic?.trim() };
}

export function formatTime(now: Date, zone?: string, locale = "en-GB") {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: locale.startsWith("en"), timeZone: zone }).format(now);
}
export function formatDate(now: Date, locale = "en-GB") {
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
}

export const WIS_HELP =
  "I can take you anywhere in Wisdawn (\"open the study desk\"), switch your course (\"switch to French\"), change the time of day (\"make it night\") or the weather (\"make it snow\"), turn things on and off (\"turn off sound effects\", \"larger text on\"), change the volume (\"turn the volume down\", \"mute\", \"volume 50\"), put you in space or under the ocean, tell you the time anywhere and the date, play calm music, start a focus timer, change the app language, see what's on your screen, and answer questions about almost anything.";

import type { Level, LevelId, LessonRef, Skill, Unit } from "./types";

/**
 * SAMPLE DATA for Phase 01 screens.
 * The level outcomes are written in our own words from the CEFR global scale.
 * The full syllabus and lesson content arrive in Phase 04.
 */

export const levels: Level[] = [
  {
    id: "pre-a1",
    code: "Pre-A1",
    name: "Foundations",
    summary: "For complete beginners. Start with the alphabet and the sounds letters make.",
    outcomes: [
      "Recognise, name and write all 26 letters in capital and small form",
      "Link letters to their sounds and blend sounds into short words",
      "Read, say and spell around 300 everyday words",
      "Greet people and answer very simple questions about yourself",
    ],
    plannedUnits: 8,
    status: "current",
    progress: 18,
  },
  {
    id: "a1",
    code: "A1",
    name: "Beginner",
    summary: "Introduce yourself and handle simple, slow, everyday exchanges.",
    outcomes: [
      "Introduce yourself and others, and ask and answer personal questions",
      "Understand familiar words and very basic phrases spoken slowly and clearly",
      "Fill in simple forms and write short messages",
      "Use the present simple, present continuous, articles and basic prepositions",
    ],
    plannedUnits: 12,
    status: "locked",
    progress: 0,
  },
  {
    id: "a2",
    code: "A2",
    name: "Elementary",
    summary: "Manage routine tasks: shopping, directions, work basics and your background.",
    outcomes: [
      "Communicate in routine tasks that need a simple, direct exchange",
      "Describe your background, your surroundings and immediate needs",
      "Read short, simple texts such as notices, menus and timetables",
      "Use the past simple, comparatives, future forms and common modal verbs",
    ],
    plannedUnits: 12,
    status: "locked",
    progress: 0,
  },
  {
    id: "b1",
    code: "B1",
    name: "Intermediate",
    summary: "Travel, describe experiences and plans, and explain your opinions.",
    outcomes: [
      "Deal with most situations that come up while travelling",
      "Describe experiences, events, hopes and ambitions",
      "Give short reasons and explanations for opinions and plans",
      "Use the present perfect, conditionals, the passive and reported speech",
    ],
    plannedUnits: 14,
    status: "locked",
    progress: 0,
  },
  {
    id: "b2",
    code: "B2",
    name: "Upper intermediate",
    summary: "Speak fluently with native speakers and follow complex topics in your field.",
    outcomes: [
      "Understand the main ideas of complex texts, including technical discussion in your field",
      "Interact with a degree of fluency that makes regular conversation comfortable",
      "Write clear, detailed text and explain a viewpoint with advantages and disadvantages",
      "Control a wide range of structures, including mixed conditionals and advanced clauses",
    ],
    plannedUnits: 14,
    status: "locked",
    progress: 0,
  },
  {
    id: "c1",
    code: "C1",
    name: "Advanced",
    summary: "Use English flexibly at university, at work and in social life.",
    outcomes: [
      "Understand long, demanding texts and recognise implicit meaning",
      "Express ideas fluently and spontaneously without obvious searching for words",
      "Use language flexibly for social, academic and professional purposes",
      "Produce clear, well-structured, detailed writing on complex subjects",
    ],
    plannedUnits: 12,
    status: "locked",
    progress: 0,
  },
  {
    id: "c2",
    code: "C2",
    name: "Proficient",
    summary: "Understand almost everything and express yourself with precision.",
    outcomes: [
      "Understand with ease virtually everything you hear or read",
      "Summarise information from different spoken and written sources coherently",
      "Express yourself spontaneously, fluently and precisely",
      "Distinguish finer shades of meaning, even in complex situations",
    ],
    plannedUnits: 10,
    status: "locked",
    progress: 0,
  },
];

export const levelColor: Record<LevelId, string> = {
  "pre-a1": "var(--lv-pre)",
  a1: "var(--lv-a1)",
  a2: "var(--lv-a2)",
  b1: "var(--lv-b1)",
  b2: "var(--lv-b2)",
  c1: "var(--lv-c1)",
  c2: "var(--lv-c2)",
};

export const skillMeta: Record<Skill, { label: string; color: string }> = {
  vocabulary: { label: "Vocabulary", color: "var(--sk-vocabulary)" },
  grammar: { label: "Grammar", color: "var(--sk-grammar)" },
  spelling: { label: "Spelling", color: "var(--sk-spelling)" },
  reading: { label: "Reading", color: "var(--sk-reading)" },
  listening: { label: "Listening", color: "var(--sk-listening)" },
  pronunciation: { label: "Pronunciation", color: "var(--sk-pronunciation)" },
  speaking: { label: "Speaking", color: "var(--sk-speaking)" },
  writing: { label: "Writing", color: "var(--sk-writing)" },
};

let n = 0;
function l(
  title: string,
  status: LessonRef["status"],
  skills: Skill[],
  kind: LessonRef["kind"] = "lesson",
  minutes = 6,
): LessonRef {
  n += 1;
  const xp = kind === "exam" ? 40 : kind === "mastery" ? 30 : kind === "story" ? 20 : 15;
  return { id: `l${n}`, title, kind, skills, minutes, xp, status };
}

export const DEMO_LESSON_ID = "short-vowels-a-e";

export const units: Unit[] = [
  {
    id: "pre-a1-u1",
    levelId: "pre-a1",
    number: 1,
    title: "Meet the alphabet",
    summary: "All 26 letters, their names, and their capital and small forms.",
    covers: ["The English alphabet", "Letter names", "Uppercase and lowercase", "Vowels and consonants"],
    status: "done",
    progress: 100,
    milestone: "Alphabet badge",
    chapters: [
      {
        id: "c1",
        title: "Letters and their names",
        lessons: [
          l("Welcome to English", "done", ["listening"], "lesson", 4),
          l("Letters A to E", "done", ["vocabulary", "pronunciation"]),
          l("Letters F to J", "done", ["vocabulary", "pronunciation"]),
          l("Letters K to O", "done", ["vocabulary", "pronunciation"]),
          l("Letters P to T", "done", ["vocabulary", "pronunciation"]),
          l("Letters U to Z", "done", ["vocabulary", "pronunciation"]),
        ],
      },
      {
        id: "c2",
        title: "Capital and small letters",
        lessons: [
          l("Uppercase and lowercase", "done", ["reading", "writing"]),
          l("Match the pairs", "done", ["reading"], "practice"),
        ],
      },
      {
        id: "c3",
        title: "Vowels and consonants",
        lessons: [
          l("The five vowel letters", "done", ["pronunciation"]),
          l("Consonant letters", "done", ["pronunciation"]),
          l("Alphabet mastery challenge", "done", ["spelling", "listening"], "mastery", 8),
          l("Unit 1 exam", "done", ["spelling", "listening", "reading"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u2",
    levelId: "pre-a1",
    number: 2,
    title: "Letter sounds",
    summary: "The sounds letters make, so you can start reading words aloud.",
    covers: ["Letter names vs sounds", "Phonemic awareness", "Short vowels", "Long vowels", "Consonant sounds"],
    status: "current",
    progress: 40,
    milestone: "First 50 sounds heard",
    chapters: [
      {
        id: "c4",
        title: "Sounds, not names",
        lessons: [
          l("A letter's name and its sound", "done", ["pronunciation", "listening"]),
          l("Hear the first sound", "done", ["listening"]),
        ],
      },
      {
        id: "c5",
        title: "Short vowels",
        lessons: [
          { ...l("Short vowels: a and e", "current", ["pronunciation", "spelling", "listening"], "lesson", 8), id: DEMO_LESSON_ID },
          l("Short vowels: i, o and u", "open", ["pronunciation", "spelling"]),
          l("Short vowel practice", "locked", ["listening", "spelling"], "practice"),
        ],
      },
      {
        id: "c6",
        title: "Long vowels",
        lessons: [
          l("Long vowels say their name", "locked", ["pronunciation"]),
          l("Silent e at the end", "locked", ["spelling", "reading"]),
          l("A story: Pat and Pete", "locked", ["reading", "listening"], "story", 5),
        ],
      },
      {
        id: "c7",
        title: "Consonant sounds",
        lessons: [
          l("Consonants with one sound", "locked", ["pronunciation"]),
          l("Hard and soft c and g", "locked", ["pronunciation", "spelling"]),
          l("Sounds mastery challenge", "locked", ["listening", "pronunciation"], "mastery", 8),
          l("Unit 2 exam", "locked", ["listening", "spelling", "reading"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u3",
    levelId: "pre-a1",
    number: 3,
    title: "Letters that team up",
    summary: "Digraphs, blends and silent letters: when letters work together.",
    covers: ["Digraphs: sh, ch, th, wh, ph, ck", "Consonant blends", "Silent letters"],
    status: "locked",
    progress: 0,
    milestone: "Phonics badge",
    chapters: [
      {
        id: "c8",
        title: "Two letters, one sound",
        lessons: [
          l("sh and ch", "locked", ["pronunciation", "spelling"]),
          l("The two th sounds", "locked", ["pronunciation"]),
          l("wh, ph and ck", "locked", ["spelling"]),
        ],
      },
      {
        id: "c9",
        title: "Blends and silent letters",
        lessons: [
          l("Blends at the start: bl, cr, st", "locked", ["pronunciation", "reading"]),
          l("Blends at the end: nd, st, mp", "locked", ["pronunciation", "spelling"]),
          l("Silent letters: kn, wr, mb", "locked", ["spelling"]),
          l("Unit 3 exam", "locked", ["listening", "spelling"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u4",
    levelId: "pre-a1",
    number: 4,
    title: "Syllables and stress",
    summary: "Break words into beats, find the strong beat, and blend sounds smoothly.",
    covers: ["Syllables", "Word stress", "Sound blending", "Word formation"],
    status: "locked",
    progress: 0,
    milestone: "Rhythm badge",
    chapters: [
      {
        id: "c10",
        title: "Beats in words",
        lessons: [
          l("Counting syllables", "locked", ["pronunciation", "listening"]),
          l("Find the strong beat", "locked", ["pronunciation"]),
          l("Blend sounds into words", "locked", ["reading", "pronunciation"]),
          l("Unit 4 exam", "locked", ["pronunciation", "reading"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u5",
    levelId: "pre-a1",
    number: 5,
    title: "First words",
    summary: "Numbers, colours, shapes and things around you.",
    covers: ["Numbers 1–100", "Colours", "Shapes", "Common objects", "Spelling patterns"],
    status: "locked",
    progress: 0,
    milestone: "First 100 words",
    chapters: [
      {
        id: "c11",
        title: "Everyday words",
        lessons: [
          l("Numbers 1 to 20", "locked", ["vocabulary", "listening"]),
          l("Colours", "locked", ["vocabulary"]),
          l("Shapes", "locked", ["vocabulary"]),
          l("Things in a room", "locked", ["vocabulary", "spelling"]),
          l("Unit 5 exam", "locked", ["vocabulary", "spelling"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u6",
    levelId: "pre-a1",
    number: 6,
    title: "People and actions",
    summary: "Your family and the things you do every day.",
    covers: ["Family words", "Everyday actions"],
    status: "locked",
    progress: 0,
    milestone: "Family album",
    chapters: [
      {
        id: "c12",
        title: "Family and actions",
        lessons: [
          l("My family", "locked", ["vocabulary"]),
          l("Things I do every day", "locked", ["vocabulary", "speaking"]),
          l("Unit 6 exam", "locked", ["vocabulary", "listening"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u7",
    levelId: "pre-a1",
    number: 7,
    title: "Hello, English",
    summary: "Greetings, simple questions and your first full sentences.",
    covers: ["Greetings", "Basic questions", "Basic sentences"],
    status: "locked",
    progress: 0,
    milestone: "First conversation",
    chapters: [
      {
        id: "c13",
        title: "Say hello",
        lessons: [
          l("Hello and goodbye", "locked", ["speaking", "listening"]),
          l("What's your name?", "locked", ["speaking"]),
          l("I am, you are", "locked", ["grammar"]),
          l("Unit 7 exam", "locked", ["speaking", "grammar"], "exam", 12),
        ],
      },
    ],
  },
  {
    id: "pre-a1-u8",
    levelId: "pre-a1",
    number: 8,
    title: "First reading and writing",
    summary: "Read short texts, write simple sentences, and take the Pre-A1 test.",
    covers: ["Basic reading", "Basic writing", "Listening recognition", "Speaking foundations"],
    status: "locked",
    progress: 0,
    milestone: "Pre-A1 certificate",
    chapters: [
      {
        id: "c14",
        title: "Putting it together",
        lessons: [
          l("Read a short note", "locked", ["reading"]),
          l("Write about you", "locked", ["writing"]),
          l("Pre-A1 final assessment", "locked", ["listening", "reading", "writing", "speaking"], "exam", 25),
        ],
      },
    ],
  },
];

export function getUnit(id: string) {
  return units.find((u) => u.id === id);
}

export function allLessons() {
  return units.flatMap((u) => u.chapters.flatMap((c) => c.lessons.map((lesson) => ({ ...lesson, unit: u }))));
}

export const currentUnit = units[1];

import type { Level, LevelId, LessonKind, LessonRef, Skill, Unit } from "./types";

/**
 * The Wisdawn English course: Pre-A1 to C2, British English, organised by the CEFR.
 * Structure follows the English Mastery master course specification (sections 4 to 8).
 * The specification stops in B2 Unit 2; the rest of B2, C1 and C2 is designed on the same
 * pattern from the CEFR descriptors. Level outcomes are our own wording of the CEFR global scale.
 * App results are an estimated learning level, not an official CEFR result.
 */

export const levels: Level[] = [
  {
    id: "pre-a1",
    code: "Pre-A1",
    name: "Foundations",
    summary: "For complete beginners. Letters, sounds, first words and your first sentences.",
    outcomes: [
      "Recognise, name and write all 26 letters, capital and small",
      "Hear and say the sounds of English and blend them into words",
      "Understand and use a few hundred everyday words",
      "Introduce yourself in simple sentences and follow basic instructions",
    ],
    completionTask: "Introduce yourself in a few simple sentences, identify familiar objects, follow basic instructions, and show you can recognise English sounds and words.",
    grammar: ["I am / you are", "My name is…", "This is… / It is…", "I have…", "I like…", "I can…", "Yes/no questions and short answers", "What, where and who"],
    vocabulary: ["Alphabet and classroom words", "Numbers 1–20", "Colours and shapes", "Days and months", "Family", "Body", "Food and drink", "Animals", "Things at home and in class"],
    pronunciation: ["Letter names vs letter sounds", "Short and long vowels", "Consonant sounds and digraphs", "Blends and silent letters", "Syllables and word stress"],
    plannedUnits: 6,
    status: "current",
    progress: 0,
    ready: true,
  },
  {
    id: "a1",
    code: "A1",
    name: "Beginner",
    summary: "Basic everyday communication: yourself, people, routines, places, food and the past.",
    outcomes: [
      "Introduce yourself and others, and ask and answer personal questions",
      "Talk about your daily routine, family, home town and what you like",
      "Order food, shop, ask for directions and make simple requests politely",
      "Use be, the present simple and continuous, can, there is/are and the past of be and common verbs",
    ],
    completionTask: "Hold a basic conversation, describe your daily life, ask and answer familiar questions, and write a short personal description.",
    grammar: ["Verb to be", "Possessive adjectives and 's", "Have/has", "Present simple and do/does", "Adverbs of frequency", "There is/are", "Prepositions of place", "Imperatives", "Countable/uncountable, some/any", "Present continuous", "Can/can't/could", "Was/were and the past simple"],
    vocabulary: ["Countries and jobs", "Family and appearance", "Time and routines", "Places in town", "Food, drink and prices", "Action verbs", "Past-time expressions"],
    pronunciation: ["Contractions", "Third-person -s", "Sentence stress in questions", "-ed endings"],
    plannedUnits: 9,
    status: "locked",
    progress: 0,
    ready: true,
  },
  {
    id: "a2",
    code: "A2",
    name: "Elementary",
    summary: "Handle common everyday situations on your own: past events, plans, travel and services.",
    outcomes: [
      "Describe past experiences and events in order",
      "Talk about future plans, arrangements and predictions",
      "Compare people, places and things; give advice and talk about rules",
      "Handle travel, shopping and service situations, including polite complaints",
    ],
    completionTask: "Handle everyday travel, shopping and service situations, describe experiences and plans, and write connected short texts.",
    grammar: ["Past simple in full", "Going to, will, present continuous for the future", "Comparatives and superlatives", "Must, have to, should", "Object and possessive pronouns", "Basic relative clauses", "Linking words", "Present perfect foundations"],
    vocabulary: ["Experiences", "Travel and accommodation", "Health and lifestyle", "Describing people and things", "Phone language"],
    pronunciation: ["Weak forms", "Intonation in questions", "Linking sounds"],
    plannedUnits: 9,
    status: "locked",
    progress: 0,
  },
  {
    id: "b1",
    code: "B1",
    name: "Intermediate",
    summary: "Functional independence in familiar social, study and work situations.",
    outcomes: [
      "Take part in extended conversations and discussions on familiar topics",
      "Explain opinions, problems and plans with reasons",
      "Understand the main points of clear standard speech and writing",
      "Write connected texts: emails, narratives, opinion paragraphs and short reports",
    ],
    completionTask: "Take part in extended conversations, explain opinions, understand the main points of clear standard speech, and produce connected written texts.",
    grammar: ["Narrative tenses", "Present perfect continuous", "Future forms", "Zero, first and second conditionals", "Modal verbs of obligation and certainty", "Passive voice foundations", "Reported speech foundations", "Gerunds and infinitives"],
    vocabulary: ["Collocations", "Phrasal verbs", "Word formation", "Idiomatic expressions"],
    pronunciation: ["Connected speech", "Stress for meaning", "Intonation for attitude"],
    plannedUnits: 10,
    status: "locked",
    progress: 0,
  },
  {
    id: "b2",
    code: "B2",
    name: "Upper intermediate",
    summary: "Confident, fluent communication in complex everyday, academic and professional situations.",
    outcomes: [
      "Understand the main ideas of complex texts, including discussion in your field",
      "Interact with a degree of fluency that makes conversation with native speakers comfortable",
      "Write clear, detailed texts and argue a point of view",
      "Control advanced tenses, conditionals, the passive and reported speech",
    ],
    completionTask: "Argue a point of view in a discussion, give a structured presentation, and write a clear essay or report on a complex topic.",
    grammar: ["Perfect and continuous aspects", "Future perfect", "Third and mixed conditionals, wish and if only", "Passive and causative", "Reported speech in depth", "Relative and participle clauses", "Modals of deduction in the past"],
    vocabulary: ["Academic and professional vocabulary", "Collocations and idioms", "Register"],
    pronunciation: ["Contrastive stress", "Chunking and pausing"],
    plannedUnits: 10,
    status: "locked",
    progress: 0,
  },
  {
    id: "c1",
    code: "C1",
    name: "Advanced",
    summary: "Use English flexibly and effectively at university, at work and in social life.",
    outcomes: [
      "Understand long, demanding texts and recognise implicit meaning",
      "Express ideas fluently and spontaneously without obvious searching for words",
      "Use language flexibly for social, academic and professional purposes",
      "Produce clear, well-structured, detailed writing on complex subjects",
    ],
    completionTask: "Lead a discussion, deliver a persuasive presentation, and write a well-structured academic or professional text on a complex subject.",
    grammar: ["Inversion and cleft sentences", "Advanced hypothesis", "Nominalisation", "Ellipsis and substitution", "Discourse markers and cohesion"],
    vocabulary: ["Hedging and stance", "Idiomatic and figurative language", "Formal and informal register"],
    pronunciation: ["Intonation for emphasis and attitude", "Connected speech at speed"],
    plannedUnits: 9,
    status: "locked",
    progress: 0,
  },
  {
    id: "c2",
    code: "C2",
    name: "Proficient",
    summary: "Understand virtually everything and express yourself with precision and nuance.",
    outcomes: [
      "Understand with ease virtually everything you hear or read",
      "Summarise and reconstruct arguments from different sources coherently",
      "Express yourself spontaneously, fluently and precisely",
      "Distinguish finer shades of meaning, even in complex situations",
    ],
    completionTask: "Mediate between viewpoints, deliver an expert talk, and produce precise, stylistically appropriate writing for demanding audiences.",
    grammar: ["Full stylistic control", "Precision and nuance", "Rhetorical structures"],
    vocabulary: ["Low-frequency and specialist vocabulary", "Connotation and nuance", "Wordplay and humour"],
    pronunciation: ["Varieties of English", "Prosody for rhetoric"],
    plannedUnits: 8,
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

/* Builders ------------------------------------------------------------------ */

const slug = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Spec = { title: string; kind: LessonKind; skills: Skill[]; minutes: number };

/** A lesson in the syllabus. Kind is read from the title: "Task:", "Reading:", "Listening:", "Dialogue:", "Story:". */
function L(title: string, skills: Skill[] = ["vocabulary"], kindOverride?: LessonKind, minutes?: number): Spec {
  const kind: LessonKind =
    kindOverride ??
    (/^Task:/.test(title) ? "task" : /^(Reading|Listening|Dialogue|Story):/.test(title) ? "story" : /test$|assessment$/.test(title) ? "exam" : "lesson");
  const mins = minutes ?? (kind === "exam" ? 12 : kind === "task" ? 10 : kind === "mastery" ? 8 : 7);
  return { title, kind, skills, minutes: mins };
}

const xpFor = (k: LessonKind) => (k === "exam" ? 40 : k === "mastery" ? 30 : k === "task" ? 25 : k === "story" ? 20 : 15);

function unit(levelId: LevelId, number: number, title: string, summary: string, covers: string[], milestone: string, chapters: [string, Spec[]][], ready = false): Unit {
  const prefix = `${levelId}-u${number}`;
  return {
    id: prefix,
    levelId,
    number,
    title,
    summary,
    covers,
    milestone,
    ready,
    status: "locked",
    progress: 0,
    chapters: chapters.map(([ct, specs], ci) => ({
      id: `${prefix}-c${ci + 1}`,
      title: ct,
      lessons: specs.map((sp) => ({ id: `${prefix}-${slug(sp.title)}`, title: sp.title, kind: sp.kind, skills: sp.skills, minutes: sp.minutes, xp: xpFor(sp.kind), status: "locked" as const })),
    })),
  };
}

/** Units for levels still being written: lesson list plus the unit test. */
function outline(levelId: LevelId, number: number, title: string, covers: string[], lessons: string[], summary?: string): Unit {
  return unit(levelId, number, title, summary ?? covers.slice(0, 3).join(", "), covers, `Unit ${number} complete`, [
    ["Lessons", lessons.map((t) => L(t, /^Task:/.test(t) ? ["speaking", "writing"] : /^Reading:/.test(t) ? ["reading"] : /^Listening:/.test(t) ? ["listening"] : ["grammar", "vocabulary"]))],
    ["Check", [L(`Unit ${number} test`, ["grammar", "vocabulary", "listening", "reading"])]],
  ]);
}

/* Pre-A1 -------------------------------------------------------------------- */

const P = "pre-a1" as const;
const preA1: Unit[] = [
  unit(P, 1, "Discovering English", "What English is, the 26 letters, capital and small letters, alphabet order and classroom words.", ["What English is", "The alphabet and letter names", "Capital and small letters", "Alphabetical order", "Classroom instructions"], "Alphabet badge", [
    ["Hello, English", [L("Welcome to English", ["listening"], "lesson", 4)]],
    ["The alphabet", [L("Letters A to E", ["vocabulary", "pronunciation"]), L("Letters F to J", ["vocabulary", "pronunciation"]), L("Letters K to O", ["vocabulary", "pronunciation"]), L("Letters P to T", ["vocabulary", "pronunciation"]), L("Letters U to Z", ["vocabulary", "pronunciation"])]],
    ["Reading letters", [L("Uppercase and lowercase", ["reading", "writing"]), L("Match the pairs", ["reading"], "practice"), L("Alphabet order", ["reading", "spelling"]), L("The five vowel letters", ["pronunciation"]), L("Consonant letters", ["pronunciation"])]],
    ["In class", [L("Classroom instructions", ["listening", "vocabulary"])]],
    ["Check", [L("Unit 1 test", ["spelling", "listening", "reading"])]],
  ], true),
  unit(P, 2, "English sounds", "The sounds letters make, how to hear them and how to blend them into words.", ["Letter names and letter sounds", "Short and long vowels", "Consonant sounds", "Beginning and ending sounds", "Blending and syllables"], "Sound detective", [
    ["Sounds, not names", [L("A letter's name and its sound", ["pronunciation", "listening"]), L("Hear the first sound", ["listening"]), L("Hear the last sound", ["listening"])]],
    ["Vowel sounds", [L("Short vowels: a and e", ["pronunciation", "spelling", "listening"], "lesson", 8), L("Short vowels: i, o and u", ["pronunciation", "spelling"]), L("Short vowel practice", ["listening", "spelling"], "practice"), L("Long vowels say their name", ["pronunciation"]), L("Silent e at the end", ["spelling", "reading"])]],
    ["Consonant sounds", [L("Consonants with one sound", ["pronunciation"]), L("Hard and soft c and g", ["pronunciation", "spelling"]), L("sh and ch", ["pronunciation", "spelling"]), L("The two th sounds", ["pronunciation"]), L("wh, ph and ck", ["spelling"])]],
    ["Putting sounds together", [L("Blends at the start: bl, cr, st", ["pronunciation", "reading"]), L("Blends at the end: nd, st, mp", ["pronunciation", "spelling"]), L("Silent letters: kn, wr, mb", ["spelling"]), L("Blend sounds into words", ["reading", "pronunciation"]), L("Counting syllables", ["pronunciation", "listening"]), L("Find the strong beat", ["pronunciation"]), L("Story: Pat and Pete", ["reading", "listening"], "story", 5)]],
    ["Check", [L("Sounds mastery challenge", ["listening", "pronunciation"], "mastery"), L("Unit 2 test", ["listening", "spelling", "reading"])]],
  ], true),
  unit(P, 3, "First words", "Everyday words: numbers, colours, days, months, family, body, food, animals and things around you.", ["Numbers", "Colours", "Days and months", "Family and body", "Food and animals", "Objects at home and in class"], "First 200 words", [
    ["Numbers and colours", [L("Numbers 1 to 20", ["vocabulary", "listening"]), L("Colours"), L("Shapes")]],
    ["Time words", [L("Days of the week", ["vocabulary", "spelling"]), L("Months of the year", ["vocabulary", "spelling"])]],
    ["People", [L("My family"), L("My body", ["vocabulary", "listening"])]],
    ["Things around you", [L("Things in a room", ["vocabulary", "spelling"]), L("In the classroom"), L("Food and drink"), L("Animals", ["vocabulary", "listening"])]],
    ["Check", [L("Unit 3 test", ["vocabulary", "spelling", "listening"])]],
  ], true),
  unit(P, 4, "First sentences", "Build simple sentences: I am, my name is, this is, it is, I have, I like, I can, and ask simple questions.", ["I am / you are", "My name is… / This is…", "It is…", "I have… / I like… / I can…", "Yes and no", "Basic questions and answers"], "First sentences", [
    ["Talking about you", [L("I am, you are", ["grammar"]), L("My name is and this is", ["grammar", "speaking"]), L("It is", ["grammar"])]],
    ["Have, like, can", [L("I have", ["grammar", "vocabulary"]), L("I like", ["grammar", "speaking"]), L("I can", ["grammar", "speaking"])]],
    ["Questions", [L("Yes and no", ["grammar", "listening"]), L("What, where and who", ["grammar", "speaking"])]],
    ["Check", [L("Unit 4 test", ["grammar", "reading", "listening"])]],
  ], true),
  unit(P, 5, "First communication", "Say hello, introduce yourself, ask questions and say what you need.", ["Greetings", "Introductions", "Where you live", "Asking for things", "Identifying things", "Simple needs"], "First conversation", [
    ["Meeting people", [L("Hello and goodbye", ["speaking", "listening"]), L("What's your name?", ["speaking"]), L("Where do you live?", ["speaking", "grammar"])]],
    ["Everyday needs", [L("Can I have…?", ["speaking", "vocabulary"]), L("What's this?", ["speaking", "vocabulary"]), L("I need help", ["speaking", "listening"]), L("Things I do every day", ["vocabulary", "speaking"])]],
    ["Real-world task", [L("Task: meet someone new", ["speaking", "writing"])]],
    ["Check", [L("Unit 5 test", ["speaking", "listening", "grammar"])]],
  ], true),
  unit(P, 6, "First reading and writing", "Read signs, labels, instructions and notes; copy, spell and write about yourself.", ["Signs and labels", "Simple instructions", "Short notes", "Copying and spelling", "Forms", "Simple sentences about you"], "Pre-A1 certificate", [
    ["Reading", [L("Signs and labels", ["reading"]), L("Simple instructions", ["reading"]), L("Read a short note", ["reading"])]],
    ["Writing", [L("Copy and spell", ["writing", "spelling"]), L("Fill in a form", ["writing"]), L("Write about you", ["writing"])]],
    ["Pre-A1 assessment", [L("Pre-A1 final assessment", ["listening", "reading", "writing", "speaking"], "exam", 25)]],
  ], true),
];

/* A1 ------------------------------------------------------------------------ */

const A1 = "a1" as const;
const a1: Unit[] = [
  unit(A1, 1, "Introducing yourself", "Personal information, countries, jobs, the verb be and possessive adjectives.", ["Personal information", "Countries and nationalities", "Occupations", "Personal pronouns", "Verb to be", "Possessive adjectives", "Basic questions"], "Introductions", [
    ["Who are you?", [L("Countries and nationalities"), L("Jobs", ["vocabulary", "speaking"]), L("The verb be", ["grammar"]), L("Be: questions and negatives", ["grammar"]), L("My, your, his, her", ["grammar"])]],
    ["In conversation", [L("Dialogue: At a language school", ["listening", "reading"]), L("Saying I'm, you're, he's", ["pronunciation", "speaking"])]],
    ["Real-world task", [L("Task: introduce yourself", ["speaking", "writing"])]],
    ["Check", [L("Unit 1 test", ["grammar", "vocabulary", "listening", "reading"])]],
  ], true),
  unit(A1, 2, "People and family", "Family, appearance and personality; have and has, possessive 's and adjectives.", ["Family vocabulary", "Describing appearance", "Personality", "Have and has", "Possessive 's", "Adjectives and word order"], "Family portrait", [
    ["People", [L("Family members"), L("What people look like"), L("Personality words")]],
    ["Grammar", [L("Have and has", ["grammar"]), L("Possessive 's", ["grammar"]), L("Adjectives before nouns", ["grammar"])]],
    ["Reading and writing", [L("Reading: Meet the Khans", ["reading"]), L("Task: describe someone you know", ["writing", "speaking"])]],
    ["Check", [L("Unit 2 test", ["grammar", "vocabulary", "reading"])]],
  ], true),
  unit(A1, 3, "Daily life", "Time, routines and the present simple with do, does, don't and frequency adverbs.", ["Daily routines", "Telling the time", "Present simple", "Third-person -s", "Do and does", "Negatives", "Frequency adverbs"], "Daily routine", [
    ["Time and routines", [L("Telling the time", ["vocabulary", "listening"]), L("Daily routines")]],
    ["Present simple", [L("Present simple: I, you, we, they", ["grammar"]), L("Present simple: he, she, it", ["grammar", "pronunciation"]), L("Questions with do and does", ["grammar"]), L("Don't and doesn't", ["grammar"]), L("Always, usually, never", ["grammar"])]],
    ["Listening and task", [L("Listening: A day in London", ["listening"]), L("Task: describe your day", ["writing", "speaking"])]],
    ["Check", [L("Unit 3 test", ["grammar", "vocabulary", "listening"])]],
  ], true),
  unit(A1, 4, "Places and directions", "Places in town, prepositions, there is and there are, and giving directions.", ["Places in town", "Prepositions of place", "There is / there are", "Imperatives", "Asking where something is"], "Town guide", [
    ["Around town", [L("Places in town"), L("In, on, under, next to", ["grammar"]), L("There is and there are", ["grammar"])]],
    ["Directions", [L("Turn left, go straight on", ["grammar", "listening"]), L("Dialogue: Excuse me, where's the station?", ["listening", "speaking"])]],
    ["Real-world task", [L("Task: give directions", ["speaking", "writing"])]],
    ["Check", [L("Unit 4 test", ["grammar", "vocabulary", "listening"])]],
  ], true),
  unit(A1, 5, "Food and shopping", "Food and drink, prices, countable and uncountable nouns, some and any, polite requests.", ["Food and drinks", "Shopping and prices", "Countable and uncountable", "Some and any", "Quantifiers", "Polite requests"], "Market day", [
    ["Food and money", [L("Food and drink at A1"), L("Prices and money", ["vocabulary", "listening"])]],
    ["Grammar", [L("Countable and uncountable", ["grammar"]), L("Some and any", ["grammar"]), L("How much and how many", ["grammar"])]],
    ["At the café", [L("I'd like and could I have", ["speaking", "grammar"]), L("Dialogue: At a café", ["listening", "speaking"]), L("Task: order in a café", ["speaking", "writing"])]],
    ["Check", [L("Unit 5 test", ["grammar", "vocabulary", "listening"])]],
  ], true),
  unit(A1, 6, "Present activities", "What is happening now: the present continuous, and when to use present simple instead.", ["Present continuous", "Actions happening now", "Present simple vs continuous", "Action verbs"], "Snapshot", [
    ["Happening now", [L("Action verbs"), L("Present continuous", ["grammar"]), L("Present continuous questions", ["grammar"]), L("Simple or continuous?", ["grammar"])]],
    ["Reading and task", [L("Reading: A message from Brighton", ["reading"]), L("Task: describe a photo", ["speaking", "writing"])]],
    ["Check", [L("Unit 6 test", ["grammar", "reading"])]],
  ], true),
  unit(A1, 7, "Ability and permission", "Can and can't, asking for permission, polite requests and instructions.", ["Can and cannot", "Ability", "Permission", "Requests", "Simple instructions"], "Can-do", [
    ["Can", [L("Can and can't", ["grammar", "pronunciation"]), L("Can I…? Asking permission", ["grammar", "speaking"]), L("Could you…? Polite requests", ["grammar", "speaking"])]],
    ["In real life", [L("Dialogue: At hotel reception", ["listening", "speaking"]), L("Task: ask for help politely", ["speaking", "writing"])]],
    ["Check", [L("Unit 7 test", ["grammar", "listening"])]],
  ], true),
  unit(A1, 8, "Past foundations", "Was and were, the past simple of regular and common irregular verbs, and past-time expressions.", ["Was and were", "Past simple", "Irregular verbs", "Past-time expressions"], "Storyteller", [
    ["The past", [L("Was and were", ["grammar"]), L("Past simple: regular verbs", ["grammar", "pronunciation"]), L("Past simple: irregular verbs", ["grammar"]), L("Yesterday, last week, ago", ["grammar"])]],
    ["Reading and task", [L("Reading: My first week in London", ["reading"]), L("Task: write about last weekend", ["writing"])]],
    ["Check", [L("Unit 8 test", ["grammar", "reading"])]],
  ], true),
  unit(A1, 9, "Everyday communication", "Put it all together: introductions, food, help, routines and arrangements.", ["Making introductions", "Ordering food", "Asking for help", "Talking about routines", "Describing objects", "Making arrangements"], "A1 certificate", [
    ["Conversations", [L("Introducing other people", ["speaking"]), L("Making arrangements", ["speaking", "grammar"]), L("Dialogue: Plans for Saturday", ["listening", "speaking"])]],
    ["Real-world task", [L("Task: plan a day out", ["speaking", "writing"])]],
    ["A1 assessment", [L("A1 final assessment", ["listening", "reading", "writing", "speaking", "grammar"], "exam", 25)]],
  ], true),
];

/* A2 to C2: full syllabus; lessons are being written -------------------------- */

const a2: Unit[] = [
  outline("a2", 1, "Experiences and events", ["Past simple", "Regular and irregular verbs", "Past questions and negatives", "Sequencing events"], ["Past simple in full", "Past questions and negatives", "First, then, after that", "Reading: A weekend in Edinburgh", "Task: tell the story of a trip"]),
  outline("a2", 2, "Future plans", ["Going to", "Will", "Present continuous for arrangements", "Predictions"], ["Going to for plans", "Will for predictions and decisions", "Arrangements with the present continuous", "Listening: Weekend plans", "Task: plan a holiday"]),
  outline("a2", 3, "Describing people and things", ["Comparatives", "Superlatives", "Adverbs", "Similarities and differences"], ["Comparative adjectives", "Superlative adjectives", "Adverbs of manner", "As… as", "Task: compare two cities"]),
  outline("a2", 4, "Everyday responsibilities", ["Must and mustn't", "Have to and don't have to", "Should and shouldn't", "Rules and advice"], ["Must and mustn't", "Have to and don't have to", "Should for advice", "Reading: Rules of the house", "Task: give advice to a new colleague"]),
  outline("a2", 5, "Expanding sentence structure", ["Object pronouns", "Possessive pronouns", "Relative clauses", "Because, so, but, although"], ["Object and possessive pronouns", "Who, which and that", "Because, so, but", "Although", "Task: write a connected paragraph"]),
  outline("a2", 6, "Present perfect foundations", ["Present perfect", "Ever and never", "Just, already and yet", "Past simple vs present perfect"], ["Present perfect", "Have you ever…?", "Just, already, yet", "Past simple or present perfect?", "Task: talk about your experiences"]),
  outline("a2", 7, "Travel and services", ["Transport", "Accommodation", "Booking", "Travel problems", "Polite complaints"], ["Transport and tickets", "Booking a hotel", "Dialogue: At the station", "Making a polite complaint", "Task: book a hotel"]),
  outline("a2", 8, "Health and lifestyle", ["Health vocabulary", "Symptoms", "Advice", "Healthy routines"], ["The body and health", "At the doctor's", "Describing symptoms", "Reading: Healthy habits", "Task: give health advice"]),
  outline("a2", 9, "Communication skills", ["Telephone conversations", "Follow-up questions", "Preferences", "Agreeing and disagreeing politely"], ["On the phone", "Asking follow-up questions", "Saying what you prefer", "Agreeing and disagreeing politely", "Task: arrange a meeting by phone"]),
];

const b1: Unit[] = [
  outline("b1", 1, "Full control of past and present", ["Present simple and continuous", "Past simple and continuous", "Present perfect (continuous)", "Past perfect"], ["Present simple and continuous", "Past continuous", "Present perfect continuous", "Past perfect", "Tense contrasts", "Task: tell a memorable story"]),
  outline("b1", 2, "Future communication", ["Future forms", "Predictions", "Intentions", "Future continuous"], ["Choosing a future form", "Future continuous", "Making predictions", "Task: present a plan"]),
  outline("b1", 3, "Conditional language", ["Zero, first and second conditionals", "Unless and provided"], ["Zero and first conditional", "Second conditional", "Unless and provided that", "Task: discuss what you would do"]),
  outline("b1", 4, "Modal verbs", ["Obligation", "Possibility", "Degrees of certainty"], ["Must, have to, needn't", "Could, might, may", "Degrees of certainty", "Task: solve a problem together"]),
  outline("b1", 5, "More complex grammar", ["Passive voice", "Reported speech", "Relative clauses", "Gerunds and infinitives", "Articles"], ["The passive", "Reported speech", "Defining relative clauses", "Gerund or infinitive?", "Articles in detail"]),
  outline("b1", 6, "Vocabulary development", ["Collocations", "Phrasal verbs", "Word families", "Prefixes and suffixes", "Idioms"], ["Collocations", "Phrasal verbs", "Word families", "Prefixes and suffixes", "Everyday idioms"]),
  outline("b1", 7, "Reading and listening", ["News", "Interviews", "Presentations", "Inference", "Speaker intention"], ["Reading: A news report", "Listening: An interview", "Main ideas and details", "Reading between the lines", "Listening: A short talk"]),
  outline("b1", 8, "Speaking", ["Opinions", "Arguments", "Stories", "Discussions"], ["Giving and supporting opinions", "Telling a story well", "Taking part in a discussion", "Task: a group discussion"]),
  outline("b1", 9, "Writing", ["Paragraphs", "Emails", "Narratives", "Opinion paragraphs", "Reports"], ["Building a paragraph", "Informal and formal emails", "Writing a narrative", "Opinion paragraphs", "Task: write a short report"]),
  outline("b1", 10, "Real-world independence", ["Meetings", "Appointments", "Presentations", "Misunderstandings"], ["Taking part in a meeting", "Making appointments", "Handling misunderstandings", "Task: give a short presentation"]),
];

const b2: Unit[] = [
  outline("b2", 1, "Advanced tense control", ["Full tense review", "Past perfect continuous", "Future perfect (continuous)", "Narrative consistency", "Aspect and emphasis"], ["Tense review", "Past perfect continuous", "Future perfect", "Aspect for emphasis", "Task: write a narrative"]),
  outline("b2", 2, "Advanced conditional structures", ["Third conditional", "Mixed conditionals", "Wish and if only", "Alternatives to if"], ["Third conditional", "Mixed conditionals", "Wish and if only", "Provided, as long as, otherwise", "Task: discuss regrets and alternatives"]),
  outline("b2", 3, "The passive and causative", ["Passive in all tenses", "Have something done", "Impersonal passives"], ["Passive in all tenses", "Have something done", "It is said that…", "Task: describe a process"]),
  outline("b2", 4, "Reporting and paraphrase", ["Reported speech in depth", "Reporting verbs", "Paraphrasing"], ["Reported speech in depth", "Reporting verbs", "Paraphrasing ideas", "Task: summarise an interview"]),
  outline("b2", 5, "Complex sentences", ["Non-defining relative clauses", "Participle clauses", "Linking for contrast and concession"], ["Non-defining relative clauses", "Participle clauses", "Contrast and concession", "Task: write a balanced paragraph"]),
  outline("b2", 6, "Speculation and deduction", ["Modals of deduction", "Past modals", "Speculating about evidence"], ["Must, might, can't have", "Should have and could have", "Task: solve a mystery"]),
  outline("b2", 7, "Vocabulary for precision", ["Collocations", "Idioms", "Register", "Academic word list"], ["Strong collocations", "Idioms in context", "Formal and informal register", "Academic vocabulary"]),
  outline("b2", 8, "Academic and professional input", ["Long articles", "Lectures", "Podcasts", "Argument structure"], ["Reading: A long-form article", "Listening: A lecture", "Following an argument", "Note-taking"]),
  outline("b2", 9, "Discussion and presentation", ["Debating", "Negotiating", "Presenting"], ["Debating a point", "Negotiating", "Structuring a presentation", "Task: give a presentation"]),
  outline("b2", 10, "Writing with purpose", ["Essays", "Reports", "Formal letters", "Reviews"], ["Opinion essays", "Reports", "Formal letters", "Reviews", "Task: write an essay"]),
];

const c1: Unit[] = [
  outline("c1", 1, "Emphasis and structure", ["Inversion", "Cleft sentences", "Fronting"], ["Inversion for emphasis", "Cleft sentences", "Fronting and focus", "Task: rewrite for impact"]),
  outline("c1", 2, "Advanced hypothesis", ["Unreal past", "Hypothetical meaning", "Subjunctive"], ["Unreal past and hypothesis", "The subjunctive", "Task: argue a hypothetical case"]),
  outline("c1", 3, "Academic style", ["Nominalisation", "Hedging", "Impersonal style"], ["Nominalisation", "Hedging and stance", "Impersonal structures", "Task: write an abstract"]),
  outline("c1", 4, "Cohesion and discourse", ["Discourse markers", "Ellipsis and substitution", "Reference"], ["Discourse markers", "Ellipsis and substitution", "Task: improve a text's flow"]),
  outline("c1", 5, "Advanced vocabulary", ["Idiomatic language", "Figurative meaning", "Connotation"], ["Idiomatic language", "Figurative meaning", "Connotation and tone"]),
  outline("c1", 6, "Critical reading and listening", ["Implicit meaning", "Bias", "Argument evaluation"], ["Reading: An opinion column", "Listening: A panel discussion", "Spotting bias", "Evaluating arguments"]),
  outline("c1", 7, "Professional communication", ["Meetings", "Negotiation", "Persuasion"], ["Leading a meeting", "Persuasive language", "Task: negotiate a deal"]),
  outline("c1", 8, "Academic writing", ["Essays", "Summaries", "Proposals"], ["Discursive essays", "Summarising research", "Writing a proposal", "Task: write a proposal"]),
  outline("c1", 9, "Pronunciation for impact", ["Intonation", "Connected speech", "Emphatic stress"], ["Intonation and attitude", "Connected speech at speed", "Task: deliver a persuasive talk"]),
];

const c2: Unit[] = [
  outline("c2", 1, "Mastery of grammar and style", ["Stylistic choice", "Precision", "Register shifting"], ["Choosing structures for effect", "Shifting register", "Task: edit for style"]),
  outline("c2", 2, "Precision and nuance", ["Near-synonyms", "Connotation", "Collocational precision"], ["Near-synonyms", "Shades of meaning", "Precise collocations"]),
  outline("c2", 3, "Rhetoric and persuasion", ["Rhetorical devices", "Argument", "Speechwriting"], ["Rhetorical devices", "Building an argument", "Task: write a speech"]),
  outline("c2", 4, "Literature and culture", ["British literature", "Cultural reference", "Humour and irony"], ["Reading: Classic British prose", "Cultural references", "Humour and irony"]),
  outline("c2", 5, "Advanced listening", ["Accents", "Fast natural speech", "Implied meaning"], ["Listening: Accents of the British Isles", "Listening: Fast natural speech", "Understanding implication"]),
  outline("c2", 6, "Expert writing", ["Articles", "Critiques", "Editing"], ["Feature articles", "Critical reviews", "Editing your own writing", "Task: write a critique"]),
  outline("c2", 7, "Debate and mediation", ["Mediation", "Debate", "Synthesising sources"], ["Mediating between viewpoints", "Synthesising sources", "Task: chair a debate"]),
  outline("c2", 8, "Professional mastery", ["Leadership communication", "Interviews", "Public speaking"], ["Leadership communication", "High-stakes interviews", "Task: deliver an expert talk"]),
];

export const units: Unit[] = [...preA1, ...a1, ...a2, ...b1, ...b2, ...c1, ...c2];

export const DEMO_LESSON_ID = "pre-a1-u2-short-vowels-a-and-e";

export function getUnit(id: string) {
  return units.find((u) => u.id === id);
}

export function allLessons(): (LessonRef & { unit: Unit })[] {
  return units.flatMap((u) => u.chapters.flatMap((c) => c.lessons.map((lesson) => ({ ...lesson, unit: u }))));
}

export const currentUnit = units[1];

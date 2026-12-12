import { DEMO_LESSON_ID } from "./curriculum";
import { isInfo, type Exercise, type LessonContent, type LevelId } from "./types";
import { preA1, type LessonDraft } from "./content/pre-a1";
import { a1 } from "./content/a1";
import type { Draft } from "./content/builders";
import { course, type CourseLesson } from "@/lib/progress";

/**
 * The demo lesson exercises every question type the lesson player supports.
 * Phonetic symbols follow standard IPA usage in learner dictionaries.
 */
export const demoLesson: LessonContent = {
  id: DEMO_LESSON_ID,
  title: "Short vowels: a and e",
  unitId: "pre-a1-u2",
  levelId: "pre-a1",
  objective: "Hear, say and spell the short a sound in cat and the short e sound in bed.",
  exercises: [
    {
      kind: "teach",
      id: "t1",
      title: "The short a sound",
      body: "The letter a is called “ay”, but in many short words it makes a quick, open sound. Open your mouth wide and keep your tongue low.",
      sound: { symbol: "/æ/", label: "short a" },
      examples: [
        { text: "cat", ipa: "/kæt/", mark: "a" },
        { text: "map", ipa: "/mæp/", mark: "a" },
        { text: "bag", ipa: "/bæɡ/", mark: "a" },
      ],
      tip: "Short a usually comes between two consonants: c‑a‑t.",
    },
    {
      kind: "teach",
      id: "t2",
      title: "The short e sound",
      body: "The letter e is called “ee”, but in short words like bed it makes a short sound. Your mouth is a little less open than for short a.",
      sound: { symbol: "/e/", label: "short e" },
      examples: [
        { text: "bed", ipa: "/bed/", mark: "e" },
        { text: "pen", ipa: "/pen/", mark: "e" },
        { text: "red", ipa: "/red/", mark: "e" },
      ],
      tip: "American dictionaries often write this sound as /ɛ/. It is the same sound.",
    },
    {
      kind: "choice",
      id: "q1",
      instruction: "Listen, then choose the word you hear",
      prompt: "Which word did you hear?",
      audio: "bed",
      options: ["bad", "bed", "bid"],
      answer: 1,
      explanation: "You heard bed, with the short e sound /e/. Bad has short a /æ/, and bid has short i /ɪ/.",
    },
    {
      kind: "choice",
      id: "q2",
      instruction: "Choose the right answer",
      prompt: "Which word has the short a sound, like cat?",
      options: ["cake", "car", "hat"],
      answer: 2,
      explanation: "Hat has short a /æ/. In cake the a says its name /eɪ/ because of the silent e, and in car the r changes the sound to /ɑː/.",
    },
    {
      kind: "multi",
      id: "q3",
      instruction: "Select all that apply",
      prompt: "Tap every word with the short e sound, like bed.",
      options: ["pen", "me", "red", "she", "ten"],
      answers: [0, 2, 4],
      explanation: "Pen, red and ten have short e /e/. In me and she, the e is at the end of the word and says its name /iː/.",
    },
    {
      kind: "spell",
      id: "q4",
      instruction: "Listen and type the word",
      audio: "map",
      answer: "map",
      explanation: "Map is spelled m‑a‑p. Each letter gives one sound: /m/ /æ/ /p/.",
    },
    {
      kind: "blank",
      id: "q5",
      instruction: "Complete the sentence",
      before: "I sleep in my",
      after: ".",
      options: ["bad", "bed", "bat"],
      answer: "bed",
      explanation: "A bed is where you sleep. Bad means not good, and a bat is an animal or a piece of sports equipment.",
    },
    {
      kind: "arrange",
      id: "q6",
      instruction: "Put the words in order",
      prompt: "Make the sentence: the cat is on the bed.",
      tokens: ["bed.", "is", "The", "red", "cat", "the", "on"],
      answer: ["The", "cat", "is", "on", "the", "bed."],
      explanation: "English sentences usually go subject (The cat), then verb (is), then the rest (on the bed). Red is not needed here.",
    },
    {
      kind: "speak",
      id: "q8",
      instruction: "Say it out loud",
      target: "a red pen",
      ipa: "/ə red pen/",
      explanation: "Keep red and pen short and clear. The a at the start is weak and quick: /ə/.",
    },
    {
      kind: "write",
      id: "q9",
      instruction: "Write your own sentence",
      prompt: "Write a short sentence that uses at least one of these words.",
      targets: ["cat", "hat", "map", "bag", "bed", "pen", "red", "ten"],
      minWords: 3,
      model: "I have a red bag.",
      explanation: "A complete sentence starts with a capital letter, has a subject and a verb, and ends with a full stop.",
    },
  ],
};

const toExercises = (lessonId: string, items: Draft[]): Exercise[] => items.map((e, i) => ({ ...e, id: `${lessonId}-${i}` }) as Exercise);

const content: Partial<Record<LevelId, Record<string, LessonDraft>>> = { "pre-a1": preA1, a1 };

function draftFor(ref: CourseLesson): LessonDraft | null {
  if (ref.title === "Short vowels: a and e") return { objective: demoLesson.objective, items: demoLesson.exercises as unknown as Draft[], words: ["cat", "map", "bag", "bed", "pen", "red", "ten", "hat"], brief: { learn: "The short a sound in cat and the short e sound in bed.", why: "Mixing them up changes words: bad and bed, man and men.", where: "Every time you read or say words like hat, map, pen and ten." }, canDo: "hear, say and spell short a and short e" };
  return content[ref.unit.levelId]?.[ref.title] ?? null;
}

/** Evenly sample questions from a set of lessons for a mastery challenge or test. */
function sample(refs: CourseLesson[], count: number, offset: number): Exercise[] {
  const pool = refs.flatMap((r) => {
    const d = draftFor(r);
    return d ? toExercises(r.id, d.items).filter((e) => !isInfo(e) && e.kind !== "write") : [];
  });
  if (pool.length <= count) return pool;
  const step = pool.length / count;
  return Array.from({ length: count }, (_, i) => pool[Math.floor(i * step + offset) % pool.length]);
}

export function getLessonContent(id: string): LessonContent | null {
  const ref = course.find((l) => l.id === id);
  if (!ref || !ref.ready) return null;
  const base = { id, title: ref.title, unitId: ref.unit.id, levelId: ref.unit.levelId, kind: ref.kind };

  if (ref.kind === "exam" || ref.kind === "mastery") {
    const final = /final assessment$/.test(ref.title);
    const scope = course.filter((l) => (final ? l.unit.levelId === ref.unit.levelId : l.unit.id === ref.unit.id) && l.kind !== "exam" && l.kind !== "mastery");
    const questions = sample(scope, final ? 24 : ref.kind === "exam" ? 14 : 10, ref.kind === "exam" ? 1 : 0).map((e, i) => ({ ...e, id: `${id}-${i}` }));
    const level = ref.unit.levelId === "pre-a1" ? "Pre-A1" : ref.unit.levelId.toUpperCase();
    return {
      ...base,
      objective: final ? `Show everything you have learned in ${level}.` : ref.kind === "exam" ? `Show what you learned in Unit ${ref.unit.number}.` : "Answer quickly and accurately to prove mastery.",
      exercises: questions,
      brief: final
        ? { learn: `A mixed test of everything in ${level}: listening, reading, grammar and vocabulary.`, why: "It shows whether you are ready for the next level, with evidence, not guesses.", where: "Passing it earns your certificate and an estimated level." }
        : ref.kind === "exam"
          ? { learn: `Questions from every lesson in Unit ${ref.unit.number}: ${ref.unit.title}.`, why: "A unit only counts as complete when you can show what you learned.", where: "Passing opens the next unit." }
          : { learn: "A quick mixed challenge from this unit.", why: "Recalling under light pressure makes knowledge stick.", where: "Everywhere you use these sounds and words." },
      canDo: final ? `use the English of ${level} with confidence` : ref.kind === "exam" ? `show what you learned in ${ref.unit.title}` : undefined,
    };
  }

  const d = draftFor(ref);
  if (!d) return null;
  return {
    ...base,
    objective: d.objective,
    exercises: ref.title === "Short vowels: a and e" ? demoLesson.exercises : toExercises(id, d.items),
    words: d.words,
    brief: d.brief ?? { learn: d.objective, why: d.canDo ? `After it you can ${d.canDo}, and the next lessons build on that.` : `It is one of the building blocks of Unit ${ref.unit.number}: ${ref.unit.title}, and the next lessons build on it.`, where: "In everyday conversations, reading and writing." },
    canDo: d.canDo,
  };
}

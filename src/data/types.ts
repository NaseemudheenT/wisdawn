/**
 * Shared content types. These mirror the content model that Phase 04
 * (curriculum) and Phase 08 (database) will persist, so screens built now
 * keep working when sample data is swapped for real data.
 */

export type LevelId = "pre-a1" | "a1" | "a2" | "b1" | "b2" | "c1" | "c2";

export type Skill =
  | "vocabulary"
  | "grammar"
  | "spelling"
  | "reading"
  | "listening"
  | "pronunciation"
  | "speaking"
  | "writing";

export type ProgressStatus = "done" | "current" | "open" | "locked" | "soon";

export interface Level {
  id: LevelId;
  code: string;
  name: string;
  summary: string;
  outcomes: string[];
  plannedUnits: number;
  status: "done" | "current" | "locked";
  progress: number; // 0–100
  /** Lessons for this level are written and playable. */
  ready?: boolean;
  /** What a learner must be able to do to complete the level (from the course specification). */
  completionTask?: string;
  grammar?: string[];
  vocabulary?: string[];
  pronunciation?: string[];
}

export type LessonKind = "lesson" | "practice" | "story" | "mastery" | "exam" | "task";

export interface LessonRef {
  id: string;
  title: string;
  kind: LessonKind;
  skills: Skill[];
  minutes: number;
  xp: number;
  status: ProgressStatus;
}

export interface Chapter {
  id: string;
  title: string;
  lessons: LessonRef[];
}

export interface Unit {
  id: string;
  levelId: LevelId;
  ready?: boolean;
  number: number;
  title: string;
  summary: string;
  covers: string[];
  status: ProgressStatus;
  progress: number;
  chapters: Chapter[];
  milestone: string;
}

/* Lesson engine content -------------------------------------------------- */

export interface TeachExample {
  text: string;
  ipa?: string;
  mark?: string; // the letters to highlight inside text
  note?: string;
}

export type Exercise =
  | {
      kind: "teach";
      id: string;
      title: string;
      body: string;
      sound?: { symbol: string; label: string };
      examples: TeachExample[];
      tip?: string;
    }
  | {
      kind: "dialogue";
      id: string;
      title: string;
      context: string;
      lines: { speaker: string; text: string }[];
      tip?: string;
    }
  | {
      kind: "rule";
      id: string;
      title: string;
      body: string;
      table?: { head: string[]; rows: string[][] };
      points?: string[];
      examples?: TeachExample[];
    }
  | {
      kind: "pitfall";
      id: string;
      title: string;
      items: { wrong: string; right: string; why: string }[];
    }
  | {
      kind: "choice";
      id: string;
      prompt: string;
      instruction: string;
      options: string[];
      answer: number;
      explanation: string;
      audio?: string; // text spoken by text-to-speech
      examples?: string[]; // shown above the question, for guided discovery and reading
    }
  | {
      kind: "multi";
      id: string;
      prompt: string;
      instruction: string;
      options: string[];
      answers: number[];
      explanation: string;
    }
  | {
      kind: "spell";
      id: string;
      instruction: string;
      audio: string;
      answer: string;
      explanation: string;
    }
  | {
      kind: "blank";
      id: string;
      instruction: string;
      before: string;
      after: string;
      options: string[];
      answer: string;
      explanation: string;
    }
  | {
      kind: "arrange";
      id: string;
      instruction: string;
      prompt: string;
      tokens: string[];
      answer: string[];
      explanation: string;
    }
  | {
      kind: "translate";
      id: string;
      instruction: string;
      source: string;
      sourceLanguage: string;
      accepted: string[];
      explanation: string;
    }
  | {
      kind: "speak";
      id: string;
      instruction: string;
      target: string;
      ipa?: string;
      explanation: string;
    }
  | {
      kind: "write";
      id: string;
      instruction: string;
      prompt: string;
      targets: string[];
      minWords: number;
      model: string;
      explanation: string;
      criteria?: { label: string; pattern: string }[];
    };

/** Screens that teach rather than ask: no answer to check. */
export type InfoKind = "teach" | "dialogue" | "rule" | "pitfall";
export function isInfo(e: Exercise): e is Extract<Exercise, { kind: InfoKind }> {
  return e.kind === "teach" || e.kind === "dialogue" || e.kind === "rule" || e.kind === "pitfall";
}

export interface LessonBrief {
  learn: string;
  why: string;
  where: string;
}

export interface LessonContent {
  id: string;
  title: string;
  unitId: string;
  levelId: LevelId;
  objective: string;
  exercises: Exercise[];
  words?: string[];
  brief?: LessonBrief;
  canDo?: string;
  kind?: LessonKind;
  /** Language the lesson speaks and listens in (default en-GB), e.g. fr-FR for French. */
  lang?: string;
  /** Where "back to the course" goes (default /learn). */
  home?: string;
  /** "code" shows examples and answers in a typewriter face (the Coding course). */
  style?: "code";
}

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

export type ProgressStatus = "done" | "current" | "open" | "locked";

export interface Level {
  id: LevelId;
  code: string;
  name: string;
  summary: string;
  outcomes: string[];
  plannedUnits: number;
  status: "done" | "current" | "locked";
  progress: number; // 0–100
}

export type LessonKind = "lesson" | "practice" | "story" | "mastery" | "exam";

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
      kind: "choice";
      id: string;
      prompt: string;
      instruction: string;
      options: string[];
      answer: number;
      explanation: string;
      audio?: string; // text spoken by text-to-speech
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
    };

export interface LessonContent {
  id: string;
  title: string;
  unitId: string;
  levelId: LevelId;
  objective: string;
  exercises: Exercise[];
  words?: string[];
}

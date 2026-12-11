import type { Exercise, TeachExample } from "../types";

/* Small builders keep lesson content short and readable. IDs are added when a lesson is assembled. */

export type Draft = Exercise extends infer E ? (E extends { id: string } ? Omit<E, "id"> : never) : never;

/** Deterministic shuffle so a lesson looks the same on every visit and on the server. */
export function shuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const teach = (
  title: string,
  body: string,
  examples: (string | TeachExample)[],
  extra: { sound?: { symbol: string; label: string }; tip?: string } = {},
): Draft => ({ kind: "teach", title, body, examples: examples.map((e) => (typeof e === "string" ? { text: e } : e)), ...extra });

export const pick = (prompt: string, options: string[], answer: string, explanation: string, instruction = "Choose the right answer"): Draft => {
  const opts = shuffle(options, prompt + answer);
  return { kind: "choice", prompt, instruction, options: opts, answer: opts.indexOf(answer), explanation };
};

export const listen = (audio: string, options: string[], answer: string, explanation: string, prompt = "What do you hear?"): Draft => {
  const opts = shuffle(options, audio + answer + prompt);
  return { kind: "choice", prompt, instruction: "Listen and choose", options: opts, answer: opts.indexOf(answer), explanation, audio };
};

export const multi = (prompt: string, options: string[], answers: string[], explanation: string): Draft => {
  const opts = shuffle(options, prompt);
  return { kind: "multi", prompt, instruction: "Select all that are right", options: opts, answers: answers.map((a) => opts.indexOf(a)), explanation };
};

export const spell = (word: string, explanation: string, audio = word): Draft => ({
  kind: "spell",
  instruction: "Type what you hear",
  audio,
  answer: word,
  explanation,
});

export const blank = (before: string, after: string, options: string[], answer: string, explanation: string): Draft => ({
  kind: "blank",
  instruction: "Fill the gap",
  before,
  after,
  options: shuffle(options, before + answer),
  answer,
  explanation,
});

export const arrange = (prompt: string, sentence: string, explanation: string, extra: string[] = []): Draft => {
  const answer = sentence.split(" ");
  return { kind: "arrange", instruction: "Build the sentence", prompt, tokens: shuffle([...answer, ...extra], sentence), answer, explanation };
};

export const say = (target: string, explanation: string, ipa?: string): Draft => ({ kind: "speak", instruction: "Say it out loud", target, ipa, explanation });

export const write = (prompt: string, targets: string[], model: string, explanation: string, minWords = 3): Draft => ({
  kind: "write",
  instruction: "Write in English",
  prompt,
  targets,
  minWords,
  model,
  explanation,
});

/* Teaching steps ----------------------------------------------------------- */

/** A short conversation with audio for every line. */
export const dialogue = (title: string, context: string, lines: [speaker: string, text: string][], tip?: string): Draft => ({
  kind: "dialogue",
  title,
  context,
  lines: lines.map(([speaker, text]) => ({ speaker, text })),
  tip,
});

/** "How it works": the rule, optionally as a form table, with key points and examples. */
export const rule = (title: string, body: string, opts: { table?: [string[], ...string[][]]; points?: string[]; examples?: (string | TeachExample)[] } = {}): Draft => ({
  kind: "rule",
  title,
  body,
  table: opts.table ? { head: opts.table[0], rows: opts.table.slice(1) as string[][] } : undefined,
  points: opts.points,
  examples: opts.examples?.map((e) => (typeof e === "string" ? { text: e } : e)),
});

/** "Mistakes to avoid": wrong, right and why. */
export const pitfalls = (items: [wrong: string, right: string, why: string][], title = "Mistakes to avoid"): Draft => ({
  kind: "pitfall",
  title,
  items: items.map(([wrong, right, why]) => ({ wrong, right, why })),
});

/** Guided discovery: look at examples, notice the pattern, then answer. */
export const notice = (examples: string[], prompt: string, options: string[], answer: string, explanation: string): Draft => {
  const opts = shuffle(options, prompt + answer);
  return { kind: "choice", prompt, instruction: "Notice the pattern", options: opts, answer: opts.indexOf(answer), explanation, examples };
};

/** A reading text shown above a comprehension question. */
export const read = (text: string[], prompt: string, options: string[], answer: string, explanation: string): Draft => {
  const opts = shuffle(options, prompt + answer + text[0]);
  return { kind: "choice", prompt, instruction: "Read and answer", options: opts, answer: opts.indexOf(answer), explanation, examples: text };
};

/** Writing with specific success criteria (regular expressions, case-insensitive). */
export const task = (prompt: string, targets: string[], model: string, explanation: string, criteria: [label: string, pattern: string][], minWords = 8): Draft => ({
  kind: "write",
  instruction: "Your turn",
  prompt,
  targets,
  minWords,
  model,
  explanation,
  criteria: criteria.map(([label, pattern]) => ({ label, pattern })),
});

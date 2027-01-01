/**
 * The virtual classroom: an AI teacher teaches a topic on the smart board. The teacher's lesson comes from the Wis AI
 * route in a simple labelled format, which this file asks for and reads back into board slides.
 */
import type { TeacherId } from "./teachers";

export type Slide =
  | { kind: "intro"; title: string; duration: string; objectives: string[]; say: string }
  | { kind: "part"; heading: string; say: string; points: string[]; example?: string }
  | { kind: "practice"; question: string; answer: string }
  | { kind: "summary"; points: string[]; task: string; say: string };

export type Lesson = { title: string; slides: Slide[] };

/** What the teacher is asked to write (on top of their own teaching instructions on the server). */
export function lessonRequest(topic: string, minutes: number, level?: string) {
  return [
    `Teach a ${minutes}-minute lesson in the virtual classroom on: ${topic}.${level ? ` The learner's level: ${level}.` : ""}`,
    "Write it ONLY in this exact format, with these labels at the start of lines, nothing before or after, no Markdown symbols:",
    "TITLE: short lesson title",
    "DURATION: about N minutes",
    "OBJECTIVES:",
    "- objective (two or three lines like this)",
    "INTRO: what you say to open the class, one or two warm sentences",
    "Then three or four parts, each as:",
    "PART: heading",
    "SAY: what you say while teaching this part, two to four clear sentences",
    "BOARD:",
    "- short point for the board (two to four lines like this)",
    "EXAMPLE: one concrete example",
    "Then two or three practice questions, each as:",
    "PRACTICE: the question",
    "ANSWER: the model answer in one or two sentences",
    "Then:",
    "SUMMARY:",
    "- key point (three lines like this)",
    "TASK: one short revision task for later",
    "CLOSE: one encouraging sentence to end the class",
  ].join("\n");
}

const strip = (s: string) => s.replace(/\*\*|__|`|^#+\s*/g, "").trim();

/** Reads the teacher's labelled lesson into slides; anything unreadable becomes one slide with the text. */
export function parseLesson(raw: string, fallbackTitle: string): Lesson {
  const lines = raw.split(/\r?\n/).map((l) => strip(l)).filter(Boolean);
  let title = fallbackTitle;
  let duration = "";
  let intro = "";
  let close = "";
  let task = "";
  const objectives: string[] = [];
  const summary: string[] = [];
  const parts: { heading: string; say: string; points: string[]; example?: string }[] = [];
  const practice: { question: string; answer: string }[] = [];
  let list: string[] | null = null;
  const label = (l: string) => /^([A-Z]{3,12}):\s*(.*)$/.exec(l);
  for (const l of lines) {
    const m = label(l);
    if (m) {
      const [, k, v] = m;
      list = null;
      if (k === "TITLE") title = v || title;
      else if (k === "DURATION") duration = v;
      else if (k === "OBJECTIVES") list = objectives;
      else if (k === "INTRO") intro = v;
      else if (k === "PART") parts.push({ heading: v, say: "", points: [] });
      else if (k === "SAY" && parts.length) parts[parts.length - 1].say = v;
      else if (k === "BOARD" && parts.length) list = parts[parts.length - 1].points;
      else if (k === "EXAMPLE" && parts.length) parts[parts.length - 1].example = v;
      else if (k === "PRACTICE") practice.push({ question: v, answer: "" });
      else if (k === "ANSWER" && practice.length) practice[practice.length - 1].answer = v;
      else if (k === "SUMMARY") list = summary;
      else if (k === "TASK") task = v;
      else if (k === "CLOSE") close = v;
      if (list && v) list.push(v);
      continue;
    }
    const bullet = /^[-•*]\s*(.+)$/.exec(l) ?? /^\d+[.)]\s*(.+)$/.exec(l);
    if (bullet && list) list.push(bullet[1]);
    else if (list) list.push(l);
  }
  if (!parts.length) {
    return { title, slides: [{ kind: "part", heading: title, say: raw.slice(0, 600), points: lines.slice(0, 8) }] };
  }
  const slides: Slide[] = [
    { kind: "intro", title, duration: duration || "about 15 minutes", objectives: objectives.slice(0, 4), say: intro || `Welcome to today's class: ${title}.` },
    ...parts.slice(0, 5).map((p) => ({ kind: "part" as const, heading: p.heading, say: p.say || p.points.join(". "), points: p.points.slice(0, 5), example: p.example })),
    ...practice.slice(0, 3).map((q) => ({ kind: "practice" as const, question: q.question, answer: q.answer })),
    { kind: "summary", points: summary.slice(0, 4), task: task || "Go over today's board once more tomorrow.", say: close || "Well done today. See you in the next class." },
  ];
  return { title, slides };
}

/** Revision tasks saved from classes, kept on this device. */
export type ClassTask = { id: string; teacher: TeacherId; topic: string; task: string; done: boolean; at: number };
export const TASKS_KEY = "wisdawn-class-tasks";
export function readTasks(): ClassTask[] {
  try {
    const v = JSON.parse(localStorage.getItem(TASKS_KEY) ?? "[]") as ClassTask[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function writeTasks(t: ClassTask[]) {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(t.slice(-50)));
  } catch {}
}

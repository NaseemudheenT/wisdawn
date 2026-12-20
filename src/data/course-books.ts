/**
 * Books for the course the learner is taking. English has its graded readers (data/books.ts). Every other course
 * gets textbooks written from its own lessons: each unit is a book and each lesson a chapter, with the lesson's
 * explanations, examples and rules, so the shelf always matches what the course teaches.
 */
import { books, type Book } from "./books";
import { subjects } from "./subjects";
import { french } from "./french";
import { spanish } from "./spanish";
import { coding } from "./coding";
import type { ShortCourse } from "./content/lang-course";
import { CHESS_COURSE } from "./chess-lessons";

type Cover = Book["cover"];
const COVERS: Cover[] = [
  { from: "#1f3b8f", to: "#0f1d4d", ink: "#f4e7c3", motif: "lantern" },
  { from: "#6b2d3a", to: "#3a1520", ink: "#f6dfb4", motif: "rose" },
  { from: "#1d5b4a", to: "#0d3026", ink: "#e9f3d8", motif: "road" },
  { from: "#5a3f8a", to: "#2c1f48", ink: "#f0e4ff", motif: "swan" },
  { from: "#8a5a1d", to: "#4a2f0c", ink: "#fff0d0", motif: "ship" },
  { from: "#24506b", to: "#11283a", ink: "#dff1ff", motif: "arrow" },
];

const words = (b: Book) => b.chapters.reduce((n, c) => n + c.paragraphs.join(" ").split(/\s+/).length, 0);

function fromLangCourse(course: ShortCourse, label: string, author: string): Book[] {
  return course.units.map((u, i) => ({
    id: `${course.key}-unit-${u.number}`,
    title: `${label} ${u.number}: ${u.title}`,
    author,
    year: 2026,
    level: "A1" as const,
    blurb: u.summary,
    cover: COVERS[i % COVERS.length],
    chapters: u.lessons.map((l) => ({
      title: l.title,
      paragraphs: [
        l.objective,
        ...l.items.flatMap((d) => {
          const x = d as { kind?: string; title?: string; body?: string; examples?: { text: string; translation?: string }[]; points?: string[]; tip?: string };
          if (x.kind !== "teach" && x.kind !== "rule") return [];
          return [
            `${x.title}. ${x.body ?? ""}`.trim(),
            ...(x.points ?? []),
            ...(x.examples ?? []).slice(0, 4).map((e) => (e.translation ? `${e.text} (${e.translation})` : e.text)),
            ...(x.tip ? [`Tip: ${x.tip}`] : []),
          ];
        }),
        `You can now: ${l.canDo}`,
      ].filter(Boolean),
    })),
  }));
}

function fromSubject(id: string): Book[] {
  const s = subjects.find((x) => x.id === id);
  if (!s) return [];
  return s.units.map((u, i) => ({
    id: `${s.id}-${u.id}`,
    title: `${s.name}: ${u.title}`,
    author: "Wisdawn",
    year: 2026,
    level: "A2" as const,
    blurb: u.why,
    cover: COVERS[(i + s.id.length) % COVERS.length],
    chapters: u.lessons.map((l) => ({
      title: l.title,
      paragraphs: [...l.learn, ...l.examples.map((e) => `Example: ${e}`), `In real life: ${l.realWorld}`],
    })),
  }));
}

function chessBook(): Book[] {
  return [
    {
      id: "chess-handbook",
      title: "Chess: the Wisdawn handbook",
      author: "Wisdawn",
      year: 2026,
      level: "A1",
      blurb: "Every chess lesson in one book: the pieces, how they move, and the ideas that win games.",
      cover: COVERS[3],
      chapters: CHESS_COURSE.map((l) => ({ title: l.title, paragraphs: [l.goal] })),
    },
  ];
}

export function courseBooks(courseId: string): Book[] {
  switch (courseId) {
    case "english":
      return books;
    case "french":
      return fromLangCourse(french, "French", "Wisdawn French");
    case "spanish":
      return fromLangCourse(spanish, "Spanish", "Wisdawn Spanish");
    case "coding":
      return fromLangCourse(coding, "Coding", "Wisdawn Coding");
    case "chess":
      return chessBook();
    default:
      return fromSubject(courseId);
  }
}

export const bookLength = (b: Book) => Math.max(1, Math.round(words(b) / 220));

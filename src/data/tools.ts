import {
  Award,
  BadgeCheck,
  BookA,
  CalendarCheck,
  Ear,
  Feather,
  FileCheck2,
  Gauge,
  Library,
  Mic,
  Music2,
  NotebookPen,
  PenLine,
  RotateCcw,
  ScrollText,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type Tool = { href: string; title: string; body: string; icon: LucideIcon; tone: string };

export const toolGroups: { title: string; tools: Tool[] }[] = [
  {
    title: "Test yourself",
    tools: [
      { href: "/tools/daily", title: "Daily challenge", body: "Ten questions for today, with bonus credits.", icon: CalendarCheck, tone: "#3d5cff" },
      { href: "/tools/lightning", title: "Lightning round", body: "As many right answers as you can in 60 seconds.", icon: Zap, tone: "#ff9f1c" },
      { href: "/tools/mock-exam", title: "Mock exam", body: "30 questions in 20 minutes, scored by unit.", icon: FileCheck2, tone: "#14b8a6" },
      { href: "/placement", title: "Placement test", body: "Find the right starting unit for you.", icon: Gauge, tone: "#7c5cff" },
    ],
  },
  {
    title: "Remember",
    tools: [
      { href: "/review", title: "Smart review", body: "Flashcards that return just before you forget.", icon: RotateCcw, tone: "#22c55e" },
      { href: "/words", title: "My words", body: "Every word you have learned or saved.", icon: BookA, tone: "#0ea5e9" },
      { href: "/notebook", title: "Notebook", body: "Your notes and bookmarked lessons.", icon: NotebookPen, tone: "#f59e0b" },
      { href: "/handbook", title: "Lesson handbook", body: "Every rule from your lessons, searchable.", icon: ScrollText, tone: "#6366f1" },
    ],
  },
  {
    title: "Listen and speak",
    tools: [
      { href: "/pronunciation", title: "Sound trainer", body: "Ship or sheep? Hear it, then say it.", icon: Ear, tone: "#06b6d4" },
      { href: "/dictation", title: "Dictation", body: "Hear a sentence and write it down.", icon: PenLine, tone: "#3b82f6" },
      { href: "/speak", title: "Speaking practice", body: "Say real sentences and get a score.", icon: Mic, tone: "#10b981" },
    ],
  },
  {
    title: "Read and write",
    tools: [
      { href: "/books", title: "Books", body: "Classic books for your level, and your own.", icon: Library, tone: "#a16207" },
      { href: "/studio", title: "Studio", body: "A calm writing desk with music.", icon: Feather, tone: "#0891b2" },
      { href: "/rhymes", title: "Rhymes", body: "Sing along as the words light up.", icon: Music2, tone: "#f97316" },
    ],
  },
  {
    title: "Certificates",
    tools: [
      { href: "/certificates", title: "My certificates", body: "Proof of each level you finish.", icon: Award, tone: "#eab308" },
      { href: "/verify", title: "Verify a certificate", body: "Check that a certificate is genuine.", icon: BadgeCheck, tone: "#16a34a" },
    ],
  },
];

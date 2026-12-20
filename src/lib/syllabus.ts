"use client";

/**
 * Campus syllabus tracker: the learner's own school or university syllabus, subject by subject and topic by
 * topic, ticked off as it is studied and revised. Start from a ready syllabus (NCERT chapter lists for CBSE
 * Classes 10 and 12, after the 2023-24 rationalisation; a typical first year of engineering) or paste your own.
 * Ready lists are a starting point: every subject and topic can be renamed, added or removed to match the
 * learner's own board or university.
 */
import { localStore } from "./local-store";

export type TopicState = "todo" | "studied" | "revised";
export type SyllabusTopic = { id: string; name: string; state: TopicState };
export type SyllabusSubject = { id: string; name: string; topics: SyllabusTopic[]; exam?: string };
export type Syllabus = { title: string; source: string; subjects: SyllabusSubject[] };

type Template = { id: string; title: string; source: string; for: string; subjects: { name: string; topics: string[] }[] };

export const TEMPLATES: Template[] = [
  {
    id: "cbse-10",
    title: "CBSE Class 10",
    for: "school",
    source: "NCERT textbooks, chapter lists after the 2023-24 rationalisation",
    subjects: [
      {
        name: "Mathematics",
        topics: ["Real Numbers", "Polynomials", "Pair of Linear Equations in Two Variables", "Quadratic Equations", "Arithmetic Progressions", "Triangles", "Coordinate Geometry", "Introduction to Trigonometry", "Some Applications of Trigonometry", "Circles", "Areas Related to Circles", "Surface Areas and Volumes", "Statistics", "Probability"],
      },
      {
        name: "Science",
        topics: ["Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Carbon and its Compounds", "Life Processes", "Control and Coordination", "How do Organisms Reproduce?", "Heredity", "Light – Reflection and Refraction", "The Human Eye and the Colourful World", "Electricity", "Magnetic Effects of Electric Current", "Our Environment"],
      },
      {
        name: "Social Science",
        topics: [
          "History: The Rise of Nationalism in Europe",
          "History: Nationalism in India",
          "History: The Making of a Global World",
          "History: The Age of Industrialisation",
          "History: Print Culture and the Modern World",
          "Geography: Resources and Development",
          "Geography: Forest and Wildlife Resources",
          "Geography: Water Resources",
          "Geography: Agriculture",
          "Geography: Minerals and Energy Resources",
          "Geography: Manufacturing Industries",
          "Geography: Lifelines of National Economy",
          "Political Science: Power Sharing",
          "Political Science: Federalism",
          "Political Science: Gender, Religion and Caste",
          "Political Science: Political Parties",
          "Political Science: Outcomes of Democracy",
          "Economics: Development",
          "Economics: Sectors of the Indian Economy",
          "Economics: Money and Credit",
          "Economics: Globalisation and the Indian Economy",
        ],
      },
    ],
  },
  {
    id: "cbse-12-pcm",
    title: "CBSE Class 12 Science (PCM)",
    for: "school",
    source: "NCERT textbooks, chapter lists after the 2023-24 rationalisation",
    subjects: [
      {
        name: "Physics",
        topics: ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics"],
      },
      {
        name: "Chemistry",
        topics: ["Solutions", "Electrochemistry", "Chemical Kinetics", "The d- and f-Block Elements", "Coordination Compounds", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules"],
      },
      {
        name: "Mathematics",
        topics: ["Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Application of Derivatives", "Integrals", "Application of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"],
      },
    ],
  },
  {
    id: "cbse-12-pcb",
    title: "CBSE Class 12 Science (PCB)",
    for: "school",
    source: "NCERT textbooks, chapter lists after the 2023-24 rationalisation",
    subjects: [
      {
        name: "Physics",
        topics: ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics"],
      },
      {
        name: "Chemistry",
        topics: ["Solutions", "Electrochemistry", "Chemical Kinetics", "The d- and f-Block Elements", "Coordination Compounds", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules"],
      },
      {
        name: "Biology",
        topics: ["Sexual Reproduction in Flowering Plants", "Human Reproduction", "Reproductive Health", "Principles of Inheritance and Variation", "Molecular Basis of Inheritance", "Evolution", "Human Health and Disease", "Microbes in Human Welfare", "Biotechnology: Principles and Processes", "Biotechnology and its Applications", "Organisms and Populations", "Ecosystem", "Biodiversity and Conservation"],
      },
    ],
  },
  {
    id: "btech-1",
    title: "Engineering, first year (typical)",
    for: "university",
    source: "Topics common to most first-year B.E./B.Tech programmes. Edit them to match your university's syllabus.",
    subjects: [
      { name: "Engineering Mathematics I", topics: ["Matrices and eigenvalues", "Differential calculus", "Functions of several variables", "Integral calculus", "Multiple integrals"] },
      { name: "Engineering Physics", topics: ["Properties of matter", "Waves, lasers and fibre optics", "Quantum physics", "Crystal physics", "Semiconductor physics"] },
      { name: "Engineering Chemistry", topics: ["Water technology", "Electrochemistry and corrosion", "Polymers", "Fuels and combustion", "Energy storage devices"] },
      { name: "Programming in C", topics: ["Basics: data types, operators, input and output", "Control statements and loops", "Arrays and strings", "Functions and pointers", "Structures and files"] },
      { name: "Basic Electrical and Electronics", topics: ["DC circuits", "AC circuits", "Electrical machines", "Semiconductor devices", "Digital electronics basics"] },
      { name: "Engineering Graphics", topics: ["Projection of points and lines", "Projection of planes and solids", "Sections and development of surfaces", "Isometric projection", "Orthographic projection"] },
    ],
  },
];

const uid = () => crypto.randomUUID().slice(0, 8);

export const syllabus = localStore<Syllabus | null>("wisdawn-syllabus", null);

export function applyTemplate(id: string) {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) return;
  syllabus.set({
    title: t.title,
    source: t.source,
    subjects: t.subjects.map((s) => ({ id: uid(), name: s.name, topics: s.topics.map((n) => ({ id: uid(), name: n, state: "todo" })) })),
  });
}

/**
 * Turns a pasted syllabus into subjects and topics. A line ending in ":" (or a line in CAPITALS, or starting
 * with "Unit"/"Subject") starts a subject; other lines, or comma-separated parts after "Subject:", are topics.
 */
export function fromText(title: string, text: string): Syllabus {
  const subjects: SyllabusSubject[] = [];
  let cur: SyllabusSubject | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^[\s\-•*\d.)]+/, "").trim();
    if (!line) continue;
    const head = line.match(/^(.{2,60}?):\s*(.*)$/);
    if (head || (/^[A-Z0-9 &,-]{4,60}$/.test(line) && /[A-Z]/.test(line))) {
      cur = { id: uid(), name: (head ? head[1] : line).trim(), topics: [] };
      subjects.push(cur);
      const rest = head?.[2] ?? "";
      for (const t of rest.split(/[,;]/).map((x) => x.trim()).filter(Boolean)) cur.topics.push({ id: uid(), name: t.slice(0, 120), state: "todo" });
      continue;
    }
    if (!cur) {
      cur = { id: uid(), name: "My subject", topics: [] };
      subjects.push(cur);
    }
    cur.topics.push({ id: uid(), name: line.slice(0, 120), state: "todo" });
  }
  return { title: title.trim() || "My syllabus", source: "Added by you", subjects: subjects.filter((s) => s.topics.length || s.name) };
}

export function setTopic(subjectId: string, topicId: string, state: TopicState) {
  syllabus.set((s) => (s ? { ...s, subjects: s.subjects.map((x) => (x.id === subjectId ? { ...x, topics: x.topics.map((t) => (t.id === topicId ? { ...t, state } : t)) } : x)) } : s));
}
export function addTopic(subjectId: string, name: string) {
  const n = name.trim().slice(0, 120);
  if (!n) return;
  syllabus.set((s) => (s ? { ...s, subjects: s.subjects.map((x) => (x.id === subjectId ? { ...x, topics: [...x.topics, { id: uid(), name: n, state: "todo" }] } : x)) } : s));
}
export function removeTopic(subjectId: string, topicId: string) {
  syllabus.set((s) => (s ? { ...s, subjects: s.subjects.map((x) => (x.id === subjectId ? { ...x, topics: x.topics.filter((t) => t.id !== topicId) } : x)) } : s));
}
export function addSubject(name: string) {
  const n = name.trim().slice(0, 60);
  if (!n) return;
  syllabus.set((s) => ({ title: s?.title ?? "My syllabus", source: s?.source ?? "Added by you", subjects: [...(s?.subjects ?? []), { id: uid(), name: n, topics: [] }] }));
}
export function removeSubject(subjectId: string) {
  syllabus.set((s) => (s ? { ...s, subjects: s.subjects.filter((x) => x.id !== subjectId) } : s));
}
export function setExamDate(subjectId: string, date: string) {
  syllabus.set((s) => (s ? { ...s, subjects: s.subjects.map((x) => (x.id === subjectId ? { ...x, exam: date || undefined } : x)) } : s));
}

/** Share of topics studied (revised counts double), 0–100. */
export function progressOf(sub: SyllabusSubject) {
  if (!sub.topics.length) return 0;
  const pts = sub.topics.reduce((n, t) => n + (t.state === "revised" ? 2 : t.state === "studied" ? 1 : 0), 0);
  return Math.round((pts / (sub.topics.length * 2)) * 100);
}

/** Which ready syllabus fits what the learner said in setup ("Class 10", "Class 12", "Science (PCM)", "B.Tech"). */
export function suggestTemplate(about?: { status?: string; year?: string; subject?: string }) {
  const y = `${about?.year ?? ""} ${about?.subject ?? ""}`.toLowerCase();
  if (/\b10\b|tenth|10th/.test(y)) return "cbse-10";
  if (/\b(12|11)\b|twelfth|12th/.test(y)) return /pcb|bio/.test(y) ? "cbse-12-pcb" : "cbse-12-pcm";
  if (about?.status === "university" || about?.status === "college" || /b\.?\s?tech|b\.?e\b|engineering/.test(y)) return "btech-1";
  return "";
}

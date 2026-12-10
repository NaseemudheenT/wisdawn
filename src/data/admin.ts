/** SAMPLE admin figures for Phase 01 screens. Phase 09 replaces these with database-backed metrics. */

export const kpis = [
  { label: "Registered learners", value: "48,210", change: "+3.1% this week" },
  { label: "Daily active", value: "9,874", change: "+1.4%" },
  { label: "Weekly active", value: "21,340", change: "+2.2%" },
  { label: "Monthly active", value: "33,905", change: "+5.0%" },
  { label: "Lesson completion", value: "82%", change: "of lessons started" },
  { label: "Day-7 retention", value: "41%", change: "new learners, last cohort" },
  { label: "Average accuracy", value: "78%", change: "first-try answers" },
  { label: "Speaking minutes", value: "12,480", change: "this week" },
];

export const dau14 = [8120, 8340, 8010, 7650, 8900, 9310, 9100, 8780, 9020, 9440, 9105, 8650, 9512, 9874];

export const health = [
  { name: "Web app", status: "ok", detail: "99.98% uptime, 30 days" },
  { name: "API", status: "ok", detail: "p95 latency 180 ms" },
  { name: "Database", status: "ok", detail: "Connections 34 of 200" },
  { name: "Speech service", status: "warn", detail: "Elevated latency in one region" },
  { name: "AI tutor provider", status: "ok", detail: "Error rate 0.2%" },
];

export type ContentStatus = "Draft" | "Editorial review" | "Educational review" | "Approved" | "Published" | "Retired";

export const lessonsAdmin: { id: string; title: string; level: string; unit: string; status: ContentStatus; updated: string; author: string; version: number }[] = [
  { id: "PA1-U2-L03", title: "Short vowels: a and e", level: "Pre-A1", unit: "Letter sounds", status: "Published", updated: "2 Dec", author: "R. Iyer", version: 4 },
  { id: "PA1-U2-L04", title: "Short vowels: i, o and u", level: "Pre-A1", unit: "Letter sounds", status: "Published", updated: "2 Dec", author: "R. Iyer", version: 3 },
  { id: "PA1-U2-L06", title: "Long vowels say their name", level: "Pre-A1", unit: "Letter sounds", status: "Approved", updated: "Yesterday", author: "M. Okoro", version: 2 },
  { id: "PA1-U2-L07", title: "Silent e at the end", level: "Pre-A1", unit: "Letter sounds", status: "Educational review", updated: "Yesterday", author: "M. Okoro", version: 1 },
  { id: "PA1-U3-L01", title: "sh and ch", level: "Pre-A1", unit: "Letters that team up", status: "Editorial review", updated: "Today", author: "L. Chen", version: 1 },
  { id: "PA1-U3-L02", title: "The two th sounds", level: "Pre-A1", unit: "Letters that team up", status: "Draft", updated: "Today", author: "L. Chen", version: 1 },
  { id: "A1-U1-L01", title: "Hello and goodbye", level: "A1", unit: "Meeting people", status: "Draft", updated: "Today", author: "S. Haddad", version: 1 },
  { id: "PA1-U1-L00", title: "Alphabet song (old)", level: "Pre-A1", unit: "Meet the alphabet", status: "Retired", updated: "Oct", author: "R. Iyer", version: 2 },
];

export const usersAdmin = [
  { name: "Sara Ahmed", email: "s***@example.com", level: "Pre-A1", streak: 12, lastActive: "Today", status: "Active" },
  { name: "Kenji Watanabe", email: "k***@example.jp", level: "A2", streak: 64, lastActive: "Today", status: "Active" },
  { name: "Lucía Ortega", email: "l***@example.es", level: "B1", streak: 0, lastActive: "9 days ago", status: "Dormant" },
  { name: "Amara Okafor", email: "a***@example.ng", level: "B2", streak: 31, lastActive: "Yesterday", status: "Active" },
  { name: "Jonas Becker", email: "j***@example.de", level: "B1", streak: 9, lastActive: "Today", status: "Active" },
  { name: "Test account", email: "q***@proverba.app", level: "C1", streak: 0, lastActive: "Today", status: "Internal" },
];

export const hardestTopics = [
  { topic: "Present perfect vs past simple", level: "B1", errorRate: 46, learners: 3120 },
  { topic: "The two th sounds /θ/ and /ð/", level: "Pre-A1", errorRate: 41, learners: 8840 },
  { topic: "Articles with uncountable nouns", level: "A2", errorRate: 38, learners: 5210 },
  { topic: "Third conditional", level: "B2", errorRate: 36, learners: 1650 },
  { topic: "Silent e", level: "Pre-A1", errorRate: 29, learners: 9010 },
];

export const wrongAnswers = [
  { question: "I've lived here ___ 2021.", common: "for", share: 58, correct: "since" },
  { question: "She ___ to work by bus.", common: "go", share: 34, correct: "goes" },
  { question: "Which word has the short a sound?", common: "cake", share: 27, correct: "hat" },
];

export const abandonment = [
  { lesson: "Hard and soft c and g", step: "Question 6 of 11 (dictation)", rate: 18 },
  { lesson: "Third conditional", step: "Question 4 of 12 (transformation)", rate: 15 },
  { lesson: "Job interview mission", step: "Turn 7 of 12", rate: 12 },
];

export const reports = [
  { id: "R-1042", kind: "Content error", item: "PA1-U2-L03, question 2", text: "I think 'car' also has a short a?", from: "learner", status: "Open", when: "2 h ago" },
  { id: "R-1041", kind: "Audio problem", item: "Story: Ben's first day", text: "Paragraph 3 audio cuts off early.", from: "learner", status: "In progress", when: "Today" },
  { id: "R-1039", kind: "Account", item: "Support request", text: "Can't verify my email address.", from: "learner", status: "Resolved", when: "Yesterday" },
  { id: "R-1035", kind: "Inappropriate username", item: "League: Pen #2291", text: "Offensive display name.", from: "learner", status: "Resolved", when: "3 Dec" },
];

export const questionBanks = [
  { name: "Pre-A1 Unit 2 exam", questions: 64, active: 20, pass: "80%", version: "v3", flagged: 2 },
  { name: "Placement test (adaptive)", questions: 420, active: "~20 per test", pass: "n/a", version: "v7", flagged: 5 },
  { name: "A1 final assessment", questions: 180, active: 60, pass: "75% per skill", version: "v1 draft", flagged: 0 },
];

export const flaggedQuestions = [
  { q: "Which word has the short a sound? (cake, car, hat)", issue: "Learners report 'car' as ambiguous for some accents", correct: 61 },
  { q: "Choose the polite request.", issue: "Two options judged acceptable by reviewers", correct: 49 },
];

export const assets = [
  { id: "AUD-0001", type: "Audio", name: "Letter A name, British voice", usage: "Unit 1, 3 lessons", licence: "Original recording", alt: "—" },
  { id: "AUD-0145", type: "Audio", name: "Story: Ben's first day, narration", usage: "Stories", licence: "Licensed TTS voice", alt: "Transcript linked" },
  { id: "IMG-0310", type: "Image", name: "Café counter, morning", usage: "Story illustration", licence: "Original illustration", alt: "A café counter with a coffee machine" },
  { id: "IMG-0311", type: "Image", name: "Red pen on desk", usage: "Vocabulary: pen, red", licence: "Original illustration", alt: "A red pen lying on a desk" },
  { id: "CNV-0012", type: "Conversation", name: "Introduce yourself (A1)", usage: "Speak", licence: "Original script", alt: "—" },
];

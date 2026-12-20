/**
 * The Wisdawn curriculum: every division, subject and language Wisdawn teaches or is preparing, so learners can see
 * the whole school at a glance. A course is "ready" only when it has real lessons in Wisdawn (`course` points at it);
 * everything else is listed honestly as "in preparation". The list is data, so new subjects and languages are added
 * here without touching the screens.
 */

export type CatalogueItem = { name: string; course?: string; note?: string };
export type CatalogueGroup = { name: string; items: CatalogueItem[] };
export type Division = { id: string; name: string; icon: string; line: string; groups: CatalogueGroup[] };

const L = (names: string, ready: Record<string, string> = {}): CatalogueItem[] =>
  names.split(", ").map((name) => ({ name, course: ready[name] }));

export const DIVISIONS: Division[] = [
  {
    id: "languages",
    name: "Languages",
    icon: "🗣️",
    line: "Languages from every continent: alphabet and writing, sounds, words, grammar, reading, listening, speaking, writing and real conversations, from beginner to advanced.",
    groups: [
      { name: "Europe", items: L("English, French, German, Spanish, Portuguese, Italian, Dutch, Swedish, Norwegian, Danish, Finnish, Icelandic, Greek, Polish, Ukrainian, Russian, Romanian, Czech, Hungarian, Irish, Welsh", { English: "english", French: "french", Spanish: "spanish" }) },
      { name: "Asia", items: L("Tamil, Hindi, Malayalam, Telugu, Kannada, Bengali, Urdu, Sanskrit, Japanese, Korean, Mandarin Chinese, Cantonese, Arabic, Persian, Thai, Vietnamese, Indonesian, Malay, Filipino, Nepali, Sinhala, Burmese, Khmer, Mongolian, Hebrew") },
      { name: "Africa", items: L("Swahili, Amharic, Yoruba, Igbo, Hausa, Zulu, Xhosa, Somali, Afrikaans, Oromo") },
      { name: "The Americas", items: L("Brazilian Portuguese, Latin American Spanish, Canadian French, American English, Quechua, Guarani, Nahuatl") },
      { name: "Oceania", items: [...L("Māori, Samoan, Tongan, Fijian, Hawaiian"), { name: "Aboriginal Australian languages", note: "where communities share reliable teaching material" }] },
    ],
  },
  {
    id: "science",
    name: "Science",
    icon: "🔬",
    line: "How living things and the physical world work, with labs and experiments.",
    groups: [{ name: "Sciences", items: L("Biology, Physics, Chemistry, Human body and health, Biotechnology, Genetics, Microbiology, Environmental science, Neuroscience, Anatomy, Physiology, Ecology, Earth science", { "Human body and health": "body" }) }],
  },
  {
    id: "maths",
    name: "Mathematics",
    icon: "📐",
    line: "From counting to calculus, always with the steps shown.",
    groups: [{ name: "Mathematics", items: L("Arithmetic, Algebra, Geometry, Trigonometry, Calculus, Statistics, Probability, Discrete mathematics, Linear algebra, Advanced mathematics") }],
  },
  {
    id: "computing",
    name: "Computer Science and Technology",
    icon: "💻",
    line: "Code you can run, and how computers, networks and AI really work.",
    groups: [
      { name: "Foundations", items: L("Coding, Computer fundamentals, Technology and AI, Data structures, Algorithms, Operating systems, Computer networks, Databases", { Coding: "coding", "Technology and AI": "technology" }) },
      { name: "Languages", items: L("Python, JavaScript, TypeScript, C, C++, Java") },
      { name: "Fields", items: L("Web development, Mobile development, Cybersecurity, Cloud computing, Artificial intelligence, Machine learning, Data science, Software engineering, Robotics, Internet of Things, Blockchain, Game development") },
    ],
  },
  {
    id: "law",
    name: "Law and Government",
    icon: "⚖️",
    line: "How laws and governments work, taught for your country. Education, not legal advice.",
    groups: [{ name: "Law and government", items: L("Life and society, Legal fundamentals, Constitutional law, Criminal law, Civil law, Contract law, International law, Human rights, Business law, Intellectual property, Legal research, Political science, Public administration", { "Life and society": "civics" }) }],
  },
  {
    id: "business",
    name: "Business and Finance",
    icon: "📈",
    line: "Earn, manage and grow money, and build something of your own.",
    groups: [{ name: "Business and finance", items: L("Money and finance, Business, Entrepreneurship, Business management, Accounting, Economics, Marketing, Sales, Personal finance, Business strategy, Leadership, Operations, International business, Investing fundamentals", { "Money and finance": "money", Business: "business" }) }],
  },
  {
    id: "humanities",
    name: "Humanities and Social Sciences",
    icon: "🏛️",
    line: "People, places, ideas and the past.",
    groups: [{ name: "Humanities", items: L("Thinking skills, History, Geography, Psychology, Sociology, Philosophy, Anthropology, Literature, Ethics, Culture, World civilizations", { "Thinking skills": "thinking" }) }],
  },
  {
    id: "space-ocean",
    name: "Space and Ocean",
    icon: "🪐",
    line: "From the deepest trench to the edge of the universe.",
    groups: [{ name: "Space and ocean", items: L("Space, Oceans, Climate and Earth, Astronomy, Astrophysics, Cosmology, Planetary science, Rocket science, Marine biology, Oceanography, Underwater ecosystems", { Space: "space", Oceans: "oceans", "Climate and Earth": "climate" }) }],
  },
  {
    id: "creative",
    name: "Creative and Professional Skills",
    icon: "🎨",
    line: "Make things people love, and present them well.",
    groups: [{ name: "Creative and professional", items: L("Chess, Graphic design, UI and UX design, Video editing, Photography, Filmmaking, Animation, 3D modelling, Music production, Content creation, Digital marketing, Public speaking, Communication, Creative writing", { Chess: "chess" }) }],
  },
  {
    id: "life",
    name: "Practical and Life Education",
    icon: "🌱",
    line: "Skills for every day: thinking clearly, staying safe and growing as a person.",
    groups: [{ name: "Life skills", items: L("Critical thinking, Problem solving, Decision making, Time management, Leadership, First aid, Digital literacy, Personal development, Moral education, Environmental responsibility") }],
  },
];

export const catalogueCounts = () => {
  const all = DIVISIONS.flatMap((d) => d.groups.flatMap((g) => g.items));
  return { total: all.length, ready: all.filter((i) => i.course).length };
};

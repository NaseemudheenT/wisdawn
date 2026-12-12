import type { Skill } from "./types";

/** SAMPLE learning-library content: labs, games, stories, grammar, dictionary, speaking. */

export const labs: {
  id: string;
  name: string;
  skill: Skill;
  summary: string;
  activities: string[];
  due: number;
}[] = [
  { id: "vocabulary", name: "Vocabulary Lab", skill: "vocabulary", summary: "Learn words in context and keep them with spaced review.", activities: ["Match word to picture", "Match word to meaning", "Missing letters", "Word families", "Synonyms and antonyms", "Context choice", "Timed recall"], due: 12 },
  { id: "grammar", name: "Grammar Lab", skill: "grammar", summary: "Understand a rule, see it in use, then use it yourself.", activities: ["Choose the correct form", "Correct the sentence", "Find the error", "Sentence transformation", "Question formation", "Tense identification"], due: 4 },
  { id: "reading", name: "Reading Lab", skill: "reading", summary: "Graded texts with help for every hard word.", activities: ["Read and answer", "Main idea", "Find specific information", "Match headings", "Put events in order", "Meaning from context", "Timed reading"], due: 2 },
  { id: "listening", name: "Listening Lab", skill: "listening", summary: "Train your ear at your own speed, from single sounds to real conversations.", activities: ["Listen and select", "Listen and type", "Dictation", "Complete the conversation", "Different speakers", "Accent recognition"], due: 3 },
  { id: "speaking", name: "Speaking Lab", skill: "speaking", summary: "Speak out loud and get feedback on what was understood.", activities: ["Repeat the word", "Repeat the sentence", "Describe a picture", "Answer a spoken question", "Role-play", "Timed speaking"], due: 1 },
  { id: "pronunciation", name: "Pronunciation Lab", skill: "pronunciation", summary: "Sounds, stress and intonation for clear international English.", activities: ["Minimal pairs", "Sound production", "Word stress", "Sentence stress", "Intonation", "Connected speech"], due: 5 },
  { id: "spelling", name: "Spelling Lab", skill: "spelling", summary: "Spelling patterns, tricky words and British vs American forms.", activities: ["Spell what you hear", "Missing letters", "Spelling patterns", "Silent letters", "Homophones", "British and American spelling"], due: 6 },
  { id: "writing", name: "Writing Lab", skill: "writing", summary: "From your first sentence to emails, reports and essays.", activities: ["Copy and spell", "Write a sentence", "Correct mistakes", "Complete a paragraph", "Describe a picture", "Emails", "Essays"], due: 0 },
  { id: "conversation", name: "Conversation Lab", skill: "speaking", summary: "Real exchanges: complete dialogues, then hold them yourself.", activities: ["Complete the dialogue", "Choose the natural reply", "Role-play a situation", "Free conversation with the tutor"], due: 0 },
];

export const games = [
  { id: "word-sprint", name: "Word Sprint", skill: "vocabulary" as Skill, summary: "Spot the right word before the timer runs out.", minutes: 2 },
  { id: "sentence-builder", name: "Sentence Builder", skill: "grammar" as Skill, summary: "Build correct sentences from word tiles.", minutes: 4 },
  { id: "listening-detective", name: "Listening Detective", skill: "listening" as Skill, summary: "Catch the key details in short audio clips.", minutes: 4 },
  { id: "spelling-arena", name: "Spelling Arena", skill: "spelling" as Skill, summary: "Spell what you hear, ten words a round.", minutes: 3 },
  { id: "grammar-quest", name: "Grammar Quest", skill: "grammar" as Skill, summary: "Solve a chain of grammar missions.", minutes: 6 },
  { id: "vocabulary-treasure", name: "Vocabulary Treasure", skill: "vocabulary" as Skill, summary: "Discover new words hidden in short texts.", minutes: 5 },
  { id: "conversation-challenge", name: "Conversation Challenge", skill: "speaking" as Skill, summary: "Pick the most natural reply, turn after turn.", minutes: 5 },
  { id: "reading-race", name: "Reading Race", skill: "reading" as Skill, summary: "Read accurately, then answer against the clock.", minutes: 4 },
  { id: "error-hunter", name: "Error Hunter", skill: "grammar" as Skill, summary: "Find and fix the mistakes in each sentence.", minutes: 4 },
  { id: "brain-training", name: "Daily Brain Training", skill: "vocabulary" as Skill, summary: "Five quick mixed-skill rounds.", minutes: 3 },
  { id: "word-connections", name: "Word Connections", skill: "vocabulary" as Skill, summary: "Group words that belong together.", minutes: 4 },
  { id: "story-builder", name: "Story Builder", skill: "writing" as Skill, summary: "Order sentences into a story that makes sense.", minutes: 5 },
  { id: "pronunciation-challenge", name: "Pronunciation Challenge", skill: "pronunciation" as Skill, summary: "Practise the sounds that are hardest for you.", minutes: 4 },
  { id: "survival-english", name: "Survival English", skill: "speaking" as Skill, summary: "Get through real-life missions using English.", minutes: 8 },
];

export const stories = [
  {
    id: "bens-first-day",
    title: "Ben's first day",
    level: "A1",
    minutes: 4,
    words: 132,
    summary: "Ben starts a new job at a busy café.",
    paragraphs: [
      "Ben is twenty-two. Today is his first day at a small café in the city. He gets up at six o'clock and has a quick breakfast.",
      "The café opens at seven. His manager, Rosa, is friendly. She shows him the coffee machine and the cash register. “Don't worry,” she says. “Everyone is nervous on the first day.”",
      "At eight o'clock the café is very busy. A man asks for a large coffee with milk. Ben makes it carefully. The man smiles and says, “Perfect, thank you.”",
      "In the afternoon Ben cleans the tables and helps in the kitchen. At four o'clock Rosa says, “Good work today, Ben.” He is tired, but he is happy. He wants to come back tomorrow.",
    ],
    glossary: [
      { word: "manager", meaning: "the person in charge of a place or a team" },
      { word: "cash register", meaning: "a machine in a shop that holds money and records sales" },
      { word: "nervous", meaning: "a little worried or afraid" },
      { word: "carefully", meaning: "with attention, so that you don't make a mistake" },
    ],
    questions: [
      { q: "What time does the café open?", options: ["Six o'clock", "Seven o'clock", "Eight o'clock"], answer: 1 },
      { q: "How does Ben feel at the end of the day?", options: ["Tired but happy", "Bored", "Angry"], answer: 0 },
    ],
  },
  { id: "rainy-market", title: "A rainy market", level: "Pre-A1", minutes: 2, words: 60, summary: "Maya buys red apples in the rain.", paragraphs: [], glossary: [], questions: [] },
  { id: "lost-at-the-station", title: "Lost at the station", level: "A2", minutes: 6, words: 240, summary: "Tom asks for directions in a city he doesn't know.", paragraphs: [], glossary: [], questions: [] },
  { id: "the-interview", title: "The interview", level: "B1", minutes: 8, words: 410, summary: "Lena prepares for an interview in English.", paragraphs: [], glossary: [], questions: [] },
  { id: "the-pitch", title: "The pitch", level: "B2", minutes: 10, words: 620, summary: "Two founders present their idea to investors.", paragraphs: [], glossary: [], questions: [] },
];

export const situations = [
  { id: "home", name: "Home", range: "Pre-A1–A1", missions: 6 },
  { id: "college", name: "College", range: "A1–B2", missions: 8 },
  { id: "classroom", name: "Classroom", range: "Pre-A1–A2", missions: 6 },
  { id: "friends", name: "Friends", range: "A1–B1", missions: 7 },
  { id: "shopping", name: "Shopping", range: "A1–A2", missions: 6 },
  { id: "restaurants", name: "Restaurants", range: "A1–B1", missions: 6 },
  { id: "travel", name: "Travel", range: "A2–B2", missions: 9 },
  { id: "transportation", name: "Transportation", range: "A1–A2", missions: 5 },
  { id: "healthcare", name: "Healthcare communication", range: "A2–B2", missions: 7 },
  { id: "banking", name: "Banking", range: "A2–B1", missions: 5 },
  { id: "technology", name: "Technology", range: "A2–C1", missions: 7 },
  { id: "customer-service", name: "Customer service", range: "B1–B2", missions: 6 },
  { id: "job-interviews", name: "Job interviews", range: "B1–C1", missions: 6 },
  { id: "workplace", name: "Workplace", range: "A2–C1", missions: 9 },
  { id: "business-meetings", name: "Business meetings", range: "B2–C1", missions: 6 },
  { id: "entrepreneurship", name: "Entrepreneurship", range: "B2–C2", missions: 5 },
  { id: "international", name: "International communication", range: "B2–C2", missions: 5 },
];

export const scenarios = [
  { id: "introduce-yourself", title: "Introduce yourself", band: "Beginner", level: "A1", turns: 6, setting: "You meet a new classmate before class starts." },
  { id: "buy-something", title: "Buy something at a shop", band: "Beginner", level: "A1", turns: 8, setting: "You want to buy a bottle of water and some fruit." },
  { id: "talk-about-family", title: "Talk about your family", band: "Beginner", level: "A1", turns: 8, setting: "A friend asks about the people in your photo." },
  { id: "travel-check-in", title: "Check in at a hotel", band: "Intermediate", level: "A2", turns: 10, setting: "You arrive late and your booking has a problem." },
  { id: "give-an-opinion", title: "Give your opinion", band: "Intermediate", level: "B1", turns: 10, setting: "Your study group is choosing a project topic." },
  { id: "job-interview", title: "Job interview", band: "Advanced", level: "B2", turns: 12, setting: "An interview for a junior analyst role." },
  { id: "business-meeting", title: "Lead a business meeting", band: "Advanced", level: "C1", turns: 14, setting: "You run a weekly update with three colleagues." },
  { id: "negotiate", title: "Negotiate a price", band: "Advanced", level: "B2", turns: 12, setting: "You're agreeing terms with a supplier." },
];

export const tutorThread = [
  { from: "you" as const, text: "Is this right? I have lived here since three years." },
  {
    from: "tutor" as const,
    text: "Almost. Use for with a length of time, and since with the moment something started.",
    correction: { wrong: "since three years", right: "for three years" },
    examples: ["I have lived here for three years.", "I have lived here since 2023."],
  },
  { from: "you" as const, text: "So since is for a date?" },
  {
    from: "tutor" as const,
    text: "Yes, since goes with a starting point: a date, a time, or an event, like since Monday, since 9 am or since I moved. Want three quick questions to check?",
  },
];

export const grammarTopics = [
  { id: "present-simple", title: "Present simple", level: "A1", group: "Tenses", status: "learning" as const },
  { id: "present-continuous", title: "Present continuous", level: "A1", group: "Tenses", status: "new" as const },
  { id: "articles", title: "Articles: a, an, the", level: "A1", group: "Nouns and articles", status: "learning" as const },
  { id: "countable-uncountable", title: "Countable and uncountable nouns", level: "A1", group: "Nouns and articles", status: "new" as const },
  { id: "past-simple", title: "Past simple", level: "A2", group: "Tenses", status: "new" as const },
  { id: "present-perfect", title: "Present perfect", level: "B1", group: "Tenses", status: "new" as const },
  { id: "modal-verbs", title: "Modal verbs: can, must, should", level: "A2", group: "Verbs", status: "new" as const },
  { id: "first-conditional", title: "First conditional", level: "B1", group: "Conditionals", status: "new" as const },
  { id: "passive-voice", title: "The passive", level: "B1", group: "Verbs", status: "new" as const },
  { id: "reported-speech", title: "Reported speech", level: "B1", group: "Clauses", status: "new" as const },
  { id: "relative-clauses", title: "Relative clauses", level: "B1", group: "Clauses", status: "new" as const },
  { id: "gerunds-infinitives", title: "Gerunds and infinitives", level: "B2", group: "Verbs", status: "new" as const },
];

export const presentSimple = {
  title: "Present simple",
  level: "A1",
  purpose: "Talk about habits, routines, facts and timetables.",
  prerequisites: ["Subject pronouns: I, you, he, she, it, we, they", "The verb be"],
  uses: [
    { use: "Habits and routines", example: "I drink tea every morning." },
    { use: "Facts and things that are generally true", example: "Water boils at 100 °C." },
    { use: "Timetables and schedules", example: "The train leaves at 6:15." },
  ],
  form: [
    { label: "Positive", pattern: "subject + verb (add -s/-es with he, she, it)", example: "She works in a bank." },
    { label: "Negative", pattern: "subject + do not / does not + verb", example: "He doesn't work on Sundays." },
    { label: "Question", pattern: "Do / Does + subject + verb?", example: "Do you work here?" },
  ],
  spelling: [
    { rule: "Most verbs: add -s", example: "work → works" },
    { rule: "Verbs ending in -s, -sh, -ch, -x, -o: add -es", example: "watch → watches, go → goes" },
    { rule: "Consonant + y: change y to -ies", example: "study → studies" },
    { rule: "Vowel + y: just add -s", example: "play → plays" },
    { rule: "Irregular", example: "have → has" },
  ],
  mistakes: [
    { wrong: "She don't like coffee.", right: "She doesn't like coffee." },
    { wrong: "He go to work by bus.", right: "He goes to work by bus." },
    { wrong: "Does she likes music?", right: "Does she like music?" },
  ],
};

export const dictionaryEntry = {
  word: "achieve",
  syllables: "a·chieve",
  partOfSpeech: "verb",
  level: "B1",
  ipa: { uk: "/əˈtʃiːv/", us: "/əˈtʃiːv/" },
  senses: [
    {
      meaning: "to succeed in doing or getting something, usually after a lot of effort",
      examples: ["She achieved her goal of speaking English at work.", "We achieved a lot in the first month."],
    },
  ],
  forms: "achieves, achieved, achieving",
  family: [
    { word: "achievement", type: "noun" },
    { word: "achiever", type: "noun" },
    { word: "achievable", type: "adjective" },
  ],
  collocations: ["achieve a goal", "achieve success", "achieve results"],
  synonyms: ["accomplish", "attain", "reach"],
  antonyms: ["fail", "miss"],
};

export const confusingWords = [
  { word: "though", ipa: "/ðəʊ/ (UK), /ðoʊ/ (US)", meaning: "despite the fact that" },
  { word: "through", ipa: "/θruː/", meaning: "from one side to the other" },
  { word: "thought", ipa: "/θɔːt/ (UK), /θɑːt/ (US)", meaning: "past of think; an idea" },
  { word: "tough", ipa: "/tʌf/", meaning: "difficult; strong" },
];

export const flashcardDecks = [
  { id: "due", name: "Due today", count: 12, kind: "Smart review" },
  { id: "unit-2", name: "Unit 2: Letter sounds", count: 24, kind: "Course deck" },
  { id: "saved", name: "My saved words", count: 8, kind: "Personal" },
  { id: "work", name: "Words for work", count: 30, kind: "Personal" },
];

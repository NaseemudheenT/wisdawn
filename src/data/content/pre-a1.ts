import type { LessonBrief } from "../types";
import { arrange, blank, dialogue, listen, multi, notice, pick, pitfalls, read, rule, say, spell, task, teach, write, type Draft } from "./builders";

/**
 * Pre-A1 Foundations course content, keyed by lesson title.
 * British English (en-GB) spelling and audio; London examples throughout.
 * IPA follows the Cambridge/Oxford learner's dictionary conventions for British English.
 */

export interface LessonDraft {
  objective: string;
  words?: string[];
  items: Draft[];
  brief?: LessonBrief;
  canDo?: string;
}

/* Alphabet ------------------------------------------------------------------ */

const LETTERS: Record<string, { ipa: string; word: string; emoji: string }> = {
  A: { ipa: "/eɪ/", word: "apple", emoji: "🍎" },
  B: { ipa: "/biː/", word: "bus", emoji: "🚌" },
  C: { ipa: "/siː/", word: "cat", emoji: "🐱" },
  D: { ipa: "/diː/", word: "dog", emoji: "🐶" },
  E: { ipa: "/iː/", word: "egg", emoji: "🥚" },
  F: { ipa: "/ef/", word: "fish", emoji: "🐟" },
  G: { ipa: "/dʒiː/", word: "girl", emoji: "👧" },
  H: { ipa: "/eɪtʃ/", word: "hat", emoji: "🎩" },
  I: { ipa: "/aɪ/", word: "insect", emoji: "🐞" },
  J: { ipa: "/dʒeɪ/", word: "juice", emoji: "🧃" },
  K: { ipa: "/keɪ/", word: "key", emoji: "🔑" },
  L: { ipa: "/el/", word: "lion", emoji: "🦁" },
  M: { ipa: "/em/", word: "map", emoji: "🗺️" },
  N: { ipa: "/en/", word: "nose", emoji: "👃" },
  O: { ipa: "/əʊ/", word: "orange", emoji: "🍊" },
  P: { ipa: "/piː/", word: "pen", emoji: "🖊️" },
  Q: { ipa: "/kjuː/", word: "queen", emoji: "👑" },
  R: { ipa: "/ɑː/", word: "red", emoji: "🔴" },
  S: { ipa: "/es/", word: "sun", emoji: "☀️" },
  T: { ipa: "/tiː/", word: "tea", emoji: "🍵" },
  U: { ipa: "/juː/", word: "umbrella", emoji: "☂️" },
  V: { ipa: "/viː/", word: "van", emoji: "🚐" },
  W: { ipa: "/ˈdʌb.əl.juː/", word: "water", emoji: "💧" },
  X: { ipa: "/eks/", word: "fox", emoji: "🦊" },
  Y: { ipa: "/waɪ/", word: "yellow", emoji: "🟡" },
  Z: { ipa: "/zed/", word: "zebra", emoji: "🦓" },
};
const ALPHABET = Object.keys(LETTERS);
const lookalike: Record<string, string[]> = {
  b: ["d", "p", "q"],
  d: ["b", "p", "q"],
  p: ["q", "b", "d"],
  q: ["p", "g", "d"],
  g: ["q", "j", "y"],
  m: ["n", "w", "u"],
  n: ["m", "u", "h"],
  u: ["n", "v", "w"],
  i: ["l", "j", "t"],
  l: ["i", "t", "j"],
};

function others(letter: string, pool: string[], n = 3) {
  const near = lookalike[letter.toLowerCase()]?.map((x) => x.toUpperCase()) ?? [];
  const rest = pool.filter((x) => x !== letter && !near.includes(x));
  return [...near, ...rest].slice(0, n);
}

function letterLesson(group: string[]): LessonDraft {
  const [first, last] = [group[0], group[group.length - 1]];
  const lower = (l: string) => l.toLowerCase();
  const items: Draft[] = [
    teach(
      `Letters ${first} to ${last}`,
      "Each letter has a name. Tap a letter to hear it, then say it with the voice.",
      group.map((l) => ({ text: `${l} ${lower(l)}`, ipa: LETTERS[l].ipa, note: `${LETTERS[l].emoji} ${LETTERS[l].word}` })),
      { tip: group.includes("Z") ? "In British English, Z is “zed”. In American English it is “zee”." : "Say the name slowly first, then a little faster." },
    ),
  ];
  group.forEach((l, i) => {
    const pool = ALPHABET.slice(Math.max(0, ALPHABET.indexOf(first) - 2), ALPHABET.indexOf(last) + 3);
    if (i % 2 === 0) {
      items.push(listen(`${l}.`, [l, ...others(l, pool)], l, `That was the letter ${l}, said ${LETTERS[l].ipa}.`, "Which letter do you hear?"));
    } else {
      const smalls = [lower(l), ...(lookalike[lower(l)] ?? others(l, pool).map(lower))].slice(0, 4);
      items.push(pick(`Which small letter goes with ${l}?`, smalls, lower(l), `Capital ${l} and small ${lower(l)} are the same letter.`));
    }
  });
  const w = group[1];
  items.push(
    pick(
      `${LETTERS[w].emoji} “${LETTERS[w].word}” starts with which letter?`,
      group.slice(0, 4).includes(w) ? group.slice(0, 4) : [w, ...group.slice(0, 3)],
      w,
      `${LETTERS[w].word} starts with ${w}.`,
    ),
  );
  items.push(arrange("Put the letters in alphabet order", group.join(" "), `The order is ${group.join(", ")}.`));
  items.push(spell(lower(group[group.length - 2]), `You heard the letter ${group[group.length - 2]}.`, `${group[group.length - 2]}.`));
  items.push(say(group.join(", "), "Say each letter name clearly, with a short pause between them."));
  return { objective: `Name, hear and write the letters ${first} to ${last}.`, words: group.map((l) => LETTERS[l].word), items };
}

/* Vocabulary lesson helper ------------------------------------------------------ */

type Vocab = [word: string, emoji: string, ipa: string];

function vocabCore(title: string, body: string, words: Vocab[], tip?: string): Draft[] {
  const list = words.map((w) => w[0]);
  const items: Draft[] = [
    teach(
      title,
      body,
      words.slice(0, 5).map(([text, emoji, ipa]) => ({ text, ipa, note: emoji })),
      tip ? { tip } : {},
    ),
  ];
  if (words.length > 5) items.push(teach(`More ${title.toLowerCase()}`, "Tap each word to hear it.", words.slice(5).map(([text, emoji, ipa]) => ({ text, ipa, note: emoji }))));
  words.slice(0, 4).forEach(([word, emoji], i) => {
    const wrong = list.filter((x) => x !== word).slice(i, i + 3);
    const opts = [word, ...(wrong.length === 3 ? wrong : list.filter((x) => x !== word).slice(0, 3))];
    items.push(pick(`${emoji}  What is this?`, opts, word, `${emoji} is “${word}”.`));
  });
  words.slice(4, 6).forEach(([word]) => {
    items.push(listen(word, [word, ...list.filter((x) => x !== word).slice(0, 3)], word, `You heard “${word}”.`));
  });
  return items;
}

/* The course ------------------------------------------------------------------ */

export const preA1: Record<string, LessonDraft> = {
  "Welcome to English": {
    objective: "Meet the English alphabet and say your first words.",
    words: ["hello", "thank you", "goodbye"],
    items: [
      teach("Welcome to English", "English is written with 26 letters. Every word you will learn is made from them.", [
        { text: "Hello", ipa: "/həˈləʊ/", note: "👋" },
        { text: "Thank you", ipa: "/ˈθæŋk juː/", note: "🙏" },
        { text: "London", ipa: "/ˈlʌn.dən/", note: "🇬🇧" },
      ]),
      teach("Capital and small letters", "Each letter has two shapes: a capital letter and a small letter. Names and sentences start with a capital.", [
        { text: "A a" },
        { text: "B b" },
        { text: "London", mark: "L", note: "Names start with a capital" },
      ]),
      pick("How many letters are in the English alphabet?", ["24", "26", "28", "30"], "26", "The English alphabet has 26 letters, from A to Z."),
      listen("Hello", ["Hello", "Goodbye", "Thank you"], "Hello", "“Hello” is how you greet someone."),
      pick("Which one is a capital letter?", ["a", "B", "c", "d"], "B", "B is a capital letter. Its small letter is b."),
      pick("Which one is a small letter?", ["A", "B", "c", "D"], "c", "c is a small letter. Its capital is C."),
      listen("Thank you", ["Please", "Thank you", "Sorry"], "Thank you", "You say “thank you” when someone helps you."),
      arrange("Put the letters in order", "A B C", "The alphabet starts A, B, C."),
      say("Hello!", "Say hello with a friendly voice: /həˈləʊ/.", "/həˈləʊ/"),
    ],
  },
  "Letters A to E": letterLesson(["A", "B", "C", "D", "E"]),
  "Letters F to J": letterLesson(["F", "G", "H", "I", "J"]),
  "Letters K to O": letterLesson(["K", "L", "M", "N", "O"]),
  "Letters P to T": letterLesson(["P", "Q", "R", "S", "T"]),
  "Letters U to Z": letterLesson(["U", "V", "W", "X", "Y", "Z"]),
  "Uppercase and lowercase": {
    objective: "Match every capital letter with its small letter, including the tricky ones.",
    items: [
      teach("Letters that look alike", "Some small letters look like each other. Look at which way they face.", [
        { text: "b d", note: "b has its tummy on the right, d on the left" },
        { text: "p q", note: "p points left at the bottom, q points right" },
        { text: "m n", note: "m has two humps, n has one" },
      ]),
      pick("Which small letter goes with D?", ["b", "d", "p", "q"], "d", "Capital D goes with small d."),
      pick("Which small letter goes with Q?", ["p", "q", "g", "d"], "q", "Capital Q goes with small q."),
      pick("Which small letter goes with G?", ["g", "q", "j", "y"], "g", "Capital G goes with small g."),
      pick("Which small letter goes with R?", ["r", "n", "h", "v"], "r", "Capital R goes with small r."),
      pick("Which capital goes with e?", ["E", "F", "B", "A"], "E", "Small e goes with capital E."),
      multi("Select the capital letters", ["b", "M", "t", "Q", "e", "H"], ["M", "Q", "H"], "M, Q and H are capitals. b, t and e are small letters."),
      spell("london", "Names like London start with a capital letter: London.", "London"),
    ],
  },
  "Match the pairs": {
    objective: "Find capital and small letter pairs quickly.",
    items: [
      pick("Which pair matches?", ["B b", "B d", "D b", "P q"], "B b", "B and b are the same letter."),
      pick("Which pair matches?", ["N m", "M m", "W m", "M n"], "M m", "M and m are the same letter."),
      pick("Which pair matches?", ["Q p", "P q", "P p", "B p"], "P p", "P and p are the same letter."),
      pick("Which pair matches?", ["Y y", "Y v", "V y", "U y"], "Y y", "Y and y are the same letter."),
      pick("Which pair matches?", ["A e", "E a", "A a", "O a"], "A a", "A and a are the same letter."),
      pick("Which pair matches?", ["L i", "I l", "L l", "T l"], "L l", "L and l are the same letter."),
      multi("Select every matching pair", ["G g", "G q", "H h", "K x", "S s"], ["G g", "H h", "S s"], "G g, H h and S s match."),
    ],
  },
  "The five vowel letters": {
    objective: "Know the five vowel letters and spot them in words.",
    words: ["apple", "egg", "insect", "orange", "umbrella"],
    items: [
      teach("Vowels", "Five letters are vowels: a, e, i, o and u. Every English word has at least one vowel sound.", [
        { text: "a e i o u" },
        { text: "apple", mark: "a", note: "🍎" },
        { text: "umbrella", mark: "u", note: "☂️" },
      ], { tip: "The other 21 letters are consonants." }),
      multi("Select all the vowels", ["a", "b", "e", "k", "o", "s"], ["a", "e", "o"], "a, e and o are vowels. b, k and s are consonants."),
      pick("Which word starts with a vowel?", ["🍎 apple", "🚌 bus", "🐱 cat", "🐶 dog"], "🍎 apple", "Apple starts with the vowel a."),
      pick("Which word starts with a vowel?", ["🍵 tea", "🍊 orange", "👑 queen", "🗺️ map"], "🍊 orange", "Orange starts with the vowel o."),
      pick("How many vowels are in “London”?", ["1", "2", "3", "4"], "2", "L-o-n-d-o-n has two vowels: o and o."),
      pick("Which letter is a vowel?", ["t", "r", "u", "s"], "u", "u is one of the five vowels."),
      arrange("Put the vowels in order", "a e i o u", "The vowels in alphabet order are a, e, i, o, u."),
      say("a, e, i, o, u", "Say the five vowel names: /eɪ/, /iː/, /aɪ/, /əʊ/, /juː/."),
    ],
  },
  "Consonant letters": {
    objective: "Know the consonant letters and tell them from vowels.",
    items: [
      teach("Consonants", "Consonants are the 21 letters that are not vowels. Most words mix vowels and consonants.", [
        { text: "b c d f g h j k l m n p q r s t v w x y z" },
        { text: "bus", mark: "b", note: "b and s are consonants" },
      ], { tip: "y can act like a vowel too, as in “my” and “happy”." }),
      pick("Which letter is a consonant?", ["a", "e", "m", "o"], "m", "m is a consonant."),
      multi("Select all the consonants", ["t", "a", "p", "i", "z", "u"], ["t", "p", "z"], "t, p and z are consonants."),
      pick("How many consonants are in “bus”?", ["1", "2", "3"], "2", "b and s are consonants. u is a vowel."),
      pick("Which word has only one vowel?", ["cat", "apple", "orange", "banana"], "cat", "cat has one vowel: a."),
      pick("Which letter can sometimes act like a vowel?", ["y", "t", "k", "b"], "y", "y is a vowel sound in words like “my” and “happy”."),
      spell("dog", "d-o-g: two consonants and one vowel."),
    ],
  },

  /* Unit 2 -------------------------------------------------------------------- */
  "A letter's name and its sound": {
    objective: "Tell a letter's name from the sound it makes in words.",
    words: ["bus", "map", "sun"],
    items: [
      teach("Name and sound", "A letter has a name, like “bee” for b. In words, it makes a sound, like /b/ in bus.", [
        { text: "bus", ipa: "/bʌs/", mark: "b", note: "name: bee · sound: /b/" },
        { text: "map", ipa: "/mæp/", mark: "m", note: "name: em · sound: /m/" },
        { text: "sun", ipa: "/sʌn/", mark: "s", note: "name: ess · sound: /s/" },
      ], { tip: "When you read, use the sound, not the name." }),
      pick("Which word starts with the sound /s/?", ["☀️ sun", "🦓 zebra", "🐱 cat", "🍵 tea"], "☀️ sun", "Sun starts with /s/."),
      pick("Which word starts with the sound /m/?", ["🗺️ map", "👃 nose", "🚌 bus", "🖊️ pen"], "🗺️ map", "Map starts with /m/."),
      listen("bus", ["bus", "pus", "dust"], "bus", "Bus starts with /b/: press your lips together, then open."),
      pick("The letter t makes which sound in “tea”?", ["/t/", "/d/", "/tiː/ (its name)"], "/t/", "In words, t makes a short /t/, not its name /tiː/."),
      say("bus, map, sun", "Start each word with the letter's sound: /b/, /m/, /s/."),
      spell("sun", "s-u-n: /s/ /ʌ/ /n/."),
    ],
  },
  "Hear the first sound": {
    objective: "Hear the first sound in a word and match it to a letter.",
    words: ["map", "dog", "fish", "pen", "tea", "red"],
    items: [
      teach("Listen for the start", "Say the word slowly. The first sound you hear tells you the first letter.", [
        { text: "dog", ipa: "/dɒɡ/", mark: "d" },
        { text: "fish", ipa: "/fɪʃ/", mark: "f" },
        { text: "red", ipa: "/red/", mark: "r" },
      ]),
      listen("map", ["m", "n", "b", "p"], "m", "Map starts with /m/.", "What is the first letter?"),
      listen("dog", ["d", "b", "t", "g"], "d", "Dog starts with /d/.", "What is the first letter?"),
      listen("fish", ["f", "v", "p", "s"], "f", "Fish starts with /f/.", "What is the first letter?"),
      listen("pen", ["p", "b", "t", "d"], "p", "Pen starts with /p/.", "What is the first letter?"),
      listen("tea", ["t", "d", "c", "p"], "t", "Tea starts with /t/.", "What is the first letter?"),
      listen("red", ["r", "l", "w", "e"], "r", "Red starts with /r/.", "What is the first letter?"),
      say("pen, tea, red", "Make the first sound of each word strong and clear."),
    ],
  },
  "Short vowels: i, o and u": {
    objective: "Hear, say and spell the short i, o and u sounds.",
    words: ["sit", "pin", "big", "hot", "dog", "top", "bus", "sun", "cup"],
    items: [
      teach("Short i", "In short words, i makes a quick sound with a small smile.", [
        { text: "sit", ipa: "/sɪt/", mark: "i" },
        { text: "pin", ipa: "/pɪn/", mark: "i" },
        { text: "big", ipa: "/bɪɡ/", mark: "i" },
      ], { sound: { symbol: "/ɪ/", label: "short i" } }),
      teach("Short o and short u", "In British English, short o is round and open. Short u is relaxed, in the middle of the mouth.", [
        { text: "hot", ipa: "/hɒt/", mark: "o" },
        { text: "dog", ipa: "/dɒɡ/", mark: "o" },
        { text: "sun", ipa: "/sʌn/", mark: "u" },
        { text: "cup", ipa: "/kʌp/", mark: "u" },
      ], { tip: "Think of a London bus: /bʌs/." }),
      listen("pin", ["pin", "pen", "pan"], "pin", "Pin has short i /ɪ/."),
      listen("hot", ["hot", "hat", "hut"], "hot", "Hot has short o /ɒ/."),
      listen("cup", ["cup", "cap", "cop"], "cup", "Cup has short u /ʌ/."),
      spell("dog", "d-o-g, with short o /ɒ/."),
      spell("big", "b-i-g, with short i /ɪ/."),
      blank("A London", "is red.", ["bus", "bis", "bos"], "bus", "The word is bus /bʌs/, with short u."),
      arrange("Build the sentence", "The dog is big", "The dog is big: short o in dog, short i in big and is."),
      say("a big red bus", "Keep each vowel short: /ə bɪɡ red bʌs/."),
    ],
  },
  "Short vowel practice": {
    objective: "Tell all five short vowels apart by ear.",
    items: [
      listen("bed", ["bad", "bed", "bid"], "bed", "Bed has short e /e/."),
      listen("hat", ["hat", "hot", "hut"], "hat", "Hat has short a /æ/."),
      listen("sit", ["sat", "set", "sit"], "sit", "Sit has short i /ɪ/."),
      listen("cut", ["cat", "cot", "cut"], "cut", "Cut has short u /ʌ/."),
      listen("top", ["tap", "tip", "top"], "top", "Top has short o /ɒ/."),
      spell("ten", "t-e-n, with short e."),
      spell("cat", "c-a-t, with short a."),
      pick("Which word has short u?", ["sun", "sin", "sat", "set"], "sun", "Sun has short u /ʌ/."),
      say("hat, hot, hut", "Change only the vowel: /æ/, /ɒ/, /ʌ/."),
    ],
  },
  "Long vowels say their name": {
    objective: "Hear long vowels and know that they say their letter name.",
    words: ["cake", "me", "bike", "home", "cube"],
    items: [
      teach("Long vowels", "A long vowel sounds like the letter's name.", [
        { text: "cake", ipa: "/keɪk/", mark: "a" },
        { text: "me", ipa: "/miː/", mark: "e" },
        { text: "bike", ipa: "/baɪk/", mark: "i" },
        { text: "home", ipa: "/həʊm/", mark: "o" },
        { text: "cube", ipa: "/kjuːb/", mark: "u" },
      ]),
      pick("Which word has a long a sound?", ["cake", "cat", "cap", "can"], "cake", "Cake has long a /eɪ/, like the name of A."),
      pick("Which word has a long i sound?", ["bike", "big", "bit", "bin"], "bike", "Bike has long i /aɪ/."),
      listen("home", ["home", "hop", "hum"], "home", "Home has long o /əʊ/."),
      listen("cube", ["cub", "cube", "cup"], "cube", "Cube has long u /juː/."),
      spell("bike", "b-i-k-e: the e at the end is silent."),
      say("cake, bike, home", "Let each vowel say its name."),
    ],
  },
  "Silent e at the end": {
    objective: "Use a silent e to change a short vowel into a long one.",
    words: ["tape", "pine", "hope", "cube", "kite"],
    items: [
      teach("Magic e", "An e at the end of a short word is silent, but it makes the vowel before it say its name.", [
        { text: "tap → tape", ipa: "/tæp/ → /teɪp/" },
        { text: "pin → pine", ipa: "/pɪn/ → /paɪn/" },
        { text: "hop → hope", ipa: "/hɒp/ → /həʊp/" },
        { text: "cub → cube", ipa: "/kʌb/ → /kjuːb/" },
      ]),
      blank("Add a silent e: tap →", "", ["tape", "tapp", "taep"], "tape", "tap + e = tape /teɪp/."),
      blank("Add a silent e: kit →", "", ["kite", "kitt", "kiet"], "kite", "kit + e = kite /kaɪt/."),
      listen("hope", ["hop", "hope"], "hope", "Hope has long o /əʊ/ because of the silent e."),
      listen("pin", ["pin", "pine"], "pin", "Pin has short i. Pine would have long i."),
      pick("Which word has a silent e?", ["hat", "home", "hot", "hut"], "home", "In home, the e is silent and o says its name."),
      spell("kite", "k-i-t-e."),
      say("tap, tape", "Hear the difference: short /æ/, then long /eɪ/."),
    ],
  },
  "Story: Pat and Pete": {
    objective: "Read a short story with short and long vowels and answer questions.",
    words: ["park", "tree", "black"],
    items: [
      teach(
        "Pat and Pete",
        "Pat has a red hat. Pete has a big black dog. The dog is called Ted. Pat and Pete take Ted to a park in London. Ted sees a cat! The cat runs up a tree.",
        [{ text: "Pat has a red hat.", mark: "a" }, { text: "Pete has a big black dog.", mark: "e" }],
        { tip: "Tap the play button to hear each line, then read along." },
      ),
      pick("What colour is Pat's hat?", ["red", "black", "big"], "red", "“Pat has a red hat.”"),
      pick("What is the dog called?", ["Pat", "Pete", "Ted"], "Ted", "“The dog is called Ted.”"),
      pick("Where is the park?", ["in London", "in Paris", "at home"], "in London", "They go to a park in London."),
      pick("What does Ted see?", ["a cat", "a bus", "a bird"], "a cat", "“Ted sees a cat!”"),
      pick("Where does the cat go?", ["up a tree", "into a shop", "under a car"], "up a tree", "“The cat runs up a tree.”"),
      arrange("Build the sentence", "Pat has a red hat", "Pat has a red hat."),
      say("Pete has a big black dog.", "Read it slowly, then at a natural speed."),
    ],
  },
  "Consonants with one sound": {
    objective: "Say the consonants that always make the same sound.",
    words: ["van", "lip", "jam", "web", "zoo"],
    items: [
      teach("Steady consonants", "Many consonants make just one sound, wherever they are in a word.", [
        { text: "van", ipa: "/væn/", mark: "v" },
        { text: "lip", ipa: "/lɪp/", mark: "l" },
        { text: "jam", ipa: "/dʒæm/", mark: "j" },
        { text: "web", ipa: "/web/", mark: "w" },
        { text: "zoo", ipa: "/zuː/", mark: "z" },
      ]),
      pick("Which word starts with the same sound as “van”?", ["vet", "fan", "wet", "bet"], "vet", "Van and vet both start with /v/."),
      pick("Which word starts with the same sound as “jam”?", ["jet", "yet", "get", "set"], "jet", "Jam and jet both start with /dʒ/."),
      listen("zoo", ["zoo", "sue", "two"], "zoo", "Zoo starts with /z/, a buzzing sound."),
      listen("web", ["web", "verb", "bed"], "web", "Web starts with /w/: round your lips."),
      spell("lip", "l-i-p."),
      spell("van", "v-a-n."),
      say("van, web, zoo", "Feel the buzz on /v/ and /z/, and round your lips for /w/."),
    ],
  },
  "Hard and soft c and g": {
    objective: "Know when c sounds like /k/ or /s/, and g like /ɡ/ or /dʒ/.",
    words: ["city", "ice", "giant", "page", "cup", "go"],
    items: [
      teach("Hard and soft c", "c is usually hard /k/. Before e, i or y it is often soft /s/.", [
        { text: "cat", ipa: "/kæt/", mark: "c", note: "hard" },
        { text: "cup", ipa: "/kʌp/", mark: "c", note: "hard" },
        { text: "city", ipa: "/ˈsɪt.i/", mark: "c", note: "soft" },
        { text: "ice", ipa: "/aɪs/", mark: "c", note: "soft" },
      ]),
      teach("Hard and soft g", "g is usually hard /ɡ/. Before e, i or y it is often soft /dʒ/.", [
        { text: "go", ipa: "/ɡəʊ/", mark: "g", note: "hard" },
        { text: "bag", ipa: "/bæɡ/", mark: "g", note: "hard" },
        { text: "giant", ipa: "/ˈdʒaɪ.ənt/", mark: "g", note: "soft" },
        { text: "page", ipa: "/peɪdʒ/", mark: "g", note: "soft" },
      ], { tip: "Some words break the rule, like “get” and “girl”." }),
      pick("In which word does c sound like /s/?", ["cat", "city", "cup", "cot"], "city", "c before i is soft: city /ˈsɪt.i/."),
      pick("In which word does g sound like /dʒ/?", ["go", "bag", "page", "got"], "page", "g before e is soft: page /peɪdʒ/."),
      multi("Select the words with a soft c", ["ice", "cap", "city", "cent", "cut"], ["ice", "city", "cent"], "c before e, i or y is soft: ice, city, cent."),
      listen("giant", ["giant", "guy", "gap"], "giant", "Giant starts with soft g /dʒ/."),
      spell("city", "c-i-t-y."),
      say("cat, city, go, giant", "Hard, soft, hard, soft."),
    ],
  },

  /* Unit 3 -------------------------------------------------------------------- */
  "sh and ch": {
    objective: "Hear, say and spell the sh /ʃ/ and ch /tʃ/ sounds.",
    words: ["ship", "shop", "fish", "chip", "chin", "lunch"],
    items: [
      teach("sh and ch", "Two letters can make one sound. sh is a long, quiet /ʃ/. ch is short and sharp /tʃ/.", [
        { text: "ship", ipa: "/ʃɪp/", mark: "sh" },
        { text: "fish", ipa: "/fɪʃ/", mark: "sh" },
        { text: "chip", ipa: "/tʃɪp/", mark: "ch" },
        { text: "lunch", ipa: "/lʌntʃ/", mark: "ch" },
      ], { tip: "Fish and chips is a classic British meal." }),
      listen("ship", ["ship", "chip", "sip"], "ship", "Ship starts with /ʃ/."),
      listen("chin", ["shin", "chin", "tin"], "chin", "Chin starts with /tʃ/."),
      pick("Which word ends with sh?", ["fish", "rich", "much", "lunch"], "fish", "f-i-sh ends with sh."),
      blank("A", "sails on the River Thames.", ["ship", "chip", "sip"], "ship", "A ship sails on water."),
      spell("shop", "sh-o-p."),
      arrange("Build the sentence", "I like fish and chips", "I like fish and chips."),
      say("fish and chips", "Make sh long /ʃ/ and ch short /tʃ/."),
    ],
  },
  "The two th sounds": {
    objective: "Say the quiet th /θ/ and the buzzing th /ð/.",
    words: ["think", "three", "bath", "this", "that", "mother"],
    items: [
      teach("Two th sounds", "Put your tongue between your teeth and blow. Without voice it is /θ/. With voice it is /ð/.", [
        { text: "think", ipa: "/θɪŋk/", mark: "th", note: "quiet" },
        { text: "three", ipa: "/θriː/", mark: "th", note: "quiet" },
        { text: "this", ipa: "/ðɪs/", mark: "th", note: "buzzing" },
        { text: "mother", ipa: "/ˈmʌð.ə/", mark: "th", note: "buzzing" },
      ]),
      listen("three", ["three", "tree", "free"], "three", "Three starts with /θ/, not /t/ or /f/."),
      listen("this", ["this", "dis", "fizz"], "this", "This starts with /ð/."),
      pick("Which word has the buzzing th /ð/?", ["think", "three", "that", "bath"], "that", "That has the voiced /ð/."),
      spell("bath", "b-a-th."),
      blank("Thank you, I", "so.", ["think", "sink", "fink"], "think", "I think so: /θɪŋk/."),
      say("thank you", "Tongue between your teeth for /θ/: /ˈθæŋk juː/.", "/ˈθæŋk juː/"),
    ],
  },
  "wh, ph and ck": {
    objective: "Read and spell wh, ph and ck.",
    words: ["what", "white", "phone", "photo", "duck", "clock"],
    items: [
      teach("wh, ph and ck", "wh usually sounds like /w/. ph sounds like /f/. ck sounds like /k/ after a short vowel.", [
        { text: "white", ipa: "/waɪt/", mark: "wh" },
        { text: "phone", ipa: "/fəʊn/", mark: "ph" },
        { text: "clock", ipa: "/klɒk/", mark: "ck" },
      ], { tip: "Big Ben is the bell inside a famous London clock tower." }),
      pick("ph makes which sound?", ["/f/", "/p/", "/h/", "/b/"], "/f/", "ph sounds like /f/, as in phone."),
      pick("Which word is spelled right?", ["duck", "duk", "dukk", "dukc"], "duck", "After a short vowel, /k/ is often spelled ck: duck."),
      blank("What time is it? Look at the", ".", ["clock", "clok", "klock"], "clock", "c-l-o-ck."),
      listen("white", ["white", "write", "bite"], "white", "White starts with wh /w/."),
      spell("phone", "ph-o-n-e."),
      spell("back", "b-a-ck."),
      say("What a nice photo!", "wh = /w/, ph = /f/."),
    ],
  },
  "Blends at the start: bl, cr, st": {
    objective: "Blend two consonants at the start of a word.",
    words: ["black", "blue", "crab", "cry", "stop", "star"],
    items: [
      teach("Starting blends", "In a blend you hear both letters, quickly one after the other.", [
        { text: "black", ipa: "/blæk/", mark: "bl" },
        { text: "crab", ipa: "/kræb/", mark: "cr" },
        { text: "stop", ipa: "/stɒp/", mark: "st" },
      ]),
      listen("black", ["back", "black", "lack"], "black", "Black starts with bl /bl/."),
      listen("star", ["star", "tar", "car"], "star", "Star starts with st /st/."),
      pick("Which word starts with st?", ["stop", "sit", "top", "spot"], "stop", "s-t-op."),
      pick("Which word starts with cr?", ["crab", "cab", "rob", "grab"], "crab", "c-r-ab."),
      spell("blue", "b-l-u-e."),
      arrange("Build the sentence", "The bus stops here", "The bus stops here."),
      say("black, crab, star", "Say both consonants: /bl/, /kr/, /st/."),
    ],
  },
  "Blends at the end: nd, st, mp": {
    objective: "Hear and spell blends at the end of words.",
    words: ["hand", "sand", "best", "fast", "lamp", "jump"],
    items: [
      teach("Ending blends", "Blends can come at the end too. Don't drop the last sound.", [
        { text: "hand", ipa: "/hænd/", mark: "nd" },
        { text: "fast", ipa: "/fɑːst/", mark: "st" },
        { text: "lamp", ipa: "/læmp/", mark: "mp" },
      ], { tip: "In southern British English, fast has a long a: /fɑːst/." }),
      listen("hand", ["hand", "had", "ham"], "hand", "Hand ends with nd."),
      listen("jump", ["jump", "jug", "jum"], "jump", "Jump ends with mp."),
      pick("Which word ends with st?", ["best", "bed", "bend", "bet"], "best", "b-e-st."),
      blank("Turn on the", ", please.", ["lamp", "lap", "lam"], "lamp", "l-a-mp."),
      spell("sand", "s-a-nd."),
      say("hand, best, lamp", "Hear both final sounds."),
    ],
  },
  "Silent letters: kn, wr, mb": {
    objective: "Spell words with silent k, w and b.",
    words: ["knee", "know", "knife", "write", "wrong", "lamb", "thumb"],
    items: [
      teach("Silent letters", "Some letters are written but not said.", [
        { text: "knife", ipa: "/naɪf/", mark: "k", note: "silent k" },
        { text: "write", ipa: "/raɪt/", mark: "w", note: "silent w" },
        { text: "lamb", ipa: "/læm/", mark: "b", note: "silent b" },
      ]),
      pick("Which letter is silent in “knife”?", ["k", "n", "f", "e"], "k", "In knife, k is silent: /naɪf/."),
      pick("Which letter is silent in “thumb”?", ["t", "h", "m", "b"], "b", "In thumb, b is silent: /θʌm/."),
      pick("Which word has a silent w?", ["write", "water", "window", "wet"], "write", "In write, w is silent: /raɪt/."),
      listen("know", ["know", "now", "no"], "know", "Know sounds just like “no”, but it is spelled k-n-o-w."),
      spell("knee", "k-n-e-e, with a silent k."),
      spell("wrong", "w-r-o-n-g, with a silent w."),
      say("I know how to write it.", "Don't say the k in know or the w in write."),
    ],
  },

  /* Unit 4 -------------------------------------------------------------------- */
  "Counting syllables": {
    objective: "Count the beats (syllables) in a word.",
    words: ["banana", "elephant", "umbrella"],
    items: [
      teach("Beats in words", "A syllable is one beat of a word. Clap as you say it.", [
        { text: "cat", note: "1 beat" },
        { text: "Lon·don", ipa: "/ˈlʌn.dən/", note: "2 beats" },
        { text: "ba·na·na", ipa: "/bəˈnɑː.nə/", note: "3 beats" },
      ]),
      pick("How many syllables are in “tea”?", ["1", "2", "3"], "1", "tea has one beat."),
      pick("How many syllables are in “London”?", ["1", "2", "3"], "2", "Lon·don has two beats."),
      pick("How many syllables are in “banana”?", ["2", "3", "4"], "3", "ba·na·na has three beats."),
      pick("How many syllables are in “elephant”?", ["2", "3", "4"], "3", "el·e·phant has three beats."),
      listen("umbrella", ["2", "3", "4"], "3", "um·brel·la has three beats.", "How many beats do you hear?"),
      say("ba-na-na", "Clap once for each beat."),
    ],
  },
  "Find the strong beat": {
    objective: "Find the stressed syllable in a word.",
    words: ["teacher", "today", "hotel"],
    items: [
      teach("Word stress", "In words with two or more beats, one beat is stronger: louder, longer and higher.", [
        { text: "TEA·cher", ipa: "/ˈtiː.tʃə/" },
        { text: "to·DAY", ipa: "/təˈdeɪ/" },
        { text: "LON·don", ipa: "/ˈlʌn.dən/" },
      ], { tip: "In IPA, the mark ˈ comes before the strong beat." }),
      listen("teacher", ["TEA·cher", "tea·CHER"], "TEA·cher", "The first beat is strong: /ˈtiː.tʃə/.", "Which beat is strong?"),
      listen("today", ["TO·day", "to·DAY"], "to·DAY", "The second beat is strong: /təˈdeɪ/.", "Which beat is strong?"),
      listen("hotel", ["HO·tel", "ho·TEL"], "ho·TEL", "The second beat is strong: /həʊˈtel/.", "Which beat is strong?"),
      pick("Which is right for “banana”?", ["BA·na·na", "ba·NA·na", "ba·na·NA"], "ba·NA·na", "The middle beat is strong: /bəˈnɑː.nə/."),
      say("teacher, today, London", "Make the strong beat louder and longer."),
    ],
  },
  "Blend sounds into words": {
    objective: "Blend single sounds together to read new words.",
    words: ["frog", "stamp", "drink"],
    items: [
      teach("Blending", "Say each sound, then push them together until you hear the word.", [
        { text: "c·a·t → cat", ipa: "/k/ /æ/ /t/" },
        { text: "s·u·n → sun", ipa: "/s/ /ʌ/ /n/" },
        { text: "f·r·o·g → frog", ipa: "/f/ /r/ /ɒ/ /ɡ/" },
      ]),
      pick("Blend the sounds: /d/ /ɒ/ /ɡ/", ["dog", "dig", "dug"], "dog", "/d/ /ɒ/ /ɡ/ makes dog."),
      pick("Blend the sounds: /p/ /e/ /n/", ["pan", "pen", "pin"], "pen", "/p/ /e/ /n/ makes pen."),
      pick("Blend the sounds: /s/ /t/ /æ/ /m/ /p/", ["stamp", "stump", "step"], "stamp", "/s/ /t/ /æ/ /m/ /p/ makes stamp."),
      spell("frog", "f-r-o-g."),
      spell("drink", "d-r-i-n-k."),
      say("frog, stamp, drink", "Blend smoothly, without stopping between sounds."),
    ],
  },

  /* Unit 5 -------------------------------------------------------------------- */
  "Numbers 1 to 20": {
    objective: "Say, read and spell the numbers 1 to 20.",
    words: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "twenty"],
    items: [
      teach("Numbers 1 to 10", "Tap each number to hear it.", [
        { text: "1 one", ipa: "/wʌn/" },
        { text: "2 two", ipa: "/tuː/" },
        { text: "3 three", ipa: "/θriː/" },
        { text: "5 five", ipa: "/faɪv/" },
        { text: "10 ten", ipa: "/ten/" },
      ]),
      teach("Numbers 11 to 20", "From 13 to 19, numbers end in -teen.", [
        { text: "11 eleven", ipa: "/ɪˈlev.ən/" },
        { text: "12 twelve", ipa: "/twelv/" },
        { text: "13 thirteen", ipa: "/θɜːˈtiːn/" },
        { text: "20 twenty", ipa: "/ˈtwen.ti/" },
      ], { tip: "Thirteen /θɜːˈtiːn/ and thirty /ˈθɜː.ti/ sound different: listen to the strong beat." }),
      pick("7 is…", ["seven", "six", "eleven", "nine"], "seven", "7 = seven."),
      listen("twelve", ["12", "20", "2", "11"], "12", "Twelve is 12."),
      listen("fifteen", ["15", "50", "5", "16"], "15", "Fifteen is 15."),
      blank("Five plus five is", ".", ["ten", "nine", "eleven"], "ten", "5 + 5 = 10, ten."),
      spell("three", "t-h-r-e-e."),
      arrange("Build the sentence", "I have two brothers", "I have two brothers."),
      say("one, two, three, four, five", "Count steadily, one beat each."),
    ],
  },
  Colours: {
    objective: "Name ten colours and use them to describe things.",
    words: ["red", "blue", "green", "yellow", "black", "white", "orange", "purple", "pink", "brown"],
    items: [
      ...vocabCore(
        "Colours",
        "Tap each colour to hear it.",
        [
          ["red", "🔴", "/red/"],
          ["blue", "🔵", "/bluː/"],
          ["green", "🟢", "/ɡriːn/"],
          ["yellow", "🟡", "/ˈjel.əʊ/"],
          ["black", "⚫", "/blæk/"],
          ["white", "⚪", "/waɪt/"],
          ["purple", "🟣", "/ˈpɜː.pəl/"],
          ["brown", "🟤", "/braʊn/"],
        ],
        "British spelling is colour; American spelling is color.",
      ),
      blank("A London bus is", ".", ["red", "blue", "green"], "red", "London buses are famous for being red."),
      blank("The sky is", "today.", ["blue", "black", "brown"], "blue", "A clear sky is blue."),
      spell("green", "g-r-e-e-n."),
      arrange("Build the sentence", "My bag is black", "My bag is black."),
      say("red, white and blue", "These are the colours of the UK flag."),
    ],
  },
  Shapes: {
    objective: "Name common shapes.",
    words: ["circle", "square", "triangle", "star", "heart", "rectangle"],
    items: [
      ...vocabCore("Shapes", "Tap each shape to hear it.", [
        ["circle", "⚪", "/ˈsɜː.kəl/"],
        ["square", "🟥", "/skweə/"],
        ["triangle", "🔺", "/ˈtraɪ.æŋ.ɡəl/"],
        ["star", "⭐", "/stɑː/"],
        ["heart", "❤️", "/hɑːt/"],
        ["rectangle", "▬", "/ˈrek.tæŋ.ɡəl/"],
      ]),
      pick("A clock face is usually a…", ["circle", "triangle", "star"], "circle", "Most clocks, like Big Ben's, are circles."),
      spell("square", "s-q-u-a-r-e."),
      say("circle, square, triangle", "Stress the first beat of circle and triangle."),
    ],
  },
  "Things in a room": {
    objective: "Name everyday things in a room.",
    words: ["table", "chair", "bed", "door", "window", "lamp", "book", "phone", "clock", "cup"],
    items: [
      ...vocabCore("Things in a room", "Tap each word to hear it.", [
        ["chair", "🪑", "/tʃeə/"],
        ["bed", "🛏️", "/bed/"],
        ["door", "🚪", "/dɔː/"],
        ["window", "🪟", "/ˈwɪn.dəʊ/"],
        ["book", "📖", "/bʊk/"],
        ["phone", "📱", "/fəʊn/"],
        ["clock", "⏰", "/klɒk/"],
        ["cup", "☕", "/kʌp/"],
      ]),
      blank("Please close the", ". It's cold.", ["window", "book", "cup"], "window", "You close a window or a door."),
      blank("I drink tea from a", ".", ["cup", "bed", "clock"], "cup", "Tea goes in a cup."),
      spell("table", "t-a-b-l-e."),
      arrange("Build the sentence", "The book is on the table", "The book is on the table."),
      say("There is a lamp on the table.", "Link the words smoothly."),
    ],
  },

  /* Unit 6 -------------------------------------------------------------------- */
  "My family": {
    objective: "Talk about the people in your family.",
    words: ["mother", "father", "sister", "brother", "baby", "grandmother", "grandfather"],
    items: [
      ...vocabCore("Family", "Tap each word to hear it.", [
        ["mother", "👩", "/ˈmʌð.ə/"],
        ["father", "👨", "/ˈfɑː.ðə/"],
        ["sister", "👧", "/ˈsɪs.tə/"],
        ["brother", "👦", "/ˈbrʌð.ə/"],
        ["baby", "👶", "/ˈbeɪ.bi/"],
        ["grandmother", "👵", "/ˈɡræn.mʌð.ə/"],
        ["grandfather", "👴", "/ˈɡræn.fɑː.ðə/"],
      ], "People often say mum and dad in British English."),
      blank("My father's mother is my", ".", ["grandmother", "sister", "baby"], "grandmother", "Your parent's mother is your grandmother."),
      arrange("Build the sentence", "This is my sister", "This is my sister."),
      write("Write a sentence about someone in your family.", ["mother", "father", "sister", "brother", "baby", "grandmother", "grandfather", "mum", "dad"], "My sister is ten.", "Start with a capital letter and end with a full stop."),
      say("This is my family.", "Stress FAM in family: /ˈfæm.əl.i/."),
    ],
  },
  "Things I do every day": {
    objective: "Name everyday actions and say what you do.",
    words: ["eat", "drink", "sleep", "read", "write", "walk", "run", "cook", "work", "study"],
    items: [
      ...vocabCore("Everyday actions", "Tap each word to hear it.", [
        ["eat", "🍽️", "/iːt/"],
        ["drink", "🥤", "/drɪŋk/"],
        ["sleep", "😴", "/sliːp/"],
        ["read", "📖", "/riːd/"],
        ["walk", "🚶", "/wɔːk/"],
        ["run", "🏃", "/rʌn/"],
        ["cook", "🍳", "/kʊk/"],
        ["work", "💼", "/wɜːk/"],
      ]),
      blank("I", "tea every morning.", ["drink", "eat", "sleep"], "drink", "You drink tea."),
      arrange("Build the sentence", "I walk to work", "I walk to work."),
      write("Write one sentence about your day.", ["eat", "drink", "sleep", "read", "write", "walk", "run", "cook", "work", "study"], "I drink tea every morning.", "Use I + an action word: I read, I walk, I cook."),
      say("I eat, I drink, I sleep.", "Keep each verb clear."),
    ],
  },

  /* Unit 7 -------------------------------------------------------------------- */
  "Hello and goodbye": {
    objective: "Greet people and say goodbye at different times of day.",
    words: ["hello", "goodbye", "morning", "afternoon", "evening"],
    items: [
      teach("Greetings", "Choose a greeting for the time of day.", [
        { text: "Good morning", ipa: "/ɡʊd ˈmɔː.nɪŋ/", note: "until 12 pm" },
        { text: "Good afternoon", ipa: "/ɡʊd ˌɑːf.təˈnuːn/", note: "12 pm to about 6 pm" },
        { text: "Good evening", ipa: "/ɡʊd ˈiːv.nɪŋ/", note: "after about 6 pm" },
      ]),
      teach("Saying goodbye", "Use these when you leave.", [
        { text: "Goodbye", ipa: "/ɡʊdˈbaɪ/" },
        { text: "Bye!", ipa: "/baɪ/" },
        { text: "See you later", ipa: "/ˈsiː juː ˈleɪ.tə/" },
      ], { tip: "“Good night” is for going to bed, not for saying hello." }),
      pick("It's 9 am. You meet a colleague. You say…", ["Good morning", "Good evening", "Good night"], "Good morning", "Before noon, say good morning."),
      pick("You are leaving a shop. You say…", ["Goodbye", "Hello", "Good morning"], "Goodbye", "Say goodbye when you leave."),
      listen("Good afternoon", ["Good afternoon", "Good morning", "Good evening"], "Good afternoon", "You heard good afternoon."),
      arrange("Build the sentence", "Nice to meet you", "Nice to meet you."),
      say("Good morning! How are you?", "Let your voice go up at the end of the question."),
    ],
  },
  "What's your name?": {
    objective: "Ask and answer questions about your name and where you are from.",
    words: ["name", "from", "meet"],
    items: [
      teach("Introductions", "Use these to introduce yourself.", [
        { text: "What's your name?", ipa: "/wɒts jɔː neɪm/" },
        { text: "My name is Amira.", ipa: "/maɪ neɪm ɪz/" },
        { text: "Where are you from?", ipa: "/weər ə juː frɒm/" },
        { text: "I'm from Egypt.", ipa: "/aɪm frəm/" },
      ]),
      blank("My", "is Amira.", ["name", "am", "from"], "name", "My name is…"),
      blank("I'm", "Brazil.", ["from", "in", "name"], "from", "I'm from + country."),
      pick("Someone says “Nice to meet you.” You reply…", ["Nice to meet you too.", "Goodbye.", "My name."], "Nice to meet you too.", "Reply with “Nice to meet you too.”"),
      arrange("Ask the question", "Where are you from", "Where are you from?"),
      write("Write two short sentences: your name and where you are from.", ["name", "from", "i'm"], "My name is Ali. I'm from Egypt.", "My name is… / I'm from…", 5),
      say("Hi, I'm Sam. Nice to meet you.", "Stress MEET: nice to MEET you."),
    ],
  },
  "I am, you are": {
    objective: "Use am, is and are with I, you, he, she, it, we and they.",
    words: ["am", "is", "are"],
    items: [
      teach("The verb be", "Use am with I, is with he, she and it, and are with you, we and they.", [
        { text: "I am → I'm" },
        { text: "You are → you're" },
        { text: "She is → she's" },
        { text: "We are → we're" },
      ]),
      blank("She", "a teacher.", ["is", "am", "are"], "is", "She is."),
      blank("They", "from London.", ["are", "is", "am"], "are", "They are."),
      blank("I", "happy today.", ["am", "is", "are"], "am", "I am."),
      pick("I'm means…", ["I am", "I is", "I are"], "I am", "I'm is short for I am."),
      pick("Which sentence is right?", ["We are students.", "We is students.", "We am students."], "We are students.", "We are."),
      arrange("Build the sentence", "We are in London", "We are in London."),
      say("I'm a student. You're a teacher.", "Contract am and are: I'm, you're."),
    ],
  },

  /* Unit 8 -------------------------------------------------------------------- */
  "Read a short note": {
    objective: "Read a short note and find key information.",
    words: ["café", "street", "soon"],
    items: [
      teach(
        "A note from Mia",
        "Hi Sam, I'm at the café on Baker Street. Come at 4 pm. We can have tea and cake. See you soon! Mia",
        [{ text: "I'm at the café on Baker Street." }, { text: "Come at 4 pm." }],
        { tip: "Read it once for the general idea, then again for details." },
      ),
      pick("Who wrote the note?", ["Mia", "Sam", "Baker"], "Mia", "The note ends with “Mia”."),
      pick("Where is Mia?", ["at a café", "at home", "at work"], "at a café", "“I'm at the café on Baker Street.”"),
      pick("What time should Sam come?", ["4 pm", "3 pm", "5 pm"], "4 pm", "“Come at 4 pm.”"),
      pick("What can they have?", ["tea and cake", "coffee and toast", "fish and chips"], "tea and cake", "“We can have tea and cake.”"),
      arrange("Build the sentence", "See you soon", "See you soon!"),
      say("See you soon!", "A friendly way to end a note or a call."),
    ],
  },
  "Write about you": {
    objective: "Write three simple sentences about yourself.",
    words: ["live", "like", "love"],
    items: [
      teach("A short introduction", "Each sentence starts with a capital letter and ends with a full stop.", [
        { text: "My name is Ali." },
        { text: "I live in London." },
        { text: "I like tea and books." },
      ]),
      blank("I", "in Manchester.", ["live", "like", "name"], "live", "I live in + place."),
      blank("I", "football.", ["like", "live", "am"], "like", "I like + thing."),
      write("Write your name.", ["name", "i'm"], "My name is Ali.", "My name is… or I'm…"),
      write("Write where you live.", ["live", "from"], "I live in London.", "I live in…"),
      write("Write something you like.", ["like", "love"], "I like tea.", "I like…"),
    ],
  },
  /* New in the 6-unit structure ------------------------------------------- */
  "Alphabet order": {
    objective: "Put letters and words in alphabetical order.",
    canDo: "say the alphabet in order and find a word in a list",
    brief: { learn: "The order of the 26 letters, and how to sort words by their first letter.", why: "Dictionaries, contact lists and forms all use alphabetical order.", where: "Finding a word in a dictionary, a name in a list or a street in an index." },
    items: [
      teach("The order of the alphabet", "English letters always come in the same order. Say them in groups to remember.", [{ text: "A B C D E F G" }, { text: "H I J K L M N O P" }, { text: "Q R S T U V" }, { text: "W X Y Z" }], { tip: "Sing it slowly: many learners remember the alphabet as a song." }),
      pick("Which letter comes after D?", ["E", "C", "F", "B"], "E", "D, E: E comes after D."),
      pick("Which letter comes before M?", ["L", "N", "K", "O"], "L", "L, M: L comes before M."),
      pick("Which letter comes after R?", ["S", "Q", "T", "P"], "S", "R, S: S comes after R."),
      arrange("Put these letters in order", "G H I J", "G, H, I, J."),
      rule("Ordering words", "To put words in order, look at the first letter. If the first letters are the same, look at the second letter.", { examples: [{ text: "apple, bus, cat", mark: "a" }, { text: "bag, bed, big", note: "same first letter: look at the second" }] }),
      pick("Which word comes first in a dictionary?", ["dog", "cat", "egg", "fish"], "cat", "c comes before d, e and f."),
      pick("Which word comes first?", ["bed", "bag", "big", "bus"], "bag", "All start with b. Then a comes before e, i and u."),
      arrange("Put the words in alphabetical order", "apple bus cat dog", "a, b, c, d."),
      say("A, B, C, D, E, F, G", "Say the first seven letters smoothly."),
    ],
  },
  "Classroom instructions": {
    objective: "Understand and follow simple classroom instructions.",
    canDo: "follow simple instructions from a teacher",
    words: ["listen", "read", "write", "repeat", "look", "point", "open", "close"],
    brief: { learn: "Short instructions like listen, repeat, open your book and close the door.", why: "Teachers, apps and tests use these words all the time.", where: "In class, in this app and in any English course." },
    items: [
      teach("Instructions", "An instruction tells you what to do. It starts with the action word.", [
        { text: "Listen.", note: "👂" },
        { text: "Repeat.", note: "🔁" },
        { text: "Read.", note: "📖" },
        { text: "Write.", note: "✍️" },
        { text: "Look.", note: "👀" },
      ]),
      teach("More instructions", "Some instructions have two or three words.", [
        { text: "Open your book.", note: "📖" },
        { text: "Close the door.", note: "🚪" },
        { text: "Point to the picture.", note: "👉" },
        { text: "Sit down, please.", note: "🪑" },
      ]),
      pick("👂 What does the teacher say?", ["Listen.", "Write.", "Read.", "Sit down."], "Listen.", "👂 means listen."),
      pick("✍️ What does the teacher say?", ["Write.", "Look.", "Repeat.", "Open."], "Write.", "✍️ means write."),
      listen("Open your book.", ["Open your book.", "Close your book.", "Look at the book."], "Open your book.", "Open is the opposite of close."),
      listen("Close the door.", ["Close the door.", "Open the door.", "Look at the door."], "Close the door.", "Close: shut it."),
      blank("Please", "the window. It's cold.", ["close", "open", "repeat"], "close", "When it's cold, you close the window."),
      arrange("Build the instruction", "Point to the picture", "Point to the picture."),
      say("Listen and repeat.", "A very common instruction in English classes."),
    ],
  },
  "Hear the last sound": {
    objective: "Hear the last sound in a word and match it to a letter.",
    canDo: "hear the final sound of a short word",
    words: ["cat", "bed", "sun", "map", "bus", "dog"],
    brief: { learn: "How to hear the sound at the end of a word.", why: "Final sounds change meaning: cat and cap are different words.", where: "Listening to people, spelling words you hear and saying words clearly." },
    items: [
      teach("Listen to the end", "Say the word slowly and stop on the last sound. That sound tells you the last letter.", [{ text: "cat", ipa: "/kæt/", mark: "t" }, { text: "sun", ipa: "/sʌn/", mark: "n" }, { text: "map", ipa: "/mæp/", mark: "p" }]),
      listen("bed", ["d", "t", "b", "p"], "d", "Bed ends with /d/.", "What is the last letter?"),
      listen("bus", ["s", "z", "t", "b"], "s", "Bus ends with /s/.", "What is the last letter?"),
      listen("dog", ["g", "k", "d", "t"], "g", "Dog ends with /ɡ/.", "What is the last letter?"),
      listen("cap", ["cap", "cat", "can"], "cap", "Cap ends with /p/."),
      listen("can", ["can", "cap", "cat"], "can", "Can ends with /n/."),
      pitfalls([["I have a ca.", "I have a cat.", "Say the last sound clearly. Without /t/, the word is not complete."], ["Mi name is Sam.", "My name is Sam.", "My ends with the long i sound /aɪ/."]], "Don't drop the last sound"),
      say("cat, cap, can", "Change only the last sound: /t/, /p/, /n/."),
    ],
  },
  "Days of the week": {
    objective: "Say, read and spell the seven days of the week.",
    canDo: "say the days of the week and use them in simple sentences",
    words: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "weekend"],
    brief: { learn: "Monday to Sunday, and the weekend.", why: "You need the days to make plans and understand timetables.", where: "Appointments, work schedules, school timetables and plans with friends." },
    items: [
      teach("The days", "Days of the week always start with a capital letter in English.", [
        { text: "Monday", ipa: "/ˈmʌn.deɪ/" },
        { text: "Tuesday", ipa: "/ˈtʃuːz.deɪ/" },
        { text: "Wednesday", ipa: "/ˈwenz.deɪ/", note: "the first d is silent" },
        { text: "Thursday", ipa: "/ˈθɜːz.deɪ/" },
        { text: "Friday", ipa: "/ˈfraɪ.deɪ/" },
      ]),
      teach("The weekend", "Saturday and Sunday are the weekend.", [{ text: "Saturday", ipa: "/ˈsæt.ə.deɪ/" }, { text: "Sunday", ipa: "/ˈsʌn.deɪ/" }, { text: "the weekend", ipa: "/ðə ˌwiːkˈend/" }]),
      pick("Which day comes after Monday?", ["Tuesday", "Sunday", "Thursday", "Wednesday"], "Tuesday", "Monday, Tuesday."),
      pick("Which day comes before Friday?", ["Thursday", "Saturday", "Wednesday", "Monday"], "Thursday", "Thursday, Friday."),
      listen("Wednesday", ["Wednesday", "Tuesday", "Thursday"], "Wednesday", "Wednesday is said /ˈwenz.deɪ/."),
      multi("Select the weekend days", ["Saturday", "Monday", "Sunday", "Friday"], ["Saturday", "Sunday"], "Saturday and Sunday are the weekend."),
      pitfalls([["See you on monday.", "See you on Monday.", "Days always start with a capital letter."], ["See you in Monday.", "See you on Monday.", "Use on with days."]]),
      blank("See you on", ".", ["Friday", "friday", "in Friday"], "Friday", "On + day, with a capital letter."),
      spell("Sunday", "S-u-n-d-a-y, with a capital S."),
      arrange("Build the sentence", "I work on Monday", "I work on Monday."),
      say("Monday, Tuesday, Wednesday", "Wednesday has two syllables: WENZ-day."),
    ],
  },
  "Months of the year": {
    objective: "Say, read and spell the twelve months.",
    canDo: "say the months and talk about when things happen",
    words: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
    brief: { learn: "January to December, and in + month.", why: "Months are part of dates, birthdays and holidays.", where: "Booking, forms, birthdays and planning a trip." },
    items: [
      teach("The months", "Months start with a capital letter. Use in with months: in May.", [
        { text: "January, February, March", ipa: "/ˈdʒæn.ju.ər.i/" },
        { text: "April, May, June", ipa: "/ˈeɪ.prəl/" },
        { text: "July, August, September", ipa: "/dʒuˈlaɪ/" },
        { text: "October, November, December", ipa: "/ɒkˈtəʊ.bə/" },
      ]),
      pick("Which month comes after March?", ["April", "May", "February", "June"], "April", "March, April."),
      pick("Which is the last month of the year?", ["December", "November", "January", "October"], "December", "December is month 12."),
      listen("August", ["August", "April", "October"], "August", "August /ˈɔː.ɡəst/."),
      blank("My birthday is", "June.", ["in", "on", "at"], "in", "Use in with months."),
      pitfalls([["My birthday is on July.", "My birthday is in July.", "In + month. On + day."]]),
      spell("May", "M-a-y."),
      arrange("Build the sentence", "My birthday is in May", "My birthday is in May."),
      say("January, February, March", "February: FEB-roo-uh-ree, or FEB-yoo-uh-ree."),
    ],
  },
  "My body": {
    objective: "Name the main parts of the body.",
    canDo: "name parts of the body and say where something hurts",
    words: ["head", "eye", "ear", "nose", "mouth", "hand", "arm", "leg", "foot"],
    items: [
      ...vocabCore("Parts of the body", "Tap each word to hear it.", [
        ["head", "🙂", "/hed/"],
        ["eye", "👁️", "/aɪ/"],
        ["ear", "👂", "/ɪə/"],
        ["nose", "👃", "/nəʊz/"],
        ["mouth", "👄", "/maʊθ/"],
        ["hand", "✋", "/hænd/"],
        ["leg", "🦵", "/leɡ/"],
        ["foot", "🦶", "/fʊt/"],
      ], "One foot, two feet. One tooth, two teeth."),
      blank("I have two", "and one nose.", ["eyes", "eye", "mouth"], "eyes", "Two eyes: add -s for more than one."),
      pick("One foot, two…", ["feet", "foots", "feets"], "feet", "Foot is irregular: one foot, two feet."),
      arrange("Build the sentence", "My head hurts", "My head hurts."),
      say("My hand, my arm, my leg.", "Point to each one as you say it."),
    ],
  },
  "In the classroom": {
    objective: "Name things you find in a classroom.",
    canDo: "name classroom objects and ask for them",
    words: ["pen", "pencil", "book", "notebook", "desk", "board", "bag", "ruler"],
    items: [
      ...vocabCore("In the classroom", "Tap each word to hear it.", [
        ["pen", "🖊️", "/pen/"],
        ["pencil", "✏️", "/ˈpen.səl/"],
        ["book", "📕", "/bʊk/"],
        ["notebook", "📓", "/ˈnəʊt.bʊk/"],
        ["ruler", "📏", "/ˈruː.lə/"],
        ["bag", "🎒", "/bæɡ/"],
        ["desk", "🪑", "/desk/"],
      ]),
      blank("Can I borrow your", ", please?", ["pencil", "board", "desk"], "pencil", "You borrow small things: a pencil or a pen."),
      spell("ruler", "r-u-l-e-r."),
      arrange("Build the sentence", "This is my notebook", "This is my notebook."),
      say("A pen, a pencil and a ruler.", "And links the last two things."),
    ],
  },
  "Food and drink": {
    objective: "Name common food and drinks.",
    canDo: "name everyday food and drinks and say what you want",
    words: ["bread", "rice", "egg", "apple", "banana", "milk", "water", "tea", "coffee", "cheese"],
    items: [
      ...vocabCore("Food and drink", "Tap each word to hear it.", [
        ["bread", "🍞", "/bred/"],
        ["rice", "🍚", "/raɪs/"],
        ["apple", "🍎", "/ˈæp.əl/"],
        ["banana", "🍌", "/bəˈnɑː.nə/"],
        ["milk", "🥛", "/mɪlk/"],
        ["water", "💧", "/ˈwɔː.tə/"],
        ["tea", "🍵", "/tiː/"],
        ["cheese", "🧀", "/tʃiːz/"],
      ], "In British English, water is often said with a soft t: /ˈwɔː.tə/."),
      blank("Would you like a cup of", "?", ["tea", "bread", "rice"], "tea", "A cup of tea: a very British question."),
      multi("Select the drinks", ["milk", "bread", "water", "tea", "rice"], ["milk", "water", "tea"], "Milk, water and tea are drinks."),
      arrange("Build the sentence", "I want some water", "I want some water."),
      say("A cup of tea, please.", "Please makes it polite."),
    ],
  },
  Animals: {
    objective: "Name common animals.",
    canDo: "name common animals and describe them simply",
    words: ["cat", "dog", "bird", "fish", "horse", "cow", "sheep", "rabbit"],
    items: [
      ...vocabCore("Animals", "Tap each word to hear it.", [
        ["cat", "🐱", "/kæt/"],
        ["dog", "🐶", "/dɒɡ/"],
        ["bird", "🐦", "/bɜːd/"],
        ["horse", "🐴", "/hɔːs/"],
        ["cow", "🐮", "/kaʊ/"],
        ["sheep", "🐑", "/ʃiːp/"],
        ["rabbit", "🐰", "/ˈræb.ɪt/"],
      ], "One sheep, two sheep: sheep does not change."),
      pick("One sheep, two…", ["sheep", "sheeps", "shoop"], "sheep", "Sheep is the same for one and many."),
      blank("A", "can fly.", ["bird", "cow", "horse"], "bird", "Birds fly."),
      arrange("Build the sentence", "I have a black cat", "I have a black cat."),
      say("A dog, a cat and a rabbit.", "Keep the a short: /ə/."),
    ],
  },
  "My name is and this is": {
    objective: "Say your name and introduce things and people with this is.",
    canDo: "say your name and introduce someone with this is",
    brief: { learn: "My name is… and This is…", why: "These are the first sentences you say to new people.", where: "Meeting people at work, at school, at a party or online." },
    items: [
      notice(["My name is Sam.", "My name is Priya.", "This is my friend, Leo.", "This is my teacher."], "What do we use to introduce another person?", ["This is…", "My name is…", "I am…"], "This is…", "My name is… is for you. This is… introduces someone or something else."),
      rule("My name is / This is", "Use my name is for yourself. Use this is to show or introduce a person or thing near you.", { table: [["For", "Say"], ["You", "My name is Amira."], ["Another person", "This is my sister, Lina."], ["A thing", "This is my phone."]] }),
      blank("Hi! My", "is Tom.", ["name", "this", "is"], "name", "My name is Tom."),
      blank("", "is my brother, Ali.", ["This", "My name", "Name"], "This", "This is my brother."),
      pitfalls([["My name Sam.", "My name is Sam.", "Don't forget is."], ["This my friend.", "This is my friend.", "This is: two words, both needed."]]),
      arrange("Introduce your friend", "This is my friend Leo", "This is my friend Leo."),
      write("Write your name in a sentence.", ["name"], "My name is Amira.", "Start with My name is…", 4),
      say("Hello. My name is Sam. This is my friend, Leo.", "Smile and pause after Hello."),
    ],
  },
  "It is": {
    objective: "Describe things with it is and it's.",
    canDo: "describe a thing with it is",
    brief: { learn: "It is… and the short form it's.", why: "It is the easiest way to describe things, weather and time.", where: "Talking about the weather, prices, colours and the time." },
    items: [
      notice(["It is red.", "It's big.", "It's cold today.", "It's five o'clock."], "What is it's short for?", ["it is", "it has", "its"], "it is", "It's = it is. We use it for things, weather and time."),
      rule("It is / It's", "Use it for one thing, an animal, the weather or the time. In speech we usually say it's.", { table: [["Long form", "Short form"], ["It is cold.", "It's cold."], ["It is my bag.", "It's my bag."], ["It is not big.", "It isn't big."]] }),
      blank("Look at the sky.", "blue.", ["It's", "Its", "It"], "It's", "It's blue = it is blue."),
      blank("", "is raining today.", ["It", "This", "He"], "It", "Weather uses it: It's raining."),
      pitfalls([["Is cold.", "It's cold.", "English sentences need a subject: it."], ["Its my phone.", "It's my phone.", "It's (with an apostrophe) means it is."]]),
      arrange("Build the sentence", "It is a big red bus", "It is a big red bus."),
      say("It's cold today.", "It's: /ɪts/."),
    ],
  },
  "I have": {
    objective: "Say what you have with I have.",
    canDo: "say what you have and what other people have",
    brief: { learn: "I have, you have, and I don't have.", why: "We use have to talk about family, things and features.", where: "Talking about your family, your things and your plans." },
    items: [
      notice(["I have a sister.", "I have two cats.", "I have a new phone.", "I don't have a car."], "What do we put before have to make it negative?", ["don't", "not", "no"], "don't", "I don't have = negative."),
      rule("I have", "Use have for things you own, family and features.", { table: [["Yes", "No"], ["I have a bike.", "I don't have a bike."], ["You have a brother.", "You don't have a brother."], ["We have time.", "We don't have time."]] }),
      blank("I", "two brothers.", ["have", "am", "is"], "have", "I have two brothers."),
      blank("I", "have a car.", ["don't", "not", "no"], "don't", "I don't have a car."),
      pitfalls([["I am a car.", "I have a car.", "Am is for who you are. Have is for things you own."], ["I not have a pen.", "I don't have a pen.", "Use don't to make have negative."]]),
      arrange("Build the sentence", "I have a black bag", "I have a black bag."),
      write("Write one thing you have and one you don't have.", ["have", "don't"], "I have a bike. I don't have a car.", "I have… / I don't have…", 6),
      say("I have a sister and a brother.", "Link have-a: /hæv ə/."),
    ],
  },
  "I like": {
    objective: "Say what you like and don't like.",
    canDo: "talk about things you like and don't like",
    brief: { learn: "I like, I love and I don't like.", why: "Likes and dislikes are part of every friendly conversation.", where: "Small talk, ordering food and getting to know people." },
    items: [
      notice(["I like tea.", "I love football.", "I don't like coffee.", "I like dogs."], "Which word makes like negative?", ["don't", "no", "not"], "don't", "I don't like coffee."),
      rule("Like, love and don't like", "Use like for things you enjoy. Love is stronger. Use don't like for things you don't enjoy.", { points: ["😍 I love… (very strong)", "🙂 I like…", "🙁 I don't like…"], examples: ["I love music.", "I like rice.", "I don't like rain."] }),
      blank("I", "pizza. It's my favourite.", ["love", "don't like", "have"], "love", "Favourite → love."),
      blank("I don't", "cold weather.", ["like", "likes", "love it"], "like", "I don't like."),
      pitfalls([["I am like tea.", "I like tea.", "Don't add am before like."], ["I no like rain.", "I don't like rain.", "Use don't, not no."]]),
      arrange("Build the sentence", "I like London buses", "I like London buses."),
      write("Write one thing you like and one thing you don't like.", ["like"], "I like football. I don't like rain.", "I like… / I don't like…", 6),
      say("I love tea, but I don't like coffee.", "Stress love and don't."),
    ],
  },
  "I can": {
    objective: "Say what you can and can't do.",
    canDo: "say what you can and can't do",
    brief: { learn: "I can and I can't for ability.", why: "You will use it to talk about skills, at work and in life.", where: "Job interviews, forms, sport and hobbies." },
    items: [
      notice(["I can swim.", "I can speak Arabic.", "I can't drive.", "I can cook."], "What comes after can?", ["a verb (swim, drive)", "a verb + -s", "to + verb"], "a verb (swim, drive)", "Can + verb: I can swim. No to, no -s."),
      rule("Can / can't", "Use can + verb for ability. Can't means cannot.", { table: [["Yes", "No"], ["I can swim.", "I can't swim."], ["She can drive.", "She can't drive."]], points: ["No to after can: I can swim (not I can to swim)", "No -s: she can drive (not she cans)"] }),
      blank("I can", "English.", ["speak", "to speak", "speaks"], "speak", "Can + verb."),
      blank("I", "drive. I don't have a licence.", ["can't", "can", "cans"], "can't", "Can't = cannot."),
      pitfalls([["I can to swim.", "I can swim.", "No to after can."], ["He cans cook.", "He can cook.", "Can never takes -s."]]),
      arrange("Build the sentence", "I can speak two languages", "I can speak two languages."),
      write("Write two things you can do.", ["can"], "I can cook. I can speak Hindi.", "I can + verb.", 6),
      say("I can swim, but I can't drive.", "Can is weak /kən/, can't is strong /kɑːnt/."),
    ],
  },
  "Yes and no": {
    objective: "Answer yes/no questions with short answers.",
    canDo: "answer simple questions with short answers",
    brief: { learn: "Short answers: Yes, I am. No, I'm not. Yes, I do. No, I don't.", why: "Short answers sound natural and polite; just yes or no can sound rude.", where: "Every conversation, from cafés to job interviews." },
    items: [
      dialogue("Short answers", "Listen to these quick questions and answers.", [["Anna", "Are you a student?"], ["Ben", "Yes, I am."], ["Anna", "Do you like tea?"], ["Ben", "No, I don't. I like coffee."]], "Use the same verb as the question: Are you…? → I am. Do you…? → I do."),
      rule("Short answers", "Repeat the helping verb from the question.", { table: [["Question", "Yes", "No"], ["Are you…?", "Yes, I am.", "No, I'm not."], ["Is it…?", "Yes, it is.", "No, it isn't."], ["Do you…?", "Yes, I do.", "No, I don't."], ["Can you…?", "Yes, I can.", "No, I can't."]] }),
      pick("Are you from Spain?", ["Yes, I am.", "Yes, I do.", "Yes, I can."], "Yes, I am.", "Are you…? → Yes, I am."),
      pick("Do you like cats?", ["No, I don't.", "No, I'm not.", "No, I can't."], "No, I don't.", "Do you…? → No, I don't."),
      pick("Can you swim?", ["Yes, I can.", "Yes, I am.", "Yes, I do."], "Yes, I can.", "Can you…? → Yes, I can."),
      pitfalls([["Yes, I'm.", "Yes, I am.", "Don't shorten in a yes short answer."]]),
      listen("Is it cold?", ["Yes, it is.", "Yes, I do.", "Yes, I can."], "Yes, it is.", "Is it…? → Yes, it is.", "Choose the right answer"),
      say("Yes, I am. No, I don't.", "Short answers are quick and friendly."),
    ],
  },
  "What, where and who": {
    objective: "Ask simple questions with what, where and who.",
    canDo: "ask simple questions about things, places and people",
    brief: { learn: "Question words: what (things), where (places), who (people).", why: "Questions start conversations and get you information.", where: "Asking for directions, names and information anywhere." },
    items: [
      notice(["What is your name?", "Where is the station?", "Who is that?", "What's this?"], "Which question word asks about a place?", ["Where", "What", "Who"], "Where", "Where asks about places."),
      rule("Question words", "Put the question word first.", { table: [["Word", "Asks about", "Example"], ["What", "things", "What's this?"], ["Where", "places", "Where's the bank?"], ["Who", "people", "Who's that man?"]] }),
      blank("", "is the toilet, please?", ["Where", "What", "Who"], "Where", "A place → where."),
      blank("", "is your teacher?", ["Who", "Where", "What"], "Who", "A person → who."),
      blank("", "is your phone number?", ["What", "Who", "Where"], "What", "Information → what."),
      arrange("Ask the question", "Where is the bus stop", "Where is the bus stop?"),
      pitfalls([["Where the station is?", "Where is the station?", "In questions, is comes before the thing."]]),
      say("Excuse me, where is the station?", "Let your voice go down at the end of wh- questions."),
    ],
  },
  "Where do you live?": {
    objective: "Say where you live and where you are from.",
    canDo: "say where you live and ask others",
    brief: { learn: "I live in… and I'm from…", why: "Where you live and where you are from come up in almost every first conversation.", where: "Meeting people, forms and small talk." },
    items: [
      dialogue("Where do you live?", "Two people at a London coffee shop.", [["Maya", "Where are you from, Omar?"], ["Omar", "I'm from Egypt."], ["Maya", "Where do you live?"], ["Omar", "I live in London, near Camden."]]),
      rule("From and live in", "Use from for your country or city of origin. Use live in for where your home is now.", { table: [["Question", "Answer"], ["Where are you from?", "I'm from India."], ["Where do you live?", "I live in Manchester."]] }),
      blank("I'm", "Brazil.", ["from", "in", "live"], "from", "I'm from + country."),
      blank("I live", "Leeds.", ["in", "from", "at"], "in", "Live in + city."),
      pitfalls([["I live at London.", "I live in London.", "Use in for cities and countries."], ["I am live in Paris.", "I live in Paris.", "Don't add am before live."]]),
      arrange("Answer the question", "I live in a small flat", "I live in a small flat."),
      write("Write where you are from and where you live.", ["from", "live"], "I'm from Kerala. I live in Chennai.", "I'm from… I live in…", 6),
      say("I'm from Egypt. I live in London.", "Stress the places."),
    ],
  },
  "Can I have…?": {
    objective: "Ask for things politely.",
    canDo: "ask politely for things you need",
    brief: { learn: "Can I have…, please? and Here you are.", why: "This one question gets you almost anything politely.", where: "Shops, cafés, classrooms and restaurants." },
    items: [
      dialogue("At a café", "Asking for things politely.", [["Customer", "Can I have a cup of tea, please?"], ["Server", "Of course. Here you are."], ["Customer", "Thank you."], ["Server", "You're welcome."]], "Please and thank you are very important in British English."),
      rule("Asking for things", "Can I have + thing + please? Answer with here you are.", { examples: ["Can I have a pen, please?", "Can I have the bill, please?", "Here you are."] }),
      blank("Can I", "a glass of water, please?", ["have", "has", "to have"], "have", "Can I have…?"),
      pick("Someone gives you something. You say…", ["Thank you.", "Here you are.", "Can I have?"], "Thank you.", "Always say thank you."),
      pick("You give someone something. You say…", ["Here you are.", "Thank you.", "Please."], "Here you are.", "Here you are when giving."),
      pitfalls([["Give me water.", "Can I have some water, please?", "Give me sounds rude. Use Can I have…, please?"]]),
      arrange("Ask politely", "Can I have the menu please", "Can I have the menu, please?"),
      say("Can I have a cup of tea, please?", "Let your voice rise a little on please."),
    ],
  },
  "What's this?": {
    objective: "Ask and answer about things with what's this and what's that.",
    canDo: "ask what something is and answer",
    brief: { learn: "What's this? (near) What's that? (far) It's a…", why: "When you don't know a word, you can ask.", where: "Shopping, travelling and learning new words." },
    items: [
      rule("This and that", "This is for things near you. That is for things far from you.", { table: [["Near", "Far"], ["What's this?", "What's that?"], ["It's a key.", "It's a bus."]] }),
      pick("🔑 (in your hand) Ask about it:", ["What's this?", "What's that?", "Who's this?"], "What's this?", "Near you → this."),
      pick("🚌 (far away) Ask about it:", ["What's that?", "What's this?", "Where's that?"], "What's that?", "Far → that."),
      blank("What's this? It's", "umbrella.", ["an", "a", "the"], "an", "An before a vowel sound: an umbrella."),
      blank("What's that? It's", "taxi.", ["a", "an", "the"], "a", "A before a consonant sound: a taxi."),
      pitfalls([["It's a apple.", "It's an apple.", "Use an before vowel sounds (a, e, i, o, u)."]]),
      arrange("Answer", "It is an orange", "It is an orange."),
      say("What's that? It's a red bus.", "What's: /wɒts/."),
    ],
  },
  "I need help": {
    objective: "Say what you need and ask for help.",
    canDo: "say simple needs and ask for help",
    brief: { learn: "I need…, I'm hungry, I'm lost, and Can you help me?", why: "In a new place, these phrases solve real problems.", where: "Travelling, shopping, at work, or in an emergency." },
    items: [
      teach("Saying what you need", "These phrases help in real situations.", [
        { text: "I'm hungry.", note: "🍽️" },
        { text: "I'm thirsty.", note: "🥤" },
        { text: "I'm lost.", note: "🗺️" },
        { text: "I need a doctor.", note: "🩺" },
        { text: "Can you help me, please?", note: "🙋" },
      ], { tip: "In an emergency in the UK, call 999." }),
      pick("You want water. You say…", ["I'm thirsty.", "I'm hungry.", "I'm lost."], "I'm thirsty.", "Thirsty: you want a drink."),
      pick("You don't know where you are. You say…", ["I'm lost.", "I'm hungry.", "I'm tired."], "I'm lost.", "Lost: you don't know the way."),
      blank("Excuse me, can you", "me, please?", ["help", "need", "helps"], "help", "Can you help me?"),
      blank("I", "a doctor.", ["need", "am", "can"], "need", "I need + thing."),
      pitfalls([["I am need help.", "I need help.", "Don't add am before need."]]),
      arrange("Ask for help", "Can you help me please", "Can you help me, please?"),
      say("Excuse me. I'm lost. Can you help me, please?", "Excuse me gets someone's attention politely."),
    ],
  },
  "Task: meet someone new": {
    objective: "Meet someone new: greet them, introduce yourself and ask two questions.",
    canDo: "meet someone new and have a short, friendly exchange",
    brief: { learn: "How to put greetings, introductions and questions together.", why: "This is your first real conversation in English.", where: "A class, a job, a party or a trip." },
    items: [
      teach("Your task", "You are at an English class in London. A new classmate sits next to you. Greet them, say who you are and ask two questions.", [{ text: "Hi! I'm…" }, { text: "Nice to meet you." }, { text: "Where are you from?" }, { text: "Do you like London?" }], { tip: "Read the model conversation first, then write your own." }),
      dialogue("Model conversation", "Listen to how Sara does it.", [["Sara", "Hi! I'm Sara. Nice to meet you."], ["Tom", "Nice to meet you too. I'm Tom."], ["Sara", "Where are you from, Tom?"], ["Tom", "I'm from Poland. And you?"], ["Sara", "I'm from Egypt. Do you like London?"], ["Tom", "Yes, I do. It's great!"]]),
      task("Write what you say to your new classmate (greeting, your name, two questions).", ["hi", "hello", "i'm", "name"], "Hi! I'm Ali. Nice to meet you. Where are you from? Do you like London?", "A good answer greets, says your name and asks two questions.", [["Greets the person (Hi/Hello)", "\\b(hi|hello|good (morning|afternoon|evening))\\b"], ["Says your name", "(i'm|i am|my name is)\\s+\\w+"], ["Asks at least two questions", "\\?[\\s\\S]*\\?"]], 10),
      pitfalls([["I am Ali. Where you from?", "I'm Ali. Where are you from?", "Questions need are: Where are you from?"]], "Check before you try again"),
      task("Try again: make it even better. Add Nice to meet you.", ["nice", "meet"], "Hello! My name is Ali. Nice to meet you. Where are you from? Do you live near here?", "Second attempts are how you improve.", [["Greets the person", "\\b(hi|hello)\\b"], ["Says your name", "(i'm|i am|my name is)\\s+\\w+"], ["Says Nice to meet you", "nice to meet you"], ["Asks two questions", "\\?[\\s\\S]*\\?"]], 12),
      say("Hi! I'm Ali. Nice to meet you. Where are you from?", "Now say your version out loud, with a smile."),
    ],
  },
  "Signs and labels": {
    objective: "Understand common signs and labels.",
    canDo: "understand common signs in public places",
    brief: { learn: "Signs like EXIT, OPEN, CLOSED, PUSH, PULL and TOILETS.", why: "Signs tell you where to go and what not to do.", where: "Stations, shops, offices, roads and the London Underground." },
    items: [
      teach("Common signs", "Signs use very few words, often in capital letters.", [
        { text: "EXIT", note: "the way out" },
        { text: "OPEN / CLOSED", note: "is the shop working?" },
        { text: "PUSH / PULL", note: "how to open a door" },
        { text: "TOILETS", note: "the bathroom" },
        { text: "NO PARKING", note: "don't leave your car here" },
      ]),
      teach("On the London Underground", "You will see these signs on the Tube.", [{ text: "MIND THE GAP", note: "be careful between the train and the platform" }, { text: "WAY OUT", note: "exit" }, { text: "PLATFORM 2", note: "where the train stops" }]),
      pick("You want to leave the building. Look for…", ["EXIT", "OPEN", "PUSH"], "EXIT", "Exit = the way out."),
      pick("The door says PULL. You…", ["pull it towards you", "push it away", "can't open it"], "pull it towards you", "Pull = bring it to you."),
      pick("The shop sign says CLOSED. You…", ["can't go in now", "can go in", "must pay"], "can't go in now", "Closed: not open now."),
      pick("MIND THE GAP means…", ["be careful of the space", "the train is late", "buy a ticket"], "be careful of the space", "Mind = be careful of."),
      read(["NO SMOKING", "NO PARKING", "NO ENTRY"], "What does NO mean on these signs?", ["You must not do it", "You can do it", "It is free"], "You must not do it", "NO + action = don't do it."),
      say("Mind the gap.", "You will hear this on every Tube platform."),
    ],
  },
  "Simple instructions": {
    objective: "Read and follow short written instructions.",
    canDo: "follow short written instructions",
    brief: { learn: "Instructions on tests, forms and machines.", why: "Getting instructions right saves time and mistakes.", where: "Tests, ticket machines, forms and packages." },
    items: [
      read(["Tick (✓) the correct answer.", "Circle the word.", "Fill in the gap."], "Tick means…", ["put a ✓ mark", "draw a circle", "write a word"], "put a ✓ mark", "Tick: ✓."),
      read(["Write your name in CAPITAL LETTERS."], "How do you write your name?", ["SARA KHAN", "sara khan", "Sara khan"], "SARA KHAN", "Capital letters: all big letters."),
      read(["Insert your card.", "Choose your ticket.", "Pay and take your ticket."], "What do you do first?", ["Insert your card", "Take your ticket", "Pay"], "Insert your card", "Instructions are in order: the first one is first."),
      read(["Do not write in this box."], "What should you do?", ["Leave the box empty", "Write in the box", "Tick the box"], "Leave the box empty", "Do not = don't."),
      read(["Keep in a cool, dry place."], "Where do you keep it?", ["Somewhere not hot and not wet", "In the sun", "In water"], "Somewhere not hot and not wet", "Cool = not hot. Dry = not wet."),
      arrange("Build the instruction", "Write your answer here", "Write your answer here."),
      say("Read the question. Then tick the answer.", "Then shows the order."),
    ],
  },
  "Copy and spell": {
    objective: "Copy words correctly and spell them aloud.",
    canDo: "spell words aloud and write them correctly",
    brief: { learn: "How to spell words letter by letter, and spell your own name.", why: "People often ask How do you spell that? on the phone and at reception.", where: "Booking, emails, hotels, doctors and phone calls." },
    items: [
      dialogue("How do you spell that?", "At a hotel reception in London.", [["Receptionist", "What's your surname, please?"], ["Guest", "It's Khan."], ["Receptionist", "How do you spell that?"], ["Guest", "K-H-A-N."]]),
      rule("Spelling aloud", "Say each letter name. For double letters, British people often say double: L-L = double L.", { examples: ["B-E-L-L: B, E, double L", "S-M-I-T-H"] }),
      spell("khan", "K-H-A-N.", "K. H. A. N."),
      spell("bell", "B-E-double L.", "B. E. double L."),
      spell("london", "L-O-N-D-O-N.", "L. O. N. D. O. N."),
      pick("How do you say L-L when you spell?", ["double L", "two L", "L L L"], "double L", "British English says double L."),
      write("Copy this sentence exactly: My name is Sara Khan.", ["name"], "My name is Sara Khan.", "Copying exactly: capitals, spaces and the full stop.", 5),
      say("How do you spell that?", "A very useful question."),
    ],
  },
  "Fill in a form": {
    objective: "Fill in a simple form with your personal details.",
    canDo: "fill in a simple form with personal details",
    brief: { learn: "Form words: first name, surname, date of birth, nationality, address.", why: "Forms are everywhere: hotels, banks, schools, visas.", where: "Registering for a class, a gym, a doctor or a phone contract." },
    items: [
      teach("Form words", "These words appear on almost every form.", [
        { text: "First name", note: "Sara" },
        { text: "Surname", note: "Khan (family name)" },
        { text: "Date of birth", note: "12/05/1999" },
        { text: "Nationality", note: "Egyptian" },
        { text: "Address", note: "where you live" },
      ], { tip: "In the UK, dates are written day/month/year: 12/05/1999 is 12 May." }),
      pick("Surname means…", ["family name", "first name", "nickname"], "family name", "Surname = last name, family name."),
      pick("In the UK, 03/04/2000 is…", ["3 April 2000", "4 March 2000", "3 March 2004"], "3 April 2000", "Day/month/year."),
      pick("Nationality: you write…", ["Indian", "India", "Delhi"], "Indian", "Nationality is the adjective: Indian, Egyptian, British."),
      blank("Surname:", "", ["Khan", "Sara", "London"], "Khan", "Surname is the family name."),
      read(["First name: Leo", "Surname: Martin", "Nationality: French", "City: Bristol"], "Where does Leo live?", ["Bristol", "France", "Martin"], "Bristol", "City: Bristol."),
      write("Write: My first name is… My surname is…", ["name", "surname"], "My first name is Sara. My surname is Khan.", "Use the form words in sentences.", 8),
    ],
  },
};

import type { Exercise, LessonBrief, LessonContent, LessonRef } from "./types";
import {
  arrange,
  blank,
  dialogue,
  listen,
  multi,
  notice,
  pick,
  pitfalls,
  read,
  rule,
  say,
  spell,
  teach,
  type Draft,
} from "./content/builders";

/**
 * Wisdawn French, A1 starter: four units set in Paris. Every lesson uses the same lesson
 * player as English, speaking and listening in French (fr-FR). Answers to "write it in
 * English" questions are stored in their plain, forgiving form (lowercase, no punctuation).
 */

const plain = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** "Write this in English": a French sentence and the English answers we accept. */
const english = (
  source: string,
  accepted: string[],
  explanation: string,
): Draft => ({
  kind: "translate",
  instruction: "Write this in English",
  source,
  sourceLanguage: "French",
  accepted: accepted.map(plain),
  explanation,
});

type FrLesson = {
  slug: string;
  title: string;
  objective: string;
  canDo: string;
  brief: LessonBrief;
  minutes: number;
  items: Draft[];
};
type FrUnit = {
  number: number;
  title: string;
  summary: string;
  covers: string[];
  lessons: FrLesson[];
};

const say_ = (text: string, note: string) => ({ text, note });

export const frenchUnits: FrUnit[] = [
  {
    number: 1,
    title: "Bonjour !",
    summary:
      "Say hello and goodbye, be polite, give your name and ask how someone is.",
    covers: [
      "bonjour, salut, au revoir",
      "merci, s'il vous plaît",
      "je m'appelle",
      "comment ça va ?",
    ],
    lessons: [
      {
        slug: "1-1",
        title: "Hello and goodbye",
        objective: "Greet people and say goodbye at any time of day.",
        canDo: "greet people and say goodbye in French",
        minutes: 5,
        brief: {
          learn: "Bonjour, salut, bonsoir, au revoir and à bientôt.",
          why: "Every conversation in France starts with bonjour; skipping it sounds rude.",
          where: "Shops, cafés, the street, with friends and strangers.",
        },
        items: [
          teach(
            "Saying hello",
            "French has two everyday ways to say hello. Bonjour works with everyone until the evening. Salut is for friends and family.",
            [
              say_("Bonjour", "Say: bon-ZHOOR. Hello, to anyone."),
              say_("Salut", "Say: sa-LU. Hi, to friends."),
              say_("Bonsoir", "Say: bon-SWAHR. Good evening."),
            ],
            {
              tip: "In France you say bonjour when you walk into a shop or a bakery.",
            },
          ),
          listen(
            "Bonjour",
            ["Bonjour", "Bonsoir", "Salut"],
            "Bonjour",
            "Bonjour is the polite hello you can use with anyone.",
          ),
          pick(
            "Which hello is only for friends and family?",
            ["Salut", "Bonjour", "Bonsoir"],
            "Salut",
            "Salut is casual. Say bonjour to people you don't know.",
          ),
          teach(
            "Saying goodbye",
            "Au revoir is the standard goodbye. À bientôt means you expect to see the person again soon.",
            [
              say_("Au revoir", "Say: oh ruh-VWAHR. Goodbye."),
              say_("À bientôt", "Say: ah byan-TOH. See you soon."),
              say_("Bonne journée", "Have a nice day."),
            ],
          ),
          pick(
            "What does « au revoir » mean?",
            ["Goodbye", "Good morning", "Thank you"],
            "Goodbye",
            "Au revoir is goodbye. Literally: until we see each other again.",
          ),
          listen(
            "À bientôt",
            ["À bientôt", "Au revoir", "Bonjour"],
            "À bientôt",
            "À bientôt means see you soon.",
          ),
          pick(
            "It's 8 pm and you meet your neighbour. What do you say?",
            ["Bonsoir", "Bonjour", "Au revoir"],
            "Bonsoir",
            "In the evening, bonsoir is the polite greeting.",
          ),
          spell("bonjour", "Bonjour is one word: bon (good) + jour (day)."),
          say(
            "Bonjour",
            "Keep the n soft and nasal; the j sounds like the s in 'measure'.",
          ),
          arrange(
            "Say: Hello, sir",
            "Bonjour monsieur",
            "Bonjour monsieur is the polite way to greet a man. For a woman: bonjour madame.",
            ["salut"],
          ),
          english(
            "Salut ! À bientôt !",
            [
              "hi see you soon",
              "hello see you soon",
              "hi see you later",
              "hey see you soon",
              "hello see you later",
            ],
            "Salut is hi; à bientôt is see you soon.",
          ),
        ],
      },
      {
        slug: "1-2",
        title: "Please and thank you",
        objective:
          "Say please, thank you and you're welcome, and choose tu or vous.",
        canDo: "be polite in French",
        minutes: 5,
        brief: {
          learn: "Merci, s'il vous plaît, de rien, and when to use tu or vous.",
          why: "Politeness matters a lot in France, and it is easy to get right.",
          where: "Ordering, asking for help, thanking people.",
        },
        items: [
          teach(
            "Being polite",
            "These four phrases will carry you a long way in France.",
            [
              say_("Merci", "Say: mair-SEE. Thank you."),
              say_("Merci beaucoup", "Thank you very much."),
              say_("S'il vous plaît", "Say: seel voo PLEH. Please (polite)."),
              say_("De rien", "Say: duh RYAN. You're welcome."),
            ],
          ),
          listen(
            "Merci beaucoup",
            ["Merci beaucoup", "Merci", "De rien"],
            "Merci beaucoup",
            "Merci beaucoup is thank you very much.",
          ),
          pick(
            "Someone says « merci ». You answer:",
            ["De rien", "S'il vous plaît", "Bonsoir"],
            "De rien",
            "De rien (it's nothing) is the usual answer to merci.",
          ),
          rule(
            "Tu or vous?",
            "French has two words for 'you'. Use tu with friends, family and children. Use vous with adults you don't know, and with more than one person.",
            {
              table: [
                ["Who you talk to", "Please"],
                ["A friend", "s'il te plaît"],
                ["A waiter or a shop assistant", "s'il vous plaît"],
              ],
              points: [
                "When in doubt, use vous.",
                "Adults often say: on peut se tutoyer ? (can we use tu?)",
              ],
            },
          ),
          pick(
            "You ask a waiter for the menu. Which is right?",
            ["La carte, s'il vous plaît.", "La carte, s'il te plaît."],
            "La carte, s'il vous plaît.",
            "A waiter is someone you don't know, so use vous.",
          ),
          blank(
            "Un café, ",
            ".",
            ["s'il vous plaît", "de rien", "au revoir"],
            "s'il vous plaît",
            "Put s'il vous plaît after what you ask for.",
          ),
          spell("merci", "Merci: m-e-r-c-i."),
          say(
            "Merci beaucoup",
            "The r in merci comes from the back of the throat; beaucoup sounds like 'boh-KOO'.",
          ),
          arrange(
            "Say: Thank you very much",
            "Merci beaucoup",
            "Merci beaucoup: thank you very much.",
            ["bonjour"],
          ),
          english(
            "De rien !",
            [
              "you're welcome",
              "you are welcome",
              "no problem",
              "it's nothing",
              "not at all",
            ],
            "De rien is the answer to merci: you're welcome.",
          ),
        ],
      },
      {
        slug: "1-3",
        title: "My name is…",
        objective:
          "Say your name, ask someone's name and say pleased to meet you.",
        canDo: "introduce yourself in French",
        minutes: 6,
        brief: {
          learn:
            "Je m'appelle, comment tu t'appelles ?, comment vous appelez-vous ?, enchanté(e).",
          why: "Introducing yourself is the first real conversation you will have.",
          where: "Classes, work, parties, travel.",
        },
        items: [
          teach(
            "Your name",
            "To give your name, say je m'appelle and your name. To ask, use the friendly or the polite question.",
            [
              say_("Je m'appelle Léa.", "My name is Léa."),
              say_("Comment tu t'appelles ?", "What's your name? (friendly)"),
              say_("Comment vous appelez-vous ?", "What's your name? (polite)"),
            ],
          ),
          dialogue(
            "At a language café",
            "Léa meets Tom for the first time.",
            [
              ["Léa", "Bonjour ! Je m'appelle Léa. Comment tu t'appelles ?"],
              ["Tom", "Salut, Léa ! Je m'appelle Tom."],
              ["Léa", "Enchantée, Tom."],
              ["Tom", "Enchanté !"],
            ],
            "Enchanté means pleased to meet you. A woman writes enchantée, with one more e; it sounds the same.",
          ),
          pick(
            "What does « je m'appelle » mean?",
            ["My name is", "I come from", "I would like"],
            "My name is",
            "Je m'appelle literally means I call myself.",
          ),
          listen(
            "Je m'appelle Tom.",
            [
              "Je m'appelle Tom.",
              "Je m'appelle Léa.",
              "Comment tu t'appelles ?",
            ],
            "Je m'appelle Tom.",
            "He says his name is Tom.",
          ),
          arrange(
            "Say: My name is Léa",
            "Je m'appelle Léa",
            "Je m'appelle + your name.",
            ["suis"],
          ),
          pick(
            "Chloé wants to write 'pleased to meet you'. She writes:",
            ["Enchantée", "Enchanté", "Enchantés"],
            "Enchantée",
            "A woman writes enchantée, with -ée.",
          ),
          blank(
            "Comment vous ",
            " ?",
            ["appelez-vous", "appelles", "appelle"],
            "appelez-vous",
            "With vous, the question is comment vous appelez-vous ?",
          ),
          say("Je m'appelle", "Say it smoothly: zhuh ma-PELL."),
          english(
            "Comment tu t'appelles ?",
            ["what's your name", "what is your name"],
            "This is the friendly way to ask someone's name.",
          ),
        ],
      },
      {
        slug: "1-4",
        title: "How are you?",
        objective: "Ask how someone is and answer.",
        canDo: "ask and answer how you are",
        minutes: 5,
        brief: {
          learn:
            "Comment ça va ?, ça va bien, pas mal, comme ci comme ça, et toi ? / et vous ?",
          why: "It's the question that follows almost every hello.",
          where: "Meeting friends, colleagues and neighbours.",
        },
        items: [
          teach(
            "How are you?",
            "Ça va is short and friendly. The answer can be ça va too, with a different tone.",
            [
              say_("Comment ça va ?", "How are you? (friendly)"),
              say_("Ça va bien, merci.", "I'm fine, thanks."),
              say_("Pas mal.", "Not bad."),
              say_("Comme ci, comme ça.", "So-so."),
              say_("Et toi ?", "And you? (friendly)"),
              say_("Et vous ?", "And you? (polite)"),
            ],
          ),
          dialogue("Two friends", "Hugo meets Inès in the street.", [
            ["Hugo", "Salut, Inès ! Ça va ?"],
            ["Inès", "Ça va bien, merci. Et toi ?"],
            ["Hugo", "Pas mal !"],
          ]),
          pick(
            "Inès says « ça va bien ». How is she?",
            ["She's fine", "She's tired", "She's sad"],
            "She's fine",
            "Ça va bien means I'm fine.",
          ),
          listen(
            "Comme ci, comme ça.",
            ["Comme ci, comme ça.", "Ça va bien.", "Pas mal."],
            "Comme ci, comme ça.",
            "Comme ci, comme ça means so-so.",
          ),
          pick(
            "You ask your teacher how she is. How do you end?",
            ["Et vous ?", "Et toi ?"],
            "Et vous ?",
            "With a teacher, use the polite vous.",
          ),
          arrange(
            "Say: I'm fine, thanks",
            "Ça va bien merci",
            "Ça va bien, merci: I'm fine, thanks.",
            ["toi"],
          ),
          read(
            ["Bonjour, je m'appelle Chloé.", "Ça va bien, merci. Et vous ?"],
            "What is her name?",
            ["Chloé", "Ça va", "Merci"],
            "Chloé",
            "Je m'appelle Chloé: her name is Chloé.",
          ),
          say(
            "Ça va bien, merci.",
            "Ça sounds like 'sa'; the little hook under the c makes it an s sound.",
          ),
          english(
            "Ça va ?",
            [
              "how are you",
              "how's it going",
              "are you ok",
              "are you okay",
              "how are things",
              "you ok",
              "how is it going",
            ],
            "Ça va ? is the everyday how are you?",
          ),
        ],
      },
    ],
  },
  {
    number: 2,
    title: "Who are you?",
    summary:
      "Say who you are, what you do and where you're from, with être and un, une, le, la.",
    covers: [
      "je suis, tu es, il est, elle est",
      "nationalities",
      "il and elle",
      "un, une, le, la",
    ],
    lessons: [
      {
        slug: "2-1",
        title: "I am, you are",
        objective: "Use être (to be) to say who you are and what you do.",
        canDo: "say who you are and what you do",
        minutes: 6,
        brief: {
          learn: "Je suis, tu es, il est, elle est, vous êtes, and jobs.",
          why: "Être is the most used verb in French.",
          where: "Introducing yourself and others.",
        },
        items: [
          rule(
            "The verb être (to be)",
            "Learn these five forms first. They come up in almost every conversation.",
            {
              table: [
                ["French", "English"],
                ["je suis", "I am"],
                ["tu es", "you are (friendly)"],
                ["il est", "he is"],
                ["elle est", "she is"],
                ["vous êtes", "you are (polite)"],
              ],
            },
          ),
          blank(
            "Je ",
            " étudiant.",
            ["suis", "es", "est"],
            "suis",
            "With je, être becomes suis.",
          ),
          blank(
            "Tu ",
            " fatigué ?",
            ["es", "suis", "êtes"],
            "es",
            "With tu, être becomes es.",
          ),
          blank(
            "Elle ",
            " à Paris.",
            ["est", "es", "suis"],
            "est",
            "With il and elle, être becomes est.",
          ),
          listen(
            "Vous êtes professeur ?",
            [
              "Vous êtes professeur ?",
              "Tu es professeur ?",
              "Il est professeur.",
            ],
            "Vous êtes professeur ?",
            "Vous êtes: you are (polite).",
          ),
          teach(
            "Jobs",
            "To say your job, use être and the job, with no 'a' in front.",
            [
              say_("Je suis étudiant.", "I'm a student (man)."),
              say_("Je suis étudiante.", "I'm a student (woman)."),
              say_("Il est médecin.", "He's a doctor."),
              say_("Elle est professeure.", "She's a teacher."),
            ],
            { tip: "No un or une before a job: je suis médecin." },
          ),
          pitfalls([
            [
              "Je suis un médecin.",
              "Je suis médecin.",
              "No un or une before a job after être.",
            ],
            [
              "Je es étudiant.",
              "Je suis étudiant.",
              "Je always goes with suis.",
            ],
          ]),
          arrange(
            "Say: She is a doctor",
            "Elle est médecin",
            "Elle est médecin: no une before the job.",
            ["une"],
          ),
          say("Je suis étudiant.", "Je suis sounds like 'zhuh swee'."),
          english(
            "Il est médecin.",
            ["he is a doctor", "he's a doctor"],
            "Il est médecin: he is a doctor.",
          ),
        ],
      },
      {
        slug: "2-2",
        title: "Where are you from?",
        objective: "Say where you come from and your nationality.",
        canDo: "say where you are from",
        minutes: 6,
        brief: {
          learn:
            "Je viens de…, tu viens d'où ?, and nationalities for men and women.",
          why: "Where are you from? is one of the first questions people ask.",
          where: "Travel, classes, meeting new people.",
        },
        items: [
          teach(
            "Countries",
            "Use je viens de with a country. Before a vowel, de becomes d'.",
            [
              say_("Je viens de France.", "I come from France."),
              say_("Je viens d'Inde.", "I come from India."),
              say_("Tu viens d'où ?", "Where are you from? (friendly)"),
            ],
          ),
          rule(
            "Nationalities",
            "Most nationality words add -e for a woman. Some also double the last letter.",
            {
              table: [
                ["Man", "Woman", "English"],
                ["français", "française", "French"],
                ["anglais", "anglaise", "English"],
                ["indien", "indienne", "Indian"],
                ["espagnol", "espagnole", "Spanish"],
                ["américain", "américaine", "American"],
              ],
              points: [
                "Nationalities start with a small letter in French: il est français.",
              ],
            },
          ),
          pick(
            "Priya is from India. She says: je suis…",
            ["indienne", "indien", "Inde"],
            "indienne",
            "For a woman: indienne, with a double n and an e.",
          ),
          pick(
            "Tom is from England. He says: je suis…",
            ["anglais", "anglaise", "Angleterre"],
            "anglais",
            "For a man: anglais. Angleterre is the country.",
          ),
          listen(
            "Elle est française.",
            ["Elle est française.", "Il est français.", "Elle est anglaise."],
            "Elle est française.",
            "Elle est française: she is French.",
          ),
          notice(
            [
              "un ami français",
              "une amie française",
              "un ami indien",
              "une amie indienne",
            ],
            "What happens to the word for a woman?",
            ["It usually adds -e", "It never changes", "It adds -s"],
            "It usually adds -e",
            "Feminine nationality words usually add -e: français, française.",
          ),
          blank(
            "Je viens ",
            "Inde.",
            ["d'", "de ", "du "],
            "d'",
            "Before a vowel, de becomes d': je viens d'Inde.",
          ),
          arrange(
            "Say: I come from France",
            "Je viens de France",
            "Je viens de + country.",
            ["suis"],
          ),
          say("Je viens d'Inde.", "Say: zhuh vyan DAND."),
          english(
            "Elle est anglaise.",
            [
              "she is english",
              "she's english",
              "she is british",
              "she's british",
            ],
            "Anglaise is the feminine of anglais: English.",
          ),
        ],
      },
      {
        slug: "2-3",
        title: "He is, she is",
        objective: "Describe people with il, elle and simple adjectives.",
        canDo: "describe people simply",
        minutes: 5,
        brief: {
          learn: "Il and elle with grand, petit, content, fatigué and sympa.",
          why: "Adjectives change for women, and it is one of the first patterns to learn.",
          where: "Talking about friends, family and people you meet.",
        },
        items: [
          teach(
            "Il and elle",
            "Il means he and elle means she. Adjectives usually add -e after elle.",
            [
              say_("Il est grand.", "He is tall."),
              say_("Elle est grande.", "She is tall."),
              say_("Il est content.", "He is happy."),
              say_("Elle est sympa.", "She is nice. Sympa doesn't change."),
            ],
          ),
          blank(
            "Marie est ",
            ".",
            ["petite", "petit"],
            "petite",
            "Marie is a woman, so petit adds -e: petite.",
          ),
          blank(
            "Paul est ",
            ".",
            ["content", "contente"],
            "content",
            "Paul is a man: content, no extra e.",
          ),
          pick(
            "« Elle est contente » means:",
            ["She is happy", "He is happy", "She is tired"],
            "She is happy",
            "Elle: she. Contente: happy.",
          ),
          listen(
            "Il est fatigué.",
            ["Il est fatigué.", "Elle est fatiguée."],
            "Il est fatigué.",
            "Listen for il or elle: the adjective sounds the same.",
          ),
          read(
            ["Voici Lucas. Il est français.", "Il est grand et sympa."],
            "Which is true?",
            ["Lucas is tall", "Lucas is English", "Lucas is small"],
            "Lucas is tall",
            "Il est grand: he is tall.",
          ),
          arrange(
            "Say: She is tall",
            "Elle est grande",
            "Grande, with -e, because elle is a woman.",
            ["grand"],
          ),
          say("Elle est contente.", "Elle est runs together: 'el-ay'."),
          english(
            "Il est petit.",
            [
              "he is small",
              "he's small",
              "he is short",
              "he's short",
              "he is little",
              "he's little",
            ],
            "Petit means small or short.",
          ),
        ],
      },
      {
        slug: "2-4",
        title: "A, an and the",
        objective: "Use un, une, le, la, l' and les with nouns.",
        canDo: "use French articles",
        minutes: 6,
        brief: {
          learn:
            "Masculine and feminine nouns, with un, une, le, la, l' and les.",
          why: "Every French noun has a gender, and the little word in front shows it.",
          where: "Every sentence with a thing or a place in it.",
        },
        items: [
          rule(
            "Un, une, le, la",
            "Every French noun is masculine or feminine. Learn each new word with its little word in front.",
            {
              table: [
                ["", "Masculine", "Feminine"],
                ["a, an", "un livre", "une table"],
                ["the", "le livre", "la table"],
                ["the, before a vowel", "l'ami", "l'amie"],
                ["the, more than one", "les livres", "les tables"],
              ],
            },
          ),
          pick(
            "Which is right? (croissant is masculine)",
            ["un croissant", "une croissant"],
            "un croissant",
            "Croissant is masculine, so un.",
          ),
          blank(
            "Voici ",
            " baguette.",
            ["une", "un"],
            "une",
            "Baguette is feminine: une baguette. Voici means here is.",
          ),
          blank(
            "Voici ",
            " musée.",
            ["le", "la"],
            "le",
            "Musée is masculine: le musée.",
          ),
          blank(
            "Voici ",
            " gare.",
            ["la", "le"],
            "la",
            "Gare (station) is feminine: la gare.",
          ),
          pick(
            "Which is right?",
            ["l'ami", "le ami", "la ami"],
            "l'ami",
            "Before a vowel, le and la become l'.",
          ),
          listen(
            "une table",
            ["une table", "un livre", "la table"],
            "une table",
            "Une table: a table.",
          ),
          pitfalls([
            ["la livre", "le livre", "Livre (book) is masculine."],
            ["le ami", "l'ami", "Le becomes l' before a vowel."],
          ]),
          say("le croissant", "Croissant: krwa-SON, with a soft nasal ending."),
          english("les livres", ["the books"], "Les is the for more than one."),
        ],
      },
    ],
  },
  {
    number: 3,
    title: "Numbers and the café",
    summary: "Count to twenty, order at a café and ask how much things cost.",
    covers: ["zéro to vingt", "je voudrais", "c'est combien ?", "l'addition"],
    lessons: [
      {
        slug: "3-1",
        title: "Numbers 0 to 10",
        objective: "Count from zero to ten.",
        canDo: "count to ten in French",
        minutes: 5,
        brief: {
          learn:
            "Zéro, un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix.",
          why: "Numbers come up everywhere: prices, times, phone numbers.",
          where: "Shops, cafés, the métro, appointments.",
        },
        items: [
          teach("Zéro to dix", "Listen to each group and repeat it.", [
            say_("zéro, un, deux, trois", "0, 1, 2, 3"),
            say_("quatre, cinq, six", "4, 5, 6"),
            say_("sept, huit, neuf, dix", "7, 8, 9, 10"),
          ]),
          listen("trois", ["trois", "treize", "deux"], "trois", "Trois: 3."),
          listen(
            "huit",
            ["huit", "oui", "neuf"],
            "huit",
            "Huit (8) sounds like 'weet'.",
          ),
          pick("What is « cinq »?", ["5", "6", "4"], "5", "Cinq: 5."),
          pick(
            "Six + quatre = ?",
            ["dix", "neuf", "huit"],
            "dix",
            "6 + 4 = 10, dix.",
          ),
          spell("deux", "Deux: 2. The x is silent."),
          spell("sept", "Sept: 7. The p is silent: say 'set'."),
          multi(
            "Which numbers are smaller than five?",
            ["un", "trois", "quatre", "six", "huit"],
            ["un", "trois", "quatre"],
            "Un (1), trois (3) and quatre (4) are smaller than five.",
          ),
          say("un, deux, trois", "Count slowly: un, deux, trois."),
          arrange("Count: 1, 2, 3", "un deux trois", "Un, deux, trois.", [
            "dix",
          ]),
        ],
      },
      {
        slug: "3-2",
        title: "Numbers 11 to 20",
        objective: "Count from eleven to twenty.",
        canDo: "count to twenty in French",
        minutes: 5,
        brief: {
          learn: "Onze to seize, then dix-sept, dix-huit, dix-neuf and vingt.",
          why: "Prices and ages often need these numbers.",
          where: "Shops, ages, addresses.",
        },
        items: [
          teach(
            "Onze to vingt",
            "Eleven to sixteen are their own words. Seventeen to nineteen are made from ten plus a number.",
            [
              say_("onze, douze, treize", "11, 12, 13"),
              say_("quatorze, quinze, seize", "14, 15, 16"),
              say_("dix-sept, dix-huit, dix-neuf", "17, 18, 19"),
              say_("vingt", "20. Say: van."),
            ],
          ),
          notice(
            ["dix-sept = 17", "dix-huit = 18", "dix-neuf = 19"],
            "How are 17, 18 and 19 made?",
            [
              "Ten + seven, ten + eight, ten + nine",
              "They are new words",
              "Twenty minus a number",
            ],
            "Ten + seven, ten + eight, ten + nine",
            "Dix-sept is literally ten-seven.",
          ),
          listen(
            "quinze",
            ["quinze", "quatorze", "cinq"],
            "quinze",
            "Quinze: 15.",
          ),
          listen("douze", ["douze", "deux", "seize"], "douze", "Douze: 12."),
          pick("What is « seize »?", ["16", "6", "13"], "16", "Seize: 16."),
          pick(
            "Dix + dix = ?",
            ["vingt", "dix-neuf", "douze"],
            "vingt",
            "10 + 10 = 20, vingt.",
          ),
          blank(
            "Dix + huit = ",
            ".",
            ["dix-huit", "dix-sept", "huit"],
            "dix-huit",
            "10 + 8 = 18, dix-huit.",
          ),
          spell("onze", "Onze: 11."),
          say("vingt", "The g and t are silent: say 'van', through your nose."),
        ],
      },
      {
        slug: "3-3",
        title: "At the café",
        objective: "Order drinks and food politely.",
        canDo: "order at a café in French",
        minutes: 6,
        brief: {
          learn:
            "Je voudrais, un café, un thé, un chocolat chaud, une eau minérale, un croissant.",
          why: "Ordering is the first real task most visitors do in France.",
          where: "Cafés, bakeries, restaurants.",
        },
        items: [
          dialogue(
            "Au café",
            "Sam orders at a café by the Seine.",
            [
              ["Serveur", "Bonjour ! Vous désirez ?"],
              ["Sam", "Bonjour. Je voudrais un café, s'il vous plaît."],
              ["Serveur", "Et avec ça ?"],
              ["Sam", "Un croissant, s'il vous plaît."],
              ["Serveur", "Très bien."],
            ],
            "Je voudrais means I would like: the polite way to order.",
          ),
          teach("Ordering", "Je voudrais + what you want + s'il vous plaît.", [
            say_("Je voudrais un café.", "I'd like a coffee."),
            say_("un thé", "a tea"),
            say_("un chocolat chaud", "a hot chocolate"),
            say_("une eau minérale", "a mineral water"),
            say_("un croissant", "a croissant"),
          ]),
          pick(
            "« Je voudrais » means:",
            ["I would like", "I am", "I have"],
            "I would like",
            "Je voudrais: I would like.",
          ),
          listen(
            "Un thé, s'il vous plaît.",
            [
              "Un thé, s'il vous plaît.",
              "Un café, s'il vous plaît.",
              "Une eau, s'il vous plaît.",
            ],
            "Un thé, s'il vous plaît.",
            "Un thé: a tea.",
          ),
          arrange(
            "Order: I'd like a hot chocolate",
            "Je voudrais un chocolat chaud",
            "Je voudrais + un chocolat chaud.",
            ["une"],
          ),
          blank(
            "Je voudrais ",
            " eau minérale.",
            ["une", "un"],
            "une",
            "Eau is feminine: une eau.",
          ),
          read(
            [
              "Serveur : Vous désirez ?",
              "Ana : Un thé et un croissant, s'il vous plaît.",
            ],
            "What does Ana order?",
            [
              "A tea and a croissant",
              "A coffee and a croissant",
              "A hot chocolate",
            ],
            "A tea and a croissant",
            "Un thé et un croissant: a tea and a croissant.",
          ),
          say(
            "Je voudrais un café, s'il vous plaît.",
            "Je voudrais: zhuh voo-DREH.",
          ),
          english(
            "Un chocolat chaud, s'il vous plaît.",
            [
              "a hot chocolate please",
              "one hot chocolate please",
              "hot chocolate please",
              "a hot chocolate, please",
            ],
            "Chocolat chaud is hot chocolate.",
          ),
        ],
      },
      {
        slug: "3-4",
        title: "How much is it?",
        objective: "Ask the price, understand it and ask for the bill.",
        canDo: "ask how much something costs",
        minutes: 6,
        brief: {
          learn: "C'est combien ?, ça fait combien ?, euros, l'addition.",
          why: "Knowing what you pay is part of every purchase.",
          where: "Markets, shops, cafés.",
        },
        items: [
          teach(
            "Prices",
            "Ask with c'est combien ? and listen for the number before euros.",
            [
              say_("C'est combien ?", "How much is it?"),
              say_("Ça fait combien ?", "How much does that come to?"),
              say_("C'est trois euros.", "It's three euros."),
              say_("L'addition, s'il vous plaît.", "The bill, please."),
            ],
          ),
          listen(
            "C'est cinq euros.",
            ["C'est cinq euros.", "C'est six euros.", "C'est sept euros."],
            "C'est cinq euros.",
            "Cinq euros: five euros.",
          ),
          listen(
            "Ça fait douze euros.",
            [
              "Ça fait douze euros.",
              "Ça fait deux euros.",
              "Ça fait seize euros.",
            ],
            "Ça fait douze euros.",
            "Douze: twelve.",
          ),
          pick(
            "At the end of a meal you ask for:",
            [
              "L'addition, s'il vous plaît.",
              "La carte, merci.",
              "Bonjour, monsieur.",
            ],
            "L'addition, s'il vous plaît.",
            "L'addition is the bill.",
          ),
          read(
            ["Un café : 2 €", "Un croissant : 1 €", "Un thé : 3 €"],
            "Un café et un croissant, ça fait combien ?",
            ["trois euros", "deux euros", "quatre euros"],
            "trois euros",
            "2 € + 1 € = 3 €: trois euros.",
          ),
          blank(
            "Ça ",
            " dix euros.",
            ["fait", "est", "suis"],
            "fait",
            "Ça fait: that comes to.",
          ),
          arrange(
            "Ask: How much is it?",
            "C'est combien",
            "C'est combien ? How much is it?",
            ["fait"],
          ),
          say("L'addition, s'il vous plaît.", "L'addition: la-dee-SYON."),
          english(
            "C'est quatre euros.",
            [
              "it's four euros",
              "it is four euros",
              "that's four euros",
              "that is four euros",
              "four euros",
            ],
            "Quatre: four.",
          ),
        ],
      },
    ],
  },
  {
    number: 4,
    title: "In Paris",
    summary:
      "Name places in the city, ask the way, follow directions and use avoir.",
    covers: [
      "la gare, le musée, la boulangerie",
      "où est… ?",
      "à gauche, à droite, tout droit",
      "j'ai, tu as, il a",
    ],
    lessons: [
      {
        slug: "4-1",
        title: "Places in the city",
        objective: "Name the main places in a city.",
        canDo: "name places in a French city",
        minutes: 5,
        brief: {
          learn:
            "La tour Eiffel, le musée, la gare, le métro, la boulangerie, le parc.",
          why: "You need these words to find your way.",
          where: "Walking around any French town.",
        },
        items: [
          teach("Places in Paris", "Learn each place with le or la.", [
            say_("la tour Eiffel", "the Eiffel Tower"),
            say_("le musée", "the museum"),
            say_("la gare", "the station"),
            say_("le métro", "the underground"),
            say_("la boulangerie", "the bakery"),
            say_("le parc", "the park"),
          ]),
          pick(
            "Where do you buy bread?",
            ["la boulangerie", "la gare", "le musée"],
            "la boulangerie",
            "A boulangerie is a bakery.",
          ),
          listen(
            "la gare",
            ["la gare", "le parc", "le métro"],
            "la gare",
            "La gare: the station.",
          ),
          pick(
            "« le musée » is:",
            ["the museum", "the station", "the bakery"],
            "the museum",
            "Le musée: the museum.",
          ),
          blank(
            "Voici ",
            " boulangerie.",
            ["la", "le"],
            "la",
            "Boulangerie is feminine: la boulangerie.",
          ),
          multi(
            "Which places are masculine (le)?",
            ["musée", "parc", "métro", "gare", "boulangerie"],
            ["musée", "parc", "métro"],
            "Le musée, le parc, le métro; la gare, la boulangerie.",
          ),
          spell("parc", "Parc: p-a-r-c."),
          say("la boulangerie", "Boulangerie: boo-lon-zhuh-REE."),
          english(
            "le métro et la gare",
            [
              "the underground and the station",
              "the metro and the station",
              "the subway and the station",
              "the tube and the station",
            ],
            "Le métro: the underground. La gare: the station.",
          ),
        ],
      },
      {
        slug: "4-2",
        title: "Where is…?",
        objective: "Ask where a place is and understand near and far.",
        canDo: "ask the way in French",
        minutes: 6,
        brief: {
          learn:
            "Pardon, où est… ?, c'est près d'ici ?, c'est loin, c'est à côté.",
          why: "Asking the way is a skill every traveller needs.",
          where: "In the street, at a station, in a museum.",
        },
        items: [
          teach(
            "Asking the way",
            "Start with pardon, then où est and the place.",
            [
              say_(
                "Pardon, où est la gare ?",
                "Excuse me, where is the station?",
              ),
              say_("C'est près d'ici ?", "Is it near here?"),
              say_("C'est loin.", "It's far."),
              say_("C'est à côté.", "It's just nearby."),
            ],
          ),
          dialogue(
            "Dans la rue",
            "A visitor asks the way.",
            [
              [
                "Visiteur",
                "Pardon, madame. Où est le musée, s'il vous plaît ?",
              ],
              ["Madame", "C'est à côté. C'est tout près !"],
              ["Visiteur", "Merci beaucoup !"],
              ["Madame", "De rien. Bonne journée !"],
            ],
            "Pardon is the polite way to stop someone and ask.",
          ),
          pick(
            "How do you politely stop someone to ask a question?",
            ["Pardon", "Merci", "Salut"],
            "Pardon",
            "Pardon: excuse me.",
          ),
          listen(
            "Où est la boulangerie ?",
            ["Où est la boulangerie ?", "Où est la gare ?", "Où est le parc ?"],
            "Où est la boulangerie ?",
            "Où est la boulangerie ? Where is the bakery?",
          ),
          arrange(
            "Ask: Where is the station?",
            "Où est la gare",
            "Où est + the place.",
            ["le"],
          ),
          pick(
            "« C'est loin » means:",
            ["It's far", "It's near", "It's here"],
            "It's far",
            "Loin: far.",
          ),
          read(
            ["Pardon, où est le parc ?", "C'est loin. Prenez le métro !"],
            "Is the park near?",
            ["No, it's far", "Yes, it's nearby"],
            "No, it's far",
            "C'est loin: it's far, so take the métro.",
          ),
          say("Où est le métro ?", "Où sounds like 'oo'."),
          english(
            "C'est près d'ici.",
            [
              "it's near here",
              "it is near here",
              "it's close by",
              "it's nearby",
              "it is nearby",
              "it's close to here",
              "it is close to here",
            ],
            "Près d'ici: near here.",
          ),
        ],
      },
      {
        slug: "4-3",
        title: "Left, right, straight on",
        objective: "Understand and give simple directions.",
        canDo: "follow and give simple directions",
        minutes: 5,
        brief: {
          learn: "À gauche, à droite, tout droit, tournez, allez.",
          why: "Once you ask the way, you need to understand the answer.",
          where: "Streets, stations, buildings.",
        },
        items: [
          teach("Directions", "Three words do most of the work.", [
            say_("à gauche", "left, on the left"),
            say_("à droite", "right, on the right"),
            say_("tout droit", "straight on"),
            say_("Tournez à gauche.", "Turn left."),
            say_("Allez tout droit.", "Go straight on."),
          ]),
          pitfalls(
            [
              ["à droit", "à droite", "Right is droite, with an e."],
              [
                "tout droite",
                "tout droit",
                "Straight on is tout droit, without the e.",
              ],
            ],
            "Easy to mix up",
          ),
          listen(
            "Tournez à droite.",
            ["Tournez à droite.", "Tournez à gauche.", "Allez tout droit."],
            "Tournez à droite.",
            "Droite: right.",
          ),
          pick(
            "« Allez tout droit » means:",
            ["Go straight on", "Turn right", "Turn left"],
            "Go straight on",
            "Tout droit: straight on.",
          ),
          blank(
            "Le musée ? Allez tout ",
            ".",
            ["droit", "droite", "gauche"],
            "droit",
            "Tout droit: straight on.",
          ),
          read(
            ["Pour la gare : allez tout droit,", "puis tournez à gauche."],
            "After going straight on, you turn:",
            ["left", "right", "back"],
            "left",
            "Tournez à gauche: turn left.",
          ),
          arrange(
            "Say: Turn left",
            "Tournez à gauche",
            "Tournez à gauche: turn left.",
            ["droite"],
          ),
          say("Tournez à droite.", "Droite: drwat."),
          english(
            "Tournez à gauche.",
            ["turn left", "turn to the left", "turn on the left"],
            "Gauche: left.",
          ),
        ],
      },
      {
        slug: "4-4",
        title: "I have (avoir)",
        objective: "Use avoir (to have), including for your age.",
        canDo: "say what you have and how old you are",
        minutes: 6,
        brief: {
          learn: "J'ai, tu as, il a, elle a, vous avez, and age with avoir.",
          why: "Avoir is the second key verb, and French uses it for age.",
          where: "Talking about things, family and age.",
        },
        items: [
          rule(
            "The verb avoir (to have)",
            "Avoir is the second key verb. French also uses it for age: you have your years.",
            {
              table: [
                ["French", "English"],
                ["j'ai", "I have"],
                ["tu as", "you have (friendly)"],
                ["il a, elle a", "he has, she has"],
                ["vous avez", "you have (polite)"],
              ],
              points: [
                "Je becomes j' before ai: j'ai.",
                "Age: j'ai seize ans means I am sixteen.",
              ],
            },
          ),
          blank(
            "J'",
            " un ticket de métro.",
            ["ai", "as", "a"],
            "ai",
            "J'ai: I have.",
          ),
          blank(
            "Elle ",
            " une baguette.",
            ["a", "as", "ai"],
            "a",
            "Elle a: she has.",
          ),
          blank(
            "Vous ",
            " un plan de Paris ?",
            ["avez", "êtes", "as"],
            "avez",
            "Vous avez: you have (polite).",
          ),
          pick(
            "How do you say 'I am twenty'?",
            ["J'ai vingt ans.", "Je suis vingt ans.", "Je vingt ans."],
            "J'ai vingt ans.",
            "Age uses avoir: j'ai vingt ans.",
          ),
          listen(
            "Tu as un ticket ?",
            ["Tu as un ticket ?", "Tu es à Paris ?", "Vous avez un ticket ?"],
            "Tu as un ticket ?",
            "Tu as: you have.",
          ),
          pitfalls([
            [
              "Je suis seize ans.",
              "J'ai seize ans.",
              "Age uses avoir in French.",
            ],
            ["Je ai", "J'ai", "Je becomes j' before a vowel."],
          ]),
          arrange(
            "Say: I have a map of Paris",
            "J'ai un plan de Paris",
            "J'ai + un plan de Paris.",
            ["suis"],
          ),
          say("J'ai seize ans.", "J'ai sounds like 'zhay'."),
          english(
            "Il a dix ans.",
            [
              "he is ten",
              "he's ten",
              "he is ten years old",
              "he's ten years old",
            ],
            "Il a dix ans: he is ten.",
          ),
        ],
      },
    ],
  },
];

/* The course as a list, with unit reviews ------------------------------------------- */

export type FrenchLessonRef = LessonRef & { unit: number; unitTitle: string };

const lessonId = (slug: string) => `fr-${slug}`;
const reviewId = (n: number) => `fr-${n}-review`;

export const frenchCourse: FrenchLessonRef[] = frenchUnits.flatMap((u) => [
  ...u.lessons.map((l) => ({
    id: lessonId(l.slug),
    title: l.title,
    kind: "lesson" as const,
    skills: ["vocabulary", "listening", "speaking"] as LessonRef["skills"],
    minutes: l.minutes,
    xp: 15,
    status: "open" as const,
    unit: u.number,
    unitTitle: u.title,
  })),
  {
    id: reviewId(u.number),
    title: "Unit review",
    kind: "exam" as const,
    skills: ["listening", "reading", "vocabulary"] as LessonRef["skills"],
    minutes: 6,
    xp: 25,
    status: "open" as const,
    unit: u.number,
    unitTitle: u.title,
  },
]);

const withIds = (id: string, items: Draft[]): Exercise[] =>
  items.map((d, i) => ({ ...d, id: `${id}-${i}` }) as Exercise);
const isQuestion = (e: Exercise) =>
  !["teach", "dialogue", "rule", "pitfall", "write"].includes(e.kind);

export function getFrenchLesson(id: string): LessonContent | null {
  for (const u of frenchUnits) {
    if (id === reviewId(u.number)) {
      const pool = u.lessons.flatMap((l) =>
        withIds(lessonId(l.slug), l.items).filter(isQuestion),
      );
      const step = pool.length / 12;
      const questions = Array.from(
        { length: Math.min(12, pool.length) },
        (_, i) => ({ ...pool[Math.floor(i * step)], id: `${id}-${i}` }),
      );
      return {
        id,
        title: `Unit ${u.number} review`,
        unitId: `fr-unit-${u.number}`,
        levelId: "a1",
        kind: "exam",
        objective: `Show what you learned in Unit ${u.number}: ${u.title}`,
        exercises: questions,
        brief: {
          learn: `Questions from every lesson in ${u.title}.`,
          why: "A unit counts as complete when you can show what you learned.",
          where: "Passing (70% or more) opens the next unit.",
        },
        canDo: `show what you learned in ${u.title}`,
        lang: "fr-FR",
        home: "/french",
      };
    }
    const l = u.lessons.find((x) => lessonId(x.slug) === id);
    if (l) {
      return {
        id,
        title: l.title,
        unitId: `fr-unit-${u.number}`,
        levelId: "a1",
        kind: "lesson",
        objective: l.objective,
        exercises: withIds(id, l.items),
        brief: l.brief,
        canDo: l.canDo,
        lang: "fr-FR",
        home: "/french",
      };
    }
  }
  return null;
}

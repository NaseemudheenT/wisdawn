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
} from "./content/builders";
import {
  buildCourse,
  ex as say_,
  toEnglish,
  type CourseUnit,
} from "./content/lang-course";

/**
 * Wisdawn Spanish, A1 starter: four units set in Madrid, in the Spanish of Spain (es-ES),
 * on the same lesson player as English.
 */
const english = toEnglish("Spanish");

const units: CourseUnit[] = [
  {
    number: 1,
    title: "¡Hola!",
    summary:
      "Say hello and goodbye, be polite, give your name and ask how someone is.",
    covers: [
      "hola, buenos días, adiós",
      "por favor, gracias",
      "me llamo",
      "¿qué tal?",
    ],
    lessons: [
      {
        slug: "1-1",
        title: "Hello and goodbye",
        objective: "Greet people at any time of day and say goodbye.",
        canDo: "greet people and say goodbye in Spanish",
        minutes: 5,
        brief: {
          learn:
            "Hola, buenos días, buenas tardes, buenas noches, adiós, hasta luego.",
          why: "Greetings open every conversation, and Spanish has one for each part of the day.",
          where: "Shops, cafés, the street, friends and strangers.",
        },
        items: [
          teach(
            "Saying hello",
            "Hola works with everyone, any time. Add the time of day to sound polite.",
            [
              say_("Hola", "Say: OH-la. The h is silent. Hi, hello."),
              say_("Buenos días", "Good morning."),
              say_("Buenas tardes", "Good afternoon, until dark."),
              say_("Buenas noches", "Good evening, good night."),
            ],
            {
              tip: "In Spain, people often say hola and buenos días together: ¡Hola, buenos días!",
            },
          ),
          listen(
            "Buenos días",
            ["Buenos días", "Buenas tardes", "Buenas noches"],
            "Buenos días",
            "Buenos días: good morning.",
          ),
          pick(
            "It's 4 pm. Which greeting fits?",
            ["Buenas tardes", "Buenos días", "Buenas noches"],
            "Buenas tardes",
            "Buenas tardes is for the afternoon and early evening.",
          ),
          teach(
            "Saying goodbye",
            "Adiós is goodbye. Hasta luego is the everyday see you later, even if you won't see the person again today.",
            [
              say_("Adiós", "Say: ah-DYOS. Goodbye."),
              say_("Hasta luego", "Say: AS-ta LWEH-go. See you later."),
              say_("Hasta mañana", "See you tomorrow."),
            ],
          ),
          pick(
            "What does « hasta luego » mean?",
            ["See you later", "Good morning", "Thank you"],
            "See you later",
            "Hasta luego: until later.",
          ),
          listen(
            "Hasta mañana",
            ["Hasta mañana", "Hasta luego", "Adiós"],
            "Hasta mañana",
            "Mañana means tomorrow.",
          ),
          pick(
            "Which letter is silent in « hola »?",
            ["h", "o", "l"],
            "h",
            "The h in Spanish is always silent: OH-la.",
          ),
          spell("hola", "Hola: h-o-l-a, with a silent h."),
          say(
            "Buenos días",
            "The d in días is soft, almost like the th in 'this'.",
          ),
          arrange(
            "Say: Good morning, sir",
            "Buenos días señor",
            "Buenos días, señor. For a woman: señora.",
            ["tardes"],
          ),
          english(
            "¡Hola! ¡Hasta luego!",
            [
              "hi see you later",
              "hello see you later",
              "hi see you",
              "hello see you",
            ],
            "Hola is hi; hasta luego is see you later.",
          ),
        ],
      },
      {
        slug: "1-2",
        title: "Please and thank you",
        objective:
          "Say please, thank you and you're welcome, and choose tú or usted.",
        canDo: "be polite in Spanish",
        minutes: 5,
        brief: {
          learn:
            "Por favor, gracias, muchas gracias, de nada, perdone, and tú or usted.",
          why: "A few polite words make every exchange friendlier.",
          where: "Ordering, asking for help, thanking people.",
        },
        items: [
          teach(
            "Being polite",
            "These phrases open doors everywhere.",
            [
              say_("Por favor", "Please."),
              say_("Gracias", "Say: GRA-thyas in Spain. Thank you."),
              say_("Muchas gracias", "Thank you very much."),
              say_("De nada", "You're welcome."),
            ],
            {
              tip: "In most of Spain, the c in gracias sounds like the th in 'think'.",
            },
          ),
          listen(
            "Muchas gracias",
            ["Muchas gracias", "Gracias", "De nada"],
            "Muchas gracias",
            "Muchas gracias: thank you very much.",
          ),
          pick(
            "Someone says « gracias ». You answer:",
            ["De nada", "Por favor", "Buenas noches"],
            "De nada",
            "De nada (it's nothing) is the usual answer to gracias.",
          ),
          rule(
            "Tú or usted?",
            "Spanish has two words for 'you'. Tú is for friends, family and people your age. Usted is polite, for older people and formal situations. Spain uses tú a lot, even with strangers your age.",
            {
              table: [
                ["Who you talk to", "How are you?"],
                ["A friend", "¿Cómo estás (tú)?"],
                ["An older stranger", "¿Cómo está (usted)?"],
              ],
              points: [
                "Usted uses the same verb form as he and she: usted está, usted tiene.",
              ],
            },
          ),
          pick(
            "You speak to your friend's grandmother. Which is right?",
            ["¿Cómo está usted?", "¿Cómo estás tú?"],
            "¿Cómo está usted?",
            "With an older person you don't know well, use usted.",
          ),
          blank(
            "Un café, ",
            ".",
            ["por favor", "de nada", "adiós"],
            "por favor",
            "Put por favor after what you ask for.",
          ),
          spell("gracias", "Gracias: g-r-a-c-i-a-s."),
          say("Muchas gracias", "Muchas: MOO-chas. Gracias: GRA-thyas."),
          arrange(
            "Say: Thank you very much",
            "Muchas gracias",
            "Muchas gracias: thank you very much.",
            ["hola"],
          ),
          english(
            "De nada.",
            [
              "you're welcome",
              "you are welcome",
              "no problem",
              "it's nothing",
              "not at all",
            ],
            "De nada is the answer to gracias: you're welcome.",
          ),
        ],
      },
      {
        slug: "1-3",
        title: "My name is…",
        objective:
          "Say your name, ask someone's name and say pleased to meet you.",
        canDo: "introduce yourself in Spanish",
        minutes: 6,
        brief: {
          learn:
            "Me llamo, ¿cómo te llamas?, ¿cómo se llama usted?, mucho gusto, encantado or encantada.",
          why: "Introducing yourself is your first real conversation.",
          where: "Classes, work, parties, travel.",
        },
        items: [
          teach(
            "Your name",
            "To give your name, say me llamo and your name. To ask, use the friendly or the polite question.",
            [
              say_("Me llamo Lucía.", "My name is Lucía."),
              say_("¿Cómo te llamas?", "What's your name? (friendly)"),
              say_("¿Cómo se llama usted?", "What's your name? (polite)"),
            ],
            { tip: "Questions start with an upside-down mark: ¿ … ?" },
          ),
          dialogue(
            "En una cafetería",
            "Lucía meets Dan for the first time.",
            [
              ["Lucía", "¡Hola! Me llamo Lucía. ¿Cómo te llamas?"],
              ["Dan", "Hola, Lucía. Me llamo Dan."],
              ["Lucía", "Encantada, Dan."],
              ["Dan", "¡Mucho gusto!"],
            ],
            "Encantado (said by a man) and encantada (said by a woman) mean pleased to meet you. Mucho gusto works for everyone.",
          ),
          pick(
            "What does « me llamo » mean?",
            ["My name is", "I come from", "I would like"],
            "My name is",
            "Me llamo literally means I call myself.",
          ),
          listen(
            "Me llamo Dan.",
            ["Me llamo Dan.", "Me llamo Lucía.", "¿Cómo te llamas?"],
            "Me llamo Dan.",
            "He says his name is Dan.",
          ),
          arrange(
            "Say: My name is Lucía",
            "Me llamo Lucía",
            "Me llamo + your name.",
            ["soy"],
          ),
          pick(
            "Lucía says 'pleased to meet you'. She says:",
            ["Encantada", "Encantado", "Encantados"],
            "Encantada",
            "A woman says encantada, with -a.",
          ),
          blank(
            "¿Cómo se ",
            " usted?",
            ["llama", "llamas", "llamo"],
            "llama",
            "With usted, the verb is llama: ¿cómo se llama usted?",
          ),
          say(
            "Me llamo",
            "The double l sounds like the y in 'yes': meh YA-mo.",
          ),
          english(
            "¿Cómo te llamas?",
            ["what's your name", "what is your name"],
            "The friendly way to ask someone's name.",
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
            "¿Qué tal?, ¿cómo estás?, bien, muy bien, regular, mal, ¿y tú? / ¿y usted?",
          why: "It's the question that follows almost every hello.",
          where: "Friends, colleagues, neighbours.",
        },
        items: [
          teach(
            "How are you?",
            "¿Qué tal? is short and friendly. ¿Cómo estás? means the same.",
            [
              say_("¿Qué tal?", "How's it going?"),
              say_("¿Cómo estás?", "How are you? (friendly)"),
              say_("Muy bien, gracias.", "Very well, thanks."),
              say_("Regular.", "So-so."),
              say_("¿Y tú?", "And you? (friendly)"),
              say_("¿Y usted?", "And you? (polite)"),
            ],
          ),
          dialogue("Dos amigos", "Pablo meets Marta in the Plaza Mayor.", [
            ["Pablo", "¡Hola, Marta! ¿Qué tal?"],
            ["Marta", "Muy bien, gracias. ¿Y tú?"],
            ["Pablo", "Regular…"],
          ]),
          pick(
            "Marta says « muy bien ». How is she?",
            ["Very well", "Tired", "Sad"],
            "Very well",
            "Muy bien: very well.",
          ),
          listen(
            "Regular.",
            ["Regular.", "Muy bien.", "Mal."],
            "Regular.",
            "Regular means so-so here, not 'regular'.",
          ),
          pick(
            "You ask your teacher how she is. How do you end?",
            ["¿Y usted?", "¿Y tú?"],
            "¿Y usted?",
            "With a teacher, the polite usted is safest.",
          ),
          arrange(
            "Say: Very well, thanks",
            "Muy bien gracias",
            "Muy bien, gracias.",
            ["tú"],
          ),
          read(
            ["Hola, me llamo Carmen.", "Muy bien, gracias. ¿Y usted?"],
            "What is her name?",
            ["Carmen", "Muy bien", "Gracias"],
            "Carmen",
            "Me llamo Carmen: her name is Carmen.",
          ),
          say("Muy bien, gracias.", "Muy: mwee. Bien: byen."),
          english(
            "¿Qué tal?",
            [
              "how are you",
              "how's it going",
              "how are things",
              "how is it going",
              "what's up",
            ],
            "¿Qué tal? is the everyday how are you?",
          ),
        ],
      },
    ],
  },
  {
    number: 2,
    title: "Who are you?",
    summary:
      "Say who you are, what you do and where you're from, with ser and un, una, el, la.",
    covers: [
      "soy, eres, es",
      "nationalities",
      "él and ella",
      "un, una, el, la",
    ],
    lessons: [
      {
        slug: "2-1",
        title: "I am, you are",
        objective: "Use ser (to be) to say who you are and what you do.",
        canDo: "say who you are and what you do",
        minutes: 6,
        brief: {
          learn: "Soy, eres, es, and jobs for men and women.",
          why: "Ser is the verb for who and what you are.",
          where: "Introducing yourself and others.",
        },
        items: [
          rule(
            "The verb ser (to be)",
            "Ser is for who and what someone is: name, job, nationality.",
            {
              table: [
                ["Spanish", "English"],
                ["yo soy", "I am"],
                ["tú eres", "you are (friendly)"],
                ["él es", "he is"],
                ["ella es", "she is"],
                ["usted es", "you are (polite)"],
              ],
              points: ["Spanish often drops yo and tú: soy estudiante."],
            },
          ),
          blank(
            "Yo ",
            " estudiante.",
            ["soy", "eres", "es"],
            "soy",
            "With yo, ser becomes soy.",
          ),
          blank(
            "Tú ",
            " de Madrid.",
            ["eres", "soy", "es"],
            "eres",
            "With tú, ser becomes eres.",
          ),
          blank(
            "Ella ",
            " profesora.",
            ["es", "eres", "soy"],
            "es",
            "With él, ella and usted, ser becomes es.",
          ),
          listen(
            "Usted es médico.",
            ["Usted es médico.", "Tú eres médico.", "Él es médico."],
            "Usted es médico.",
            "Usted es: you are (polite).",
          ),
          teach(
            "Jobs",
            "Many jobs end in -o for a man and -a for a woman. No 'a' in front.",
            [
              say_("Soy estudiante.", "I'm a student (man or woman)."),
              say_("Él es médico.", "He's a doctor."),
              say_("Ella es médica.", "She's a doctor."),
              say_("Soy profesora.", "I'm a teacher (woman)."),
            ],
            { tip: "No un or una before a job after ser: soy médico." },
          ),
          pitfalls([
            [
              "Soy un médico.",
              "Soy médico.",
              "No un or una before a job after ser.",
            ],
            ["Yo es estudiante.", "Yo soy estudiante.", "Yo goes with soy."],
          ]),
          arrange(
            "Say: She is a doctor",
            "Ella es médica",
            "Ella es médica: -a for a woman, no una.",
            ["una"],
          ),
          say("Soy estudiante.", "Soy rhymes with 'boy'."),
          english(
            "Él es profesor.",
            [
              "he is a teacher",
              "he's a teacher",
              "he is a professor",
              "he's a professor",
            ],
            "Profesor: teacher.",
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
            "Soy de…, ¿de dónde eres?, and nationalities for men and women.",
          why: "Where are you from? is one of the first questions people ask.",
          where: "Travel, classes, meeting new people.",
        },
        items: [
          teach("Countries", "Use soy de with a city or country.", [
            say_("Soy de España.", "I'm from Spain."),
            say_("Soy de la India.", "I'm from India."),
            say_("¿De dónde eres?", "Where are you from? (friendly)"),
          ]),
          rule(
            "Nationalities",
            "Most nationalities change -o to -a for a woman; others add -a.",
            {
              table: [
                ["Man", "Woman", "English"],
                ["español", "española", "Spanish"],
                ["inglés", "inglesa", "English"],
                ["indio", "india", "Indian"],
                ["francés", "francesa", "French"],
                ["mexicano", "mexicana", "Mexican"],
              ],
              points: ["Nationalities start with a small letter: es española."],
            },
          ),
          pick(
            "Priya is from India. She says: soy…",
            ["india", "indio", "la India"],
            "india",
            "For a woman: india.",
          ),
          pick(
            "Tom is from England. He says: soy…",
            ["inglés", "inglesa", "Inglaterra"],
            "inglés",
            "For a man: inglés. Inglaterra is the country.",
          ),
          listen(
            "Ella es española.",
            ["Ella es española.", "Él es español.", "Ella es inglesa."],
            "Ella es española.",
            "Ella es española: she is Spanish.",
          ),
          notice(
            [
              "un amigo mexicano",
              "una amiga mexicana",
              "un amigo inglés",
              "una amiga inglesa",
            ],
            "What happens to the word for a woman?",
            ["It ends in -a", "It never changes", "It adds -s"],
            "It ends in -a",
            "Feminine nationality words end in -a.",
          ),
          blank(
            "¿De ",
            " eres?",
            ["dónde", "qué", "cómo"],
            "dónde",
            "¿De dónde eres? From where are you?",
          ),
          arrange(
            "Say: I am from Spain",
            "Soy de España",
            "Soy de + country.",
            ["es"],
          ),
          say("Soy de la India.", "Say it smoothly: soy deh la IN-dya."),
          english(
            "Ella es inglesa.",
            [
              "she is english",
              "she's english",
              "she is british",
              "she's british",
            ],
            "Inglesa is the feminine of inglés: English.",
          ),
        ],
      },
      {
        slug: "2-3",
        title: "He is, she is",
        objective: "Describe people with él, ella and simple adjectives.",
        canDo: "describe people simply",
        minutes: 5,
        brief: {
          learn: "Él and ella with alto, bajo, simpático and inteligente.",
          why: "Adjectives agree with the person, and this is the first pattern to learn.",
          where: "Talking about friends, family and people you meet.",
        },
        items: [
          teach(
            "Él and ella",
            "Él means he and ella means she. Adjectives in -o change to -a after ella.",
            [
              say_("Él es alto.", "He is tall."),
              say_("Ella es alta.", "She is tall."),
              say_("Él es simpático.", "He is nice."),
              say_(
                "Ella es inteligente.",
                "She is clever. Inteligente doesn't change.",
              ),
            ],
          ),
          blank(
            "María es ",
            ".",
            ["baja", "bajo"],
            "baja",
            "María is a woman: bajo becomes baja.",
          ),
          blank(
            "Pedro es ",
            ".",
            ["simpático", "simpática"],
            "simpático",
            "Pedro is a man: simpático.",
          ),
          pick(
            "« Ella es simpática » means:",
            ["She is nice", "He is nice", "She is tall"],
            "She is nice",
            "Ella: she. Simpática: nice.",
          ),
          listen(
            "Él es alto.",
            ["Él es alto.", "Ella es alta."],
            "Él es alto.",
            "Él es alto: he is tall.",
          ),
          read(
            ["Este es Diego. Es mexicano.", "Es alto y simpático."],
            "Which is true?",
            ["Diego is tall", "Diego is Spanish", "Diego is short"],
            "Diego is tall",
            "Es alto: he is tall.",
          ),
          arrange(
            "Say: She is tall",
            "Ella es alta",
            "Alta, with -a, because ella is a woman.",
            ["alto"],
          ),
          say("Ella es simpática.", "Simpática: sim-PA-ti-ka."),
          english(
            "Él es bajo.",
            ["he is short", "he's short", "he is small", "he's small"],
            "Bajo means short.",
          ),
        ],
      },
      {
        slug: "2-4",
        title: "A and the",
        objective: "Use un, una, el, la, los and las with nouns.",
        canDo: "use Spanish articles",
        minutes: 6,
        brief: {
          learn:
            "Masculine and feminine nouns with un, una, el, la, los and las.",
          why: "Every Spanish noun has a gender, and the little word in front shows it.",
          where: "Every sentence with a thing or a place in it.",
        },
        items: [
          rule(
            "Un, una, el, la",
            "Every Spanish noun is masculine or feminine. Most words in -o are masculine and most in -a are feminine.",
            {
              table: [
                ["", "Masculine", "Feminine"],
                ["a, an", "un libro", "una mesa"],
                ["the", "el libro", "la mesa"],
                ["the, more than one", "los libros", "las mesas"],
              ],
            },
          ),
          pick(
            "Which is right?",
            ["un museo", "una museo"],
            "un museo",
            "Museo ends in -o: masculine, un museo.",
          ),
          blank(
            "Aquí está ",
            " plaza.",
            ["la", "el"],
            "la",
            "Plaza ends in -a: la plaza. Aquí está means here is.",
          ),
          blank(
            "Aquí está ",
            " parque.",
            ["el", "la"],
            "el",
            "Parque is masculine: el parque.",
          ),
          blank(
            "Quiero ",
            " café.",
            ["un", "una"],
            "un",
            "Café is masculine: un café.",
          ),
          pick(
            "The plural of « la mesa » is:",
            ["las mesas", "los mesas", "la mesas"],
            "las mesas",
            "La becomes las, and the noun adds -s.",
          ),
          listen(
            "una mesa",
            ["una mesa", "un libro", "la mesa"],
            "una mesa",
            "Una mesa: a table.",
          ),
          pitfalls([
            ["la libro", "el libro", "Libro ends in -o: masculine."],
            ["los casas", "las casas", "Casa is feminine, so las."],
          ]),
          say("el libro", "Libro: LEE-bro, with a rolled r if you can."),
          english(
            "los libros",
            ["the books"],
            "Los is the for more than one (masculine).",
          ),
        ],
      },
    ],
  },
  {
    number: 3,
    title: "Numbers and the café",
    summary: "Count to twenty, order in a café and ask how much things cost.",
    covers: ["cero to veinte", "quisiera", "¿cuánto es?", "la cuenta"],
    lessons: [
      {
        slug: "3-1",
        title: "Numbers 0 to 10",
        objective: "Count from zero to ten.",
        canDo: "count to ten in Spanish",
        minutes: 5,
        brief: {
          learn:
            "Cero, uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez.",
          why: "Numbers come up everywhere: prices, times, phone numbers.",
          where: "Shops, cafés, the metro.",
        },
        items: [
          teach("Cero to diez", "Listen to each group and repeat it.", [
            say_("cero, uno, dos, tres", "0, 1, 2, 3"),
            say_("cuatro, cinco, seis", "4, 5, 6"),
            say_("siete, ocho, nueve, diez", "7, 8, 9, 10"),
          ]),
          listen("tres", ["tres", "trece", "dos"], "tres", "Tres: 3."),
          listen("ocho", ["ocho", "once", "nueve"], "ocho", "Ocho: 8."),
          pick("What is « cinco »?", ["5", "6", "4"], "5", "Cinco: 5."),
          pick(
            "Seis + cuatro = ?",
            ["diez", "nueve", "ocho"],
            "diez",
            "6 + 4 = 10, diez.",
          ),
          spell("dos", "Dos: 2."),
          spell("siete", "Siete: 7."),
          multi(
            "Which numbers are smaller than five?",
            ["uno", "tres", "cuatro", "seis", "ocho"],
            ["uno", "tres", "cuatro"],
            "Uno (1), tres (3) and cuatro (4).",
          ),
          say("uno, dos, tres", "Count slowly: OO-no, dos, tres."),
          arrange("Count: 1, 2, 3", "uno dos tres", "Uno, dos, tres.", [
            "diez",
          ]),
        ],
      },
      {
        slug: "3-2",
        title: "Numbers 11 to 20",
        objective: "Count from eleven to twenty.",
        canDo: "count to twenty in Spanish",
        minutes: 5,
        brief: {
          learn: "Once to quince, then dieciséis to diecinueve and veinte.",
          why: "Prices and ages often need these numbers.",
          where: "Shops, ages, addresses.",
        },
        items: [
          teach(
            "Once to veinte",
            "Eleven to fifteen are their own words. Sixteen to nineteen are 'ten and six' and so on, written as one word.",
            [
              say_("once, doce, trece", "11, 12, 13"),
              say_("catorce, quince", "14, 15"),
              say_(
                "dieciséis, diecisiete, dieciocho, diecinueve",
                "16, 17, 18, 19",
              ),
              say_("veinte", "20"),
            ],
          ),
          notice(
            ["dieciséis = 16", "diecisiete = 17", "dieciocho = 18"],
            "How are 16, 17 and 18 made?",
            [
              "Ten and six, ten and seven, ten and eight",
              "They are new words",
              "Twenty minus a number",
            ],
            "Ten and six, ten and seven, ten and eight",
            "Dieciséis is diez y seis, written as one word.",
          ),
          listen(
            "quince",
            ["quince", "catorce", "cinco"],
            "quince",
            "Quince: 15.",
          ),
          listen("doce", ["doce", "dos", "diez"], "doce", "Doce: 12."),
          pick("What is « trece »?", ["13", "3", "30"], "13", "Trece: 13."),
          pick(
            "Diez + diez = ?",
            ["veinte", "diecinueve", "doce"],
            "veinte",
            "10 + 10 = 20, veinte.",
          ),
          blank(
            "Diez + ocho = ",
            ".",
            ["dieciocho", "diecisiete", "ocho"],
            "dieciocho",
            "10 + 8 = 18, dieciocho.",
          ),
          spell("once", "Once: 11. Not the English word!"),
          say("veinte", "Veinte: BAYN-teh. The v sounds like a soft b."),
        ],
      },
      {
        slug: "3-3",
        title: "At the café",
        objective: "Order drinks and food politely.",
        canDo: "order in a café in Spanish",
        minutes: 6,
        brief: {
          learn:
            "Quisiera, para mí, un café con leche, un té, un zumo de naranja, una tostada.",
          why: "Ordering is the first real task most visitors do in Spain.",
          where: "Cafés, bars, restaurants.",
        },
        items: [
          dialogue(
            "En la cafetería",
            "Sam orders breakfast near the Puerta del Sol.",
            [
              ["Camarero", "Buenos días. ¿Qué desea?"],
              ["Sam", "Buenos días. Quisiera un café con leche, por favor."],
              ["Camarero", "¿Algo más?"],
              ["Sam", "Una tostada, por favor."],
              ["Camarero", "Muy bien."],
            ],
            "Quisiera means I would like: the polite way to order.",
          ),
          teach(
            "Ordering",
            "Quisiera + what you want + por favor. Para mí means for me.",
            [
              say_("Quisiera un café con leche.", "I'd like a white coffee."),
              say_("un té", "a tea"),
              say_("un zumo de naranja", "an orange juice"),
              say_("una tostada", "a slice of toast"),
              say_("agua", "water"),
            ],
          ),
          pick(
            "« Quisiera » means:",
            ["I would like", "I am", "I have"],
            "I would like",
            "Quisiera: I would like.",
          ),
          listen(
            "Un té, por favor.",
            ["Un té, por favor.", "Un café, por favor.", "Un zumo, por favor."],
            "Un té, por favor.",
            "Un té: a tea.",
          ),
          arrange(
            "Order: I'd like an orange juice",
            "Quisiera un zumo de naranja",
            "Quisiera + un zumo de naranja.",
            ["una"],
          ),
          blank(
            "Para mí, ",
            " tostada.",
            ["una", "un"],
            "una",
            "Tostada ends in -a: una tostada.",
          ),
          read(
            ["Camarero: ¿Qué desea?", "Ana: Un té y una tostada, por favor."],
            "What does Ana order?",
            ["A tea and toast", "A coffee and toast", "An orange juice"],
            "A tea and toast",
            "Un té y una tostada: a tea and toast.",
          ),
          say("Quisiera un café, por favor.", "Quisiera: kee-SYEH-ra."),
          english(
            "Un café con leche, por favor.",
            [
              "a white coffee please",
              "a coffee with milk please",
              "coffee with milk please",
              "a latte please",
            ],
            "Café con leche: coffee with milk.",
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
          learn: "¿Cuánto cuesta?, ¿cuánto es?, son … euros, la cuenta.",
          why: "Knowing what you pay is part of every purchase.",
          where: "Markets, shops, cafés.",
        },
        items: [
          teach(
            "Prices",
            "Ask with ¿cuánto cuesta? or, for the total, ¿cuánto es?",
            [
              say_("¿Cuánto cuesta?", "How much does it cost?"),
              say_("¿Cuánto es?", "How much is it (all together)?"),
              say_("Son tres euros.", "It's three euros."),
              say_("La cuenta, por favor.", "The bill, please."),
            ],
          ),
          listen(
            "Son cinco euros.",
            ["Son cinco euros.", "Son seis euros.", "Son siete euros."],
            "Son cinco euros.",
            "Cinco euros: five euros.",
          ),
          listen(
            "Son doce euros.",
            ["Son doce euros.", "Son dos euros.", "Son diez euros."],
            "Son doce euros.",
            "Doce: twelve.",
          ),
          pick(
            "At the end of a meal you ask for:",
            [
              "La cuenta, por favor.",
              "La carta, gracias.",
              "Buenos días, señor.",
            ],
            "La cuenta, por favor.",
            "La cuenta is the bill.",
          ),
          read(
            ["Un café: 2 €", "Una tostada: 1 €", "Un zumo: 3 €"],
            "Un café y una tostada, ¿cuánto es?",
            ["tres euros", "dos euros", "cuatro euros"],
            "tres euros",
            "2 € + 1 € = 3 €: tres euros.",
          ),
          blank(
            "¿Cuánto ",
            "?",
            ["cuesta", "tengo", "soy"],
            "cuesta",
            "¿Cuánto cuesta? How much does it cost?",
          ),
          arrange(
            "Ask: How much is it?",
            "Cuánto es",
            "¿Cuánto es? asks for the total.",
            ["son"],
          ),
          say("La cuenta, por favor.", "Cuenta: KWEN-ta."),
          english(
            "Son cuatro euros.",
            [
              "it's four euros",
              "it is four euros",
              "that's four euros",
              "that is four euros",
              "four euros",
            ],
            "Cuatro: four.",
          ),
        ],
      },
    ],
  },
  {
    number: 4,
    title: "In Madrid",
    summary:
      "Name places in the city, ask the way, follow directions and use tener.",
    covers: [
      "el museo, la estación, la plaza",
      "¿dónde está…?",
      "a la izquierda, a la derecha",
      "tengo, tienes, tiene",
    ],
    lessons: [
      {
        slug: "4-1",
        title: "Places in the city",
        objective: "Name the main places in a city.",
        canDo: "name places in a Spanish city",
        minutes: 5,
        brief: {
          learn:
            "El museo, la estación, el metro, la panadería, el parque, la plaza.",
          why: "You need these words to find your way.",
          where: "Walking around any Spanish town.",
        },
        items: [
          teach("Places in Madrid", "Learn each place with el or la.", [
            say_("el museo", "the museum"),
            say_("la estación", "the station"),
            say_("el metro", "the underground"),
            say_("la panadería", "the bakery"),
            say_("el parque", "the park"),
            say_("la plaza", "the square"),
          ]),
          pick(
            "Where do you buy bread?",
            ["la panadería", "la estación", "el museo"],
            "la panadería",
            "Pan is bread, so a panadería is a bakery.",
          ),
          listen(
            "la estación",
            ["la estación", "el parque", "el metro"],
            "la estación",
            "La estación: the station.",
          ),
          pick(
            "« la plaza » is:",
            ["the square", "the station", "the bakery"],
            "the square",
            "Madrid's Plaza Mayor is its main square.",
          ),
          blank(
            "Aquí está ",
            " panadería.",
            ["la", "el"],
            "la",
            "Panadería is feminine: la panadería.",
          ),
          multi(
            "Which places are masculine (el)?",
            ["museo", "parque", "metro", "plaza", "estación"],
            ["museo", "parque", "metro"],
            "El museo, el parque, el metro; la plaza, la estación.",
          ),
          spell("parque", "Parque: p-a-r-q-u-e."),
          say("la panadería", "Panadería: pa-na-deh-REE-a."),
          english(
            "el metro y la estación",
            [
              "the underground and the station",
              "the metro and the station",
              "the subway and the station",
              "the tube and the station",
            ],
            "El metro: the underground. La estación: the station.",
          ),
        ],
      },
      {
        slug: "4-2",
        title: "Where is…?",
        objective: "Ask where a place is and understand near and far.",
        canDo: "ask the way in Spanish",
        minutes: 6,
        brief: {
          learn: "Perdone, ¿dónde está…?, está cerca, está lejos.",
          why: "Asking the way is a skill every traveller needs.",
          where: "In the street, at a station, in a museum.",
        },
        items: [
          teach(
            "Asking the way",
            "Start with perdone, then ¿dónde está…? and the place.",
            [
              say_(
                "Perdone, ¿dónde está la estación?",
                "Excuse me, where is the station?",
              ),
              say_("¿Está cerca?", "Is it near?"),
              say_("Está lejos.", "It's far."),
              say_("Está aquí al lado.", "It's right next to here."),
            ],
          ),
          dialogue(
            "En la calle",
            "A visitor asks the way.",
            [
              [
                "Visitante",
                "Perdone, señora. ¿Dónde está el museo, por favor?",
              ],
              ["Señora", "Está aquí al lado. ¡Muy cerca!"],
              ["Visitante", "¡Muchas gracias!"],
              ["Señora", "De nada. ¡Adiós!"],
            ],
            "Perdone is the polite way to stop someone and ask.",
          ),
          pick(
            "How do you politely stop someone to ask a question?",
            ["Perdone", "Gracias", "Hola, adiós"],
            "Perdone",
            "Perdone: excuse me.",
          ),
          listen(
            "¿Dónde está la panadería?",
            [
              "¿Dónde está la panadería?",
              "¿Dónde está la estación?",
              "¿Dónde está el parque?",
            ],
            "¿Dónde está la panadería?",
            "Where is the bakery?",
          ),
          arrange(
            "Ask: Where is the station?",
            "Dónde está la estación",
            "¿Dónde está + the place?",
            ["el"],
          ),
          pick(
            "« Está lejos » means:",
            ["It's far", "It's near", "It's here"],
            "It's far",
            "Lejos: far.",
          ),
          read(
            ["Perdone, ¿dónde está el parque?", "Está lejos. ¡Coja el metro!"],
            "Is the park near?",
            ["No, it's far", "Yes, it's next to here"],
            "No, it's far",
            "Está lejos: it's far, so take the metro.",
          ),
          say("¿Dónde está el metro?", "Dónde: DON-deh."),
          english(
            "Está cerca.",
            [
              "it's near",
              "it is near",
              "it's close",
              "it is close",
              "it's nearby",
              "it is nearby",
              "it's close by",
            ],
            "Cerca: near.",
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
          learn: "A la izquierda, a la derecha, todo recto, gire, siga.",
          why: "Once you ask the way, you need to understand the answer.",
          where: "Streets, stations, buildings.",
        },
        items: [
          teach("Directions", "Three phrases do most of the work.", [
            say_("a la izquierda", "on the left, left"),
            say_("a la derecha", "on the right, right"),
            say_("todo recto", "straight on"),
            say_("Gire a la izquierda.", "Turn left."),
            say_("Siga todo recto.", "Go straight on."),
          ]),
          pitfalls(
            [
              ["a la derecho", "a la derecha", "Right is derecha, with an a."],
              ["todo derecha", "todo recto", "Straight on is todo recto."],
            ],
            "Easy to mix up",
          ),
          listen(
            "Gire a la derecha.",
            ["Gire a la derecha.", "Gire a la izquierda.", "Siga todo recto."],
            "Gire a la derecha.",
            "Derecha: right.",
          ),
          pick(
            "« Siga todo recto » means:",
            ["Go straight on", "Turn right", "Turn left"],
            "Go straight on",
            "Todo recto: straight on.",
          ),
          blank(
            "¿El museo? Siga todo ",
            ".",
            ["recto", "derecha", "izquierda"],
            "recto",
            "Todo recto: straight on.",
          ),
          read(
            ["Para la estación: siga todo recto", "y gire a la izquierda."],
            "After going straight on, you turn:",
            ["left", "right", "back"],
            "left",
            "Gire a la izquierda: turn left.",
          ),
          arrange(
            "Say: Turn left",
            "Gire a la izquierda",
            "Gire a la izquierda: turn left.",
            ["derecha"],
          ),
          say("Gire a la derecha.", "Derecha: deh-REH-cha."),
          english(
            "Gire a la izquierda.",
            ["turn left", "turn to the left", "turn on the left"],
            "Izquierda: left.",
          ),
        ],
      },
      {
        slug: "4-4",
        title: "I have (tener)",
        objective: "Use tener (to have), including for your age.",
        canDo: "say what you have and how old you are",
        minutes: 6,
        brief: {
          learn: "Tengo, tienes, tiene, and age with tener.",
          why: "Tener is a key verb, and Spanish uses it for age.",
          where: "Talking about things, family and age.",
        },
        items: [
          rule(
            "The verb tener (to have)",
            "Tener is a key verb. Spanish also uses it for age: you have your years.",
            {
              table: [
                ["Spanish", "English"],
                ["yo tengo", "I have"],
                ["tú tienes", "you have (friendly)"],
                ["él tiene, ella tiene", "he has, she has"],
                ["usted tiene", "you have (polite)"],
              ],
              points: ["Age: tengo dieciséis años means I am sixteen."],
            },
          ),
          blank(
            "Yo ",
            " un billete de metro.",
            ["tengo", "tienes", "tiene"],
            "tengo",
            "Tengo: I have.",
          ),
          blank(
            "Ella ",
            " un mapa.",
            ["tiene", "tienes", "tengo"],
            "tiene",
            "Ella tiene: she has.",
          ),
          blank(
            "¿Usted ",
            " la cuenta?",
            ["tiene", "es", "tienes"],
            "tiene",
            "Usted tiene: you have (polite).",
          ),
          pick(
            "How do you say 'I am twenty'?",
            ["Tengo veinte años.", "Soy veinte años.", "Yo veinte años."],
            "Tengo veinte años.",
            "Age uses tener: tengo veinte años.",
          ),
          listen(
            "¿Tienes un mapa?",
            ["¿Tienes un mapa?", "¿Eres de Madrid?", "¿Tiene usted un mapa?"],
            "¿Tienes un mapa?",
            "Tienes: you have.",
          ),
          pitfalls([
            [
              "Soy dieciséis años.",
              "Tengo dieciséis años.",
              "Age uses tener in Spanish.",
            ],
            ["Yo tiene", "Yo tengo", "Yo goes with tengo."],
          ]),
          arrange(
            "Say: I have a map of Madrid",
            "Tengo un mapa de Madrid",
            "Tengo + un mapa de Madrid.",
            ["soy"],
          ),
          say(
            "Tengo dieciséis años.",
            "Años: AN-yos. The ñ sounds like the ny in 'canyon'.",
          ),
          english(
            "Él tiene diez años.",
            [
              "he is ten",
              "he's ten",
              "he is ten years old",
              "he's ten years old",
            ],
            "Tiene diez años: he is ten.",
          ),
        ],
      },
    ],
  },
];

export const spanish = buildCourse({
  key: "es",
  name: "Spanish",
  lang: "es-ES",
  home: "/spanish",
  units,
});

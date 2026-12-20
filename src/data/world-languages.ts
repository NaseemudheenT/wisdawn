import { dialogue, listen, pick, say, teach } from "./content/builders";
import { buildCourse, ex, plain, type CourseUnit, type ShortCourse } from "./content/lang-course";
import type { Scene } from "@/lib/courses";

/**
 * Wisdawn world languages: an A1 starter unit for each language (three lessons and a unit review) built on the
 * same lesson player as French and Spanish. Every phrase is written in the language's own script with a simple
 * "say it" guide and its meaning. More units follow language by language.
 */

/** A phrase: in the language's own script, how to say it, what it means, and other English answers we accept. */
type P = [text: string, sayIt: string, english: string, accept?: string[]];

export type WorldLanguage = {
  key: string;
  id: string;
  name: string;
  /** The language's name for itself. */
  endonym: string;
  lang: string;
  flag: string;
  country: string;
  city: string;
  scene: Scene;
  places?: Scene[];
  /** Shown on the first lesson when the language has its own script. */
  script?: string;
  latin: boolean;
  hello: P;
  morning: P;
  bye: P;
  tipHello: string;
  thanks: P;
  please: P;
  sorry: P;
  yes: P;
  no: P;
  tipPolite: string;
  myName: P;
  askName: P;
  howAre: P;
  fine: P;
  nice: P;
  tipName: string;
  nums: [P, P, P, P, P];
  water: P;
  tea: P;
  coffee: P;
  order: P;
  price: P;
  tipCafe: string;
};

const NAME_OK = ["my name is sara", "i am sara", "i'm sara", "im sara"];
const FINE_OK = ["i am fine thank you", "i'm fine thank you", "fine thank you", "fine thanks", "i'm fine thanks", "good thank you", "good thanks", "well thank you"];
const ORDER_OK = ["a coffee please", "one coffee please", "coffee please", "a coffee, please"];

export const WORLD_LANGUAGES: WorldLanguage[] = [
  {
    key: "de", id: "german", name: "German", endonym: "Deutsch", lang: "de-DE", flag: "🇩🇪", country: "Germany", city: "Berlin", scene: "castle", latin: true,
    hello: ["Hallo", "HA-loh", "Hello"], morning: ["Guten Morgen", "GOO-ten MOR-gen", "Good morning"], bye: ["Tschüss", "chooss", "Bye", ["goodbye"]],
    tipHello: "Hallo works with everyone. Guten Morgen is for the morning, and Auf Wiedersehen is the polite goodbye; Tschüss is the everyday one.",
    thanks: ["Danke", "DAHN-keh", "Thank you", ["thanks"]], please: ["Bitte", "BIT-teh", "Please"], sorry: ["Entschuldigung", "ent-SHOOL-dee-goong", "Excuse me", ["sorry"]],
    yes: ["Ja", "yah", "Yes"], no: ["Nein", "nine", "No"],
    tipPolite: "Bitte also means \"you're welcome\" when someone thanks you. Entschuldigung gets attention politely and says sorry.",
    myName: ["Ich heiße Sara.", "ikh HY-seh SAH-rah", "My name is Sara.", NAME_OK], askName: ["Wie heißt du?", "vee hyst doo", "What's your name?", ["what is your name"]],
    howAre: ["Wie geht's?", "vee gayts", "How are you?"], fine: ["Gut, danke.", "goot DAHN-keh", "Fine, thank you.", FINE_OK], nice: ["Freut mich.", "froyt mikh", "Nice to meet you.", ["pleased to meet you"]],
    tipName: "Du is for friends and young people. With adults you don't know, Germans say Sie: Wie heißen Sie?",
    nums: [["eins", "ines", "1"], ["zwei", "tsvy", "2"], ["drei", "dry", "3"], ["vier", "feer", "4"], ["fünf", "fuenf", "5"]],
    water: ["Wasser", "VAH-ser", "Water"], tea: ["Tee", "tay", "Tea"], coffee: ["Kaffee", "KAH-fay", "Coffee"],
    order: ["Einen Kaffee, bitte.", "EYE-nen KAH-fay BIT-teh", "A coffee, please.", ORDER_OK], price: ["Was kostet das?", "vahs KOS-tet dahs", "How much is it?", ["how much is that", "how much does it cost", "what does it cost"]],
    tipCafe: "In a German café you usually pay at the table: say Zahlen, bitte (the bill, please).",
  },
  {
    key: "it", id: "italian", name: "Italian", endonym: "Italiano", lang: "it-IT", flag: "🇮🇹", country: "Italy", city: "Rome", scene: "rome", latin: true,
    hello: ["Ciao", "chow", "Hello", ["hi"]], morning: ["Buongiorno", "bwon-JOR-no", "Good morning", ["good day", "hello"]], bye: ["Arrivederci", "ah-ree-veh-DER-chee", "Goodbye", ["bye"]],
    tipHello: "Ciao is for friends, and it means both hello and bye. Buongiorno is the polite hello until the afternoon.",
    thanks: ["Grazie", "GRAHT-see-eh", "Thank you", ["thanks"]], please: ["Per favore", "per fah-VOH-reh", "Please"], sorry: ["Scusi", "SKOO-zee", "Excuse me", ["sorry"]],
    yes: ["Sì", "see", "Yes"], no: ["No", "noh", "No"],
    tipPolite: "Scusi is polite, for people you don't know. With friends say scusa.",
    myName: ["Mi chiamo Sara.", "mee KYAH-mo SAH-rah", "My name is Sara.", NAME_OK], askName: ["Come ti chiami?", "KOH-meh tee KYAH-mee", "What's your name?", ["what is your name"]],
    howAre: ["Come stai?", "KOH-meh STAI", "How are you?"], fine: ["Bene, grazie.", "BEH-neh GRAHT-see-eh", "Fine, thank you.", FINE_OK], nice: ["Piacere.", "pyah-CHEH-reh", "Nice to meet you.", ["pleased to meet you", "a pleasure"]],
    tipName: "To someone older or a stranger, use the polite form: Come si chiama?",
    nums: [["uno", "OO-no", "1"], ["due", "DOO-eh", "2"], ["tre", "treh", "3"], ["quattro", "KWAHT-tro", "4"], ["cinque", "CHEEN-kweh", "5"]],
    water: ["Acqua", "AHK-kwah", "Water"], tea: ["Tè", "teh", "Tea"], coffee: ["Caffè", "kahf-FEH", "Coffee"],
    order: ["Un caffè, per favore.", "oon kahf-FEH per fah-VOH-reh", "A coffee, please.", ORDER_OK], price: ["Quanto costa?", "KWAHN-to KOS-tah", "How much is it?", ["how much does it cost", "how much"]],
    tipCafe: "In Italy un caffè is a small espresso, often drunk standing at the bar.",
  },
  {
    key: "pt", id: "portuguese", name: "Portuguese", endonym: "Português", lang: "pt-BR", flag: "🇧🇷", country: "Brazil", city: "São Paulo", scene: "tech", latin: true,
    hello: ["Olá", "oh-LAH", "Hello", ["hi"]], morning: ["Bom dia", "bohn JEE-ah", "Good morning"], bye: ["Tchau", "chow", "Bye", ["goodbye"]],
    tipHello: "This course uses Brazilian Portuguese. Bom dia is good morning, boa tarde good afternoon, boa noite good evening.",
    thanks: ["Obrigado", "oh-bree-GAH-doo", "Thank you", ["thanks"]], please: ["Por favor", "por fah-VOR", "Please"], sorry: ["Com licença", "kohn lee-SEN-sah", "Excuse me"],
    yes: ["Sim", "seeng", "Yes"], no: ["Não", "nowng", "No"],
    tipPolite: "Men say obrigado and women say obrigada: the word agrees with the person speaking.",
    myName: ["Meu nome é Sara.", "MEH-oo NOH-mee eh SAH-rah", "My name is Sara.", NAME_OK], askName: ["Qual é o seu nome?", "kwow eh oo SEH-oo NOH-mee", "What's your name?", ["what is your name"]],
    howAre: ["Tudo bem?", "TOO-doo beng", "How are you?", ["all good", "is everything ok"]], fine: ["Tudo bem, obrigado.", "TOO-doo beng oh-bree-GAH-doo", "Fine, thank you.", [...FINE_OK, "all good thank you", "all good thanks"]], nice: ["Prazer.", "prah-ZEHR", "Nice to meet you.", ["pleased to meet you", "a pleasure"]],
    tipName: "Tudo bem? literally means \"all good?\", and the usual answer is the same words: Tudo bem!",
    nums: [["um", "oong", "1"], ["dois", "doys", "2"], ["três", "trehs", "3"], ["quatro", "KWAH-troo", "4"], ["cinco", "SEEN-koo", "5"]],
    water: ["Água", "AH-gwah", "Water"], tea: ["Chá", "shah", "Tea"], coffee: ["Café", "kah-FEH", "Coffee"],
    order: ["Um café, por favor.", "oong kah-FEH por fah-VOR", "A coffee, please.", ORDER_OK], price: ["Quanto custa?", "KWAHN-too KOOS-tah", "How much is it?", ["how much does it cost", "how much"]],
    tipCafe: "A cafezinho is the small, sweet black coffee Brazilians offer guests.",
  },
  {
    key: "ar", id: "arabic", name: "Arabic", endonym: "العربية", lang: "ar-SA", flag: "🇦🇪", country: "The Arab world", city: "Dubai", scene: "dubai", places: ["dubai", "arabia", "cairo"], latin: false,
    script: "Arabic is written from right to left, and letters join to each other. This course uses Modern Standard Arabic, understood across the Arab world.",
    hello: ["مرحبا", "MAR-ha-ban", "Hello", ["hi"]], morning: ["صباح الخير", "sa-BAAH al-KHAYR", "Good morning"], bye: ["مع السلامة", "MA-a as-sa-LAA-ma", "Goodbye", ["bye"]],
    tipHello: "You will also hear السلام عليكم (as-salaamu alaykum, peace be upon you). The answer is وعليكم السلام (wa alaykum as-salaam).",
    thanks: ["شكرا", "SHUK-ran", "Thank you", ["thanks"]], please: ["من فضلك", "min FAD-lak", "Please"], sorry: ["آسف", "AA-sif", "Sorry"],
    yes: ["نعم", "NA-am", "Yes"], no: ["لا", "laa", "No"],
    tipPolite: "Some words change with who is speaking or listening: a woman says آسفة (AA-si-fa) for sorry, and to a woman you say من فضلك as min FAD-lik.",
    myName: ["اسمي سارة", "IS-mee SAA-ra", "My name is Sara.", NAME_OK], askName: ["ما اسمك؟", "maa IS-muk", "What's your name?", ["what is your name"]],
    howAre: ["كيف حالك؟", "KAY-fa HAA-luk", "How are you?"], fine: ["بخير، شكرا", "bi-KHAYR, SHUK-ran", "Fine, thank you.", FINE_OK], nice: ["تشرفنا", "ta-shar-RAF-na", "Nice to meet you.", ["pleased to meet you", "an honour"]],
    tipName: "Arabic has no word for \"is\" here: اسمي سارة is literally \"my name Sara\".",
    nums: [["واحد", "WAA-hid", "1"], ["اثنان", "ith-NAAN", "2"], ["ثلاثة", "tha-LAA-tha", "3"], ["أربعة", "AR-ba-a", "4"], ["خمسة", "KHAM-sa", "5"]],
    water: ["ماء", "maa", "Water"], tea: ["شاي", "shaay", "Tea"], coffee: ["قهوة", "QAH-wa", "Coffee"],
    order: ["قهوة من فضلك", "QAH-wa min FAD-lak", "A coffee, please.", ORDER_OK], price: ["بكم هذا؟", "BI-kam HAA-dha", "How much is it?", ["how much is this", "how much is that"]],
    tipCafe: "Arabic coffee (qahwa) is served in small cups; shake the cup gently when you've had enough.",
  },
  {
    key: "hi", id: "hindi", name: "Hindi", endonym: "हिन्दी", lang: "hi-IN", flag: "🇮🇳", country: "India", city: "New Delhi", scene: "delhi", places: ["delhi", "agra"], latin: false,
    script: "Hindi is written in Devanagari, from left to right, with a line along the top of each word.",
    hello: ["नमस्ते", "na-MAS-tay", "Hello"], morning: ["सुप्रभात", "su-pra-BHAAT", "Good morning"], bye: ["फिर मिलेंगे", "phir mi-LEN-gay", "See you again", ["goodbye", "see you", "bye"]],
    tipHello: "Namaste is said with palms pressed together, and it works for hello and goodbye, at any time of day.",
    thanks: ["धन्यवाद", "DHAN-ya-vaad", "Thank you", ["thanks"]], please: ["कृपया", "KRIP-ya", "Please"], sorry: ["माफ़ कीजिए", "maaf KEE-ji-ay", "Excuse me", ["sorry", "pardon me"]],
    yes: ["हाँ", "haan", "Yes"], no: ["नहीं", "na-HEEN", "No"],
    tipPolite: "Many people also say shukriya for thank you. Kijiye is the polite form you use with adults.",
    myName: ["मेरा नाम सारा है।", "MAY-raa naam SAA-raa hai", "My name is Sara.", NAME_OK], askName: ["आपका नाम क्या है?", "AAP-kaa naam kyaa hai", "What's your name?", ["what is your name"]],
    howAre: ["आप कैसे हैं?", "aap KAI-say hain", "How are you?"], fine: ["मैं ठीक हूँ, धन्यवाद।", "main theek hoon, DHAN-ya-vaad", "I'm fine, thank you.", FINE_OK], nice: ["आपसे मिलकर ख़ुशी हुई।", "AAP-say MIL-kar khu-SHEE hu-ee", "Nice to meet you.", ["pleased to meet you", "happy to meet you"]],
    tipName: "Aap is the respectful \"you\". To a woman you ask aap kaisi hain? (KAI-see).",
    nums: [["एक", "ayk", "1"], ["दो", "doh", "2"], ["तीन", "teen", "3"], ["चार", "chaar", "4"], ["पाँच", "paanch", "5"]],
    water: ["पानी", "PAA-nee", "Water"], tea: ["चाय", "chaay", "Tea"], coffee: ["कॉफ़ी", "KOF-fee", "Coffee"],
    order: ["एक कॉफ़ी दीजिए।", "ayk KOF-fee DEE-ji-ay", "A coffee, please.", ORDER_OK], price: ["यह कितने का है?", "yeh KIT-nay kaa hai", "How much is it?", ["how much is this", "how much does it cost"]],
    tipCafe: "Chai, milky tea with spices, is everywhere in India: a cup from a street stall costs only a few rupees.",
  },
  {
    key: "ml", id: "malayalam", name: "Malayalam", endonym: "മലയാളം", lang: "ml-IN", flag: "🇮🇳", country: "India (Kerala)", city: "Kochi", scene: "kochi", latin: false,
    script: "Malayalam has its own rounded script, written from left to right. It is the language of Kerala.",
    hello: ["നമസ്കാരം", "na-mas-KAA-ram", "Hello"], morning: ["സുപ്രഭാതം", "su-pra-BHAA-tham", "Good morning"], bye: ["പോയി വരാം", "PO-yi va-RAAM", "Goodbye", ["bye", "see you", "i'll come again"]],
    tipHello: "Poyi varam literally means \"I'll go and come back\": a warm way to say goodbye.",
    thanks: ["നന്ദി", "NAN-di", "Thank you", ["thanks"]], please: ["ദയവായി", "da-ya-VAA-yi", "Please"], sorry: ["ക്ഷമിക്കണം", "ksha-MIK-ka-nam", "Sorry", ["excuse me", "forgive me"]],
    yes: ["അതെ", "A-the", "Yes"], no: ["അല്ല", "AL-la", "No"],
    tipPolite: "Alla means \"no, it isn't\". For \"no, there isn't\" people say illa (ഇല്ല).",
    myName: ["എന്റെ പേര് സാറ", "EN-te PAY-ru SAA-ra", "My name is Sara.", NAME_OK], askName: ["നിങ്ങളുടെ പേര് എന്താണ്?", "NING-ngal-u-de PAY-ru EN-thaa-nu", "What's your name?", ["what is your name"]],
    howAre: ["സുഖമാണോ?", "su-kha-MAA-no", "How are you?", ["are you well", "are you fine"]], fine: ["സുഖമാണ്, നന്ദി", "su-kha-MAA-nu, NAN-di", "I'm fine, thank you.", FINE_OK], nice: ["കണ്ടതിൽ സന്തോഷം", "KAN-da-thil san-THO-sham", "Nice to meet you.", ["happy to meet you", "glad to meet you"]],
    tipName: "Sukhamano? literally asks \"is it well?\", and the answer sukhamanu means \"it is well\".",
    nums: [["ഒന്ന്", "ON-nu", "1"], ["രണ്ട്", "RAN-du", "2"], ["മൂന്ന്", "MOON-nu", "3"], ["നാല്", "NAA-lu", "4"], ["അഞ്ച്", "AN-chu", "5"]],
    water: ["വെള്ളം", "VEL-lam", "Water"], tea: ["ചായ", "CHAA-ya", "Tea"], coffee: ["കാപ്പി", "KAAP-pi", "Coffee"],
    order: ["ഒരു കാപ്പി തരൂ", "O-ru KAAP-pi tha-ROO", "A coffee, please.", ORDER_OK], price: ["ഇതിന് എത്രയാണ്?", "I-thi-nu eth-ra-YAA-nu", "How much is it?", ["how much is this", "how much does it cost"]],
    tipCafe: "In Kerala a chaya kada (tea shop) serves tea with snacks like pazham pori, fried banana.",
  },
  {
    key: "ta", id: "tamil", name: "Tamil", endonym: "தமிழ்", lang: "ta-IN", flag: "🇮🇳", country: "India (Tamil Nadu)", city: "Chennai", scene: "kochi", places: ["kochi", "delhi"], latin: false,
    script: "Tamil has its own script, written from left to right. It is one of the oldest living languages in the world.",
    hello: ["வணக்கம்", "va-NAK-kam", "Hello"], morning: ["காலை வணக்கம்", "KAA-lai va-NAK-kam", "Good morning"], bye: ["போய் வருகிறேன்", "POY va-ru-gi-RAYN", "Goodbye", ["bye", "see you", "i'll come again"]],
    tipHello: "Vanakkam works for hello at any time, said with palms together. Like in Malayalam, goodbye means \"I'll go and come back\".",
    thanks: ["நன்றி", "NAN-dri", "Thank you", ["thanks"]], please: ["தயவுசெய்து", "THA-ya-vu-sei-dhu", "Please"], sorry: ["மன்னிக்கவும்", "man-NIK-ka-vum", "Sorry", ["excuse me", "forgive me"]],
    yes: ["ஆம்", "aam", "Yes"], no: ["இல்லை", "IL-lai", "No"],
    tipPolite: "In everyday speech people often say aamaa for yes. The -vum and -ngal endings make words polite.",
    myName: ["என் பெயர் சாரா", "en PE-yar SAA-raa", "My name is Sara.", NAME_OK], askName: ["உங்கள் பெயர் என்ன?", "UNG-gal PE-yar EN-na", "What's your name?", ["what is your name"]],
    howAre: ["நலமா?", "na-la-MAA", "How are you?", ["are you well"]], fine: ["நலம், நன்றி", "NA-lam, NAN-dri", "I'm fine, thank you.", FINE_OK], nice: ["உங்களைச் சந்தித்ததில் மகிழ்ச்சி", "UNG-ga-laich SAN-dhith-tha-dhil ma-GIZH-chi", "Nice to meet you.", ["happy to meet you", "glad to meet you"]],
    tipName: "The zh in magizhchi is a special Tamil sound: curl your tongue back, between an r and an l.",
    nums: [["ஒன்று", "ON-dru", "1"], ["இரண்டு", "i-RAN-du", "2"], ["மூன்று", "MOON-dru", "3"], ["நான்கு", "NAAN-gu", "4"], ["ஐந்து", "AIN-dhu", "5"]],
    water: ["தண்ணீர்", "THAN-neer", "Water"], tea: ["தேநீர்", "THAY-neer", "Tea"], coffee: ["காபி", "KAA-pi", "Coffee"],
    order: ["ஒரு காபி கொடுங்கள்", "O-ru KAA-pi ko-DUNG-gal", "A coffee, please.", ORDER_OK], price: ["இது எவ்வளவு?", "I-dhu EV-va-la-vu", "How much is it?", ["how much is this", "how much"]],
    tipCafe: "Filter coffee, poured between a tumbler and a bowl until it froths, is a Tamil Nadu favourite.",
  },
  {
    key: "ja", id: "japanese", name: "Japanese", endonym: "日本語", lang: "ja-JP", flag: "🇯🇵", country: "Japan", city: "Tokyo", scene: "tokyo", latin: false,
    script: "Japanese mixes three scripts: hiragana and katakana (sounds) and kanji (ideas). This course starts with hiragana and katakana.",
    hello: ["こんにちは", "kon-NI-chi-wa", "Hello", ["good afternoon", "hi"]], morning: ["おはようございます", "o-HA-yoh go-ZAI-mas", "Good morning"], bye: ["さようなら", "sa-YOH-na-ra", "Goodbye", ["bye"]],
    tipHello: "Friends drop the polite ending and just say ohayō. Sayōnara sounds final; friends say jā ne (see you).",
    thanks: ["ありがとうございます", "a-ri-GA-toh go-ZAI-mas", "Thank you", ["thanks", "thank you very much"]], please: ["お願いします", "o-ne-GAI shi-mas", "Please"], sorry: ["すみません", "su-MI-ma-sen", "Excuse me", ["sorry", "i'm sorry"]],
    yes: ["はい", "hai", "Yes"], no: ["いいえ", "ii-e", "No"],
    tipPolite: "Sumimasen is the most useful word in Japan: excuse me, sorry, and even thank you for the trouble.",
    myName: ["わたしはサラです。", "wa-TA-shi wa SA-ra des", "I am Sara.", NAME_OK], askName: ["お名前は?", "o-NA-ma-e wa", "What's your name?", ["what is your name", "your name"]],
    howAre: ["お元気ですか?", "o-GEN-ki des ka", "How are you?"], fine: ["元気です。", "GEN-ki des", "I'm fine.", ["i am fine", "fine", "i'm well", "i am well"]], nice: ["はじめまして", "ha-ji-me-MA-shi-te", "Nice to meet you.", ["pleased to meet you", "how do you do"]],
    tipName: "Foreign names are written in katakana: サラ is Sara. Japanese people often say their family name first.",
    nums: [["いち", "i-chi", "1"], ["に", "ni", "2"], ["さん", "san", "3"], ["よん", "yon", "4"], ["ご", "go", "5"]],
    water: ["お水", "o-MI-zu", "Water"], tea: ["お茶", "o-CHA", "Tea", ["green tea"]], coffee: ["コーヒー", "KOH-hee", "Coffee"],
    order: ["コーヒーをお願いします。", "KOH-hee o o-ne-GAI shi-mas", "A coffee, please.", ORDER_OK], price: ["いくらですか?", "i-KU-ra des ka", "How much is it?", ["how much is this", "how much"]],
    tipCafe: "In Japan you don't tip: good service is part of the price.",
  },
  {
    key: "zh", id: "chinese", name: "Chinese", endonym: "中文", lang: "zh-CN", flag: "🇨🇳", country: "China", city: "Beijing", scene: "tech", latin: false,
    script: "Chinese is written in characters; each one is a syllable with a meaning. The marks in the pinyin show the four tones: the pitch changes the meaning.",
    hello: ["你好", "nǐ hǎo", "Hello", ["hi"]], morning: ["早上好", "zǎo-shang hǎo", "Good morning"], bye: ["再见", "zài-jiàn", "Goodbye", ["bye", "see you again"]],
    tipHello: "Nǐ hǎo literally means \"you good\". Zàijiàn means \"see again\".",
    thanks: ["谢谢", "xiè-xie (shyeh-shyeh)", "Thank you", ["thanks"]], please: ["请", "qǐng (ching)", "Please"], sorry: ["对不起", "duì-bu-qǐ", "Sorry", ["i'm sorry"]],
    yes: ["是", "shì", "Yes", ["it is"]], no: ["不是", "bú shì", "No", ["it isn't", "it is not"]],
    tipPolite: "Chinese often answers by repeating the verb: 是 (it is) or 不是 (it isn't). 对 (duì, right) also means yes.",
    myName: ["我叫萨拉。", "wǒ jiào Sà-lā", "My name is Sara.", NAME_OK], askName: ["你叫什么名字?", "nǐ jiào shén-me míng-zi", "What's your name?", ["what is your name"]],
    howAre: ["你好吗?", "nǐ hǎo ma", "How are you?"], fine: ["我很好,谢谢。", "wǒ hěn hǎo, xiè-xie", "I'm fine, thank you.", FINE_OK], nice: ["很高兴认识你。", "hěn gāo-xìng rèn-shi nǐ", "Nice to meet you.", ["pleased to meet you", "glad to meet you"]],
    tipName: "Ma at the end turns a sentence into a yes-or-no question.",
    nums: [["一", "yī", "1"], ["二", "èr", "2"], ["三", "sān", "3"], ["四", "sì", "4"], ["五", "wǔ", "5"]],
    water: ["水", "shuǐ", "Water"], tea: ["茶", "chá", "Tea"], coffee: ["咖啡", "kā-fēi", "Coffee"],
    order: ["请给我一杯咖啡。", "qǐng gěi wǒ yì bēi kā-fēi", "A coffee, please.", [...ORDER_OK, "please give me a coffee", "please give me a cup of coffee"]], price: ["多少钱?", "duō-shao qián", "How much is it?", ["how much money", "how much"]],
    tipCafe: "杯 (bēi) means cup: one cup of coffee is 一杯咖啡.",
  },
  {
    key: "ko", id: "korean", name: "Korean", endonym: "한국어", lang: "ko-KR", flag: "🇰🇷", country: "South Korea", city: "Seoul", scene: "tech", latin: false,
    script: "Korean is written in Hangul: letters are grouped into square blocks, one block per syllable. You can learn all of it in a few days.",
    hello: ["안녕하세요", "an-nyeong-ha-SE-yo", "Hello", ["hi", "good morning"]], morning: ["좋은 아침이에요", "JO-eun a-CHIM-i-e-yo", "Good morning"], bye: ["안녕히 가세요", "an-nyeong-hi ga-SE-yo", "Goodbye", ["bye"]],
    tipHello: "Annyeonghaseyo works all day. Say annyeonghi gaseyo to someone who is leaving, and annyeonghi gyeseyo when you are the one leaving.",
    thanks: ["감사합니다", "gam-sa-ham-NI-da", "Thank you", ["thanks"]], please: ["주세요", "ju-SE-yo", "Please give me", ["please", "please give"]], sorry: ["죄송합니다", "joe-song-ham-NI-da", "I'm sorry", ["sorry"]],
    yes: ["네", "ne", "Yes"], no: ["아니요", "a-ni-YO", "No"],
    tipPolite: "Juseyo goes after the thing you want: 물 주세요 (mul juseyo), water please.",
    myName: ["저는 사라예요.", "jeo-neun SA-ra-ye-yo", "I am Sara.", NAME_OK], askName: ["이름이 뭐예요?", "i-reum-i MWO-ye-yo", "What's your name?", ["what is your name"]],
    howAre: ["잘 지내요?", "jal ji-NAE-yo", "How are you?", ["are you doing well"]], fine: ["네, 잘 지내요.", "ne, jal ji-NAE-yo", "Yes, I'm fine.", ["i'm fine", "i am fine", "yes i am fine", "yes i'm doing well", "i'm doing well"]], nice: ["만나서 반가워요.", "man-na-seo ban-ga-WO-yo", "Nice to meet you.", ["pleased to meet you", "glad to meet you"]],
    tipName: "Korean puts the verb at the end of the sentence: \"I Sara am\".",
    nums: [["일", "il", "1"], ["이", "i", "2"], ["삼", "sam", "3"], ["사", "sa", "4"], ["오", "o", "5"]],
    water: ["물", "mul", "Water"], tea: ["차", "cha", "Tea"], coffee: ["커피", "KEO-pi", "Coffee"],
    order: ["커피 주세요.", "KEO-pi ju-SE-yo", "A coffee, please.", ORDER_OK], price: ["얼마예요?", "EOL-ma-ye-yo", "How much is it?", ["how much"]],
    tipCafe: "Korean has two sets of numbers. These (il, i, sam) are for prices and dates; 하나, 둘, 셋 are for counting things.",
  },
  {
    key: "ru", id: "russian", name: "Russian", endonym: "Русский", lang: "ru-RU", flag: "🇷🇺", country: "Russia", city: "Moscow", scene: "tech", latin: false,
    script: "Russian is written in Cyrillic. Some letters look like ours but sound different: Н is n, Р is r, С is s.",
    hello: ["Здравствуйте", "ZDRAST-vuy-tye", "Hello"], morning: ["Доброе утро", "DOB-ra-ye OO-tra", "Good morning"], bye: ["До свидания", "da svee-DA-nee-ya", "Goodbye", ["bye"]],
    tipHello: "Zdravstvuyte is the polite hello. With friends say привет (pree-VYET), and пока (pa-KA) for bye.",
    thanks: ["Спасибо", "spa-SEE-ba", "Thank you", ["thanks"]], please: ["Пожалуйста", "pa-ZHAL-sta", "Please"], sorry: ["Извините", "eez-vee-NEE-tye", "Excuse me", ["sorry"]],
    yes: ["Да", "da", "Yes"], no: ["Нет", "nyet", "No"],
    tipPolite: "Pozhaluysta also means \"you're welcome\" when someone thanks you.",
    myName: ["Меня зовут Сара.", "mee-NYA za-VOOT SA-ra", "My name is Sara.", NAME_OK], askName: ["Как вас зовут?", "kak vas za-VOOT", "What's your name?", ["what is your name"]],
    howAre: ["Как дела?", "kak dee-LA", "How are you?", ["how are things"]], fine: ["Хорошо, спасибо.", "ha-ra-SHO, spa-SEE-ba", "Fine, thank you.", FINE_OK], nice: ["Очень приятно.", "O-chen pree-YAT-na", "Nice to meet you.", ["very nice", "pleased to meet you"]],
    tipName: "Menya zovut literally means \"they call me\".",
    nums: [["один", "a-DEEN", "1"], ["два", "dva", "2"], ["три", "tree", "3"], ["четыре", "chee-TY-rye", "4"], ["пять", "pyat", "5"]],
    water: ["Вода", "va-DA", "Water"], tea: ["Чай", "chai", "Tea"], coffee: ["Кофе", "KO-fye", "Coffee"],
    order: ["Кофе, пожалуйста.", "KO-fye, pa-ZHAL-sta", "A coffee, please.", ORDER_OK], price: ["Сколько это стоит?", "SKOL-ka E-ta STO-eet", "How much is it?", ["how much does it cost", "how much is this"]],
    tipCafe: "Tea is the national drink: it is often served with lemon, jam or a sweet.",
  },
  {
    key: "tr", id: "turkish", name: "Turkish", endonym: "Türkçe", lang: "tr-TR", flag: "🇹🇷", country: "Türkiye", city: "Istanbul", scene: "tech", latin: true,
    hello: ["Merhaba", "MER-ha-ba", "Hello", ["hi"]], morning: ["Günaydın", "gyoo-NAI-duhn", "Good morning"], bye: ["Hoşça kal", "HOSH-cha kal", "Goodbye", ["bye"]],
    tipHello: "The one leaving says hoşça kal; the one staying answers güle güle (\"go smiling\").",
    thanks: ["Teşekkürler", "te-shek-kyur-LER", "Thank you", ["thanks"]], please: ["Lütfen", "LYUT-fen", "Please"], sorry: ["Özür dilerim", "er-ZYUR dee-le-REEM", "I'm sorry", ["sorry"]],
    yes: ["Evet", "e-VET", "Yes"], no: ["Hayır", "HA-yuhr", "No"],
    tipPolite: "Ş sounds like sh, ç like ch, and ı (no dot) like the a in \"about\".",
    myName: ["Benim adım Sara.", "be-NEEM a-DUHM SA-ra", "My name is Sara.", NAME_OK], askName: ["Adın ne?", "a-DUHN ne", "What's your name?", ["what is your name"]],
    howAre: ["Nasılsın?", "NA-suhl-suhn", "How are you?"], fine: ["İyiyim, teşekkürler.", "ee-YEE-yeem, te-shek-kyur-LER", "I'm fine, thank you.", FINE_OK], nice: ["Memnun oldum.", "mem-NOON ol-DOOM", "Nice to meet you.", ["pleased to meet you", "i am pleased"]],
    tipName: "To be polite with adults, ask Adınız ne? and Nasılsınız?",
    nums: [["bir", "beer", "1"], ["iki", "ee-KEE", "2"], ["üç", "yooch", "3"], ["dört", "dert", "4"], ["beş", "besh", "5"]],
    water: ["Su", "soo", "Water"], tea: ["Çay", "chai", "Tea"], coffee: ["Kahve", "kah-VEH", "Coffee"],
    order: ["Bir kahve, lütfen.", "beer kah-VEH, LYUT-fen", "A coffee, please.", ORDER_OK], price: ["Bu ne kadar?", "boo NE ka-dar", "How much is it?", ["how much is this", "how much"]],
    tipCafe: "Çay comes in small tulip-shaped glasses, and a host will keep refilling yours.",
  },
  {
    key: "id", id: "indonesian", name: "Indonesian", endonym: "Bahasa Indonesia", lang: "id-ID", flag: "🇮🇩", country: "Indonesia", city: "Jakarta", scene: "tech", latin: true,
    hello: ["Halo", "HA-lo", "Hello", ["hi"]], morning: ["Selamat pagi", "se-LA-mat PA-gee", "Good morning"], bye: ["Sampai jumpa", "SAM-pai JOOM-pa", "See you", ["goodbye", "bye", "see you later"]],
    tipHello: "Selamat means \"safe\" or \"happy\": selamat pagi (morning), selamat siang (midday), selamat malam (evening).",
    thanks: ["Terima kasih", "te-REE-ma KA-see", "Thank you", ["thanks"]], please: ["Tolong", "TO-long", "Please", ["please help"]], sorry: ["Maaf", "MA-af", "Sorry", ["i'm sorry"]],
    yes: ["Ya", "ya", "Yes"], no: ["Tidak", "TEE-dak", "No"],
    tipPolite: "Tolong is please when you ask for help; silakan is please when you offer something (please, go ahead).",
    myName: ["Nama saya Sara.", "NA-ma SA-ya SA-ra", "My name is Sara.", NAME_OK], askName: ["Siapa nama Anda?", "see-A-pa NA-ma AN-da", "What's your name?", ["what is your name"]],
    howAre: ["Apa kabar?", "A-pa KA-bar", "How are you?", ["what's the news"]], fine: ["Baik, terima kasih.", "BA-ik, te-REE-ma KA-see", "Fine, thank you.", FINE_OK], nice: ["Senang bertemu Anda.", "se-NANG ber-TE-moo AN-da", "Nice to meet you.", ["pleased to meet you", "happy to meet you"]],
    tipName: "Indonesian words don't change for he, she, past or future: it is one of the easiest languages to start.",
    nums: [["satu", "SA-too", "1"], ["dua", "DOO-a", "2"], ["tiga", "TEE-ga", "3"], ["empat", "EM-pat", "4"], ["lima", "LEE-ma", "5"]],
    water: ["Air", "A-eer", "Water"], tea: ["Teh", "teh", "Tea"], coffee: ["Kopi", "KO-pee", "Coffee"],
    order: ["Minta satu kopi.", "MEEN-ta SA-too KO-pee", "A coffee, please.", [...ORDER_OK, "one coffee please", "i'd like one coffee"]], price: ["Berapa harganya?", "be-RA-pa har-GA-nya", "How much is it?", ["what is the price", "how much"]],
    tipCafe: "Indonesia grows some of the world's most famous coffee, from Java and Sumatra.",
  },
  {
    key: "sw", id: "swahili", name: "Swahili", endonym: "Kiswahili", lang: "sw-KE", flag: "🇰🇪", country: "East Africa", city: "Nairobi", scene: "tech", latin: true,
    hello: ["Jambo", "JAM-bo", "Hello", ["hi"]], morning: ["Habari za asubuhi", "ha-BA-ree za a-soo-BOO-hee", "Good morning", ["how is the morning"]], bye: ["Kwa heri", "kwa HEH-ree", "Goodbye", ["bye"]],
    tipHello: "Swahili is spoken across Kenya, Tanzania and Uganda. People greet with habari? (\"news?\"), and the answer is nzuri (good).",
    thanks: ["Asante", "a-SAN-teh", "Thank you", ["thanks"]], please: ["Tafadhali", "ta-fa-THA-lee", "Please"], sorry: ["Samahani", "sa-ma-HA-nee", "Sorry", ["excuse me"]],
    yes: ["Ndiyo", "n-DEE-yo", "Yes"], no: ["Hapana", "ha-PA-na", "No"],
    tipPolite: "Asante sana means thank you very much. Every Swahili word is said with the stress on the second-last syllable.",
    myName: ["Jina langu ni Sara.", "JEE-na LAN-goo nee SA-ra", "My name is Sara.", NAME_OK], askName: ["Jina lako nani?", "JEE-na LA-ko NA-nee", "What's your name?", ["what is your name"]],
    howAre: ["Habari yako?", "ha-BA-ree YA-ko", "How are you?", ["what is your news"]], fine: ["Nzuri, asante.", "n-ZOO-ree, a-SAN-teh", "Fine, thank you.", [...FINE_OK, "good thank you"]], nice: ["Nimefurahi kukutana nawe.", "nee-meh-foo-RA-hee koo-koo-TA-na NA-weh", "Nice to meet you.", ["pleased to meet you", "happy to meet you"]],
    tipName: "Lako means your, langu means my.",
    nums: [["moja", "MO-ja", "1"], ["mbili", "m-BEE-lee", "2"], ["tatu", "TA-too", "3"], ["nne", "n-neh", "4"], ["tano", "TA-no", "5"]],
    water: ["Maji", "MA-jee", "Water"], tea: ["Chai", "chai", "Tea"], coffee: ["Kahawa", "ka-HA-wa", "Coffee"],
    order: ["Kahawa moja, tafadhali.", "ka-HA-wa MO-ja, ta-fa-THA-lee", "A coffee, please.", [...ORDER_OK, "one coffee please"]], price: ["Bei gani?", "bay GA-nee", "How much is it?", ["what price", "what is the price", "how much"]],
    tipCafe: "In Swahili the number comes after the thing: kahawa moja is \"coffee one\".",
  },
  {
    key: "nl", id: "dutch", name: "Dutch", endonym: "Nederlands", lang: "nl-NL", flag: "🇳🇱", country: "The Netherlands", city: "Amsterdam", scene: "tech", latin: true,
    hello: ["Hallo", "HA-lo", "Hello", ["hi"]], morning: ["Goedemorgen", "KHOO-deh-mor-khen", "Good morning"], bye: ["Tot ziens", "tot zeens", "Goodbye", ["bye", "see you"]],
    tipHello: "The Dutch g is a soft throaty sound, like clearing your throat gently: goedemorgen.",
    thanks: ["Dank je wel", "DAHNK yeh vel", "Thank you", ["thanks", "thank you very much"]], please: ["Alsjeblieft", "AHL-syeh-bleeft", "Please"], sorry: ["Sorry", "SOR-ree", "Sorry"],
    yes: ["Ja", "yah", "Yes"], no: ["Nee", "nay", "No"],
    tipPolite: "With strangers say dank u wel and alstublieft: u is the polite \"you\".",
    myName: ["Ik heet Sara.", "ik hayt SAH-rah", "My name is Sara.", NAME_OK], askName: ["Hoe heet je?", "hoo hayt yeh", "What's your name?", ["what is your name"]],
    howAre: ["Hoe gaat het?", "hoo khaht het", "How are you?", ["how is it going"]], fine: ["Goed, dank je.", "khoot, DAHNK yeh", "Fine, thank you.", FINE_OK], nice: ["Leuk je te ontmoeten.", "lurk yeh teh ont-MOO-ten", "Nice to meet you.", ["pleased to meet you", "nice meeting you"]],
    tipName: "Heet sounds like \"hate\": ik heet Sara, my name is Sara.",
    nums: [["een", "ayn", "1"], ["twee", "tvay", "2"], ["drie", "dree", "3"], ["vier", "feer", "4"], ["vijf", "fayf", "5"]],
    water: ["Water", "VAH-ter", "Water"], tea: ["Thee", "tay", "Tea"], coffee: ["Koffie", "KOF-fee", "Coffee"],
    order: ["Een koffie, alsjeblieft.", "un KOF-fee, AHL-syeh-bleeft", "A coffee, please.", ORDER_OK], price: ["Hoeveel kost het?", "hoo-FAYL kost het", "How much is it?", ["how much does it cost", "how much"]],
    tipCafe: "A Dutch koffie usually comes with a small biscuit on the saucer.",
  },
];

const accepted = (p: P) => [p[2], ...(p[3] ?? [])].map(plain);
const toEnglish = (language: string, p: P, explanation: string) => ({
  kind: "translate" as const,
  instruction: "Write this in English",
  source: p[0],
  sourceLanguage: language,
  accepted: accepted(p),
  explanation,
});

function unitsFor(L: WorldLanguage): CourseUnit[] {
  const show = (p: P) => (L.latin ? p[0] : `${p[0]} (${p[1]})`);
  const note = (p: P) => `Say: ${p[1]}. ${p[2]}`;
  const means = (p: P) => `${show(p)} means "${p[2]}".`;
  const card = (ps: P[]) => ps.map((p) => ex(p[0], note(p)));
  const [n1, n2, n3, n4, n5] = L.nums;
  return [
    {
      number: 1,
      title: `First words in ${L.name}`,
      summary: `Say hello and goodbye, be polite, give your name, ask how someone is, count to five and order in a café in ${L.city}.`,
      covers: [`${L.hello[0]}, ${L.bye[0]}`, `${L.thanks[0]}, ${L.please[0]}`, L.myName[0], `${n1[0]}–${n5[0]}`],
      lessons: [
        {
          slug: "1-1",
          title: "Hello and goodbye",
          objective: `Greet people, say goodbye and be polite in ${L.name}.`,
          canDo: `greet people and say thank you in ${L.name}`,
          minutes: 5,
          brief: { learn: `${L.hello[0]}, ${L.morning[0]}, ${L.bye[0]}, ${L.thanks[0]}, ${L.please[0]}.`, why: "Greetings and thanks open every conversation.", where: `Shops, cafés and the street in ${L.city}.` },
          items: [
            ...(L.script ? [teach(`${L.name} writing`, L.script, card([L.hello]))] : []),
            teach("Hello and goodbye", L.tipHello, card([L.hello, L.morning, L.bye])),
            listen(L.hello[0], [L.hello[2], L.thanks[2], L.bye[2]], L.hello[2], means(L.hello)),
            pick(`How do you say "${L.bye[2]}"?`, [show(L.bye), show(L.hello), show(L.morning)], show(L.bye), means(L.bye)),
            say(L.hello[0], note(L.hello)),
            teach("Being polite", L.tipPolite, card([L.thanks, L.please, L.sorry, L.yes, L.no])),
            toEnglish(L.name, L.thanks, means(L.thanks)),
            listen(L.sorry[0], [L.sorry[2], L.please[2], L.morning[2]], L.sorry[2], means(L.sorry)),
            pick(`What does "${show(L.yes)}" mean?`, ["Yes", "No", "Please"], "Yes", means(L.yes)),
            pick(`What does "${show(L.no)}" mean?`, ["No", "Yes", "Thank you"], "No", means(L.no)),
            say(L.thanks[0], note(L.thanks)),
          ],
        },
        {
          slug: "1-2",
          title: "Names and how are you",
          objective: "Say your name, ask someone's name and ask how they are.",
          canDo: `introduce yourself in ${L.name}`,
          minutes: 6,
          brief: { learn: `${L.myName[0]} ${L.askName[0]} ${L.howAre[0]}`, why: "Meeting people starts with names.", where: `Meeting a new classmate or neighbour in ${L.city}.` },
          items: [
            teach("Your name", L.tipName, card([L.myName, L.askName, L.nice])),
            dialogue(`Meeting someone in ${L.city}`, `Sara meets a new friend. Listen, then read along.`, [
              ["A", L.hello[0]],
              ["B", L.hello[0]],
              ["A", L.askName[0]],
              ["B", L.myName[0]],
              ["A", L.nice[0]],
            ]),
            toEnglish(L.name, L.myName, means(L.myName)),
            pick("How do you ask someone's name?", [show(L.askName), show(L.howAre), show(L.nice)], show(L.askName), means(L.askName)),
            teach("How are you?", `Ask ${show(L.howAre)} and answer ${show(L.fine)}.`, card([L.howAre, L.fine])),
            listen(L.howAre[0], [L.howAre[2], L.askName[2], L.nice[2]], L.howAre[2], means(L.howAre)),
            toEnglish(L.name, L.fine, means(L.fine)),
            say(L.nice[0], note(L.nice)),
            say(L.myName[0], note(L.myName)),
          ],
        },
        {
          slug: "1-3",
          title: "Numbers and the café",
          objective: "Count from one to five, ask for a drink and ask the price.",
          canDo: `order a drink and ask the price in ${L.name}`,
          minutes: 6,
          brief: { learn: `${n1[0]} to ${n5[0]}, ${L.water[0]}, ${L.tea[0]}, ${L.coffee[0]}, ${L.price[0]}`, why: "Numbers and a polite order get you through every café and shop.", where: `A café in ${L.city}.` },
          items: [
            teach("One to five", `Listen to each number and say it after the voice.`, card(L.nums)),
            listen(n3[0], ["3", "2", "5"], "3", means(n3)),
            listen(n5[0], ["5", "4", "1"], "5", means(n5)),
            pick('Which one is "4"?', [show(n4), show(n2), show(n5)], show(n4), means(n4)),
            pick('Which one is "2"?', [show(n2), show(n1), show(n3)], show(n2), means(n2)),
            teach("At the café", L.tipCafe, card([L.water, L.tea, L.coffee, L.order, L.price])),
            listen(L.price[0], [L.price[2], L.order[2], L.thanks[2]], L.price[2], means(L.price)),
            pick("You'd like a coffee. What do you say?", [show(L.order), show(L.price), show(L.sorry)], show(L.order), means(L.order)),
            toEnglish(L.name, L.water, means(L.water)),
            say(L.order[0], note(L.order)),
            say(L.price[0], note(L.price)),
          ],
        },
      ],
    },
  ];
}

export const worldCourses: Record<string, ShortCourse> = Object.fromEntries(
  WORLD_LANGUAGES.map((L) => [L.key, buildCourse({ key: L.key, name: L.name, lang: L.lang, home: `/languages/${L.id}`, units: unitsFor(L) })]),
);

export const worldLanguageById = (id: string) => WORLD_LANGUAGES.find((l) => l.id === id);

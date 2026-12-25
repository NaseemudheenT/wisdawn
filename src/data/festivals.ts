/**
 * Festivals and special days around the world, with a warm wish for each. Each festival can be limited to the
 * countries that celebrate it (by the country the learner chose in setup); festivals without a list are for
 * everyone. Fixed-date days repeat every year; festivals that follow a lunar or religious calendar are listed by
 * year (as commonly published; the day can move by one with the moon or the country). The day is read from the
 * learner's own clock, so every time zone gets its greeting on its own day.
 */
export type FestivalArt =
  | "christmas"
  | "new-year"
  | "eid"
  | "diwali"
  | "holi"
  | "lunar"
  | "onam"
  | "harvest"
  | "halloween"
  | "easter"
  | "autumn"
  | "nation"
  | "spring"
  | "lantern"
  | "birthday"
  | "learning";

export type Festival = {
  key: string;
  title: string;
  wish: string;
  tone: "gold" | "rose" | "green" | "blue" | "violet";
  art: FestivalArt;
  /** The greeting in the festival's own language, shown under the title. */
  native?: string;
  /** Countries (as chosen in setup) that celebrate it; leave out for everyone. */
  where?: string[];
};

const IN = ["India"];
const GULF = ["United Arab Emirates", "Saudi Arabia", "Qatar", "Kuwait", "Oman", "Bahrain"];
const MUSLIM = [...GULF, "Pakistan", "Bangladesh", "Egypt", "Indonesia", "Malaysia", "Nigeria", "India", "United Kingdom", "Sri Lanka", "Kenya", "Singapore"];
const EAST_ASIA = ["Singapore", "Malaysia", "Indonesia", "Philippines", "Japan", "Australia", "Canada", "United States", "United Kingdom"];

const FIXED: Record<string, Festival[]> = {
  "01-01": [{ key: "new-year", title: "Happy New Year!", wish: "A fresh year, a fresh page. Thank you for learning with us. May this year bring you new words, new friends and new dreams.", tone: "gold", art: "new-year" }],
  "01-14": [{ key: "pongal", title: "Happy Pongal and Makar Sankranti!", native: "இனிய பொங்கல் நல்வாழ்த்துகள்", wish: "May the harvest sun fill your home with warmth, sweetness and plenty.", tone: "gold", art: "harvest", where: IN }],
  "01-26": [
    { key: "republic", title: "Happy Republic Day!", native: "गणतंत्र दिवस की शुभकामनाएं", wish: "Celebrating the day India's constitution came alive. Jai Hind!", tone: "green", art: "nation", where: IN },
    { key: "australia-day", title: "Happy Australia Day!", wish: "Wishing you a sunny day with family and friends.", tone: "blue", art: "nation", where: ["Australia"] },
  ],
  "02-21": [{ key: "mother-language", title: "International Mother Language Day", wish: "Every language is a treasure, and yours most of all. Learning a new one adds to it, never replaces it.", tone: "blue", art: "learning" }],
  "03-08": [{ key: "womens-day", title: "Happy International Women's Day!", wish: "To every woman learning, teaching and leading: thank you. The world is better with your voice in it.", tone: "violet", art: "spring" }],
  "03-20": [{ key: "nowruz", title: "Happy Nowruz!", native: "نوروز مبارک", wish: "A new day, a new spring. May your year bloom like the first flowers.", tone: "green", art: "spring", where: ["Pakistan", "India", "United States", "United Kingdom", "Canada", "Germany"] }],
  "04-13": [{ key: "songkran", title: "Happy Songkran and Vishu!", native: "വിഷു ആശംസകൾ", wish: "A bright new year in the sun: may it bring you plenty and peace.", tone: "gold", art: "harvest", where: ["India", "Sri Lanka", "Singapore", "Malaysia"] }],
  "04-23": [{ key: "english-day", title: "Happy English Language Day!", wish: "Today is the UN's English Language Day. Every word you learn is a small celebration.", tone: "blue", art: "learning" }],
  "07-01": [{ key: "canada-day", title: "Happy Canada Day!", native: "Bonne fête du Canada", wish: "Wishing you a happy Canada Day, from coast to coast to coast.", tone: "rose", art: "nation", where: ["Canada"] }],
  "07-04": [{ key: "us-independence", title: "Happy Fourth of July!", wish: "Wishing you a bright Independence Day with family and friends.", tone: "blue", art: "nation", where: ["United States"] }],
  "07-14": [{ key: "bastille", title: "Bonne fête nationale !", wish: "Happy national day to everyone in France.", tone: "blue", art: "nation", where: ["France"] }],
  "08-15": [{ key: "independence", title: "Happy Independence Day!", native: "स्वतंत्रता दिवस की शुभकामनाएं", wish: "Freedom to dream, freedom to learn. Happy Independence Day to every learner in India.", tone: "green", art: "nation", where: IN }],
  "08-31": [{ key: "merdeka", title: "Selamat Hari Merdeka!", wish: "Happy National Day to everyone in Malaysia.", tone: "blue", art: "nation", where: ["Malaysia"] }],
  "08-09": [{ key: "singapore-day", title: "Happy National Day, Singapore!", wish: "Majulah Singapura! Wishing you a proud and happy National Day.", tone: "rose", art: "nation", where: ["Singapore"] }],
  "09-05": [{ key: "teachers", title: "Happy Teachers' Day!", wish: "A thank-you to every teacher, and to every learner who becomes one.", tone: "blue", art: "learning", where: IN }],
  "10-05": [{ key: "world-teachers", title: "Happy World Teachers' Day!", wish: "A thank-you to every teacher, and to every learner who becomes one.", tone: "blue", art: "learning" }],
  "10-31": [{ key: "halloween", title: "Happy Halloween!", wish: "Pumpkins lit, costumes on. Have a fun and safe night.", tone: "violet", art: "halloween", where: ["United States", "Canada", "United Kingdom", "Australia"] }],
  "11-14": [{ key: "childrens", title: "Happy Children's Day!", native: "बाल दिवस की शुभकामनाएं", wish: "Every child is a curious mind. Keep asking, keep learning, keep smiling.", tone: "rose", art: "spring", where: IN }],
  "11-20": [{ key: "world-children", title: "Happy World Children's Day!", wish: "Every child is a curious mind. Keep asking, keep learning, keep smiling.", tone: "rose", art: "spring" }],
  "12-02": [{ key: "uae-day", title: "Happy UAE National Day!", native: "عيد وطني سعيد", wish: "Wishing everyone in the Emirates a proud and happy National Day.", tone: "green", art: "nation", where: ["United Arab Emirates"] }],
  "12-18": [{ key: "qatar-day", title: "Happy Qatar National Day!", native: "اليوم الوطني سعيد", wish: "Wishing everyone in Qatar a proud and happy National Day.", tone: "rose", art: "nation", where: ["Qatar"] }],
  "12-24": [{ key: "christmas-eve", title: "Merry Christmas Eve!", wish: "Lights on, cocoa ready. Wishing you a peaceful, joyful night.", tone: "green", art: "christmas" }],
  "12-25": [{ key: "christmas", title: "Merry Christmas!", wish: "Wishing you and your family a Christmas full of love, laughter and light.", tone: "green", art: "christmas" }],
  "12-31": [{ key: "new-years-eve", title: "Happy New Year's Eve!", wish: "Thank you for every lesson this year. See you on the other side of midnight!", tone: "gold", art: "new-year" }],
};

const BY_YEAR: Record<string, Festival[]> = {
  "2027-02-06": [{ key: "lunar-new-year", title: "Happy Lunar New Year!", native: "新年快乐 · 새해 복 많이 받으세요", wish: "Wishing you luck, health and a year as bright as a thousand lanterns.", tone: "rose", art: "lunar", where: EAST_ASIA }],
  "2027-02-08": [{ key: "ramadan", title: "Ramadan Kareem", native: "رمضان كريم", wish: "May this blessed month bring you peace, patience and closeness to the ones you love.", tone: "blue", art: "lantern", where: MUSLIM }],
  "2027-03-10": [{ key: "eid-fitr", title: "Eid Mubarak!", native: "عيد مبارك", wish: "May this Eid bring peace to your heart, joy to your home and sweetness to every day ahead.", tone: "green", art: "eid", where: MUSLIM }],
  "2027-03-22": [{ key: "holi", title: "Happy Holi!", native: "होली की शुभकामनाएं", wish: "May your life be as bright as the colours of Holi. Play safe and spread joy!", tone: "rose", art: "holi", where: ["India", "Nepal"] }],
  "2027-03-28": [{ key: "easter", title: "Happy Easter!", wish: "Wishing you a bright, hopeful spring and a happy Easter.", tone: "gold", art: "easter" }],
  "2027-05-17": [{ key: "eid-adha", title: "Eid al-Adha Mubarak!", native: "عيد أضحى مبارك", wish: "May your sacrifices be accepted and your home be full of blessings and togetherness.", tone: "green", art: "eid", where: MUSLIM }],
  "2027-08-17": [{ key: "rakhi", title: "Happy Raksha Bandhan!", native: "रक्षाबंधन की शुभकामनाएं", wish: "To every brother and sister: a thread of love that never breaks.", tone: "rose", art: "spring", where: IN }],
  "2027-09-04": [{ key: "ganesh", title: "Happy Ganesh Chaturthi!", native: "गणेश चतुर्थी की शुभकामनाएं", wish: "May Ganesha remove every obstacle from your path, including irregular verbs.", tone: "gold", art: "diwali", where: IN }],
  "2027-09-12": [{ key: "onam", title: "Happy Onam!", native: "ഓണാശംസകൾ", wish: "Wishing you a joyful Onam with a full sadya and a home full of flowers.", tone: "gold", art: "onam", where: IN }],
  "2027-09-15": [{ key: "mid-autumn", title: "Happy Mid-Autumn Festival!", native: "中秋节快乐 · 추석 잘 보내세요", wish: "May the full moon bring your family together, with mooncakes and lanterns.", tone: "violet", art: "lunar", where: EAST_ASIA }],
  "2027-10-29": [{ key: "diwali", title: "Happy Diwali!", native: "शुभ दीपावली", wish: "May the festival of lights fill your home with happiness and your year with success.", tone: "gold", art: "diwali", where: ["India", "Nepal", "Singapore", "Malaysia", "Sri Lanka", "United Kingdom", "United States", "Canada", "Australia", "United Arab Emirates"] }],
  "2027-11-14": [{ key: "gurpurab", title: "Happy Guru Nanak Jayanti!", wish: "Wishing you peace, kindness and light on Gurpurab.", tone: "gold", art: "diwali", where: IN }],
  "2027-11-25": [{ key: "thanksgiving", title: "Happy Thanksgiving!", wish: "Thankful for you, and for every lesson we have shared. Enjoy the feast!", tone: "gold", art: "autumn", where: ["United States"] }],
};

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

const forCountry = (list: Festival[] | undefined, country?: string) => list?.find((f) => !f.where || !country || f.where.includes(country)) ?? null;

/** Today's special day for this learner. Their own birthday comes before every other festival. */
export function festivalOn(d: Date, birthDate?: string, name = "", country?: string): Festival | null {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  if (birthDate && birthDate.slice(5) === `${mm}-${dd}`) {
    const age = d.getFullYear() - Number(birthDate.slice(0, 4));
    return { key: `birthday-${d.getFullYear()}`, title: `Happy ${ordinal(age)} birthday${name ? `, ${name}` : ""}!`, wish: "The whole Wisdawn family wishes you a wonderful year ahead, full of happiness, good health and new things to learn.", tone: "violet", art: "birthday" };
  }
  return forCountry(BY_YEAR[`${d.getFullYear()}-${mm}-${dd}`], country) ?? forCountry(FIXED[`${mm}-${dd}`], country);
}

/** Every festival, for tests and previews. */
export const ALL_FESTIVALS: Festival[] = [...Object.values(FIXED).flat(), ...Object.values(BY_YEAR).flat()];

/** The greeting for the learner's own clock. */
export function greetingFor(d: Date) {
  const h = d.getHours();
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  if (h >= 17 && h < 22) return "Good evening";
  return "Hello, night owl";
}

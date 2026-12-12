/**
 * Festivals and special days, with a warm wish for each. Fixed-date days repeat every year;
 * festivals that follow a lunar calendar are listed by year (dates as published for India;
 * the day can move by one with the moon).
 */
export type Festival = { key: string; title: string; wish: string; tone: "gold" | "rose" | "green" | "blue" | "violet" };

const FIXED: Record<string, Festival> = {
  "01-01": { key: "new-year", title: "Happy New Year!", wish: "A fresh year, a fresh page. Thank you for learning with us. May this year bring you new words, new friends and new dreams.", tone: "gold" },
  "01-14": { key: "pongal", title: "Happy Pongal and Makar Sankranti!", wish: "May the harvest sun fill your home with warmth, sweetness and plenty.", tone: "gold" },
  "01-26": { key: "republic", title: "Happy Republic Day!", wish: "Celebrating the day India's constitution came alive. Jai Hind!", tone: "green" },
  "02-21": { key: "mother-language", title: "International Mother Language Day", wish: "Every language is a treasure, and yours most of all. Learning English adds to it, never replaces it.", tone: "blue" },
  "03-08": { key: "womens-day", title: "Happy International Women's Day!", wish: "To every woman learning, teaching and leading: thank you. The world is better with your voice in it.", tone: "violet" },
  "04-23": { key: "english-day", title: "Happy English Language Day!", wish: "Today is Shakespeare's birthday and the UN's English Language Day. Every word you learn is a small celebration.", tone: "blue" },
  "08-15": { key: "independence", title: "Happy Independence Day!", wish: "Freedom to dream, freedom to learn. Happy Independence Day to every learner in India.", tone: "green" },
  "09-05": { key: "teachers", title: "Happy Teachers' Day!", wish: "A thank-you to every teacher, and to every learner who becomes one.", tone: "blue" },
  "11-14": { key: "childrens", title: "Happy Children's Day!", wish: "Every child is a curious mind. Keep asking, keep learning, keep smiling.", tone: "rose" },
  "12-24": { key: "christmas-eve", title: "Merry Christmas Eve!", wish: "Lights on, cocoa ready. Wishing you a peaceful, joyful night.", tone: "green" },
  "12-25": { key: "christmas", title: "Merry Christmas!", wish: "Wishing you and your family a Christmas full of love, laughter and light.", tone: "green" },
  "12-31": { key: "new-years-eve", title: "Happy New Year's Eve!", wish: "Thank you for every lesson this year. See you on the other side of midnight!", tone: "gold" },
};

const BY_YEAR: Record<string, Festival> = {
  "2027-03-10": { key: "eid-fitr", title: "Eid Mubarak!", wish: "May this Eid bring peace to your heart, joy to your home and sweetness to every day ahead.", tone: "green" },
  "2027-03-22": { key: "holi", title: "Happy Holi!", wish: "May your life be as bright as the colours of Holi. Play safe and spread joy!", tone: "rose" },
  "2027-03-28": { key: "easter", title: "Happy Easter!", wish: "Wishing you a bright, hopeful spring and a happy Easter.", tone: "gold" },
  "2027-05-17": { key: "eid-adha", title: "Eid al-Adha Mubarak!", wish: "May your sacrifices be accepted and your home be full of blessings and togetherness.", tone: "green" },
  "2027-08-17": { key: "rakhi", title: "Happy Raksha Bandhan!", wish: "To every brother and sister: a thread of love that never breaks.", tone: "rose" },
  "2027-09-04": { key: "ganesh", title: "Happy Ganesh Chaturthi!", wish: "May Ganesha remove every obstacle from your path, including irregular verbs.", tone: "gold" },
  "2027-09-12": { key: "onam", title: "Happy Onam!", wish: "Wishing you a joyful Onam with a full sadya and a home full of flowers.", tone: "gold" },
  "2027-10-29": { key: "diwali", title: "Happy Diwali!", wish: "May the festival of lights fill your home with happiness and your year with success.", tone: "gold" },
  "2027-11-14": { key: "gurpurab", title: "Happy Guru Nanak Jayanti!", wish: "Wishing you peace, kindness and light on Gurpurab.", tone: "gold" },
};

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

/** Today's special day. The learner's own birthday comes before every other festival. */
export function festivalOn(d: Date, birthDate?: string, name = ""): Festival | null {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  if (birthDate && birthDate.slice(5) === `${mm}-${dd}`) {
    const age = d.getFullYear() - Number(birthDate.slice(0, 4));
    return { key: `birthday-${d.getFullYear()}`, title: `Happy ${ordinal(age)} birthday${name ? `, ${name}` : ""}!`, wish: "The whole Wisdawn family wishes you a wonderful year ahead, full of happiness, good health and new things to learn.", tone: "violet" };
  }
  return BY_YEAR[`${d.getFullYear()}-${mm}-${dd}`] ?? FIXED[`${mm}-${dd}`] ?? null;
}

/** The greeting for the learner's own clock. */
export function greetingFor(d: Date) {
  const h = d.getHours();
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  if (h >= 17 && h < 22) return "Good evening";
  return "Hello, night owl";
}

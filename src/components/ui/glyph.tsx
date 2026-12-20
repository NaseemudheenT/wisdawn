import type { ReactNode } from "react";
import {
  AlarmClock, Apple, BellOff, CalendarDays, Phone, Video, BookOpenCheck, FlaskConical, ScrollText, Sigma, Armchair, Atom, Award, Baby, Backpack, Banana, Bed, Bell, BookOpen, Book, Bot, Brain, Briefcase, Brush, Bug, Building2,
  Bus, BusFront, Calculator, Camera, Car, Carrot, Castle, Cat, ChefHat, ChessKnight, Circle, CircleDot, Citrus, Clapperboard, Cloud, CloudFog, CloudLightning,
  CloudRain, CloudSun, Code2, Coffee, Coins, Compass, Cookie, Croissant, CupSoda, DoorOpen, Dog, Droplet, Drumstick, Dumbbell, Ear, Egg, EggFried, Eye,
  Feather, Film, Fish, Flag as FlagIcon, Flame, Footprints, Frown, Gamepad2, Gift, Globe2, GraduationCap, Guitar, Hand, Handshake, Headphones, Heart,
  HeartPulse, Hospital, Hourglass, House, Landmark, Laugh, Leaf, Lightbulb, Map, MapPin, Mail, Medal, MessageCircle, Mic, Milk, Moon, MoveRight,
  Music, Notebook, Orbit, Palette, PartyPopper, PawPrint, PenLine, Pencil, PencilRuler, PersonStanding, Pill, Pizza, Plane, Puzzle, Rabbit, Repeat,
  Rocket, Ruler, Sailboat, Salad, Sandwich, Satellite, Scale, School, Shield, Shirt, ShoppingBag, ShoppingCart, Smartphone, Smile, Snowflake, Soup,
  Sparkles, Sprout, Square, Star, Stethoscope, Sun, Sunrise, Sunset, Swords, Syringe, Target, Theater, ThumbsUp, Timer, TrafficCone, TrainFront,
  TramFront, TreeDeciduous, TreePalm, Triangle, Trophy, TrendingUp, Umbrella, User, UserRound, Users, Utensils, UtensilsCrossed, Volleyball, Volume2,
  Waves, Wheat, Wrench, Zap, type LucideIcon, Key, Laptop, Telescope, Microscope, Turtle, Beef, Bird, Ship, Mountain, Cake,
} from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Wisdawn uses no emoji. Lessons and data may still carry an emoji as a short key ("🍎"), and everything shown to
 * people goes through here: each known emoji becomes a clean line icon (lucide), each flag a small drawn flag, and
 * anything unknown is left out. One look everywhere, crisp at any size, the same on every device.
 */

const MAP: Record<string, LucideIcon> = {
  "⏰": AlarmClock, "⏱": Timer, "⏳": Hourglass, "☀": Sun, "☁": Cloud, "☂": Umbrella, "☕": Coffee, "⚔": Swords, "⚖": Scale, "⚪": Circle, "⚫": CircleDot,
  "⚽": Volleyball, "⛅": CloudSun, "⛈": CloudLightning, "✈": Plane, "✋": Hand, "✍": PenLine, "✏": Pencil, "✒": PenLine, "✨": Sparkles, "❄": Snowflake,
  "❤": Heart, "➡": MoveRight, "⬆": TrendingUp, "⭐": Star, "🌅": Sunrise, "🌆": Building2, "🌇": Sunset, "🌊": Waves, "🌌": Sparkles, "🌍": Globe2,
  "🌙": Moon, "🌦": CloudSun, "🌧": CloudRain, "🌫": CloudFog, "🌱": Sprout, "🌳": TreeDeciduous, "🌴": TreePalm, "🌿": Leaf, "🍊": Citrus, "🍌": Banana,
  "🍎": Apple, "🍗": Drumstick, "🍚": Wheat, "🍝": UtensilsCrossed, "🍞": Croissant, "🍟": UtensilsCrossed, "🍪": Cookie, "🍲": Soup, "🍳": EggFried,
  "🍵": Coffee, "🍽": Utensils, "🎁": Gift, "🎉": PartyPopper, "🎒": Backpack, "🎓": GraduationCap, "🎞": Film, "🎤": Mic, "🎧": Headphones, "🎨": Palette,
  "🎩": GraduationCap, "🎬": Clapperboard, "🎮": Gamepad2, "🎵": Music, "🎸": Guitar, "🏀": Volleyball, "🏁": FlagIcon, "🏃": PersonStanding, "🏅": Medal,
  "🏊": Waves, "🏋": Dumbbell, "🏎": Car, "🏏": Target, "🏛": Landmark, "🏠": House, "🏥": Hospital, "🏦": Landmark, "🏫": School, "🏰": Castle,
  "🐋": Fish, "🐑": PawPrint, "🐞": Bug, "🐟": Fish, "🐦": Bird, "🐪": PawPrint, "🐮": Beef, "🐰": Rabbit, "🐱": Cat, "🐴": PawPrint, "🐶": Dog, "🐾": PawPrint,
  "👀": Eye, "👁": Eye, "👂": Ear, "👃": Smile, "👄": Smile, "👉": MoveRight, "👋": Hand, "👍": ThumbsUp, "👏": Hand, "👑": ChessKnight, "👗": Shirt,
  "👦": UserRound, "👧": UserRound, "👨": User, "👨‍🍳": ChefHat, "👩": User, "👩‍🏫": GraduationCap, "👩‍🦱": User, "👫": Users, "👰": User, "👴": User,
  "👵": User, "👶": Baby, "💃": Music, "💇‍♀": Brush, "💉": Syringe, "💊": Pill, "💧": Droplet, "💬": MessageCircle, "💰": Coins, "💻": Laptop,
  "💼": Briefcase, "📈": TrendingUp, "📍": MapPin, "📏": Ruler, "📐": PencilRuler, "📓": Notebook, "📕": Book, "📖": BookOpen, "📘": Book, "📚": BookOpen,
  "📝": PenLine, "📮": Mail, "📱": Smartphone, "📷": Camera, "🔁": Repeat, "🔄": Repeat, "🔊": Volume2, "🔑": Key, "🔔": Bell, "🔥": Flame,
  "🔬": Microscope, "🔴": Circle, "🔵": Circle, "🔺": Triangle, "🕌": Landmark, "🖊": PenLine, "🖌": Brush, "🗡": Swords, "🗣": MessageCircle, "🗺": Map,
  "🗼": Landmark, "🗽": Landmark, "😂": Laugh, "😊": Smile, "😍": Heart, "😴": Bed, "🙁": Frown, "🙂": Smile, "🙈": Eye, "🙋": Hand, "🙏": Handshake,
  "🚀": Rocket, "🚇": TramFront, "🚉": TrainFront, "🚌": Bus, "🚐": BusFront, "🚣": Sailboat, "🚦": TrafficCone, "🚪": DoorOpen, "🚶": Footprints,
  "🛍": ShoppingBag, "🛏": Bed, "🛒": ShoppingCart, "🛠": Wrench, "🛰": Satellite, "🟡": Circle, "🟢": Circle, "🟣": Circle, "🟤": Circle, "🟥": Square,
  "🤔": Lightbulb, "🤖": Bot, "🤝": Handshake, "🤵": User, "🤿": Waves, "🥚": Egg, "🥛": Milk, "🥣": Soup, "🥤": CupSoda, "🥦": Salad, "🥪": Sandwich,
  "🦁": PawPrint, "🦊": PawPrint, "🦓": PawPrint, "🦵": Footprints, "🦶": Footprints, "🧀": Pizza, "🧃": CupSoda, "🧍": PersonStanding, "🧑": User,
  "🧒": UserRound, "🧔": User, "🧠": Brain, "🧩": Puzzle, "🧭": Compass, "🩺": Stethoscope, "🪐": Orbit, "🪑": Armchair, "🪟": Square, "🫀": HeartPulse,
  "📅": CalendarDays, "📞": Phone, "📹": Video, "👤": User, "🔕": BellOff, "🏆": Trophy, "🎯": Target, "⚡": Zap, "💡": Lightbulb, "🔭": Telescope, "⚛": Atom, "🐢": Turtle, "🚢": Ship, "⛰": Mountain, "🎂": Cake, "🥕": Carrot,
  "🧮": Calculator, "🪶": Feather, "🛡": Shield, "🏆️": Award, "🎭": Theater,
};
/** The colour each coloured-dot emoji stood for. */
const DOT: Record<string, string> = { "🔴": "#e5484d", "🔵": "#3b6cf0", "🟡": "#f2c230", "🟢": "#2fb86a", "🟣": "#8a4fd8", "🟤": "#8b5a3b", "⚪": "#ffffff", "⚫": "#1d1f27", "🟥": "#e5484d" };

/** Small drawn flags (national flags are public symbols), simplified for small sizes. */
const FLAGS: Record<string, (s: number) => ReactNode> = {
  GB: () => (
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
      <path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="12" />
      <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
    </>
  ),
  FR: () => (
    <>
      <rect width="20" height="40" fill="#002395" />
      <rect x="20" width="20" height="40" fill="#fff" />
      <rect x="40" width="20" height="40" fill="#ED2939" />
    </>
  ),
  ES: () => (
    <>
      <rect width="60" height="40" fill="#AA151B" />
      <rect y="10" width="60" height="20" fill="#F1BF00" />
    </>
  ),
  IN: () => (
    <>
      <rect width="60" height="13.4" fill="#FF9933" />
      <rect y="13.3" width="60" height="13.4" fill="#fff" />
      <rect y="26.6" width="60" height="13.4" fill="#138808" />
      <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="1.2" />
    </>
  ),
  EG: () => (
    <>
      <rect width="60" height="13.4" fill="#CE1126" />
      <rect y="13.3" width="60" height="13.4" fill="#fff" />
      <rect y="26.6" width="60" height="13.4" fill="#000" />
      <circle cx="30" cy="20" r="3.5" fill="#C09300" />
    </>
  ),
  CN: () => (
    <>
      <rect width="60" height="40" fill="#DE2910" />
      <path d="M10 5l2.4 7.2H20l-6.1 4.5 2.3 7.3L10 19.4 3.8 24l2.3-7.3L0 12.2h7.6z" fill="#FFDE00" />
    </>
  ),
  BR: () => (
    <>
      <rect width="60" height="40" fill="#009C3B" />
      <path d="M30 5L55 20L30 35L5 20Z" fill="#FFDF00" />
      <circle cx="30" cy="20" r="8" fill="#002776" />
    </>
  ),
  US: () => (
    <>
      <rect width="60" height="40" fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={i * 5.7} width="60" height="2.9" fill="#B22234" />
      ))}
      <rect width="26" height="21.5" fill="#3C3B6E" />
    </>
  ),
  JP: () => (
    <>
      <rect width="60" height="40" fill="#fff" />
      <circle cx="30" cy="20" r="11" fill="#BC002D" />
    </>
  ),
  AE: () => (
    <>
      <rect width="60" height="13.4" fill="#00732F" />
      <rect y="13.3" width="60" height="13.4" fill="#fff" />
      <rect y="26.6" width="60" height="13.4" fill="#000" />
      <rect width="15" height="40" fill="#FF0000" />
    </>
  ),
  AU: () => (
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M15 0V20M0 10H30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0V20M0 10H30" stroke="#E4002B" strokeWidth="3.5" />
      <circle cx="15" cy="30" r="3" fill="#fff" />
      <circle cx="45" cy="12" r="1.8" fill="#fff" />
      <circle cx="50" cy="24" r="1.8" fill="#fff" />
      <circle cx="40" cy="30" r="1.8" fill="#fff" />
    </>
  ),
  IT: () => (
    <>
      <rect width="20" height="40" fill="#009246" />
      <rect x="20" width="20" height="40" fill="#fff" />
      <rect x="40" width="20" height="40" fill="#CE2B37" />
    </>
  ),
};

const FLAG_OF = (e: string) => {
  const cps = [...e].map((c) => c.codePointAt(0) ?? 0);
  if (cps.length === 2 && cps.every((c) => c >= 0x1f1e6 && c <= 0x1f1ff)) return String.fromCharCode(cps[0] - 0x1f1e6 + 65, cps[1] - 0x1f1e6 + 65);
  return null;
};

const clean = (e: string) => e.replace(/\uFE0F/g, "");

/** A flag by country code (GB, FR, ES, IN…), drawn, with rounded corners. */
export function Flag({ code, size = 20, className }: { code: string; size?: number; className?: string }) {
  const draw = FLAGS[code.toUpperCase()];
  if (!draw) return <Globe2 className={className} style={{ width: size, height: size }} aria-hidden />;
  return (
    <svg viewBox="0 0 60 40" width={size * 1.4} height={size} className={cn("inline-block shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.08)] align-[-0.15em]", className)} aria-hidden>
      {draw(size)}
    </svg>
  );
}

/** One emoji key, shown the Wisdawn way: a line icon or a drawn flag. Unknown keys show nothing. */
export function Glyph({ e, size = 18, className }: { e?: string | null; size?: number; className?: string }) {
  if (!e) return null;
  const flag = FLAG_OF(e);
  if (flag) return <Flag code={flag} size={size * 0.8} className={className} />;
  const k = clean(e);
  const Icon = MAP[k];
  if (!Icon) return null;
  const dot = DOT[k];
  return <Icon className={cn("inline-block shrink-0 align-[-0.15em]", className)} style={{ width: size, height: size, ...(dot ? { color: dot, fill: dot } : {}) }} strokeWidth={2} aria-hidden />;
}

export const EMOJI_RE = /[\u{1F1E6}-\u{1F1FF}]{2}|(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{23E9}-\u{23FA}\u{231A}\u{231B}])\u{FE0F}?(?:\u{200D}[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\u{FE0F}?)*/gu;
const KEEP = new Set(["✓", "☐", "♔", "♚", "♛", "♜", "♝", "♞", "♟", "❦"]);

/** True when an emoji key has a Wisdawn icon or flag (used by the tests so nothing silently disappears). */
export function hasGlyph(e: string) {
  const k = clean(e);
  return Boolean(FLAG_OF(e) || MAP[k] || KEEP.has(k));
}

/** A string without emoji (typographic signs such as ✓ and chess pieces stay). */
export function noEmoji(text: string) {
  return text.replace(EMOJI_RE, (m) => (KEEP.has(clean(m)) ? clean(m) : "")).replace(/\s{2,}/g, " ").trim();
}

/** Text with any emoji inside turned into Wisdawn icons, in line with the words. */
export function RichText({ text, size = "1.05em" }: { text: string; size?: string }) {
  if (!text) return null;
  const parts: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(EMOJI_RE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    const key = clean(m[0]);
    if (KEEP.has(key)) parts.push(key);
    else {
      const flag = FLAG_OF(m[0]);
      const Icon = MAP[key];
      if (flag) parts.push(<Flag key={k++} code={flag} size={14} className="mx-0.5" />);
      else if (Icon) parts.push(<Icon key={k++} className="mx-0.5 inline-block align-[-0.15em] text-ink" style={{ width: size, height: size, ...(DOT[key] ? { color: DOT[key], fill: DOT[key] } : {}) }} aria-hidden />);
    }
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

/** Each course's mark: a drawn flag for a language, a line icon in a midnight-blue tile for everything else. */
const COURSE_ICON: Record<string, LucideIcon> = {
  chess: ChessKnight, coding: Code2, money: Coins, business: Briefcase, technology: Bot, space: Orbit, oceans: Waves, body: HeartPulse,
  climate: Leaf, civics: Landmark, thinking: Brain, maths: Sigma, physics: Atom, chemistry: FlaskConical, history: ScrollText,
  study: BookOpenCheck, speaking: Mic, biology: Sprout, geography: Compass, economics: TrendingUp, art: Palette,
};
const COURSE_FLAG: Record<string, string> = { english: "GB", french: "FR", spanish: "ES" };

export function CourseIcon({ id, size = 22, tile = true, className }: { id: string; size?: number; tile?: boolean; className?: string }) {
  const flag = COURSE_FLAG[id];
  if (flag) return <Flag code={flag} size={size * 0.72} className={className} />;
  const Icon = COURSE_ICON[id] ?? BookOpen;
  if (!tile) return <Icon className={className} style={{ width: size, height: size }} aria-hidden />;
  return (
    <span className={cn("glass-icon inline-grid", className)} style={{ width: size * 1.25, height: size * 1.25, ["--h" as string]: hueOf(id) } as React.CSSProperties} aria-hidden>
      <Icon style={{ width: size * 0.72, height: size * 0.72 }} strokeWidth={2.1} />
    </span>
  );
}

/** A soft, stable hue (0–359) for a name, so each icon keeps its own light colour everywhere. */
export function hueOf(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  // Keep to the clear, friendly part of the wheel (skip muddy yellow-greens).
  return h > 60 && h < 100 ? h + 90 : h;
}

/** A light glass icon tile: soft colour, bright rim, inner highlight. */
export function GlassIcon({ icon: Icon, hue, size = 32, name }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>; hue?: number; size?: number; name?: string }) {
  const h = hue ?? hueOf(name ?? (Icon as { displayName?: string }).displayName ?? "wisdawn");
  return (
    <span className="glass-icon" style={{ width: size, height: size, ["--h" as string]: h } as React.CSSProperties} aria-hidden>
      <Icon strokeWidth={2.2} style={{ width: size * 0.54, height: size * 0.54 }} />
    </span>
  );
}

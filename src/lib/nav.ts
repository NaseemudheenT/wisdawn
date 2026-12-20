import {
  Orbit,
  Presentation,
  BarChart3,
  Bell,
  BookA,
  BookOpenText,
  Dumbbell,
  Gift,
  Globe,
  History,
  House,
  Code2,
  Languages,
  ListChecks,
  Map as MapIcon,
  Medal,
  Mic,
  NotebookPen,
  RotateCcw,
  Settings,
  SpellCheck,
  Trophy,
  Feather,
  Library,
  Crown,
  ShieldCheck,
  Wrench,
  Users,
  Sparkles,
  Telescope,
  School,
  Clapperboard,
  type LucideIcon,
  AudioLines,
  Waves,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description?: string;
  /** Shown only to the Wisdawn owner (checked on the server). */
  ownerOnly?: boolean;
};

/** The five primary destinations on phones, in the same order everywhere: a school in your pocket. */
export const primaryNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/courses", label: "Courses", icon: Telescope },
  { href: "/classes", label: "Classes", icon: School },
  { href: "/reels", label: "Reels", icon: Clapperboard },
];

/**
 * The menu panel: School first (your course, real-life subjects, practice, classes), then Discover (reels,
 * the library, the AI guide). Everything else stays one tap away under More, grouped the same way.
 */
export const sidebarNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/courses", label: "Courses", icon: Telescope },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/classes", label: "Classes", icon: School },
  { href: "/reels", label: "Reels", icon: Clapperboard },
  { href: "/books", label: "Library", icon: Library },
  { href: "/wis", label: "Wis AI", icon: AudioLines },
  { href: "/assistant", label: "Wisdawn AI", icon: Sparkles },
];

/* Leaderboard and Profile live in More and under the avatar, so the floating menu stays short. */

/** Everything else, grouped the way learners think about it. */
export const secondaryNav: { group: string; items: NavItem[] }[] = [
  {
    group: "School",
    items: [
      {
        href: "/practice-session",
        label: "Practice session",
        icon: RotateCcw,
        description: "Mixed questions from your lessons",
      },
      {
        href: "/mistakes",
        label: "Mistakes",
        icon: NotebookPen,
        description: "Every wrong answer, explained",
      },
      {
        href: "/dictionary",
        label: "Dictionary",
        icon: BookA,
        description: "Meanings, sounds and examples",
      },
      {
        href: "/review",
        label: "Smart review",
        icon: RotateCcw,
        description: "Flashcards that come back in time",
      },
      {
        href: "/speak",
        label: "Speak",
        icon: Mic,
        description: "Talk with characters and get feedback",
      },
      {
        href: "/tools",
        label: "All tools",
        icon: Wrench,
        description: "Tests, sounds, dictation, notebook",
      },
    ],
  },
  {
    group: "Discover",
    items: [
      { href: "/wis", label: "Wis AI", icon: AudioLines, description: "Chat with Wis, or say “Hey Wis” anywhere" },
      { href: "/explore/space", label: "Solar System", icon: Orbit, description: "The planets where they are today, in 3D" },
      { href: "/explore/ocean", label: "Ocean dive", icon: Waves, description: "Explore the deep in 3D" },
      { href: "/board", label: "Smart board", icon: Presentation, description: "Write, draw and graph with a pen" },
      {
        href: "/stories",
        label: "Stories",
        icon: BookOpenText,
        description: "Graded reading with audio",
      },
      {
        href: "/studio",
        label: "Studio",
        icon: Feather,
        description: "Write stories and poems",
      },
      {
        href: "/chess",
        label: "Chess",
        icon: Crown,
        description: "Play the computer and solve puzzles",
      },
      {
        href: "/french",
        label: "French",
        icon: Languages,
        description: "A1 starter course, set in Paris",
      },
      {
        href: "/spanish",
        label: "Spanish",
        icon: Languages,
        description: "A1 starter course, set in Madrid",
      },
      {
        href: "/coding",
        label: "Coding",
        icon: Code2,
        description: "Python basics, step by step",
      },
      {
        href: "/situations",
        label: "Real-world English",
        icon: Globe,
        description: "Shopping, travel, work and more",
      },
      {
        href: "/grammar",
        label: "Grammar",
        icon: SpellCheck,
        description: "Every rule, with examples",
      },
    ],
  },
  {
    group: "Achievements",
    items: [
      {
        href: "/quests",
        label: "Missions",
        icon: ListChecks,
        description: "Daily, weekly and monthly",
      },
      {
        href: "/leagues",
        label: "Leaderboard",
        icon: Trophy,
        description: "This week's ranking",
      },
      {
        href: "/achievements",
        label: "Achievements",
        icon: Medal,
        description: "Badges you've earned",
      },
      {
        href: "/rewards",
        label: "Shop",
        icon: Gift,
        description: "Spend your credits",
      },
      {
        href: "/royal",
        label: "Wisdawn Royal",
        icon: Crown,
        description: "Everything, with no limits",
      },
    ],
  },
  {
    group: "Me",
    items: [
      { href: "/profile/stats", label: "Progress", icon: BarChart3 },
      { href: "/profile/history", label: "History", icon: History },
      {
        href: "/friends",
        label: "Friends",
        icon: Users,
        description: "Find people by Wisdawn ID",
      },
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/settings", label: "Settings", icon: Settings },
      {
        href: "/owner",
        label: "Owner console",
        icon: ShieldCheck,
        description: "For the Wisdawn owner",
        ownerOnly: true,
      },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  if (href === "/home") return pathname === "/home";
  if (href === "/profile") return pathname === "/profile";
  return pathname === href || pathname.startsWith(`${href}/`);
}

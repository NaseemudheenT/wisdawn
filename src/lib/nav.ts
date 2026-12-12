import {
  Award,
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
  UserRound,
  Feather,
  Library,
  Crown,
  ShieldCheck,
  Wrench,
  Users,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description?: string;
};

/** The five primary destinations, in the same order on every device. */
export const primaryNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/speak", label: "Speak", icon: Mic },
  { href: "/profile", label: "Profile", icon: UserRound },
];

/** Desktop sidebar: the destinations people use most. */
/** Kept short on purpose: the eight places people use every day. Everything else is under More. */
export const sidebarNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/speak", label: "Speak", icon: Mic },
  { href: "/assistant", label: "Wisdawn AI", icon: Sparkles },
  { href: "/books", label: "Library", icon: Library },
  { href: "/tools", label: "Tools", icon: Wrench },
];
/* Leaderboard and Profile live in More and under the avatar, so the floating menu stays short. */

/** Everything else, grouped the way learners think about it. */
export const secondaryNav: { group: string; items: NavItem[] }[] = [
  {
    group: "Study",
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
        href: "/tools",
        label: "All tools",
        icon: Wrench,
        description: "Tests, sounds, dictation, notebook",
      },
    ],
  },
  {
    group: "Library",
    items: [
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
    group: "Rewards",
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
      {
        href: "/certificates",
        label: "Certificates",
        icon: Award,
        description: "Proof of each level",
      },
    ],
  },
  {
    group: "Account",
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
      },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  if (href === "/home") return pathname === "/home";
  if (href === "/profile") return pathname === "/profile";
  return pathname === href || pathname.startsWith(`${href}/`);
}

import {
  Award,
  BarChart3,
  Bell,
  BookA,
  BookOpenText,
  Dumbbell,
  Gift,
  Globe,
  House,
  Layers,
  ListChecks,
  Map as MapIcon,
  Medal,
  Mic,
  NotebookPen,
  NotebookText,
  RotateCcw,
  Settings,
  SpellCheck,
  Trophy,
  UserRound,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; description?: string };

/** The five primary destinations, in the same order on every device. */
export const primaryNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/speak", label: "Speak", icon: Mic },
  { href: "/profile", label: "Profile", icon: UserRound },
];

/** Desktop sidebar: the destinations people use most, as in the reference design. */
export const sidebarNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/speak", label: "Speak", icon: Mic },
  { href: "/stories", label: "Stories", icon: BookOpenText },
  { href: "/dictionary", label: "Dictionary", icon: BookA },
  { href: "/quests", label: "Missions", icon: ListChecks },
  { href: "/leagues", label: "Leaderboard", icon: Trophy },
  { href: "/profile/stats", label: "Progress", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: UserRound },
];

/** Everything else, grouped the way learners think about it. */
export const secondaryNav: { group: string; items: NavItem[] }[] = [
  {
    group: "Study",
    items: [
      { href: "/review", label: "Review", icon: RotateCcw, description: "Words and rules due today" },
      { href: "/mistakes", label: "Mistakes", icon: NotebookPen, description: "Every wrong answer, explained" },
      { href: "/flashcards", label: "Flashcards", icon: Layers, description: "Quick recall decks" },
      { href: "/notebook", label: "Notebook", icon: NotebookText, description: "Your words, rules and notes" },
    ],
  },
  {
    group: "Library",
    items: [
      { href: "/stories", label: "Stories", icon: BookOpenText, description: "Graded reading with audio" },
      { href: "/situations", label: "Real-world English", icon: Globe, description: "Shopping, travel, work and more" },
      { href: "/grammar", label: "Grammar", icon: SpellCheck, description: "Every rule, with examples" },
      { href: "/dictionary", label: "Dictionary", icon: BookA, description: "Meanings, sounds and examples" },
    ],
  },
  {
    group: "Compete",
    items: [
      { href: "/quests", label: "Quests", icon: ListChecks, description: "Daily and weekly missions" },
      { href: "/challenges", label: "Challenges", icon: Zap, description: "Daily, speed and perfect-score" },
      { href: "/leagues", label: "Leagues", icon: Trophy, description: "This week's ranking" },
      { href: "/friends", label: "Friends", icon: Users, description: "Study together" },
      { href: "/achievements", label: "Achievements", icon: Medal, description: "Badges you've earned" },
      { href: "/rewards", label: "Rewards", icon: Gift, description: "Spend your quills" },
      { href: "/certificates", label: "Certificates", icon: Award, description: "Evidence of each level" },
    ],
  },
  {
    group: "Account",
    items: [
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  if (href === "/home") return pathname === "/home";
  if (href === "/profile") return pathname === "/profile";
  return pathname === href || pathname.startsWith(`${href}/`);
}

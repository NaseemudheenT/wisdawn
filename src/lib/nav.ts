import { Gamepad2,
  PenLine,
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
  MessageCircle,
  Code2,
  Languages,
  ListChecks,
  Map as MapIcon,
  Sparkles,
  Mic,
  NotebookPen,
  RotateCcw,
  Settings,
  Smile,
  SpellCheck,
  Trophy,
  Feather,
  Library,
  Crown,
  ShieldCheck,
  Wrench,
  Users,
  Telescope,
  School,
  Clapperboard,
  type LucideIcon,
  AudioLines,
  Waves,
  University,
  Video,
  CalendarDays,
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
  { href: "/campus", label: "Campus", icon: University },
  { href: "/wistalk", label: "WisTalk", icon: MessageCircle },
  { href: "/reels", label: "WisWatch", icon: Clapperboard },
];

/**
 * The menu panel, in one order everywhere: your learning (Home, Learn, Courses), then Campus, your private
 * space (friends, chats, calls, meetings, groups, Study Desk, syllabus, planner and school notices), then
 * practice, reels, the library and Wis. Everything else stays one tap away under More.
 */
export const sidebarNav: NavItem[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/learn", label: "Learn", icon: MapIcon },
  { href: "/courses", label: "Courses", icon: Telescope },
  { href: "/campus", label: "Campus", icon: University },
  { href: "/wistalk", label: "WisTalk", icon: MessageCircle },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/reels", label: "WisWatch", icon: Clapperboard },
  { href: "/books", label: "Library", icon: Library },
  { href: "/wis", label: "Wis AI", icon: AudioLines },
];

/* Leaderboard and Profile live in More and under the avatar, so the floating menu stays short. */

/** Everything else, grouped the way learners think about it. */
export const secondaryNav: { group: string; items: NavItem[] }[] = [
  {
    group: "Learn",
    items: [
      { href: "/practice-session", label: "Practice session", icon: RotateCcw, description: "Mixed questions from your lessons" },
      { href: "/review", label: "Smart review", icon: RotateCcw, description: "Flashcards that come back in time" },
      { href: "/mistakes", label: "Mistakes", icon: NotebookPen, description: "Every wrong answer, explained" },
      { href: "/speak", label: "Speak", icon: Mic, description: "Talk with characters and get feedback" },
      { href: "/grammar", label: "Grammar", icon: SpellCheck, description: "Every rule, with examples" },
      { href: "/dictionary", label: "Dictionary", icon: BookA, description: "Meanings, sounds and examples" },
      { href: "/situations", label: "Real-world English", icon: Globe, description: "Shopping, travel, work and more" },
      { href: "/tools", label: "All tools", icon: Wrench, description: "Tests, sounds, dictation, notebook" },
    ],
  },
  {
    group: "Courses",
    items: [
      { href: "/french", label: "French", icon: Languages, description: "A1 starter course, set in Paris" },
      { href: "/spanish", label: "Spanish", icon: Languages, description: "A1 starter course, set in Madrid" },
      { href: "/coding", label: "Coding", icon: Code2, description: "Python basics, step by step" },
      { href: "/chess", label: "Chess", icon: Crown, description: "Play the computer and solve puzzles" },
    ],
  },
  {
    group: "Campus",
    items: [
      { href: "/campus", label: "Campus", icon: University, description: "Your private space: people, desk and plans" },
      { href: "/wistalk", label: "WisTalk", icon: MessageCircle, description: "Chat, voice and video calls in one place, end-to-end locked" },
      { href: "/campus?tab=meetings", label: "WisMeeting", icon: Video, description: "Meetings with video, screen share and invites" },
      { href: "/desk", label: "Study Desk", icon: PenLine, description: "Homework, assignments and projects" },
      { href: "/campus?tab=planner", label: "Planner", icon: CalendarDays, description: "Timetable, exams and reminders" },
      { href: "/classes", label: "Classes", icon: School, description: "Teachers' classes and assignments" },
    ],
  },
  {
    group: "Create and explore",
    items: [
      { href: "/board", label: "Smart board", icon: Presentation, description: "Write, draw and graph with a pen" },
      { href: "/studio", label: "Studio", icon: Feather, description: "Write stories and poems" },
      { href: "/stories", label: "Stories", icon: BookOpenText, description: "Graded reading with audio" },
      { href: "/explore/space", label: "Solar System", icon: Orbit, description: "The planets where they are today, in 3D" },
      { href: "/explore/ocean", label: "Ocean dive", icon: Waves, description: "Explore the deep in 3D" },
    ],
  },
  {
    group: "Wisdawn One",
    items: [
      { href: "/one", label: "Wisdawn One", icon: Sparkles, description: "More courses, unlimited Wis, Pro tools" },
      { href: "/quests", label: "Missions", icon: ListChecks, description: "Daily, weekly and monthly" },
      { href: "/leagues", label: "Leaderboard", icon: Trophy, description: "This week's ranking" },
      { href: "/rewards", label: "Shop", icon: Gift, description: "Spend your credits" },
    ],
  },
  {
    group: "Account",
    items: [
      { href: "/profile/stats", label: "Progress", icon: BarChart3 },
      { href: "/profile/history", label: "History", icon: History },
      { href: "/avatar", label: "Avatar Studio", icon: Smile, description: "Create and customise your 3D Wisdawn character" },
      { href: "/friends", label: "Wisdawn Connect", icon: Users, description: "Connect with anyone by Wisdawn ID" },
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/settings", label: "Settings", icon: Settings },
      { href: "/owner", label: "Owner console", icon: ShieldCheck, description: "For the Wisdawn owner", ownerOnly: true },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  if (href === "/home") return pathname === "/home";
  if (href === "/profile") return pathname === "/profile";
  return pathname === href || pathname.startsWith(`${href}/`);
}

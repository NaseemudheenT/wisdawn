import {
  BookA,
  Ear,
  Landmark,
  Library,
  MessagesSquare,
  Mic,
  PenLine,
  SpellCheck,
  AudioWaveform,
  type LucideIcon,
} from "lucide-react";
import type { GlowTone } from "./objects";

/** Icon and colour for each practice lab, matching the reference grid. */
export const labVisual: Record<string, { icon: LucideIcon; tone: GlowTone }> = {
  vocabulary: { icon: BookA, tone: "cyan" },
  grammar: { icon: Landmark, tone: "orange" },
  reading: { icon: Library, tone: "blue" },
  listening: { icon: Ear, tone: "violet" },
  speaking: { icon: Mic, tone: "indigo" },
  pronunciation: { icon: AudioWaveform, tone: "teal" },
  spelling: { icon: SpellCheck, tone: "green" },
  writing: { icon: PenLine, tone: "gold" },
  conversation: { icon: MessagesSquare, tone: "red" },
};

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  BookOpenText,
  Ear,
  GraduationCap,
  Map as MapIcon,
  Mic,
  PenLine,
  Trophy,
  Dumbbell,
} from "lucide-react";
import { brand } from "@/lib/brand";
import { levelColor, skillMeta } from "@/data/curriculum";
import type { LevelId, Skill } from "@/data/types";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Mark } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/shell/preview";

export const metadata: Metadata = { title: { absolute: `${brand.name}: learn English from zero to fluent` } };

/* The hero is the product's promise drawn as type: one idea growing from a letter to C2 prose. */
const ladder: { level: LevelId; code: string; text: ReactNode; size: string }[] = [
  { level: "pre-a1", code: "Pre-A1", text: <><Mark>A</Mark>a</>, size: "text-[clamp(3rem,9vw,5.5rem)]" },
  { level: "a1", code: "A1", text: <>I like <Mark>apples</Mark>.</>, size: "text-[clamp(2rem,5vw,3.25rem)]" },
  { level: "a2", code: "A2", text: <>I bought some apples at the <Mark>market</Mark> yesterday.</>, size: "text-[clamp(1.5rem,3.4vw,2.25rem)]" },
  { level: "b1", code: "B1", text: <>If the market <Mark>had been open</Mark>, I&apos;d have bought fresh fruit.</>, size: "text-[clamp(1.25rem,2.6vw,1.75rem)]" },
  { level: "b2", code: "B2", text: <>Local markets, <Mark>while</Mark> less convenient, tend to support small growers.</>, size: "text-[clamp(1.125rem,2.1vw,1.45rem)]" },
  { level: "c1", code: "C1", text: <>The case for local markets rests <Mark>less on</Mark> price than on resilience.</>, size: "text-[clamp(1.05rem,1.8vw,1.25rem)]" },
  { level: "c2", code: "C2", text: <>Its merits <Mark>notwithstanding</Mark>, the proposal glosses over the cost to growers.</>, size: "text-[clamp(1rem,1.6vw,1.125rem)]" },
];

const pillars = [
  { icon: MapIcon, name: "Learn", body: "A structured course in short lessons, from the alphabet to advanced writing." },
  { icon: Dumbbell, name: "Practise", body: "Nine skill labs and fourteen games that train real English, not tapping speed." },
  { icon: Mic, name: "Speak", body: "Talk with an AI tutor in real situations and get feedback on what was understood." },
  { icon: BookOpenText, name: "Read", body: "Original graded stories and articles with audio and help for every hard word." },
  { icon: Ear, name: "Listen", body: "Slow it down, replay a sentence, and hear different voices and accents." },
  { icon: PenLine, name: "Write", body: "From your first sentence to emails, reports and essays, with corrections." },
  { icon: Trophy, name: "Compete", body: "Streaks, quests and weekly leagues that reward steady study, never shame." },
  { icon: GraduationCap, name: "Master", body: "Unit exams and level assessments that score each skill separately." },
];

export default function WelcomePage() {
  const skills = Object.keys(skillMeta) as Skill[];
  const sample = [72, 58, 81, 64, 49, 41, 36, 44];
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Logo size={34} />
        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <ButtonLink href="/login" variant="ghost" size="sm">
            Log in
          </ButtonLink>
          <ButtonLink href="/signup" size="sm" className="hidden sm:inline-flex">
            Get started
          </ButtonLink>
        </nav>
      </header>

      <main id="main">
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:pt-16">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.25rem)] font-[750] leading-[1.02] tracking-[-0.035em]">
              English from your first letter to full fluency
            </h1>
            <p className="mt-5 max-w-[46ch] text-lead text-fg-2">
              A complete course for adults, students and professionals. Start at the alphabet or test into your level,
              then build every skill in a few focused minutes a day.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/signup" size="lg">
                Get started
              </ButtonLink>
              <ButtonLink href="/login" size="lg" variant="secondary">
                I already have an account
              </ButtonLink>
            </div>
            <p className="mt-4 text-small text-fg-3">No English needed to begin. Instructions can be shown in your own language.</p>
          </div>

          <ol aria-label="What you can say at each level" className="relative flex flex-col gap-3 border-l-2 border-line pl-6 sm:pl-8">
            {ladder.map((rung) => (
              <li key={rung.code} className="relative">
                <span
                  className="absolute -left-[2.05rem] top-[0.55em] size-3 rounded-full ring-4 ring-canvas sm:-left-[2.55rem]"
                  style={{ background: levelColor[rung.level] }}
                  aria-hidden
                />
                <span className="mb-0.5 block text-caption font-bold tabular" style={{ color: levelColor[rung.level] }}>
                  {rung.code}
                </span>
                <span className={`block font-display font-[650] leading-[1.15] tracking-[-0.02em] ${rung.size}`}>{rung.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="how-h" className="border-y border-line bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
            <h2 id="how-h" className="font-display text-h1 font-[700]">
              How it works
            </h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {[
                { t: "Find your starting point", b: "Start from zero with letters and sounds, or take a 10-minute placement test that adapts as you answer." },
                { t: "Study a little every day", b: "Each day brings a new lesson, a short test, listening or speaking practice, and a review of what you're about to forget." },
                { t: "See each skill grow", b: "Vocabulary, grammar, spelling, reading, listening, pronunciation, speaking and writing are tracked separately." },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="font-display text-[2.5rem] font-[800] leading-none text-ink tabular">{i + 1}</span>
                  <div>
                    <h3 className="font-display text-h3 font-[700]">{s.t}</h3>
                    <p className="mt-1 text-fg-2">{s.b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="inside-h" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 id="inside-h" className="font-display text-h1 font-[700]">
            Everything in one course
          </h2>
          <ul className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => (
              <li key={p.name}>
                <p.icon className="size-6 text-ink" aria-hidden />
                <h3 className="mt-3 font-display text-h3 font-[700]">{p.name}</h3>
                <p className="mt-1 text-small text-fg-2">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="skills-h" className="bg-ink text-on-ink">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 id="skills-h" className="font-display text-h1 font-[700]">
                Points are for fun. Your level comes from evidence.
              </h2>
              <p className="mt-4 max-w-[48ch] text-lead opacity-85">
                XP and streaks keep you coming back. Your level only moves when assessments show you can read, listen,
                speak and write at that level, one skill at a time.
              </p>
            </div>
            <div className="rounded-xl bg-surface p-6 text-fg shadow-modal">
              <p className="font-display text-h3 font-[700]">Skill report</p>
              <p className="text-small text-fg-2">Example learner, A2</p>
              <dl className="mt-5 grid gap-3">
                {skills.map((s, i) => (
                  <div key={s} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-3 text-small">
                    <dt className="font-semibold">{skillMeta[s].label}</dt>
                    <dd className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full" style={{ width: `${sample[i]}%`, background: skillMeta[s].color }} />
                    </dd>
                    <dd className="text-right tabular text-fg-2">{sample[i]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 text-center sm:px-8">
          <h2 className="font-display text-display font-[750]">Your first lesson takes four minutes</h2>
          <p className="mx-auto mt-3 max-w-[50ch] text-lead text-fg-2">Begin with the letter A, or jump straight to the level you&apos;re ready for.</p>
          <ButtonLink href="/signup" size="lg" className="mt-8">
            Get started
          </ButtonLink>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-small text-fg-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo size={24} />
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
            <Link href="/settings/privacy" className="hover:text-fg">Privacy</Link>
            <Link href="/settings" className="hover:text-fg">Terms</Link>
            <Link href="/settings" className="hover:text-fg">Help centre</Link>
            <Link href="/design" className="hover:text-fg">Design system</Link>
          </nav>
          <p>Proverba certificates are not official CEFR certification.</p>
        </div>
      </footer>
    </div>
  );
}

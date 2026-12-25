import type { ReactNode } from "react";
import { colorTokens, levelTokens, motion, radii, spacing, typeScale } from "@/data/tokens";
import { skillMeta } from "@/data/curriculum";
import { Mark } from "@/components/ui/primitives";

const sizeClass: Record<string, string> = {
  hero: "text-hero font-display font-[700]",
  display: "text-display font-display font-[700]",
  h1: "text-h1 font-display font-[700]",
  h2: "text-h2 font-display font-[700]",
  h3: "text-h3 font-display font-[700]",
  lead: "text-lead",
  body: "text-body",
  small: "text-small",
  caption: "text-caption",
};

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-4 mt-14 font-display text-h1 font-[750] first:mt-0">
      {children}
    </h2>
  );
}

export default function DesignFoundations() {
  return (
    <>
      <h1 className="font-display text-display font-[750]">Foundations</h1>
      <p className="mt-2 max-w-[64ch] text-lead text-fg-2">
        Wisdawn is a night sky over a city of words: deep-space navy, glowing glass panels, violet-to-blue gradients for action,
        gold for rewards and the thing you&apos;re learning right now, mint for “got it”, and coral for corrections. Premium enough for work,
        lively enough to come back to every day.
      </p>

      <section aria-labelledby="principles">
        <H2 id="principles">Principles</H2>
        <ol className="grid gap-4 md:grid-cols-2">
          {[
            ["Gold means “learn this” or “you earned this”.", "Gold marks the sound being taught, XP, crowns and the current level. It is never decoration, so learners learn to trust it."],
            ["Shape tells you what you can press.", "Pills are buttons. Rounded rectangles are containers. Squircles are lessons and units. Nothing else is round."],
            ["One bold moment per screen.", "Home has the big word, the lesson has the sound tile, completion has the highlighter sweep. Everything around it stays quiet."],
            ["Readable for someone who can't read English yet.", "Atkinson Hyperlegible Next keeps I, l and 1 distinct; audio sits next to every new word; nothing relies on colour alone."],
            ["Encourage, never shame.", "No lives, no countdowns for beginners, no guilt notifications. Wrong answers explain and come back later."],
            ["Glass for content, glow for action.", "Panels are translucent glass with a lit edge. Only buttons, the active tab and key banners glow, so light always means “press here”."],
          ].map(([t, b], i) => (
            <li key={t} className="flex gap-4 rounded-lg border border-line bg-surface p-5">
              <span className="font-display text-h2 font-[800] text-ink tabular">{i + 1}</span>
              <div>
                <p className="font-bold">{t}</p>
                <p className="mt-1 text-small text-fg-2">{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="colour">
        <H2 id="colour">Colour</H2>
        <div className="grid gap-8">
          {colorTokens.map((g) => (
            <div key={g.group}>
              <h3 className="mb-3 font-display text-h3 font-[700]">{g.group}</h3>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.tokens.map((t) => (
                  <li key={t.name} className="overflow-hidden rounded-md border border-line bg-surface">
                    <div className="flex h-16">
                      <span className="flex-1" style={{ background: t.light.includes("→") ? `linear-gradient(90deg, ${t.light.replace("→", ",")})` : t.light }} title={`Light ${t.light}`} />
                      <span className="flex-1" style={{ background: t.dark.includes("→") ? `linear-gradient(90deg, ${t.dark.replace("→", ",")})` : t.dark }} title={`Dark ${t.dark}`} />
                    </div>
                    <div className="p-3">
                      <p className="font-bold">{t.name}</p>
                      <p className="text-caption text-fg-2 tabular">
                        Light {t.light}, dark {t.dark}
                      </p>
                      <p className="mt-1 text-small text-fg-2">{t.use}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="mb-3 font-display text-h3 font-[700]">CEFR levels</h3>
            <p className="mb-3 text-small text-fg-2">A progression from teal through blue and violet to gold, so colour also hints at how far along a level is.</p>
            <ol className="flex flex-wrap gap-2">
              {levelTokens.map((l) => (
                <li key={l.code} className="flex h-10 items-center rounded-full px-4 font-display font-[700] text-white" style={{ background: `var(${l.var})` }}>
                  {l.code}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="mb-3 font-display text-h3 font-[700]">Skills</h3>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {Object.values(skillMeta).map((s) => (
                <li key={s.label} className="flex items-center gap-2 text-small font-semibold">
                  <span className="size-3 rounded-full" style={{ background: s.color }} /> {s.label}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-small text-fg-2">Skill colours always appear with their name. Text never uses them on their own.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="type">
        <H2 id="type">Typography</H2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-6">
            <p className="font-display text-[3.5rem] font-[700] leading-none tracking-[-0.03em]">Aa</p>
            <p className="mt-3 font-bold">Poppins</p>
            <p className="text-small text-fg-2">Display and headings, 500–800. Geometric and international; big numbers and taught words use it.</p>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6">
            <p className="font-sans text-[3.5rem] font-[700] leading-none">Il1 O0 a</p>
            <p className="mt-3 font-bold">Atkinson Hyperlegible Next</p>
            <p className="text-small text-fg-2">Body and interface, 400–700. Designed so similar letters never look alike, which matters for people learning the alphabet.</p>
          </div>
        </div>
        <ul className="mt-6 divide-y divide-line rounded-lg border border-line bg-surface">
          {typeScale.map((t) => (
            <li key={t.token} className="grid gap-2 px-5 py-4 sm:grid-cols-[7rem_1fr_12rem] sm:items-baseline">
              <span className="text-small font-bold text-fg-2">{t.token}</span>
              <span className={`${sizeClass[t.token]} truncate`}>
                Short vowels in <Mark>cat</Mark>
              </span>
              <span className="text-caption text-fg-3">
                {t.size}. {t.use}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-small text-fg-2">Major-third scale on a 16px base. Sentence case everywhere. Body lines stay under 80 characters.</p>
      </section>

      <section aria-labelledby="space">
        <H2 id="space">Spacing, radius and elevation</H2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-6">
            <h3 className="mb-4 font-bold">Spacing (4px base)</h3>
            <ul className="space-y-2">
              {spacing.map((px) => (
                <li key={px} className="flex items-center gap-3 text-small">
                  <span className="w-10 text-right text-fg-3 tabular">{px}</span>
                  <span className="h-3 rounded-full bg-ink/70" style={{ width: px * 2 }} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6">
            <h3 className="mb-4 font-bold">Radius</h3>
            <ul className="grid grid-cols-3 gap-4">
              {radii.map((r) => (
                <li key={r.token} className="text-center">
                  <span className="mx-auto block size-16 border-2 border-ink bg-ink-soft" style={{ borderRadius: Math.min(r.px, 32) }} />
                  <span className="mt-2 block text-small font-bold">{r.token}</span>
                  <span className="block text-caption text-fg-3">{r.use}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6">
            <h3 className="mb-4 font-bold">Elevation</h3>
            <div className="flex flex-wrap gap-4">
              {[
                ["hair", "shadow-hair", "Pressed controls"],
                ["float", "shadow-float", "Toasts, popovers, sticky bars"],
                ["modal", "shadow-modal", "Dialogs and sheets"],
              ].map(([n, c, u]) => (
                <div key={n} className={`w-36 rounded-md bg-surface p-4 ${c}`}>
                  <p className="font-bold">{n}</p>
                  <p className="text-caption text-fg-3">{u}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6">
            <h3 className="mb-4 font-bold">Motion</h3>
            <ul className="space-y-2 text-small">
              {motion.map((m) => (
                <li key={m.token} className="grid grid-cols-[8rem_1fr] gap-2">
                  <span className="font-bold">{m.token}</span>
                  <span className="text-fg-2">
                    {m.value}. {m.use}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-small text-fg-2">All motion switches off with “Reduce motion” or the system setting.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="icons">
        <H2 id="icons">Icons</H2>
        <p className="max-w-[64ch] text-fg-2">
          Lucide icons at 2px stroke (2.4 when active), sized 16, 20 or 24. Icons always sit next to a text label or carry an
          accessible name. Streaks use a filled flame, XP a highlighter, and quills a feather.
        </p>
      </section>
    </>
  );
}

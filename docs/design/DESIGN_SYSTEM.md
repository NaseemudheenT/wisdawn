# Proverba design system

The living version is at `/design` (foundations), `/design/components` (every component, live) and `/design/screens`
(the inventory). This document is the written specification.

## Identity

Proverba looks like a learner's desk. Blue-black **ink** for words and actions, a yellow **highlighter** for whatever
you are learning right now, **mint** for "got it", and a teacher's **red pen** for corrections. It should feel like a
premium international product: professional enough for work, lively enough to open every day, never childish.

**Logo:** a lowercase *p* whose bowl is a speech bubble, on an ink tile, underlined by a highlighter stroke (speaking,
writing and learning in one mark). Wordmark: "proverba", lowercase, Bricolage Grotesque 750.

## Principles

1. **The highlighter means "learn this".** Yellow marks the letter, sound or word being taught, and XP. It is never decoration.
2. **Shape tells you what you can press.** Pills are buttons. Rounded rectangles are containers. Squircles are lessons and units.
3. **One bold moment per screen.** Home has the big word; the lesson has the sound tile; completion has the highlighter sweep.
4. **Readable before you can read English.** Hyperlegible text, audio next to every new word, nothing conveyed by colour alone.
5. **Encourage, never shame.** No lives, no forced timers for beginners, no guilt notifications. Wrong answers explain and come back.
6. **Shadows only for things that float.** Cards sit on borders; dialogs, toasts and sheets get elevation.

## Colour

All values live in `src/app/globals.css`; `npm run check` verifies the docs and contrast.

| Token | Light | Dark | Use |
|---|---|---|---|
| canvas | #f5f6fb | #0b1030 | Page background |
| surface | #ffffff | #131a40 | Cards, sheets, inputs |
| subtle | #eef0f8 | #1a2250 | Quiet fills, hovers |
| muted | #e3e6f2 | #232c60 | Progress tracks, locked tiles |
| line / line-strong | #dadeec / #b9c0da | #29336a / #3b4689 | Borders |
| fg / fg-2 / fg-3 | #10163f / #454d78 / #5f6790 | #eef0ff / #b8bee4 / #959cc9 | Text, all AA on canvas and surface |
| ink | #2f3bd6 | #8792ff | Primary actions, links, focus ring |
| hl (highlighter) | #ffe14d | #ffe14d | The thing being learned; always dark text on top |
| ok | #087a4e | #43d99b | Correct and complete |
| bad | #c02a3a | #ff7a85 | Incorrect and errors |
| warn / info | #9a5b00 / #1769b0 | #ffc15a / #6cb8ff | Warnings / tips |
| flame | #c94f08 | #ff8c3b | Streaks |
| quill | #6a47f0 | #a690ff | Quills, the reward currency |

**CEFR levels** run teal → blue → violet → magenta (Pre-A1 #0f9f8c to C2 #ad2a7c), so colour hints at progress.
**Skills** each have a categorical colour, always shown with the skill's name.

Contrast (checked by `scripts/check-contrast.mjs`): every text pair meets WCAG 2.2 AA (4.5:1) in both themes; large
text and UI parts meet 3:1.

## Typography

| Role | Typeface | Weights | Notes |
|---|---|---|---|
| Display, headings, big numbers, taught words | Bricolage Grotesque | 600–800 | Characterful; tight tracking at large sizes |
| Text and interface | Atkinson Hyperlegible Next | 400–700 | Distinct I, l, 1, O, 0 for alphabet learners |
| IPA | Atkinson, then Noto Sans / system fallbacks | — | `.ipa` class |

Scale (major third, 16px base): hero 61, display 39, h1 31, h2 25, h3 20, lead 18, body 16, small 14, caption 12.
Sentence case everywhere. Body lines under 80 characters. No all-caps labels.

## Spacing, radius, elevation, motion

- **Spacing:** 4px base: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- **Radius:** xs 6 (keys, checkboxes), sm 10 (word tiles), md 14 (inputs, answer tiles), lg 20 (cards), xl 28 (hero cards, dialogs), full (buttons, pills). Lesson tiles use a 34% squircle.
- **Elevation:** hair (pressed controls), float (toasts, popovers, sticky bars), modal (dialogs). Cards have none.
- **Motion:** 120ms hover/press, 200ms toggles, 360ms sheets and feedback; standard ease `cubic-bezier(.2,.8,.2,1)`, pop ease for small celebrations. One orchestrated moment: the completion highlighter sweep. Everything respects Reduce motion.

## Icons

Lucide, 2px stroke (2.4 when active), at 16, 20 or 24px. Every icon has a text label or an accessible name. Streak =
filled flame, XP = highlighter, quills = feather.

## Components

Implemented in `src/components/ui` and shown live at `/design/components`:

| Component | File | States covered |
|---|---|---|
| Button, ButtonLink, IconButton | `button.tsx` | 7 variants, 3 sizes, loading, disabled, with icons |
| Field, Input, PasswordInput, Textarea, Select | `fields.tsx` | Hint, error (linked for screen readers), disabled, icon |
| Checkbox, Switch, ChoiceCard, Segmented, Tabs | `fields.tsx` | Checked, unchecked, disabled, keyboard arrows for tabs |
| Card, CardHeader, PageHeader, SectionTitle, RowLink | `primitives.tsx` | Interactive and static |
| Badge, LevelBadge, SkillTag | `primitives.tsx` | 9 tones, 7 levels, 8 skills |
| ProgressBar, ProgressRing, Stat | `primitives.tsx` | With accessible value and label |
| Avatar, Mark (highlighter), MarkedWord, Kbd, Divider | `primitives.tsx` | Ring, animated sweep |
| Dialog (bottom sheet on phones), Toast, Tip | `overlays.tsx` | Native `<dialog>`, polite live region |
| EmptyState, ErrorState, LockedState, Skeletons | `states.tsx` | List, grid, dashboard, detail, form, table |
| LessonTile, LessonRow, UnitSpine, UnitNumber | `learn/path.tsx` | Done, current, open, locked, mastery, exam |
| Lesson player and 9 exercise views | `lesson/player.tsx` | Answering, correct, incorrect, explanation, retry, complete |
| App shell: sidebar, top bar, bottom nav, right rail | `shell/` | Active states, More sheet |

## Navigation

Five primary destinations in the same order everywhere: **Home, Learn, Practice, Speak, Profile**. Everything else is
grouped as Study, Library, Compete and Account: in the desktop sidebar, and in the "More" sheet on phones. See
`NAVIGATION_MAP.md`.

## Writing

Plain verbs, sentence case, no filler. Buttons say what happens ("Create account", "Start review"). Errors say what went
wrong and how to fix it, without apologising. Empty screens invite the next action. Never shame a learner.

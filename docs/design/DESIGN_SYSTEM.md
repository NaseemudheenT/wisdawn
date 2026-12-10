# Proverba design system

The living version is at `/design` (foundations), `/design/components` (every component, live) and `/design/screens`
(the inventory). This document is the written specification.

## Identity

Visual direction set by the product owner's reference image (December 2026): a **deep-space night** over a city of
words. Navy-black canvas with violet and blue nebula glow and a star field; translucent **glass panels** with a softly
lit edge; **violet-to-blue gradients** for every action; **gold** for rewards, crowns, XP and the thing being learned;
glossy colourful icon tiles; original illustrations (night city with clock tower and Ferris wheel, story scenes,
trophy, treasure chest, crown, tutor robot, generated avatars). Premium and international, fun but never childish.
Dark is the default theme; a light lavender theme is available in Settings.

**Logo:** the emblem is an open book whose pages lift like wings, under a gold guiding star. Wordmark "Proverba" in
Poppins 700 with a white-to-lavender gradient. App icon: the emblem on a deep tile with a lit edge.

## Principles

1. **Gold means "learn this" or "you earned this".** Sound being taught, XP, crowns, current level. Never decoration.
2. **Glass for content, glow for action.** Panels are translucent; only buttons, the active tab and key banners glow.
3. **Shape tells you what you can press.** Pills are buttons and tabs. Rounded rectangles are containers. Squircles are icon tiles and lessons.
4. **One hero moment per screen.** Home has the city hero and Continue banner; the lesson has the answer; completion has the trophy.
5. **Readable before you can read English.** Hyperlegible body text, audio next to every new word, nothing conveyed by colour alone.
6. **Encourage, never shame.** No lives, no forced timers for beginners, no guilt notifications.

## Colour

All values live in `src/app/globals.css`; `npm run check` verifies docs and contrast.

| Token | Dark (default) | Light | Use |
|---|---|---|---|
| canvas | #070920 + nebula gradients + stars | #f3f2fb + soft glow | Page background |
| surface (glass) | rgb(26 27 78 / 0.5) + blur | rgb(255 255 255 / 0.82) | Cards and panels (`glass` utility) |
| elevated | #15173f | #ffffff | Dialogs, toasts, popovers |
| line | rgb(150 134 255 / 0.2) | #dcdaf0 | Glowing glass borders |
| fg / fg-2 / fg-3 | #f5f4ff / #c3bfee / #9c98d2 | #14123d / #48457a / #5f5c90 | Text |
| brand (gradient) | #7a4bff → #5f4ff4 → #3c6cf2 | #7146ff → #3b6df0 | Primary buttons, active nav, banners (`bg-brand`) |
| ink | #a99bff | #4b3ae0 | Links, icons, focus ring |
| cyan (gradient) | #36c6ff → #5b86ff | same | Resume and secondary highlights (`bg-cyan`) |
| gold (gradient) | #ffd65a → #ffa62b | same | XP, rewards, crowns, current level (`bg-gold`) |
| ok / bad / warn / info | #45e3a2 / #ff7d93 / #ffc15a / #6cc8ff | #087a4e / #c02a3a / #9a5b00 / #1769b0 | Feedback |
| flame / quill | #ff9a4a / #c4a8ff | #c94f08 / #6a47f0 | Streaks / quills |

CEFR levels run teal → blue → violet → pink (Pre-A1 #3fe0c5 to C2 #ff7fc8 in dark). Skills each have a categorical
colour, always shown with the skill's name. Contrast: every solid text pair meets WCAG 2.2 AA in both themes, including
white on both ends of the brand gradient.

## Typography

| Role | Typeface | Weights |
|---|---|---|
| Display, headings, numbers | Poppins | 500–800 |
| Text and interface | Atkinson Hyperlegible Next | 400–700 |
| IPA | Atkinson, then Noto Sans / system fallbacks | — |

Scale (major third, 16px base): hero 61, display 39, h1 31, h2 25, h3 20, lead 18, body 16, small 14, caption 12.
Sentence case. Body lines under 80 characters.

## Spacing, radius, elevation, motion

- **Spacing:** 4px base: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- **Radius:** xs 6 (keys, checkboxes), sm 10 (word tiles), md 14 (inputs, answer tiles), lg 20 (cards), xl 28 (hero cards, dialogs), full (buttons, pills). Lesson tiles use a 34% squircle.
- **Elevation:** glass panels carry a soft drop shadow and an inner top highlight; `glow` (violet light) marks actions; dialogs use the modal shadow.
- **Motion:** 120ms hover/press, 200ms toggles, 360ms sheets and feedback; standard ease `cubic-bezier(.2,.8,.2,1)`, pop ease for small celebrations. One orchestrated moment: the completion highlighter sweep. Everything respects Reduce motion.

## Icons

Lucide line icons (2px stroke) inside **GlowIcon** tiles: a squircle with a two-stop gradient, top gloss and coloured
glow, as in the reference's colourful icon grid. Plain line icons appear in navigation and inline. Every icon has a text
label or an accessible name. Streak = flame, XP = highlighter, quills = feather.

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

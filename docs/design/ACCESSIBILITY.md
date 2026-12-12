# Accessibility checklist (target: WCAG 2.2 AA)

Status key: ✅ done in Phase 01 · 🔶 partly done · ⏳ planned (phase)

| Area | Requirement | Status |
|---|---|---|
| Contrast | Text pairs ≥ 4.5:1, large text and UI ≥ 3:1, in both themes (`node scripts/check-contrast.mjs`) | ✅ |
| Colour | Status never shown by colour alone (icons, text and fills for lesson states, feedback, levels) | ✅ |
| Keyboard | All controls are native buttons/links/inputs; visible focus ring on everything | ✅ |
| Keyboard | Lessons: Enter checks and continues; number keys pick answers; tabs use arrow keys | ✅ |
| Skip link | "Skip to content" on every page | ✅ |
| Landmarks | header, nav (labelled), main, aside on every layout | ✅ |
| Headings | One h1 per page; sections use h2/h3 in order | ✅ |
| Forms | Visible labels; hints and errors linked with aria-describedby; aria-invalid on errors | ✅ |
| Forms | Password show/hide button with state; one-time-code autocomplete | ✅ |
| Dialogs | Native `<dialog>`: focus trapped, Escape closes, labelled title | ✅ |
| Live regions | Lesson feedback announced; toasts polite; recording state announced | ✅ |
| Progress | Bars and rings expose role, label and values | ✅ |
| Images | Decorative art is aria-hidden; avatars have names; story art described by title | ✅ |
| Language | `lang="en"`; translation source text marked `lang="hi"` | ✅ |
| Motion | Respects prefers-reduced-motion; Reduce motion setting in app | 🔶 setting UI done, persisting in Phase 02 |
| Text size | Larger text option in Settings (rem-based type) | 🔶 applies per session until Phase 02 saves it |
| Audio | Every listening task has "Can't listen now"; every speaking task "Can't speak now"; no penalty | ✅ |
| Audio | Captions/transcripts for stories and conversations | 🔶 story text shown; transcripts for media in Phase 11 |
| Timing | No time limits in lessons; challenge timers optional and off by default | ✅ |
| Screen readers | Manual pass with VoiceOver (iOS/macOS) and TalkBack/NVDA | ⏳ Phase 10 |
| Automated audit | axe-core run across all routes in CI | ⏳ Phase 10 |
| Zoom | Usable at 200% zoom and 320px width | 🔶 layouts reflow; full audit in Phase 10 |

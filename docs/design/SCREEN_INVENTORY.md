# Screen inventory

Generated from `src/data/screens.ts`. Do not edit by hand; run `npm run docs:inventory`.

**83 screens** in 11 areas. Every screen is implemented in the Phase 01 build with sample data. Append `?state=loading`, `?state=empty`, `?state=error` or `?state=locked` to any route to see that state, or use the Preview control.

- [A. Authentication](#a-authentication)
- [B. Onboarding](#b-onboarding)
- [C. Main dashboard](#c-main-dashboard)
- [D. Learning path](#d-learning-path)
- [E. Lesson interface](#e-lesson-interface)
- [F. Learning laboratories](#f-learning-laboratories)
- [G. Additional learning](#g-additional-learning)
- [H. Gamification](#h-gamification)
- [I. User account](#i-user-account)
- [J. Administration](#j-administration)
- [K. Design system](#k-design-system)

## A. Authentication

### Welcome

| | |
|---|---|
| Route | `/` |
| Purpose | Explain the product in one screen and send people to sign up or log in. |
| Layout | Marketing header; hero with headline and a CEFR ladder of sentences; how it works; eight pillars; skill-report band; closing call to action; footer |
| Components | Logo, theme toggle, buttons, level ladder, skill bars |
| Buttons and actions | Get started, Log in, I already have an account |
| Empty state | Not applicable |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: stacked hero, ladder below. Desktop: two-column hero |
| Navigates to | /signup, /login, /settings/privacy, /design |

### Sign up

| | |
|---|---|
| Route | `/signup` |
| Purpose | Create an account with email or a provider. |
| Layout | Auth split layout; heading; provider buttons; divider; form |
| Components | Provider buttons, name, email, password with show/hide, live password checklist, terms checkbox |
| Buttons and actions | Continue with Google, Continue with Apple, Create account, Log in |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Field-level errors linked to inputs; provider buttons explain they connect in Phase 02 |
| Success state | Moves to email verification |
| Locked state | Not applicable |
| Responsive | Phone and tablet: form only, logo on top. Desktop: form left, ink panel with a letter and its sounds on the right |
| Navigates to | /verify-email, /login |

### Log in

| | |
|---|---|
| Route | `/login` |
| Purpose | Return to an existing account. |
| Layout | Auth split layout; heading; providers; form |
| Components | Email, password, forgot link |
| Buttons and actions | Log in, Forgot password?, Create an account |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Alert above the form without revealing which field was wrong |
| Success state | Opens Home |
| Locked state | Not applicable |
| Responsive | Phone and tablet: form only, logo on top. Desktop: form left, ink panel with a letter and its sounds on the right |
| Navigates to | /home, /forgot-password, /signup |

### Password recovery

| | |
|---|---|
| Route | `/forgot-password` |
| Purpose | Send a reset link. |
| Layout | Auth split layout; single email field |
| Components | Email field, confirmation panel |
| Buttons and actions | Send reset link, Use a different email, Back to log in |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Invalid email message |
| Success state | Check your inbox panel that never confirms whether an account exists |
| Locked state | Not applicable |
| Responsive | Phone and tablet: form only, logo on top. Desktop: form left, ink panel with a letter and its sounds on the right |
| Navigates to | /login |

### Email verification

| | |
|---|---|
| Route | `/verify-email` |
| Purpose | Confirm the email address with a 6-digit code. |
| Layout | Auth split layout; six code boxes |
| Components | One-time-code inputs with paste support, resend with countdown |
| Buttons and actions | Verify email, resend code |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Enter all 6 digits |
| Success state | Opens profile creation |
| Locked state | Not applicable |
| Responsive | Phone and tablet: form only, logo on top. Desktop: form left, ink panel with a letter and its sounds on the right |
| Navigates to | /create-profile |

### Profile creation

| | |
|---|---|
| Route | `/create-profile` |
| Purpose | Choose display name, username and avatar. |
| Layout | Auth split layout; avatar picker; two fields |
| Components | Avatar radio group, display name, username with rules |
| Buttons and actions | Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Username rule shown inline |
| Success state | Starts onboarding |
| Locked state | Not applicable |
| Responsive | Phone and tablet: form only, logo on top. Desktop: form left, ink panel with a letter and its sounds on the right |
| Navigates to | /onboarding/goals |

## B. Onboarding

### Learning goals

| | |
|---|---|
| Route | `/onboarding/goals` |
| Purpose | Learn why the person is studying, to choose real-world practice. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Six multi-select goal cards |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

### English proficiency selection

| | |
|---|---|
| Route | `/onboarding/level` |
| Purpose | Self-reported starting point that routes to the beginner path or the placement test. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Four single-select cards; link to placement test |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

### Absolute beginner selection

| | |
|---|---|
| Route | `/onboarding/beginner` |
| Purpose | Reassure complete beginners and check letter recognition. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Tappable letters with audio, recognition choice, what Pre-A1 covers, explanation-language select |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

### Placement assessment

| | |
|---|---|
| Route | `/onboarding/placement` |
| Purpose | Find the right starting unit with an adaptive test. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Question, answer cards including “I don't know”, result card with suggested start |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

### Daily learning target

| | |
|---|---|
| Route | `/onboarding/daily-goal` |
| Purpose | Set a realistic daily XP goal. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Four goal cards with minutes and XP |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

### Reminder configuration

| | |
|---|---|
| Route | `/onboarding/reminders` |
| Purpose | Choose reminder time and days, and allow notifications. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Time select, day toggles, review and streak switches, permission prompt |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

### Personal learning preferences

| | |
|---|---|
| Route | `/onboarding/preferences` |
| Purpose | Accent, spelling, sound, motion and speaking preferences. |
| Layout | Focus layout: back button, 7-segment progress, title, content, fixed Continue bar |
| Components | Selects and switches |
| Buttons and actions | Back, Continue |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Continue stays disabled until a valid choice is made |
| Success state | Moves to the next step; last step opens Home |
| Locked state | Not applicable |
| Responsive | Single centred column (max 672px) on every size |
| Navigates to | Next onboarding step or /home |

## C. Main dashboard

### Home dashboard

| | |
|---|---|
| Route | `/home` |
| Purpose | Answer “what should I do now?” and show progress at a glance. |
| Layout | Greeting; continue-learning hero with the sound being taught; today strip (below 1280px); today's plan; review reminder; level and skills; recommendations. Right rail on desktop: stats, daily goal and week, quests, league |
| Components | Hero card, highlighter marks, progress bar and ring, numbered daily plan, skill bars, recommendation cards |
| Buttons and actions | Continue lesson, Review now, plan steps, Full report, recommendations |
| Empty state | New learner: “Your course starts here” with Start lesson 1 |
| Loading state | Skeleton hero, stat row and panels |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Completed plan steps are ticked |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/…, /review, /profile/stats, /quests, /leagues, labs, stories, speak |

## D. Learning path

### Learning path

| | |
|---|---|
| Route | `/learn` |
| Purpose | Show the current level as units, chapters and lessons with their status. |
| Layout | Level header with progress; unit cards; current unit expanded as a vertical spine of lessons; placement test prompt |
| Components | Level badge, unit number tiles, lesson tiles (done, current, open, locked, mastery, exam), milestone reward |
| Buttons and actions | Start (current lesson), any open lesson, Unit details, Review lessons, Take the placement test |
| Empty state | No course: choose a starting point |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Level locked with requirement and placement test |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/…, /learn/unit/…, /learn/levels, /onboarding/placement |

### All levels (Pre-A1 to C2)

| | |
|---|---|
| Route | `/learn/levels` |
| Purpose | Show the full CEFR journey and outcomes for each level. |
| Layout | Ladder of seven level cards with code, outcomes, status and progress |
| Components | Level code type, outcome lists, badges, progress |
| Buttons and actions | Continue, Test out of Pre-A1 |
| Empty state | Not applicable |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Future levels show a Locked badge and requirement |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /learn, /onboarding/placement |

### Unit detail

| | |
|---|---|
| Route | `/learn/unit/pre-a1-u2` |
| Purpose | Everything in one unit: coverage, lessons, exam and milestone. |
| Layout | Unit header; three stats; coverage chips; lesson spine; exam card |
| Components | Stats, chips, lesson spine, locked state |
| Buttons and actions | Start lesson, About the exam |
| Empty state | Not applicable |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Locked units show contents with “Pass the Unit N exam” |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/…, /learn/unit/…/exam |

### Unit examination

| | |
|---|---|
| Route | `/learn/unit/pre-a1-u1/exam` |
| Purpose | Explain exam rules, show results, and gate the exam until the unit is finished. |
| Layout | Header; result card (if passed) or locked card; how it works; what happens if you don't pass; actions |
| Components | Per-section scores, rules list, retake policy |
| Buttons and actions | Start exam / Retake exam, Review this unit first |
| Empty state | Not applicable |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Passed with per-skill scores |
| Locked state | “Finish the unit first” with lessons left |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/…, /review |

### Locked lesson

| | |
|---|---|
| Route | `/lesson/l17` |
| Purpose | Explain why a lesson can't be opened yet. |
| Layout | Centred locked state |
| Components | Locked state with requirement |
| Buttons and actions | Go to your current lesson |
| Empty state | Not applicable |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | This screen is the locked state |
| Responsive | Centred column on all sizes |
| Navigates to | /lesson/short-vowels-a-e |

## E. Lesson interface

### Teaching screen

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Introduce a sound or rule with examples before any question. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Sound tile with IPA, examples with highlighted letters and audio, tip |
| Buttons and actions | Play example, Got it |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Multiple choice

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Pick one answer; number keys 1–3 work. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Answer tiles with keyboard hints |
| Buttons and actions | Select, Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Listening

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Hear a word and choose what was said. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Large play button, slow play, answer tiles |
| Buttons and actions | Play, Play slowly, Can't listen now, Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Word selection

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Select every correct option. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Multi-select tiles |
| Buttons and actions | Select, Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Spelling

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Type the word you hear. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Play and slow play, letter-spaced input |
| Buttons and actions | Play, Can't listen now, Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Fill in the blanks

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Complete a sentence from options. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Sentence with blank slot, option tiles |
| Buttons and actions | Select, Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Word arrangement

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Build a sentence from word tiles. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Answer line, word bank with used-state |
| Buttons and actions | Add word, remove word, Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Translation

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Write a sentence in English from the support language. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Source panel (lang attribute set), textarea; accepts listed variants |
| Buttons and actions | Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Speaking

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Say a phrase; checked with browser speech recognition where available. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Hear-it-first, record button with live state, transcript, fallback self-check |
| Buttons and actions | Record, Stop, Can't speak now |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Writing

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Write an original sentence checked against transparent rules. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Target words, textarea, rule checklist |
| Buttons and actions | Check |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Correct-answer feedback

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Confirm success briefly. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Mint panel, verdict, optional “Why is this right?” |
| Buttons and actions | Continue, Why is this right? |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Incorrect-answer feedback

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Show the right answer and why, add to review, retry later. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Red-pen panel, correct answer, explanation, review note, shake on wrong tile |
| Buttons and actions | Continue |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Explanation screen

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Explain the rule behind an answer. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Expandable explanation inside the feedback panel |
| Buttons and actions | Why is this right? |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

### Lesson completion

| | |
|---|---|
| Route | `/lesson/short-vowels-a-e` |
| Purpose | Celebrate once and show real results. |
| Layout | Focus mode: close, progress bar and step count on top; exercise in a centred column; check bar or feedback panel fixed at the bottom |
| Components | Highlighter sweep, XP, accuracy, time, daily goal ring, XP rule |
| Buttons and actions | Continue, Review mistakes, Practise again |
| Empty state | Not applicable |
| Loading state | Progress bar stays; question area shows skeleton |
| Error state | Audio or speech unavailable: skip without penalty or use the text alternative |
| Success state | Feedback panel; wrong answers return once at the end |
| Locked state | Not applicable |
| Responsive | Same structure on all sizes; content column max 768px; bottom bar respects the phone safe area |
| Navigates to | Next exercise, /learn on finish or leave |

## F. Learning laboratories

### Practice hub

| | |
|---|---|
| Route | `/practice` |
| Purpose | Entry point to the nine skill labs and fourteen games. |
| Layout | Due-items banner; labs grid; games list; note on timers |
| Components | Lab cards with skill colour and due count, game rows |
| Buttons and actions | Start mixed review, open a lab, open a game |
| Empty state | Practice opens after your first lesson |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /practice/…, /review, /challenges |

### Vocabulary Lab

| | |
|---|---|
| Route | `/practice/vocabulary` |
| Purpose | Train vocabulary with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Grammar Lab

| | |
|---|---|
| Route | `/practice/grammar` |
| Purpose | Train grammar with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Reading Lab

| | |
|---|---|
| Route | `/practice/reading` |
| Purpose | Train reading with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Listening Lab

| | |
|---|---|
| Route | `/practice/listening` |
| Purpose | Train listening with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Speaking Lab

| | |
|---|---|
| Route | `/practice/speaking` |
| Purpose | Train speaking with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Pronunciation Lab

| | |
|---|---|
| Route | `/practice/pronunciation` |
| Purpose | Train pronunciation with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Spelling Lab

| | |
|---|---|
| Route | `/practice/spelling` |
| Purpose | Train spelling with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Writing Lab

| | |
|---|---|
| Route | `/practice/writing` |
| Purpose | Train writing with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Conversation Lab

| | |
|---|---|
| Route | `/practice/conversation` |
| Purpose | Train conversation with targeted activities and see the skill's score. |
| Layout | Header; score ring with trend and evidence; activity list; related mistakes |
| Components | Progress ring, activity rows, mistake cards |
| Buttons and actions | Practise due items / Start a session, any activity |
| Empty state | Nothing to practise yet: fills up as you meet material |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Speak hub

| | |
|---|---|
| Route | `/speak` |
| Purpose | Entry to the AI tutor, conversation scenarios and sound practice. |
| Layout | Tutor banner; scenarios by band; sound pairs; stats and recording privacy note |
| Components | Scenario rows with level, sound cards |
| Buttons and actions | Ask the tutor, open scenario, open sound practice |
| Empty state | Not applicable |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /speak/tutor, /speak/conversation/…, /practice/pronunciation, /settings/privacy |

### AI tutor

| | |
|---|---|
| Route | `/speak/tutor` |
| Purpose | Ask grammar and vocabulary questions and get corrections. |
| Layout | Chat thread; suggestion chips; composer with mic and send |
| Components | Message bubbles, correction strip, playable examples |
| Buttons and actions | Send, suggestion chips, mic, play example |
| Empty state | Ask your first question |
| Loading state | Skeleton rows matching the list |
| Error state | Tutor unavailable: other features keep working |
| Success state | Phase 01 says clearly that the tutor is not connected yet |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /speak |

### Conversation simulator

| | |
|---|---|
| Route | `/speak/conversation/introduce-yourself` |
| Purpose | Practise a real situation by voice or text. |
| Layout | Chat with goals panel; hint chips; mic and text reply; example report dialog |
| Components | Bubbles, goal checklist, structured speaking report |
| Buttons and actions | Speak, Send, hints, See an example report |
| Empty state | Not applicable |
| Loading state | Skeleton rows matching the list |
| Error state | Speech service unavailable: switch to typing |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /speak |

## G. Additional learning

### Stories

| | |
|---|---|
| Route | `/stories` |
| Purpose | Browse graded stories. |
| Layout | App shell with page header and content column |
| Components | Story cards with level, time and word count |
| Buttons and actions | Read |
| Empty state | No stories at your level yet |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /stories/… |

### Story reader

| | |
|---|---|
| Route | `/stories/bens-first-day` |
| Purpose | Read with audio, glossary and comprehension questions. |
| Layout | Reading column (max 64ch) with per-paragraph play; glossary aside; questions |
| Components | Glossary pop-overs, audio buttons, question chips |
| Buttons and actions | Listen, play paragraph, tap word, Check answers, Try again |
| Empty state | Story still being written (Phase 04) |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Score shown after checking |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /stories |

### Real-world situations

| | |
|---|---|
| Route | `/situations` |
| Purpose | Seventeen practical modules from home to international business. |
| Layout | App shell with page header and content column |
| Components | Situation cards with level range and mission count |
| Buttons and actions | Open situation |
| Empty state | Not applicable |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /speak |

### Daily challenges

| | |
|---|---|
| Route | `/challenges` |
| Purpose | Today's challenge and all challenge modes. |
| Layout | App shell with page header and content column |
| Components | Daily challenge card, mode rows |
| Buttons and actions | Start challenge |
| Empty state | Not applicable |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Mixed-skill exam opens at A1 |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Revision centre

| | |
|---|---|
| Route | `/review` |
| Purpose | What's due, what's coming, and what to re-check. |
| Layout | App shell with page header and content column |
| Components | Due count, 7-day schedule chart, re-check rows |
| Buttons and actions | Start review, re-check topics, Mistake notebook, Flashcards |
| Empty state | Nothing to review today |
| Loading state | Skeleton hero, stat row and panels |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/…, /mistakes, /flashcards |

### Mistake notebook

| | |
|---|---|
| Route | `/mistakes` |
| Purpose | Every wrong answer with the right one and why. |
| Layout | App shell with page header and content column |
| Components | Skill tabs, mistake cards |
| Buttons and actions | Practise these, filter by skill |
| Empty state | No mistakes to fix |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Dictionary

| | |
|---|---|
| Route | `/dictionary` |
| Purpose | Look up meaning, pronunciation, forms and examples. |
| Layout | App shell with page header and content column |
| Components | Search with suggestions, entry with UK/US audio, senses, family, collocations, confusing words |
| Buttons and actions | Search, play UK/US, Save |
| Empty state | No results guidance |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Flashcards

| | |
|---|---|
| Route | `/flashcards` |
| Purpose | Quick recall with spaced-repetition ratings. |
| Layout | App shell with page header and content column |
| Components | Deck cards, flip card, Again/Hard/Good/Easy |
| Buttons and actions | Show meaning, rate |
| Empty state | No cards yet |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Deck finished summary |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Grammar reference library

| | |
|---|---|
| Route | `/grammar` |
| Purpose | Every grammar topic by group and level. |
| Layout | App shell with page header and content column |
| Components | Grouped topic rows with level and status |
| Buttons and actions | Open topic |
| Empty state | Not applicable |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /grammar/… |

### Grammar topic

| | |
|---|---|
| Route | `/grammar/present-simple` |
| Purpose | Full explanation with uses, form, spelling, mistakes and practice. |
| Layout | App shell with page header and content column |
| Components | Prerequisites, use cards, form table, spelling rules, mistake pairs |
| Buttons and actions | Practise this rule |
| Empty state | Topic being written (Phase 04) |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /lesson/… |

### Vocabulary notebook

| | |
|---|---|
| Route | `/notebook` |
| Purpose | Saved words, rules and personal notes. |
| Layout | App shell with page header and content column |
| Components | Tabs, word rows with strength meter, rule cards, notes editor |
| Buttons and actions | Play word, add note, delete note |
| Empty state | Notebook empty |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

## H. Gamification

### Missions and quests

| | |
|---|---|
| Route | `/quests` |
| Purpose | Daily and weekly missions with rewards. |
| Layout | App shell with page header and content column |
| Components | Mission rows with progress and quill reward |
| Buttons and actions | — |
| Empty state | New quests at midnight |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Completed missions turn mint |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### XP and streaks

| | |
|---|---|
| Route | `/profile/stats` |
| Purpose | Weekly XP and the streak calendar (see Learning statistics). |
| Layout | App shell with page header and content column |
| Components | XP bars, streak calendar with freezes |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton hero, stat row and panels |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Achievements

| | |
|---|---|
| Route | `/achievements` |
| Purpose | Earned and upcoming achievements by category. |
| Layout | App shell with page header and content column |
| Components | Achievement cards with criteria, progress and reward |
| Buttons and actions | — |
| Empty state | First achievement is one lesson away |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Rewards

| | |
|---|---|
| Route | `/rewards` |
| Purpose | Spend quills on streak freezes and cosmetics. |
| Layout | App shell with page header and content column |
| Components | Filter, reward cards, confirm dialog, balance |
| Buttons and actions | Get it, Spend quills |
| Empty state | Not applicable |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Toast and Owned state |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Leagues and leaderboard

| | |
|---|---|
| Route | `/leagues` |
| Purpose | Weekly ranking with promotion and demotion zones. |
| Layout | App shell with page header and content column |
| Components | Tier strip, ranked rows, zone notes, privacy link |
| Buttons and actions | Leave leagues |
| Empty state | Not applicable |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Leagues open after the first lesson |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /settings/privacy |

### Friends and challenge invitations

| | |
|---|---|
| Route | `/friends` |
| Purpose | Study with friends and accept challenges. |
| Layout | App shell with page header and content column |
| Components | Invite dialog, invitation cards, friend rows |
| Buttons and actions | Invite a friend, Accept, Decline |
| Empty state | Learning is easier together |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Certificates

| | |
|---|---|
| Route | `/certificates` |
| Purpose | Level certificates and what they certify. |
| Layout | App shell with page header and content column |
| Components | Certificate rows with requirement, sample certificate |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton cards in the same grid |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Future levels locked |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

## I. User account

### Profile

| | |
|---|---|
| Route | `/profile` |
| Purpose | Who you are and headline progress. |
| Layout | App shell with page header and content column |
| Components | Avatar, stats, earned achievements, links |
| Buttons and actions | Edit profile |
| Empty state | Not applicable |
| Loading state | Skeleton hero, stat row and panels |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | /settings, /profile/stats, /profile/history, /certificates, /achievements |

### Learning statistics

| | |
|---|---|
| Route | `/profile/stats` |
| Purpose | Per-skill scores, accuracy, time and streak. |
| Layout | App shell with page header and content column |
| Components | Skill bars with trend, stat tiles, weekly chart, calendar |
| Buttons and actions | — |
| Empty state | Statistics appear after a few lessons |
| Loading state | Skeleton hero, stat row and panels |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Course history

| | |
|---|---|
| Route | `/profile/history` |
| Purpose | Every finished activity with result and XP. |
| Layout | App shell with page header and content column |
| Components | Accessible data table |
| Buttons and actions | — |
| Empty state | No history yet |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Settings

| | |
|---|---|
| Route | `/settings` |
| Purpose | Account, learning, appearance and data. |
| Layout | App shell with page header and content column |
| Components | Links to sub-settings, account fields, learning selects and switches, theme and text size, data and deletion |
| Buttons and actions | Save changes, Change password, Download my data, Log out, Delete account |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Notification settings

| | |
|---|---|
| Route | `/settings/notifications` |
| Purpose | Choose which reminders arrive and when. |
| Layout | App shell with page header and content column |
| Components | Selects and switches; security alerts always on |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Notifications inbox

| | |
|---|---|
| Route | `/notifications` |
| Purpose | Recent reminders, achievements and security notices. |
| Layout | App shell with page header and content column |
| Components | Notification rows with unread state |
| Buttons and actions | Mark all as read, Settings |
| Empty state | No notifications |
| Loading state | Skeleton rows matching the list |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Privacy

| | |
|---|---|
| Route | `/settings/privacy` |
| Purpose | Visibility, leagues, recordings and data. |
| Layout | App shell with page header and content column |
| Components | Visibility select, switches, recordings control with delete dialog, data and deletion |
| Buttons and actions | Delete all recordings, Leave leagues, Download my data, Delete account |
| Empty state | Not applicable |
| Loading state | Skeleton fields and button |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

### Subscription management

| | |
|---|---|
| Route | `/settings/subscription` |
| Purpose | Current plan, what Plus adds, billing history. |
| Layout | App shell with page header and content column |
| Components | Plan cards, billing empty state |
| Buttons and actions | — |
| Empty state | No payments yet |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: single column, top bar and bottom tabs. Tablet: wider column. Desktop: sidebar, content column, right rail from 1280px |
| Navigates to | — |

## J. Administration

### Admin dashboard

| | |
|---|---|
| Route | `/admin` |
| Purpose | KPIs, active learners, system health and content quality. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### Curriculum management

| | |
|---|---|
| Route | `/admin/curriculum` |
| Purpose | Levels and units with order, prerequisites and status. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### Lesson management

| | |
|---|---|
| Route | `/admin/lessons` |
| Purpose | Lessons through the review workflow with versions. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### Assessment management

| | |
|---|---|
| Route | `/admin/assessments` |
| Purpose | Question banks, pass marks and question-quality review. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### Content management

| | |
|---|---|
| Route | `/admin/content` |
| Purpose | Media and content with licence and alt text. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### User management

| | |
|---|---|
| Route | `/admin/users` |
| Purpose | Search learners with masked personal data. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### Analytics

| | |
|---|---|
| Route | `/admin/analytics` |
| Purpose | Difficult topics, wrong answers, abandonment and retention. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

### Reports

| | |
|---|---|
| Route | `/admin/reports` |
| Purpose | Learner content reports and support requests. |
| Layout | Admin shell: sidebar (top scroller on phones), sample-data notice, header, tables and panels |
| Components | Data tables, status pills, KPI cards, charts |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Phone: horizontal admin nav and scrollable tables. Desktop: fixed sidebar |
| Navigates to | — |

## K. Design system

### Design system overview

| | |
|---|---|
| Route | `/design` |
| Purpose | Tokens, colour, type, spacing, radius, motion and principles. |
| Layout | Design header with tabs; documentation sections |
| Components | Page header, cards |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Single column; swatch grids reflow |
| Navigates to | — |

### Component library

| | |
|---|---|
| Route | `/design/components` |
| Purpose | Every component in every state, live. |
| Layout | Design header; component sections |
| Components | Page header, cards |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton title, text lines and panel |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Single column; demos wrap |
| Navigates to | — |

### Screen inventory

| | |
|---|---|
| Route | `/design/screens` |
| Purpose | This list, with links to each screen and its states. |
| Layout | Design header; grouped tables |
| Components | Page header, cards |
| Buttons and actions | — |
| Empty state | Not applicable |
| Loading state | Skeleton header and rows |
| Error state | Inline error card with plain reason and Try again; cached content stays visible offline |
| Success state | Not applicable |
| Locked state | Not applicable |
| Responsive | Tables scroll horizontally on phones |
| Navigates to | — |

# User journeys

## 1. Absolute beginner, first session

```mermaid
journey
  title Someone who can't read the English alphabet yet
  section Arrive
    Watches the logo and name arrive, taps Start: 5: Learner
    Chooses "Starting from zero" on the one-page setup: 5: Learner
  section Reassure
    Picks goals and a 5-minute daily time: 5: Learner
  section First lesson
    Teaching screen with audio for each word: 5: Learner
    Answers listening and choice questions: 4: Learner
    Gets one wrong, sees why, retries at the end: 4: Learner
    Congratulations screen with real accuracy and XP: 5: Learner
```

## 2. Returning learner, daily loop

```mermaid
flowchart LR
  A[Home] --> B[Continue learning: Resume]
  B --> C[Lesson with teaching + questions]
  C --> D[Congratulations, daily goal ring]
  D --> E[Review 12 due words]
  E --> F[Mission progress updates]
  F --> G[Leaderboard position]
  G --> A
```

The daily plan on Home follows the Phase 03 learning cycle: new lesson → small test → listening or speaking →
vocabulary review → daily mission → progress summary.

## 3. Learner who already knows some English

Start → setup → "Simple conversations" → optional placement test (with "I don't know") → suggested start
(e.g. A1, Unit 4) → Home. Earlier units stay open.

## 4. Speaking practice

Speak → choose scenario (e.g. Introduce yourself) → read goals → reply by voice or text using hint chips → structured
speaking report (what came across, grammar, vocabulary, pronunciation notes, a more natural version, what to practise next).

## 5. Admin publishes a lesson (Phase 09)

Admin → Lessons → New lesson (Draft) → Editorial review → Educational review → Approved → Published → monitored in
Analytics (error rates, abandonment) → learner reports arrive in Reports → revision creates a new version.

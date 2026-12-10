# User journeys

## 1. Absolute beginner, first session

```mermaid
journey
  title Someone who can't read the English alphabet yet
  section Arrive
    Opens Proverba: 5: Learner
    Taps "Find my level first": 4: Learner
    Chooses "I'm starting from zero": 5: Learner
  section Reassure
    Hears letters A–E by tapping them: 5: Learner
    Picks explanation language (e.g. Hindi): 5: Learner
    Sets a 5-minute daily goal and a reminder: 4: Learner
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

Start page → Find my level first → "I can have simple conversations" → placement test (with "I don't know") →
suggested start (e.g. A1, Unit 4) → daily goal → reminders → preferences → Home. Earlier units stay open.

## 4. Speaking practice

Speak → choose scenario (e.g. Introduce yourself) → read goals → reply by voice or text using hint chips → structured
speaking report (what came across, grammar, vocabulary, pronunciation notes, a more natural version, what to practise next).

## 5. Admin publishes a lesson (Phase 09)

Admin → Lessons → New lesson (Draft) → Editorial review → Educational review → Approved → Published → monitored in
Analytics (error rates, abandonment) → learner reports arrive in Reports → revision creates a new version.

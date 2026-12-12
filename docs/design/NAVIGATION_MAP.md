# Navigation map

Five primary destinations appear in the same order on every device: **Home, Learn, Practice, Speak, Profile**.
Phones: bottom tab bar + "More" sheet (top-right grid button). Desktop (≥1024px): sidebar with Home, Learn, Practice,
Speak, Stories, Dictionary, Missions, Leaderboard, Progress, Profile, More, plus the Premium card. Search, streak, XP,
quills, notifications and the avatar sit in the top bar.

```mermaid
flowchart TD
  Start["/ Cinematic start (no sign-in)"] -->|Start, first visit| Setup["/setup: profile, shown once"]
  Start -->|Continue, returning| Home
  Setup -->|Start learning| Home

  subgraph Primary
    Home["/home"]
    Learn["/learn"]
    Practice["/practice"]
    Speak["/speak"]
    Profile["/profile"]
  end

  Home --> Lesson["/lesson/:id"]
  Home --> Mistakes["/mistakes"] & Quests["/quests"] & Stats["/profile/stats"] & Levels["/learn/levels"]
  Learn --> Levels & Unit["/learn/unit/:id"] --> Exam["/learn/unit/:id/exam"]
  Unit --> Lesson
  Exam --> Lesson
  Lesson -->|finish or leave| Learn
  Practice --> Lab["/practice/:lab"] --> Lesson
  Practice --> Session["/practice-session and /practice-session/[skill]"]
  Speak --> Tutor["/speak/tutor"] & Conv["/speak/conversation/:id"]
  Profile --> Stats & History["/profile/history"] & Ach["/achievements"] & Cert["/certificates"] & Shop["/rewards"] & Settings["/settings"]
  Settings --> SN["/settings/notifications"] & SP["/settings/privacy"] & SS["/settings/subscription"]

  subgraph More["More sheet and sidebar"]
    Review
    Mist["/mistakes"]
    Flash["/flashcards"]
    Note["/notebook"]
    Stories["/stories"] --> Story["/stories/:id"]
    Sit["/situations"]
    Gram["/grammar"] --> Topic["/grammar/:topic"]
    Dict["/dictionary"]
    Quests
    Challenges
    Leagues["/leagues"]
    Friends
    Ach
    Rewards["/rewards"]
    Cert
    Notif["/notifications"]
  end

  Admin["/admin (separate shell)"] --> A1["/admin/curriculum"] & A2["/admin/lessons"] & A3["/admin/assessments"] & A4["/admin/content"] & A5["/admin/users"] & A6["/admin/analytics"] & A7["/admin/reports"]
  Design["/design"] --> D1["/design/components"] & D2["/design/screens"]
```

Back navigation: detail pages show a back link in the page header; the lesson's close button asks before leaving;
setup can be reopened from Profile with Edit profile. Every route also works as a direct link.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  Briefcase,
  ChevronLeft,
  Coffee,
  Compass,
  GraduationCap,
  Heart,
  Home as HomeIcon,
  Plane,
  Sprout,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { speak } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { ChoiceCard, Field, Select, Switch } from "@/components/ui/fields";
import { Badge, Mark } from "@/components/ui/primitives";
import { Logo } from "@/components/brand/logo";
import { STEPS, type Step } from "@/data/onboarding";


const STORE = "proverba-onboarding";
type Answers = { goals: string[]; level: string; dailyGoal: string };

function useAnswers() {
  const [a, setA] = useState<Answers>({ goals: [], level: "", dailyGoal: "regular" });
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE);
      // Restore choices made on earlier steps once in the browser.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setA(JSON.parse(raw));
    } catch {}
  }, []);
  const update = (patch: Partial<Answers>) =>
    setA((prev) => {
      const next = { ...prev, ...patch };
      try {
        sessionStorage.setItem(STORE, JSON.stringify(next));
      } catch {}
      return next;
    });
  return [a, update] as const;
}

function StepFrame({
  step,
  title,
  body,
  children,
  canContinue,
  onContinue,
  continueLabel = "Continue",
  aside,
}: {
  step: Step;
  title: ReactNode;
  body?: ReactNode;
  children: ReactNode;
  canContinue: boolean;
  onContinue: () => void;
  continueLabel?: string;
  aside?: ReactNode;
}) {
  const router = useRouter();
  const i = STEPS.indexOf(step);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center gap-4 px-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="grid size-10 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg"
            aria-label="Go back"
          >
            <ChevronLeft className="size-6" aria-hidden />
          </button>
          <div className="flex flex-1 gap-1.5" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={i + 1}>
            {STEPS.map((s, j) => (
              <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", j <= i ? "bg-brand" : "bg-muted")} />
            ))}
          </div>
          <span className="text-small font-bold text-fg-2 tabular">
            {i + 1} of {STEPS.length}
          </span>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-5 pb-36 pt-8 sm:pt-12">
        <h1 className="font-display text-h1 font-[750] sm:text-display">{title}</h1>
        {body ? <p className="mt-2 max-w-[56ch] text-lead text-fg-2">{body}</p> : null}
        <div className="mt-8">{children}</div>
      </main>
      <footer className="fixed inset-x-0 bottom-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 py-4">
          {aside ?? <Logo size={26} wordmark={false} />}
          <Button size="lg" onClick={onContinue} disabled={!canContinue} className="min-w-40">
            {continueLabel}
          </Button>
        </div>
      </footer>
    </div>
  );
}

const goalOptions = [
  { id: "work", title: "Work and career", body: "Meetings, emails and interviews", icon: <Briefcase aria-hidden /> },
  { id: "study", title: "College or university", body: "Lectures, reading and assignments", icon: <GraduationCap aria-hidden /> },
  { id: "travel", title: "Travel", body: "Airports, hotels, directions and food", icon: <Plane aria-hidden /> },
  { id: "life", title: "Everyday life", body: "Shopping, neighbours and appointments", icon: <HomeIcon aria-hidden /> },
  { id: "move", title: "Moving to another country", body: "Settle in and build a new life", icon: <Compass aria-hidden /> },
  { id: "me", title: "Just for me", body: "Films, books and friends", icon: <Heart aria-hidden /> },
];

const levelOptions = [
  { id: "zero", title: "I'm starting from zero", body: "I can't read the English alphabet yet", next: "beginner" as Step },
  { id: "few", title: "I know a few words", body: "Hello, thank you, numbers, some names of things", next: "placement" as Step },
  { id: "simple", title: "I can have simple conversations", body: "I can talk about myself and daily life, slowly", next: "placement" as Step },
  { id: "confident", title: "I'm fairly confident", body: "I want to sound natural and work in English", next: "placement" as Step },
];

const placementQs = [
  { q: "Choose the word that completes the sentence: “She ___ to work by bus.”", options: ["go", "goes", "going"], answer: 1 },
  { q: "“I've lived here ___ 2021.”", options: ["for", "since", "from"], answer: 1 },
  { q: "Which sentence is correct?", options: ["If I would have time, I call you.", "If I have time, I'll call you.", "If I had time, I will call you."], answer: 1 },
];

export function OnboardingStep({ step }: { step: Step }) {
  const router = useRouter();
  const [a, update] = useAnswers();
  const go = (s: Step | "done") => router.push(s === "done" ? "/home" : `/onboarding/${s}`);

  // Placement state
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Beginner state
  const [knowsLetters, setKnowsLetters] = useState<"yes" | "some" | "no" | "">("");

  // Reminder state
  const [days, setDays] = useState([true, true, true, true, true, false, false]);
  const [permission, setPermission] = useState<string>("default");

  if (step === "goals") {
    return (
      <StepFrame
        step={step}
        title="Why are you learning English?"
        body="Pick as many as you like. We'll choose real-world practice that matches."
        canContinue={a.goals.length > 0}
        onContinue={() => go("level")}
      >
        <div role="group" aria-label="Goals" className="grid gap-3 sm:grid-cols-2">
          {goalOptions.map((g) => (
            <ChoiceCard
              key={g.id}
              multiple
              icon={g.icon}
              title={g.title}
              description={g.body}
              selected={a.goals.includes(g.id)}
              onSelect={() => update({ goals: a.goals.includes(g.id) ? a.goals.filter((x) => x !== g.id) : [...a.goals, g.id] })}
            />
          ))}
        </div>
      </StepFrame>
    );
  }

  if (step === "level") {
    const chosen = levelOptions.find((l) => l.id === a.level);
    return (
      <StepFrame
        step={step}
        title="How much English do you know?"
        body="There's no wrong answer. You can always move up or down later."
        canContinue={Boolean(chosen)}
        onContinue={() => chosen && go(chosen.next)}
      >
        <div role="radiogroup" aria-label="Your English level" className="grid gap-3">
          {levelOptions.map((l) => (
            <ChoiceCard key={l.id} title={l.title} description={l.body} selected={a.level === l.id} onSelect={() => update({ level: l.id })} />
          ))}
        </div>
        <p className="mt-6 text-small text-fg-2">
          Not sure?{" "}
          <Link href="/onboarding/placement" className="font-bold text-ink hover:underline">
            Take the placement test
          </Link>{" "}
          and we&apos;ll find your level.
        </p>
      </StepFrame>
    );
  }

  if (step === "beginner") {
    return (
      <StepFrame
        step={step}
        title="We'll start with the alphabet"
        body="Every lesson in Pre-A1 uses pictures and sound, so you don't need to read English to begin."
        canContinue={knowsLetters !== ""}
        onContinue={() => go("daily-goal")}
      >
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="text-small font-bold text-fg-2">Do you recognise these letters?</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {["A", "b", "C", "d", "E"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => speak(l.toLowerCase() === "a" ? "A" : l)}
                className="group grid size-16 place-items-center rounded-[30%] border-2 border-line bg-canvas font-display text-[2.2rem] font-[750] transition-colors hover:border-ink"
                aria-label={`Letter ${l}. Play its name`}
              >
                {l}
              </button>
            ))}
            <span className="flex items-center gap-1.5 text-small text-fg-3">
              <Volume2 className="size-4" aria-hidden /> Tap to hear
            </span>
          </div>
          <div role="radiogroup" aria-label="Letter recognition" className="mt-6 grid gap-2 sm:grid-cols-3">
            {[
              { id: "yes", label: "Yes, all of them" },
              { id: "some", label: "Some of them" },
              { id: "no", label: "Not yet" },
            ].map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={knowsLetters === o.id}
                onClick={() => setKnowsLetters(o.id as typeof knowsLetters)}
                className={cn(
                  "h-12 rounded-full border-2 font-bold transition-colors",
                  knowsLetters === o.id ? "border-ink bg-ink-soft/60 text-fg" : "border-line text-fg-2 hover:border-line-strong",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: <BookOpen aria-hidden />, t: "26 letters", b: "Names, capitals and small letters" },
            { icon: <Volume2 aria-hidden />, t: "44 sounds", b: "How letters sound in real words" },
            { icon: <Sprout aria-hidden />, t: "300 first words", b: "Greetings, numbers, family, things" },
          ].map((x) => (
            <li key={x.t} className="rounded-lg bg-subtle p-4">
              <span className="text-ink [&_svg]:size-5">{x.icon}</span>
              <p className="mt-2 font-bold">{x.t}</p>
              <p className="text-small text-fg-2">{x.b}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 max-w-sm">
          <Field label="Show instructions in" hint="Lessons stay in English. Explanations can use your language where available.">
            {(p) => (
              <Select {...p} defaultValue="hi">
                <option value="en">English only</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
                <option value="ar">Arabic</option>
                <option value="es">Spanish</option>
                <option value="pt">Portuguese</option>
                <option value="zh">Chinese (Simplified)</option>
              </Select>
            )}
          </Field>
        </div>
      </StepFrame>
    );
  }

  if (step === "placement") {
    const q = placementQs[qi];
    if (finished) {
      const suggested = score >= 3 ? "A2, Unit 1" : score === 2 ? "A1, Unit 4" : "A1, Unit 1";
      return (
        <StepFrame step={step} title="Your starting point" canContinue onContinue={() => go("daily-goal")} continueLabel="Start here">
          <div className="rounded-xl border-2 border-ink bg-surface p-6">
            <p className="text-small font-bold text-fg-2">Suggested start</p>
            <p className="mt-1 font-display text-display font-[750]">{suggested}</p>
            <p className="mt-2 text-fg-2">
              You answered {score} of {placementQs.length} sample questions correctly. The full test has about 20 questions
              across grammar, vocabulary, reading and listening, and adapts as you go.
            </p>
          </div>
          <p className="mt-4 text-small text-fg-3">
            Earlier units stay open, so you can go back at any time.
          </p>
        </StepFrame>
      );
    }
    return (
      <StepFrame
        step={step}
        title="Placement test"
        body="Answer what you can. Choosing “I don't know” helps us place you more accurately than guessing."
        canContinue={picked !== null}
        continueLabel={qi + 1 === placementQs.length ? "See my result" : "Next question"}
        onContinue={() => {
          if (picked === q.answer) setScore((s) => s + 1);
          setPicked(null);
          if (qi + 1 === placementQs.length) setFinished(true);
          else setQi((i) => i + 1);
        }}
        aside={<Badge tone="ink">Question {qi + 1}, about 10 minutes in total</Badge>}
      >
        <p className="font-display text-h2 font-[650]">{q.q}</p>
        <div role="radiogroup" aria-label="Answers" className="mt-6 grid gap-3">
          {q.options.map((o, i) => (
            <ChoiceCard key={o} title={o} selected={picked === i} onSelect={() => setPicked(i)} />
          ))}
          <ChoiceCard title="I don't know" selected={picked === -1} onSelect={() => setPicked(-1)} className="border-dashed" />
        </div>
      </StepFrame>
    );
  }

  if (step === "daily-goal") {
    const goals = [
      { id: "casual", t: "Casual", b: "5 minutes a day", xp: 10 },
      { id: "regular", t: "Regular", b: "10 minutes a day", xp: 20 },
      { id: "serious", t: "Serious", b: "15 minutes a day", xp: 30 },
      { id: "intense", t: "Intense", b: "20 minutes or more", xp: 50 },
    ];
    return (
      <StepFrame
        step={step}
        title="Set a daily goal"
        body="Small and steady beats long and rare. You can change this any time."
        canContinue={Boolean(a.dailyGoal)}
        onContinue={() => go("reminders")}
      >
        <div role="radiogroup" aria-label="Daily goal" className="grid gap-3">
          {goals.map((g) => (
            <ChoiceCard
              key={g.id}
              icon={<Coffee aria-hidden />}
              title={g.t}
              description={g.b}
              selected={a.dailyGoal === g.id}
              onSelect={() => update({ dailyGoal: g.id })}
              trailing={<span className="font-display font-[700] text-fg-2 tabular">{g.xp} XP</span>}
            />
          ))}
        </div>
      </StepFrame>
    );
  }

  if (step === "reminders") {
    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return (
      <StepFrame
        step={step}
        title="When should we remind you?"
        body="One reminder a day at most. We never send streak warnings at night."
        canContinue
        onContinue={() => go("preferences")}
      >
        <div className="grid gap-6 rounded-xl border border-line bg-surface p-6">
          <Field label="Reminder time">
            {(p) => (
              <Select {...p} defaultValue="19:30">
                {["07:00", "08:00", "12:30", "18:00", "19:30", "21:00"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <fieldset>
            <legend className="mb-2 text-small font-bold">Days</legend>
            <div className="flex flex-wrap gap-2">
              {names.map((n, i) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={days[i]}
                  onClick={() => setDays((d) => d.map((v, j) => (j === i ? !v : v)))}
                  className={cn(
                    "h-11 w-14 rounded-full border-2 text-small font-bold transition-colors",
                    days[i] ? "border-ink bg-brand text-on-ink" : "border-line text-fg-2 hover:border-line-strong",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <Switch defaultChecked label="Review reminders" description="When words are due, so they don't fade" />
          <Switch defaultChecked label="Streak reminder" description="Only if you haven't studied by your reminder time" />
          <div className="flex flex-col gap-3 rounded-md bg-subtle p-4 sm:flex-row sm:items-center">
            <Bell className="size-5 shrink-0 text-ink" aria-hidden />
            <p className="flex-1 text-small text-fg-2">
              {permission === "granted"
                ? "Notifications are allowed on this device."
                : permission === "denied"
                  ? "Notifications are blocked. You can allow them in your browser settings."
                  : "Your browser will ask to allow notifications."}
            </p>
            {permission === "default" ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={async () => {
                  if (!("Notification" in window)) return setPermission("denied");
                  setPermission(await Notification.requestPermission());
                }}
              >
                Allow notifications
              </Button>
            ) : null}
          </div>
        </div>
      </StepFrame>
    );
  }

  // preferences
  return (
    <StepFrame
      step={step}
      title="A few preferences"
      body="These shape how lessons sound and look. Find them later in Settings."
      canContinue
      continueLabel="Start learning"
      onContinue={() => go("done")}
    >
      <div className="grid gap-6 rounded-xl border border-line bg-surface p-6">
        <Field label="Accent for audio" hint="You'll still hear other accents in listening practice. All clear accents are accepted when you speak.">
          {(p) => (
            <Select {...p} defaultValue="none">
              <option value="none">No preference</option>
              <option value="uk">British English</option>
              <option value="us">American English</option>
              <option value="au">Australian English</option>
              <option value="in">Indian English</option>
            </Select>
          )}
        </Field>
        <Field label="Spelling">
          {(p) => (
            <Select {...p} defaultValue="both">
              <option value="both">Accept British and American spelling</option>
              <option value="uk">Teach British spelling (colour, organise)</option>
              <option value="us">Teach American spelling (color, organize)</option>
            </Select>
          )}
        </Field>
        <Switch defaultChecked label="Sound effects" description="Short sounds for right and wrong answers" />
        <Switch label="Reduce motion" description="Turn off animations and celebrations" />
        <Switch defaultChecked label="Speaking exercises" description="Turn off if you can't use a microphone for now" />
      </div>
      <p className="mt-6 text-small text-fg-2">
        You&apos;re all set. Your first lesson: <Mark>Letters A to E</Mark>.
      </p>
    </StepFrame>
  );
}

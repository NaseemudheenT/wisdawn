"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ArrowRight, Briefcase, Compass, GraduationCap, Heart, Home as HomeIcon, Plane } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { saveSetup } from "@/lib/setup";

const levels = [
  { id: "zero", title: "Starting from zero", body: "I can't read the English alphabet yet" },
  { id: "few", title: "A few words", body: "Hello, thank you, numbers, some names of things" },
  { id: "simple", title: "Simple conversations", body: "I can talk about myself and daily life, slowly" },
  { id: "confident", title: "Fairly confident", body: "I want to sound natural and work in English" },
];

const goals: { id: string; label: string; icon: typeof Briefcase; tone: GlowTone }[] = [
  { id: "work", label: "Work", icon: Briefcase, tone: "blue" },
  { id: "study", label: "Study", icon: GraduationCap, tone: "violet" },
  { id: "travel", label: "Travel", icon: Plane, tone: "cyan" },
  { id: "life", label: "Everyday life", icon: HomeIcon, tone: "green" },
  { id: "move", label: "Moving abroad", icon: Compass, tone: "orange" },
  { id: "me", label: "Just for me", icon: Heart, tone: "pink" },
];

const times = [
  { id: "5", label: "5 min", note: "Casual" },
  { id: "10", label: "10 min", note: "Regular" },
  { id: "15", label: "15 min", note: "Serious" },
  { id: "20", label: "20 min", note: "Intense" },
];

function Step({ n, title, children, delay }: { n: number; title: string; children: ReactNode; delay: string }) {
  return (
    <fieldset className="glass animate-cine-up rounded-xl p-5 sm:p-6" style={{ animationDelay: delay }}>
      <legend className="sr-only">{title}</legend>
      <div className="mb-4 flex items-center gap-3">
        <span className="bg-brand grid size-8 place-items-center rounded-full font-display text-small font-[700]" aria-hidden>
          {n}
        </span>
        <h2 className="font-display text-h3 font-[700]">{title}</h2>
      </div>
      {children}
    </fieldset>
  );
}

export function SetupForm() {
  const router = useRouter();
  const [level, setLevel] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [time, setTime] = useState("10");
  const [name, setName] = useState("");

  const finish = () => {
    saveSetup({ name: name.trim() || undefined, level, goals: picked, minutes: time });
    router.push("/home");
  };

  return (
    <div className="grid gap-5">
      <div className="glass flex animate-cine-up flex-col gap-3 rounded-xl p-5 sm:flex-row sm:items-center sm:p-6" style={{ animationDelay: "0.1s" }}>
        <label htmlFor="setup-name" className="shrink-0 font-display text-h3 font-[700]">
          What should we call you?
        </label>
        <input
          id="setup-name"
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 30))}
          autoComplete="given-name"
          placeholder="First name (optional)"
          className="h-12 w-full rounded-md border-2 border-line bg-subtle px-4 text-body text-fg outline-none placeholder:text-fg-3 focus:border-ink sm:ml-auto sm:max-w-72"
        />
      </div>
      <Step n={1} title="How much English do you know?" delay="0.15s">
        <div role="radiogroup" aria-label="Your English level" className="grid gap-3 sm:grid-cols-2">
          {levels.map((l) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={level === l.id}
              onClick={() => setLevel(l.id)}
              data-tilt="6"
              className={cn(
                "rounded-lg border-2 p-4 text-left transition-colors",
                level === l.id ? "border-ink bg-ink-soft shadow-[0_0_0_4px_rgb(124_104_255/0.15)]" : "border-line bg-subtle hover:border-line-strong",
              )}
            >
              <span className="block font-semibold">{l.title}</span>
              <span className="mt-0.5 block text-small text-fg-2">{l.body}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-small text-fg-3">
          Not sure?{" "}
          <Link href="/onboarding/placement" className="font-bold text-ink hover:underline">
            Take a short placement test
          </Link>
        </p>
      </Step>

      <Step n={2} title="What do you want English for?" delay="0.3s">
        <div role="group" aria-label="Goals" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {goals.map((g) => {
            const on = picked.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== g.id) : [...p, g.id]))}
                data-tilt="8"
                className={cn(
                  "flex items-center gap-3 rounded-lg border-2 p-3 text-left font-semibold transition-colors",
                  on ? "border-ink bg-ink-soft" : "border-line bg-subtle hover:border-line-strong",
                )}
              >
                <GlowIcon tone={g.tone} size={36}>
                  <g.icon className="size-full" aria-hidden />
                </GlowIcon>
                {g.label}
              </button>
            );
          })}
        </div>
      </Step>

      <Step n={3} title="How much time each day?" delay="0.45s">
        <div role="radiogroup" aria-label="Daily time" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {times.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={time === t.id}
              onClick={() => setTime(t.id)}
              className={cn(
                "rounded-lg border-2 px-3 py-3 text-center transition-colors",
                time === t.id ? "border-ink bg-ink-soft" : "border-line bg-subtle hover:border-line-strong",
              )}
            >
              <span className="block font-display text-h3 font-[700] tabular">{t.label}</span>
              <span className="block text-caption text-fg-2">{t.note}</span>
            </button>
          ))}
        </div>
      </Step>

      <div className="flex animate-cine-up flex-col items-center gap-2 pt-2" style={{ animationDelay: "0.6s" }}>
        <Button size="lg" onClick={finish} disabled={!level} iconRight={<ArrowRight aria-hidden />} className="h-14 min-w-64 text-lead">
          {level === "zero" ? "Start with the alphabet" : "Let's go"}
        </Button>
        <p className="text-small text-fg-3">{level ? "You can change any of this later in Settings." : "Choose your level to continue."}</p>
      </div>
    </div>
  );
}

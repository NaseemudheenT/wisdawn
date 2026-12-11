"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Briefcase, Compass, GraduationCap, Heart, Home as HomeIcon, Plane } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { GlowIcon, PersonAvatar, type GlowTone } from "@/components/art/objects";
import { dayKey, saveProfile, useLearner, type Look, type Profile, type StartLevel } from "@/lib/learner-store";
import { dailyGoals } from "@/lib/progress";

const levels: { id: StartLevel; title: string; body: string }[] = [
  { id: "zero", title: "I'm new to English", body: "Start with the alphabet" },
  { id: "few", title: "I know a few words", body: "Start with letter sounds" },
  { id: "simple", title: "I can say simple things", body: "Start with everyday words" },
  { id: "confident", title: "I can have a conversation", body: "Start with greetings and sentences" },
];

const goals: { id: string; label: string; icon: typeof Briefcase; tone: GlowTone }[] = [
  { id: "work", label: "Career", icon: Briefcase, tone: "blue" },
  { id: "study", label: "Study", icon: GraduationCap, tone: "violet" },
  { id: "travel", label: "Travel", icon: Plane, tone: "cyan" },
  { id: "life", label: "Daily life", icon: HomeIcon, tone: "green" },
  { id: "move", label: "Moving abroad", icon: Compass, tone: "orange" },
  { id: "me", label: "Just for fun", icon: Heart, tone: "pink" },
];

export const languages = [
  "Arabic", "Bengali", "Chinese (Mandarin)", "Dutch", "Farsi", "French", "German", "Gujarati", "Hindi", "Indonesian",
  "Italian", "Japanese", "Kannada", "Korean", "Malay", "Malayalam", "Marathi", "Nepali", "Polish", "Portuguese",
  "Punjabi", "Romanian", "Russian", "Sinhala", "Spanish", "Swahili", "Tagalog", "Tamil", "Telugu", "Thai",
  "Turkish", "Ukrainian", "Urdu", "Vietnamese", "Other",
];

const countries = [
  "Afghanistan", "Algeria", "Argentina", "Australia", "Bangladesh", "Brazil", "Canada", "Chile", "China", "Colombia",
  "Egypt", "Ethiopia", "France", "Germany", "Ghana", "Greece", "Hong Kong", "India", "Indonesia", "Iran", "Iraq",
  "Ireland", "Italy", "Japan", "Jordan", "Kenya", "Kuwait", "Lebanon", "Malaysia", "Mexico", "Morocco", "Nepal",
  "Netherlands", "New Zealand", "Nigeria", "Oman", "Pakistan", "Peru", "Philippines", "Poland", "Portugal", "Qatar",
  "Romania", "Russia", "Saudi Arabia", "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sudan",
  "Sweden", "Switzerland", "Syria", "Taiwan", "Tanzania", "Thailand", "Tunisia", "Turkey", "Uganda", "Ukraine",
  "United Arab Emirates", "United Kingdom", "United States", "Vietnam", "Yemen",
];

const ageGroups = ["Under 13", "13–17", "18–24", "25–34", "35–44", "45–54", "55+"];

const skins = ["#f6d2b8", "#eab38c", "#c98e62", "#9a6440", "#6b4129"];
const hairs = ["#20140f", "#3d2316", "#7a4a26", "#c9925a", "#1c1a35", "#5b2b6e"];
const shirts = ["#7c6bff", "#36c6ff", "#ff7fc8", "#2fd08e", "#ffb547", "#5f8bff"];
const styles = ["Short", "Long", "Bun", "Curly"];

const field =
  "h-12 w-full rounded-md border-2 border-line bg-subtle px-4 text-body font-semibold text-fg outline-none transition-colors placeholder:font-medium placeholder:text-fg-3 focus:border-ink";

function Section({ title, children, delay, className }: { title: string; children: ReactNode; delay: string; className?: string }) {
  return (
    <section className={cn("glass animate-cine-up rounded-xl p-5 sm:p-6", className)} style={{ animationDelay: delay }}>
      <h2 className="mb-4 font-display text-h3 font-[600]">{title}</h2>
      {children}
    </section>
  );
}

function Swatches({ label, colors, value, onChange }: { label: string; colors: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="w-20 text-small font-bold text-fg-2">{label}</span>
      {colors.map((c, i) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${label} ${i + 1}`}
          onClick={() => onChange(i)}
          className={cn("size-7 rounded-full border-2 transition-transform hover:scale-110", value === i ? "border-fg ring-2 ring-ink ring-offset-2 ring-offset-canvas" : "border-transparent")}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

function Form({ initial, edit }: { initial: Profile | null; edit: boolean }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [look, setLook] = useState<Look>(initial?.look ?? { style: 0, skin: 1, hair: 0, shirt: 0 });
  const [age, setAge] = useState(initial?.ageGroup ?? "");
  const [native, setNative] = useState(initial?.nativeLanguage ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [level, setLevel] = useState<StartLevel | "">(initial?.level ?? "");
  const [picked, setPicked] = useState<string[]>(initial?.goals ?? []);
  const [minutes, setMinutes] = useState(initial?.dailyMinutes ?? 10);
  const ready = name.trim().length > 0 && level !== "";

  const finish = () => {
    if (!ready) return;
    saveProfile({
      name: name.trim(),
      look,
      ageGroup: age,
      nativeLanguage: native,
      country: country.trim(),
      level: level as StartLevel,
      goals: picked,
      dailyMinutes: minutes,
      joined: initial?.joined ?? dayKey(),
    });
    router.push(edit ? "/profile" : "/home");
  };

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        finish();
      }}
    >
      <Section title="About you" delay="0.1s">
        <div className="grid gap-6 md:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-3">
            <PersonAvatar name={name || "You"} look={look} size={112} ring />
            <div role="radiogroup" aria-label="Hair style" className="flex gap-1.5">
              {styles.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={look.style === i}
                  onClick={() => setLook({ ...look, style: i })}
                  className={cn("h-8 rounded-full px-3 text-caption font-bold transition-colors", look.style === i ? "bg-brand text-white" : "bg-subtle text-fg-2 hover:text-fg")}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="grid gap-2">
              <Swatches label="Skin" colors={skins} value={look.skin} onChange={(i) => setLook({ ...look, skin: i })} />
              <Swatches label="Hair" colors={hairs} value={look.hair} onChange={(i) => setLook({ ...look, hair: i })} />
              <Swatches label="Top" colors={shirts} value={look.shirt} onChange={(i) => setLook({ ...look, shirt: i })} />
            </div>
          </div>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-small font-bold">First name</span>
              <input className={field} value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} autoComplete="given-name" placeholder="Your first name" required />
            </label>
            <label className="grid gap-1.5">
              <span className="text-small font-bold">Your language</span>
              <select className={field} value={native} onChange={(e) => setNative(e.target.value)}>
                <option value="">Choose…</option>
                {languages.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-small font-bold">Country</span>
              <input className={field} list="setup-countries" value={country} onChange={(e) => setCountry(e.target.value.slice(0, 40))} autoComplete="country-name" placeholder="Start typing…" />
              <datalist id="setup-countries">
                {countries.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-small font-bold">Age</span>
              <div role="radiogroup" aria-label="Age" className="flex flex-wrap gap-2">
                {ageGroups.map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={age === a}
                    onClick={() => setAge(a)}
                    className={cn("h-10 rounded-full border-2 px-4 text-small font-bold transition-colors", age === a ? "border-ink bg-ink-soft text-fg" : "border-line text-fg-2 hover:border-line-strong")}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </label>
          </div>
        </div>
      </Section>

      <Section title="Your English" delay="0.2s">
        <div role="radiogroup" aria-label="Your English level" className="grid gap-3 sm:grid-cols-2">
          {levels.map((l, i) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={level === l.id}
              onClick={() => setLevel(l.id)}
              data-tilt="6"
              className={cn(
                "flex items-center gap-4 rounded-lg border-2 p-4 text-left transition-colors",
                level === l.id ? "border-ink bg-ink-soft shadow-[0_0_0_4px_rgb(124_104_255/0.15)]" : "border-line bg-subtle hover:border-line-strong",
              )}
            >
              <span className="flex h-8 shrink-0 items-end gap-1" aria-hidden>
                {[0, 1, 2, 3].map((b) => (
                  <span key={b} className={cn("w-1.5 rounded-full", b <= i ? "bg-ink" : "bg-muted")} style={{ height: 8 + b * 7 }} />
                ))}
              </span>
              <span>
                <span className="block font-bold">{l.title}</span>
                <span className="block text-small text-fg-2">{l.body}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Why are you learning?" delay="0.3s">
          <div role="group" aria-label="Goals" className="grid grid-cols-2 gap-2.5">
            {goals.map((g) => {
              const on = picked.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setPicked((p) => (on ? p.filter((x) => x !== g.id) : [...p, g.id]))}
                  className={cn("flex items-center gap-3 rounded-lg border-2 p-2.5 text-left font-bold transition-colors", on ? "border-ink bg-ink-soft" : "border-line bg-subtle hover:border-line-strong")}
                >
                  <GlowIcon tone={g.tone} size={34}>
                    <g.icon className="size-full" aria-hidden />
                  </GlowIcon>
                  {g.label}
                </button>
              );
            })}
          </div>
        </Section>
        <Section title="Daily goal" delay="0.4s">
          <div role="radiogroup" aria-label="Daily goal" className="grid gap-2.5">
            {dailyGoals.map((t) => (
              <button
                key={t.minutes}
                type="button"
                role="radio"
                aria-checked={minutes === t.minutes}
                onClick={() => setMinutes(t.minutes)}
                className={cn("flex items-center justify-between rounded-lg border-2 px-4 py-3 transition-colors", minutes === t.minutes ? "border-ink bg-ink-soft" : "border-line bg-subtle hover:border-line-strong")}
              >
                <span className="font-bold">{t.label}</span>
                <span className="text-small font-semibold text-fg-2 tabular">
                  {t.minutes} min a day · {t.xp} XP
                </span>
              </button>
            ))}
          </div>
        </Section>
      </div>

      <div className="flex animate-cine-up flex-col items-center gap-2 pt-2" style={{ animationDelay: "0.5s" }}>
        <Button type="submit" size="lg" disabled={!ready} iconRight={<ArrowRight aria-hidden />} className="h-14 min-w-72 text-lead">
          {edit ? "Save changes" : "Start learning"}
        </Button>
        {!ready ? <p className="text-small text-fg-3">Add your first name and choose your level.</p> : null}
      </div>
    </form>
  );
}

export function SetupForm() {
  const state = useLearner();
  const router = useRouter();
  const edit = state !== null && new URLSearchParams(window.location.search).has("edit");
  const done = state !== null && Boolean(state.profile) && !edit;

  useEffect(() => {
    if (done) router.replace("/home");
  }, [done, router]);

  if (!state || done) {
    return <div className="grid h-96 place-items-center" aria-busy="true"><span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" /></div>;
  }
  return <Form initial={state.profile} edit={edit} />;
}

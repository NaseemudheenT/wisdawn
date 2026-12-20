"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Building2, ExternalLink, Loader2, MapPin, Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AboutMe, Institution } from "@/lib/learner-store";

/* The pieces of "about you" that setup and the profile editor share: hobbies, dream and where you study. */

export const HOBBIES: { id: string; label: string; icon: string }[] = [
  { id: "football", label: "Football", icon: "⚽" },
  { id: "cricket", label: "Cricket", icon: "🏏" },
  { id: "basketball", label: "Basketball", icon: "🏀" },
  { id: "music", label: "Music", icon: "🎵" },
  { id: "singing", label: "Singing", icon: "🎤" },
  { id: "drawing", label: "Drawing and art", icon: "🎨" },
  { id: "gaming", label: "Gaming", icon: "🎮" },
  { id: "reading", label: "Reading", icon: "📚" },
  { id: "writing", label: "Writing", icon: "✍️" },
  { id: "coding", label: "Coding", icon: "💻" },
  { id: "dance", label: "Dance", icon: "💃" },
  { id: "cooking", label: "Cooking", icon: "🍳" },
  { id: "photography", label: "Photography", icon: "📷" },
  { id: "travel", label: "Travel", icon: "✈️" },
  { id: "science", label: "Science", icon: "🔬" },
  { id: "space", label: "Space", icon: "🪐" },
  { id: "movies", label: "Movies", icon: "🎬" },
  { id: "chess", label: "Chess", icon: "♟️" },
  { id: "fitness", label: "Fitness", icon: "🏋️" },
  { id: "nature", label: "Nature", icon: "🌿" },
  { id: "animals", label: "Animals", icon: "🐾" },
  { id: "fashion", label: "Fashion", icon: "👗" },
  { id: "cars", label: "Cars", icon: "🏎️" },
  { id: "business", label: "Business", icon: "💼" },
  { id: "languages", label: "Languages", icon: "🗣️" },
  { id: "history", label: "History", icon: "🏛️" },
  { id: "maths", label: "Maths and puzzles", icon: "🧩" },
  { id: "volunteering", label: "Helping people", icon: "🤝" },
];

export const DREAMS: { id: string; label: string; icon: string; course?: string }[] = [
  { id: "doctor", label: "Doctor", icon: "🩺", course: "body" },
  { id: "engineer", label: "Engineer", icon: "🛠️", course: "technology" },
  { id: "software", label: "Software developer", icon: "💻", course: "coding" },
  { id: "scientist", label: "Scientist", icon: "🔬", course: "climate" },
  { id: "astronaut", label: "Astronaut", icon: "🚀", course: "space" },
  { id: "pilot", label: "Pilot", icon: "✈️", course: "space" },
  { id: "entrepreneur", label: "Entrepreneur", icon: "🚀", course: "business" },
  { id: "business", label: "Business leader", icon: "💼", course: "business" },
  { id: "finance", label: "Finance and banking", icon: "💰", course: "money" },
  { id: "teacher", label: "Teacher", icon: "🍎", course: "english" },
  { id: "lawyer", label: "Lawyer", icon: "⚖️", course: "civics" },
  { id: "civil", label: "Public service", icon: "🏛️", course: "civics" },
  { id: "designer", label: "Designer", icon: "🎨" },
  { id: "artist", label: "Artist", icon: "🖌️" },
  { id: "musician", label: "Musician", icon: "🎸" },
  { id: "athlete", label: "Athlete", icon: "🏅" },
  { id: "marine", label: "Marine biologist", icon: "🐋", course: "oceans" },
  { id: "chess", label: "Chess master", icon: "♟️", course: "chess" },
  { id: "writer", label: "Writer", icon: "✒️", course: "english" },
  { id: "ai", label: "AI researcher", icon: "🤖", course: "technology" },
  { id: "abroad", label: "Study abroad", icon: "🌍", course: "english" },
  { id: "unsure", label: "Still discovering", icon: "✨" },
];

/** The course that best fits a learner's dream and hobbies (English when nothing points elsewhere). */
export function courseFor(about: AboutMe): string {
  const d = DREAMS.find((x) => x.id === about.dream);
  if (d?.course) return d.course;
  const h = new Set(about.hobbies ?? []);
  if (h.has("coding") || h.has("gaming")) return "coding";
  if (h.has("chess")) return "chess";
  if (h.has("space")) return "space";
  if (h.has("business")) return "business";
  if (h.has("science")) return "climate";
  return "english";
}

export function Chips({ items, value, onChange, max }: { items: { id: string; label: string; icon: string }[]; value: string[]; onChange: (v: string[]) => void; max?: number }) {
  return (
    <div className="flex flex-wrap gap-2" role="group">
      {items.map((it) => {
        const on = value.includes(it.id);
        return (
          <button
            key={it.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== it.id) : max && value.length >= max ? [...value.slice(1), it.id] : [...value, it.id])}
            className={cn("inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 font-bold transition-all", on ? "border-ink bg-ink-soft text-fg shadow-[0_0_0_4px_var(--ink-soft)]" : "border-line bg-subtle text-fg-2 hover:border-line-strong hover:text-fg")}
          >
            <span aria-hidden className="text-[18px] leading-none">
              {it.icon}
            </span>
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

/** Hobbies: pick from the list or add your own. */
export function HobbyPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [own, setOwn] = useState("");
  const custom = value.filter((v) => !HOBBIES.some((h) => h.id === v));
  return (
    <div className="grid gap-4">
      <Chips items={[...HOBBIES, ...custom.map((c) => ({ id: c, label: c, icon: "⭐" }))]} value={value} onChange={onChange} />
      <form
        className="flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const t = own.trim().slice(0, 30);
          if (t && !value.includes(t)) onChange([...value, t]);
          setOwn("");
        }}
      >
        <input value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Something else you love" aria-label="Add your own hobby" className="h-11 min-w-0 flex-1 rounded-full border-2 border-line bg-subtle px-4 font-semibold outline-none focus:border-ink" />
        <button type="submit" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-subtle px-4 font-bold" aria-label="Add hobby">
          <Plus className="size-4" aria-hidden /> Add
        </button>
      </form>
    </div>
  );
}

/** Where you study: school, college or university, found in public records so Wisdawn knows it is real. */
export function StudyPicker({ value, onChange, country, lang = "en", young = false }: { value: AboutMe; onChange: (v: AboutMe) => void; country?: string; lang?: string; young?: boolean }) {
  const status = value.status;
  const kind = status === "university" || status === "college" ? "university" : "school";
  const [q, setQ] = useState(value.institution?.name ?? "");
  const [results, setResults] = useState<(Institution & { id: string; description?: string })[]>([]);
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState("");
  const timer = useRef(0);
  const studying = status === "school" || status === "college" || status === "university";

  useEffect(() => () => window.clearTimeout(timer.current), []);
  const search = (text: string) => {
    window.clearTimeout(timer.current);
    if (text.trim().length < 3) {
      setResults([]);
      return;
    }
    timer.current = window.setTimeout(async () => {
      setBusy(true);
      try {
        const r = await fetch(`/api/institution?q=${encodeURIComponent(text.trim())}&kind=${kind}&lang=${lang}${country ? `&country=${encodeURIComponent(country)}` : ""}`);
        const j = (await r.json()) as { results?: (Institution & { id: string; source: string })[] };
        setResults((j.results ?? []).map((x) => ({ ...x, verified: true })));
      } catch {
        setResults([]);
      } finally {
        setBusy(false);
        setSearched(text.trim());
      }
    }, 450);
  };

  const years = (() => {
    if (status === "university") return ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Master's", "PhD"];
    if (status === "college") return ["1st year", "2nd year", "3rd year", "Diploma"];
    const uk = /united kingdom|england|scotland|wales|ireland/i.test(country ?? "");
    const us = /united states|canada|philippines/i.test(country ?? "");
    return Array.from({ length: uk ? 13 : 12 }, (_, i) => `${uk ? "Year" : us ? "Grade" : "Class"} ${i + 1}`);
  })();

  const statuses: { id: NonNullable<AboutMe["status"]>; label: string; icon: string }[] = [
    { id: "school", label: "School", icon: "🏫" },
    { id: "college", label: "College", icon: "🎓" },
    { id: "university", label: "University", icon: "🏛️" },
    { id: "working", label: "Working", icon: "💼" },
    { id: "self", label: "Learning on my own", icon: "🧭" },
  ];
  const inst = value.institution;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What you do now">
        {statuses.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={status === s.id}
            onClick={() => {
              onChange({ ...value, status: s.id, institution: s.id === value.status ? value.institution : undefined, year: s.id === value.status ? value.year : undefined });
              if (s.id !== value.status) {
                setQ("");
                setResults([]);
              }
            }}
            className={cn("inline-flex h-12 items-center gap-2 rounded-full border-2 px-5 font-bold", status === s.id ? "border-ink bg-ink-soft text-fg" : "border-line bg-subtle text-fg-2 hover:text-fg")}
          >
            <span aria-hidden className="text-[18px]">
              {s.icon}
            </span>
            {s.label}
          </button>
        ))}
      </div>

      {studying ? (
        <div className="grid gap-3">
          {inst ? (
            <div className="flex items-start gap-3 rounded-2xl border-2 border-ink/40 bg-ink-soft p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-elevated text-[22px]" aria-hidden>
                {inst.kind === "university" ? "🏛️" : inst.kind === "college" ? "🎓" : "🏫"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-display text-lead font-[700] leading-tight">
                  {inst.name}
                  {inst.verified ? <BadgeCheck className="size-5 shrink-0 text-ok-strong" aria-label="Found in public records" /> : null}
                </p>
                <p className="text-small font-semibold text-fg-2">{[inst.city, inst.region, inst.country].filter(Boolean).join(", ") || (inst.verified ? "" : "As you typed it")}</p>
                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-caption font-semibold text-fg-3">
                  {inst.founded ? <span>Founded {inst.founded}</span> : null}
                  {inst.website ? (
                    <a href={inst.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
                      {inst.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} <ExternalLink className="size-3" aria-hidden />
                    </a>
                  ) : null}
                  {inst.verified && inst.source ? <span>Checked with {inst.source}</span> : null}
                  {!inst.verified ? <span>Not found online, saved as you wrote it</span> : null}
                </p>
              </div>
              <button type="button" onClick={() => onChange({ ...value, institution: undefined })} aria-label="Change" className="grid size-9 place-items-center rounded-full hover:bg-subtle">
                <X className="size-4" aria-hidden />
              </button>
            </div>
          ) : (
            <>
              <label className="relative block">
                <span className="sr-only">Name of your {status}</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-fg-3" aria-hidden />
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    search(e.target.value);
                  }}
                  placeholder={status === "school" ? "Type your school's name and town" : status === "college" ? "Type your college's name" : "Type your university's name"}
                  className="h-14 w-full rounded-2xl border-2 border-line bg-subtle pl-12 pr-12 text-body font-semibold outline-none focus:border-ink"
                  autoComplete="off"
                />
                {busy ? <Loader2 className="absolute right-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-fg-3" aria-label="Searching" /> : null}
              </label>
              {results.length ? (
                <ul className="grid max-h-[300px] gap-1.5 overflow-y-auto rounded-2xl" aria-label="Found">
                  {results.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => onChange({ ...value, institution: { name: r.name, kind: r.kind, city: r.city, region: r.region, country: r.country, website: r.website, founded: r.founded, verified: true, source: r.source, sourceUrl: r.sourceUrl } })}
                        className="flex w-full items-start gap-3 rounded-2xl bg-subtle p-3 text-left hover:bg-ink-soft"
                      >
                        <Building2 className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold">{r.name}</span>
                          <span className="flex items-center gap-1 text-caption font-semibold text-fg-2">
                            <MapPin className="size-3 shrink-0" aria-hidden />
                            <span className="truncate">{[r.city, r.region, r.country].filter(Boolean).join(", ") || r.description}</span>
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-elevated px-2 py-0.5 text-[11px] font-bold text-fg-3">{r.source}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {searched && !busy && q.trim().length >= 3 ? (
                <button type="button" onClick={() => onChange({ ...value, institution: { name: q.trim().slice(0, 120), kind: status === "university" ? "university" : status === "college" ? "college" : "school", country, verified: false } })} className="justify-self-start rounded-full bg-subtle px-4 py-2 text-small font-bold">
                  {results.length ? "Not in the list? " : "Not found online. "}Use “{q.trim().slice(0, 60)}” as I typed it
                </button>
              ) : null}
              <p className="text-caption font-semibold text-fg-3">
                {young ? "Only you and your grown-ups see this. Wisdawn never shows your school to other people." : "Wisdawn looks it up in public records (Wikidata, OpenStreetMap and the open universities list) to confirm it. Only you see it unless you choose to share it."}
              </p>
            </>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-small font-bold">
              {status === "school" ? "Class or year" : "Year"}
              <select value={value.year ?? ""} onChange={(e) => onChange({ ...value, year: e.target.value || undefined })} className="h-12 rounded-xl border-2 border-line bg-subtle px-3 font-semibold outline-none focus:border-ink">
                <option value="">Choose…</option>
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-small font-bold">
              {status === "school" ? "Stream or main subjects (optional)" : "Course or major"}
              <input list="study-subjects" value={value.subject ?? ""} onChange={(e) => onChange({ ...value, subject: e.target.value.slice(0, 60) || undefined })} placeholder={status === "school" ? "e.g. Science (PCM)" : "e.g. Computer Science"} className="h-12 rounded-xl border-2 border-line bg-subtle px-3 font-semibold outline-none focus:border-ink" />
              <datalist id="study-subjects">
                {["Science (PCM)", "Science (PCB)", "Science (PCMB)", "Commerce", "Arts and Humanities", "Computer Science", "Engineering", "Medicine (MBBS)", "Nursing", "Law", "Business (BBA)", "Economics", "Psychology", "Architecture", "Design", "Mathematics", "Physics", "Biology", "Chemistry", "English Literature", "History", "Accounting"].map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </label>
          </div>
        </div>
      ) : null}
      {status === "working" ? (
        <label className="grid max-w-md gap-1.5 text-small font-bold">
          What do you do? (optional)
          <input value={value.subject ?? ""} onChange={(e) => onChange({ ...value, subject: e.target.value.slice(0, 60) || undefined })} placeholder="e.g. Nurse, shop owner, designer" className="h-12 rounded-xl border-2 border-line bg-subtle px-3 font-semibold outline-none focus:border-ink" />
        </label>
      ) : null}
    </div>
  );
}

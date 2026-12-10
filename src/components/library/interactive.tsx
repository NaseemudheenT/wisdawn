"use client";

import { useMemo, useState } from "react";
import { BookmarkPlus, Check, Pause, Play, RotateCcw, Search, Trash2, Volume2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { canSpeak, speak } from "@/lib/speech";
import { skillMeta } from "@/data/curriculum";
import { confusingWords, dictionaryEntry, stories } from "@/data/library";
import { mistakes, savedWords } from "@/data/learner";
import type { Skill } from "@/data/types";
import { Button } from "@/components/ui/button";
import { Input, Tabs, Textarea } from "@/components/ui/fields";
import { Tip, useToast } from "@/components/ui/overlays";
import { Badge, SkillTag } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/states";

/* Story reader ---------------------------------------------------------------- */

export function StoryReader({ storyId }: { storyId: string }) {
  const story = stories.find((s) => s.id === storyId)!;
  const [playing, setPlaying] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);

  const glossWords = story.glossary.map((g) => g.word);
  const renderPara = (p: string) => {
    if (!glossWords.length) return p;
    const re = new RegExp(`\\b(${glossWords.map((w) => w.replace(/ /g, "\\s")).join("|")})\\b`, "gi");
    const parts = p.split(re);
    return parts.map((part, i) => {
      const g = story.glossary.find((x) => x.word.toLowerCase() === part.toLowerCase());
      return g ? (
        <Tip key={i} label={part}>
          <span className="font-bold">{g.word}</span>: {g.meaning}
        </Tip>
      ) : (
        <span key={i}>{part}</span>
      );
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_15rem]">
      <article className="rounded-xl border border-line bg-surface p-6 sm:p-10">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Button
            size="sm"
            variant="soft"
            icon={<Volume2 aria-hidden />}
            onClick={() => speak(story.paragraphs.join(" "), { rate: 0.85 })}
          >
            Listen to the whole story
          </Button>
          <Button size="sm" variant="ghost" onClick={() => canSpeak() && window.speechSynthesis.cancel()}>
            Stop
          </Button>
        </div>
        <div className="space-y-5 font-sans text-lead leading-[1.85]">
          {story.paragraphs.map((p, i) => (
            <div key={i} className="group flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setPlaying(i);
                  speak(p, { rate: 0.85 });
                }}
                className={cn(
                  "mt-1.5 grid size-8 shrink-0 place-items-center rounded-full transition-colors",
                  playing === i ? "bg-brand text-on-ink" : "bg-subtle text-fg-2 hover:text-fg",
                )}
                aria-label={`Play paragraph ${i + 1}`}
              >
                {playing === i ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
              </button>
              <p className="max-w-[64ch]">{renderPara(p)}</p>
            </div>
          ))}
        </div>

        <section aria-labelledby="q-h" className="mt-10 border-t border-line pt-8">
          <h2 id="q-h" className="font-display text-h2 font-[700]">
            Check your understanding
          </h2>
          <ol className="mt-5 space-y-6">
            {story.questions.map((q, qi) => (
              <li key={q.q}>
                <p className="font-bold">
                  {qi + 1}. {q.q}
                </p>
                <div role="radiogroup" aria-label={q.q} className="mt-3 flex flex-wrap gap-2">
                  {q.options.map((o, oi) => {
                    const on = answers[qi] === oi;
                    const right = checked && oi === q.answer;
                    const wrong = checked && on && oi !== q.answer;
                    return (
                      <button
                        key={o}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => !checked && setAnswers((a) => ({ ...a, [qi]: oi }))}
                        className={cn(
                          "h-11 rounded-full border-2 px-4 font-semibold transition-colors",
                          on && !checked && "border-ink bg-ink-soft/60",
                          !on && !checked && "border-line hover:border-line-strong",
                          right && "border-ok-strong bg-ok-soft",
                          wrong && "border-bad-strong bg-bad-soft",
                          checked && !right && !wrong && "border-line opacity-60",
                        )}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex gap-3">
            {checked ? (
              <>
                <p className="flex-1 self-center font-bold" role="status">
                  {story.questions.filter((q, i) => answers[i] === q.answer).length} of {story.questions.length} correct
                </p>
                <Button variant="secondary" icon={<RotateCcw aria-hidden />} onClick={() => { setChecked(false); setAnswers({}); }}>
                  Try again
                </Button>
              </>
            ) : (
              <Button disabled={Object.keys(answers).length < story.questions.length} onClick={() => setChecked(true)}>
                Check answers
              </Button>
            )}
          </div>
        </section>
      </article>
      <aside className="space-y-3">
        <h2 className="font-display text-h3 font-[700]">Words in this story</h2>
        <p className="text-small text-fg-2">Tap a dotted word in the text to see its meaning.</p>
        <ul className="space-y-2">
          {story.glossary.map((g) => (
            <li key={g.word} className="rounded-md border border-line bg-surface p-3">
              <p className="font-bold">{g.word}</p>
              <p className="text-small text-fg-2">{g.meaning}</p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

/* Mistake notebook ----------------------------------------------------------- */

export function MistakeList() {
  const skills = Array.from(new Set(mistakes.map((m) => m.skill)));
  const [tab, setTab] = useState<"all" | Skill>("all");
  const list = tab === "all" ? mistakes : mistakes.filter((m) => m.skill === tab);
  return (
    <>
      <Tabs
        label="Filter by skill"
        value={tab}
        onChange={setTab}
        tabs={[{ value: "all" as const, label: "All", count: mistakes.length }, ...skills.map((s) => ({ value: s, label: skillMeta[s].label, count: mistakes.filter((m) => m.skill === s).length }))]}
        className="mb-5"
      />
      <ul role="tabpanel" className="grid gap-3">
        {list.map((m) => (
          <li key={m.id} className="rounded-lg border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SkillTag skill={m.skill} />
              <span className="text-caption text-fg-3">
                {m.when}, seen {m.seen} {m.seen === 1 ? "time" : "times"}
              </span>
            </div>
            <p className="mt-3 text-fg-2">{m.prompt}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="flex items-center gap-1.5 font-bold text-bad">
                <X className="size-4" aria-hidden /> <span className="sr-only">Your answer:</span>
                {m.yours}
              </span>
              <span className="flex items-center gap-1.5 font-bold text-ok">
                <Check className="size-4" aria-hidden /> <span className="sr-only">Correct answer:</span>
                {m.correct}
              </span>
            </div>
            <p className="mt-3 rounded-md bg-subtle px-4 py-3 text-small">{m.why}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/* Dictionary ------------------------------------------------------------------- */

export function Dictionary() {
  const [q, setQ] = useState("");
  const { toast } = useToast();
  const e = dictionaryEntry;
  const pool = useMemo(
    () => [
      { word: e.word, meaning: e.senses[0].meaning },
      ...confusingWords.map((c) => ({ word: c.word, meaning: c.meaning })),
      ...savedWords.map((s) => ({ word: s.word, meaning: s.meaning })),
    ],
    [e],
  );
  const results = q.trim() ? pool.filter((p) => p.word.startsWith(q.trim().toLowerCase())) : [];

  return (
    <div className="flex flex-col gap-8">
      <div className="relative">
        <label htmlFor="dict-search" className="sr-only">
          Search the dictionary
        </label>
        <Input id="dict-search" icon={<Search aria-hidden />} value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search a word, e.g. though" className="h-14 rounded-full text-lead" />
        {q.trim() ? (
          <ul className="absolute inset-x-0 top-16 z-20 overflow-hidden rounded-md border border-line bg-surface shadow-float">
            {results.length ? (
              results.slice(0, 6).map((r) => (
                <li key={r.word + r.meaning} className="flex items-baseline gap-3 border-b border-line px-4 py-3 last:border-0">
                  <span className="font-bold">{r.word}</span>
                  <span className="truncate text-small text-fg-2">{r.meaning}</span>
                </li>
              ))
            ) : (
              <li className="px-4 py-3 text-small text-fg-2">No match in the sample dictionary. The full dictionary arrives with the curriculum in Phase 04.</li>
            )}
          </ul>
        ) : null}
      </div>

      <article className="rounded-xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="entry-h">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="entry-h" className="font-display text-[3rem] font-[750] leading-none tracking-[-0.03em]">
              {e.word}
            </h2>
            <p className="mt-2 text-fg-2">
              <span className="font-semibold italic">{e.partOfSpeech}</span>, syllables <span className="font-bold text-fg">{e.syllables}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="ink">{e.level}</Badge>
            <Button
              size="sm"
              variant="secondary"
              icon={<BookmarkPlus aria-hidden />}
              onClick={() => toast({ tone: "ok", title: `Saved “${e.word}” to your notebook`, body: "It joins your review schedule tomorrow." })}
            >
              Save
            </Button>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {(["uk", "us"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => speak(e.word, { accent: k === "uk" ? "en-GB" : "en-US" })}
              className="flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 hover:bg-subtle"
              aria-label={`Play ${k === "uk" ? "British" : "American"} pronunciation`}
            >
              <Volume2 className="size-4 text-ink" aria-hidden />
              <span className="text-small font-bold">{k.toUpperCase()}</span>
              <span className="ipa">{e.ipa[k]}</span>
            </button>
          ))}
        </div>
        <ol className="mt-6 space-y-4">
          {e.senses.map((s, i) => (
            <li key={s.meaning}>
              <p className="text-lead">
                <span className="mr-2 font-display font-[750] text-ink">{i + 1}</span>
                {s.meaning}
              </p>
              <ul className="mt-2 space-y-1.5 border-l-2 border-hl pl-4">
                {s.examples.map((x) => (
                  <li key={x} className="italic text-fg-2">
                    {x}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <dl className="mt-8 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-small font-bold text-fg-3">Forms</dt>
            <dd className="mt-1">{e.forms}</dd>
          </div>
          <div>
            <dt className="text-small font-bold text-fg-3">Word family</dt>
            <dd className="mt-1">{e.family.map((f) => `${f.word} (${f.type})`).join(", ")}</dd>
          </div>
          <div>
            <dt className="text-small font-bold text-fg-3">Common partners</dt>
            <dd className="mt-1">{e.collocations.join(", ")}</dd>
          </div>
          <div>
            <dt className="text-small font-bold text-fg-3">Similar and opposite</dt>
            <dd className="mt-1">
              {e.synonyms.join(", ")}; opposite: {e.antonyms.join(", ")}
            </dd>
          </div>
        </dl>
      </article>

      <section aria-labelledby="conf-h">
        <h2 id="conf-h" className="mb-3 font-display text-h3 font-[700]">
          Often confused
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {confusingWords.map((c) => (
            <li key={c.word} className="flex items-center gap-3 rounded-md border border-line bg-surface p-3">
              <button type="button" onClick={() => speak(c.word)} className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-soft text-ink-soft-fg" aria-label={`Play ${c.word}`}>
                <Volume2 className="size-4" aria-hidden />
              </button>
              <span className="min-w-0">
                <span className="block font-bold">
                  {c.word} <span className="ipa font-normal text-fg-2">{c.ipa}</span>
                </span>
                <span className="block text-small text-fg-2">{c.meaning}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* Flashcards ------------------------------------------------------------------- */

export function FlashcardSession() {
  const deck = savedWords;
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  if (i >= deck.length) {
    return (
      <EmptyState
        icon={<Check aria-hidden />}
        title="Deck finished"
        body={`You reviewed ${done.length} cards. Cards you marked hard will come back sooner.`}
        action={{ label: "Back to Review", href: "/review" }}
      />
    );
  }
  const card = deck[i];
  const rate = (label: string) => {
    setDone((d) => [...d, label]);
    setFlipped(false);
    setI((x) => x + 1);
  };
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
      <p className="text-small font-semibold text-fg-2 tabular">
        Card {i + 1} of {deck.length}
      </p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "Show the word" : "Show the meaning"}
        className="grid min-h-72 w-full place-items-center rounded-xl border border-line bg-surface p-8 text-center shadow-float transition-transform active:scale-[0.99]"
      >
        {flipped ? (
          <span className="animate-pop">
            <span className="block text-caption font-bold text-fg-3">{card.type}</span>
            <span className="mt-2 block text-h2 font-semibold">{card.meaning}</span>
            <span className="mt-4 block text-small text-fg-3">Tap to flip back</span>
          </span>
        ) : (
          <span>
            <span className="block font-display text-[3.25rem] font-[750] tracking-[-0.03em]">{card.word}</span>
            <span className="mt-3 block text-small text-fg-3">Say what it means, then tap to check</span>
          </span>
        )}
      </button>
      {flipped ? (
        <div className="grid w-full grid-cols-4 gap-2" role="group" aria-label="How well did you know it?">
          {[
            { l: "Again", c: "bg-bad-soft text-bad" },
            { l: "Hard", c: "bg-warn-soft text-warn" },
            { l: "Good", c: "bg-ok-soft text-ok" },
            { l: "Easy", c: "bg-info-soft text-info" },
          ].map((b) => (
            <button key={b.l} type="button" onClick={() => rate(b.l)} className={cn("h-12 rounded-full font-bold", b.c)}>
              {b.l}
            </button>
          ))}
        </div>
      ) : (
        <Button size="lg" onClick={() => setFlipped(true)}>
          Show meaning
        </Button>
      )}
    </div>
  );
}

/* Personal notebook --------------------------------------------------------- */

export function NotebookTabs() {
  const [tab, setTab] = useState<"words" | "rules" | "notes">("words");
  const [notes, setNotes] = useState<string[]>(["Since + start point (since Monday). For + length of time (for two weeks)."]);
  const [draft, setDraft] = useState("");
  return (
    <>
      <Tabs
        label="Notebook sections"
        value={tab}
        onChange={setTab}
        className="mb-5"
        tabs={[
          { value: "words", label: "Words", count: savedWords.length },
          { value: "rules", label: "Rules", count: 3 },
          { value: "notes", label: "My notes", count: notes.length },
        ]}
      />
      <div role="tabpanel">
        {tab === "words" ? (
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {savedWords.map((w, idx) => (
              <li key={w.word + idx} className="flex items-center gap-4 px-5 py-3.5">
                <button type="button" onClick={() => speak(w.word)} className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-soft text-ink-soft-fg" aria-label={`Play ${w.word}`}>
                  <Volume2 className="size-4" aria-hidden />
                </button>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">
                    {w.word} <span className="font-normal italic text-fg-3">{w.type}</span>
                  </span>
                  <span className="block truncate text-small text-fg-2">{w.meaning}</span>
                </span>
                <span className="hidden text-small text-fg-3 sm:block">Review {w.due.toLowerCase()}</span>
                <span className="flex gap-0.5" aria-label={`Memory strength ${w.strength} of 5`}>
                  {Array.from({ length: 5 }).map((_, k) => (
                    <span key={k} className={cn("h-4 w-1.5 rounded-full", k < w.strength ? "bg-ok-strong" : "bg-muted")} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "rules" ? (
          <ul className="grid gap-3">
            {[
              { t: "Short vowels", b: "In a short word with one vowel between consonants, the vowel is usually short: cat, bed, sit, hot, cup." },
              { t: "Silent e", b: "An e at the end often makes the vowel before it say its name: cap → cape, kit → kite." },
              { t: "Present simple: he, she, it", b: "Add -s or -es to the verb: she works, he watches. Consonant + y becomes -ies: study → studies." },
            ].map((r) => (
              <li key={r.t} className="rounded-lg border border-line bg-surface p-5">
                <p className="font-bold">{r.t}</p>
                <p className="mt-1 text-fg-2">{r.b}</p>
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "notes" ? (
          <div className="grid gap-4">
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                setNotes((n) => [draft.trim(), ...n]);
                setDraft("");
              }}
            >
              <label htmlFor="note" className="text-small font-bold">
                Add a note
              </label>
              <Textarea id="note" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write anything you want to remember" />
              <Button type="submit" disabled={!draft.trim()} className="justify-self-start">
                Add note
              </Button>
            </form>
            <ul className="grid gap-3">
              {notes.map((n, k) => (
                <li key={n + k} className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
                  <p className="flex-1">{n}</p>
                  <button
                    type="button"
                    onClick={() => setNotes((all) => all.filter((_, j) => j !== k))}
                    className="grid size-9 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-bad"
                    aria-label="Delete note"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </>
  );
}

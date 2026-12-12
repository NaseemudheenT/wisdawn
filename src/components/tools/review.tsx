"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { BookA, Check, RotateCcw, Search, Trash2, Volume2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { speak } from "@/lib/speech";
import { logActivity, resolveMistake, useLearner, type LearnerState } from "@/lib/learner-store";
import { dayKey, addDays } from "@/lib/dates";
import { useToast } from "@/components/ui/overlays";

/**
 * Smart review with spaced repetition (the Leitner system): every card has a box from
 * 1 to 5. Knowing it moves it up a box and further into the future (1, 2, 4, 8, 16 days);
 * missing it sends it back to box 1 for tomorrow. Cards are your mistakes and your words.
 */
const KEY = "wisdawn-srs";
type Box = { box: number; due: string };
type Srs = Record<string, Box>;
const INTERVALS = [1, 2, 4, 8, 16];
const listeners = new Set<() => void>();
const readRaw = () => {
  try {
    return localStorage.getItem(KEY) ?? "{}";
  } catch {
    return "{}";
  }
};
function useSrs(): Srs {
  const raw = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    readRaw,
    () => "{}",
  );
  return useMemo(() => JSON.parse(raw) as Srs, [raw]);
}
function grade(id: string, knew: boolean) {
  const all = JSON.parse(readRaw()) as Srs;
  const cur = all[id] ?? { box: 1, due: dayKey() };
  const box = knew ? Math.min(5, cur.box + 1) : 1;
  all[id] = { box, due: addDays(dayKey(), INTERVALS[box - 1]) };
  localStorage.setItem(KEY, JSON.stringify(all));
  listeners.forEach((l) => l());
}

type Card = { id: string; front: string; back: string; why?: string; audio?: string; kind: "mistake" | "word"; mistakeId?: string };
function cardsFor(s: LearnerState): Card[] {
  return [
    ...s.mistakes.map((m) => ({ id: `m:${m.prompt}|${m.correct}`, front: m.prompt, back: m.correct, why: m.why, kind: "mistake" as const, mistakeId: m.id })),
    ...s.words.map((w) => ({ id: `w:${w}`, front: w, back: "", audio: w, kind: "word" as const })),
  ];
}

export function SmartReview() {
  const s = useLearner();
  const srs = useSrs();
  const { toast } = useToast();
  const today = dayKey();
  const [deck, setDeck] = useState<"all" | "mistake" | "word">("all");
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const due = useMemo(() => (s ? cardsFor(s).filter((c) => (deck === "all" || c.kind === deck) && (srs[c.id]?.due ?? today) <= today) : []), [s, srs, deck, today]);
  const card = due[0];
  const [lookup, setLookup] = useState<Record<string, string>>({});
  if (!s) return null;
  const counts = { mistake: cardsFor(s).filter((c) => c.kind === "mistake").length, word: s.words.length };
  const flip = async () => {
    setFlipped(true);
    if (card?.kind === "word" && !lookup[card.front]) {
      try {
        const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(card.front)}`);
        const data = (await res.json()) as { meanings?: { partOfSpeech: string; definitions: { definition: string }[] }[] }[];
        const first = Array.isArray(data) ? data[0]?.meanings?.[0] : undefined;
        setLookup((x) => ({ ...x, [card.front]: first ? `${first.partOfSpeech}: ${first.definitions[0].definition}` : "No meaning found. Try saying it in a sentence." }));
      } catch {
        setLookup((x) => ({ ...x, [card.front]: "Meanings need an internet connection." }));
      }
    }
  };
  const answer = (knew: boolean) => {
    if (!card) return;
    grade(card.id, knew);
    if (knew && card.kind === "mistake" && card.mistakeId && (srs[card.id]?.box ?? 1) >= 3) resolveMistake(card.mistakeId);
    setFlipped(false);
    const n = done + 1;
    setDone(n);
    if (n === 10 && logActivity({ key: `review-${today}`, title: "Smart review", xp: 15, seconds: 300 })) toast({ title: "+15 XP", body: "10 cards reviewed", tone: "ok" });
  };
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div role="radiogroup" aria-label="Deck" className="flex flex-wrap gap-2">
        {(
          [
            ["all", `All (${counts.mistake + counts.word})`],
            ["mistake", `Mistakes (${counts.mistake})`],
            ["word", `My words (${counts.word})`],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={deck === k} onClick={() => { setDeck(k); setFlipped(false); }} className={cn("h-10 rounded-full px-4 text-small font-bold", deck === k ? "bg-brand text-white" : "glass text-fg-2")}>
            {label}
          </button>
        ))}
        <span className="ml-auto self-center text-small font-bold text-fg-2">{due.length} due today · {done} reviewed</span>
      </div>
      {card ? (
        <div className="flip-card mx-auto h-72 w-full" data-flipped={flipped || undefined}>
          <div className="flip-inner">
            <button type="button" onClick={flip} className="flip-face glass grid place-items-center rounded-3xl p-8 text-center">
              <span className="grid gap-3">
                <span className="text-caption font-bold uppercase tracking-wide text-fg-3">{card.kind === "mistake" ? "What's the right answer?" : "What does it mean?"}</span>
                <span className="font-display text-h1 font-[700]">{card.front}</span>
                <span className="text-small font-semibold text-fg-3">Tap to turn the card</span>
              </span>
            </button>
            <div className="flip-face flip-back glass grid place-items-center rounded-3xl p-8 text-center">
              <div className="grid gap-3">
                {card.kind === "mistake" ? (
                  <>
                    <p className="font-display text-h2 font-[700] text-ok">{card.back}</p>
                    {card.why ? <p className="text-fg-2">{card.why}</p> : null}
                  </>
                ) : (
                  <>
                    <p className="font-display text-h1 font-[700]">{card.front}</p>
                    <p className="text-fg-2">{lookup[card.front] ?? "Looking it up…"}</p>
                  </>
                )}
                <button type="button" onClick={() => speak(card.kind === "word" ? card.front : card.back)} className="mx-auto inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-small font-bold">
                  <Volume2 className="size-4" aria-hidden /> Listen
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass grid gap-3 rounded-3xl p-10 text-center">
          <p className="font-display text-h2 font-[600]">All caught up!</p>
          <p className="text-fg-2">Nothing is due today in this deck. Cards come back on the day you are about to forget them.</p>
          <Link href="/learn" className="mx-auto font-bold text-ink hover:underline">
            Learn something new
          </Link>
        </div>
      )}
      {card && flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => answer(false)} className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-bad/40 bg-bad-soft font-bold text-bad">
            <X className="size-5" aria-hidden /> Not yet
          </button>
          <button type="button" onClick={() => answer(true)} className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-ok-strong font-bold text-white">
            <Check className="size-5" aria-hidden /> I knew it
          </button>
        </div>
      ) : null}
      <p className="text-center text-caption font-semibold text-fg-3">Box {card ? (srs[card.id]?.box ?? 1) : "–"} of 5. Each box waits longer: 1, 2, 4, 8, then 16 days.</p>
    </div>
  );
}

/* My words --------------------------------------------------------------------------------------- */

export function MyWords() {
  const s = useLearner();
  const srs = useSrs();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [meanings, setMeanings] = useState<Record<string, string>>({});
  if (!s) return null;
  const words = s.words.filter((w) => w.includes(q.toLowerCase())).sort();
  const show = async (w: string) => {
    setOpen(open === w ? null : w);
    if (meanings[w]) return;
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`);
      const data = (await res.json()) as { meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[] }[];
      const first = Array.isArray(data) ? data[0]?.meanings?.[0] : undefined;
      setMeanings((x) => ({ ...x, [w]: first ? `${first.partOfSpeech}: ${first.definitions[0].definition}` : "No meaning found." }));
    } catch {
      setMeanings((x) => ({ ...x, [w]: "Meanings need an internet connection." }));
    }
  };
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your words" className="h-12 w-full rounded-full border border-line bg-subtle pl-11 pr-4 focus:border-ink focus:outline-none" />
        </label>
        <Link href="/review" className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white">
          <RotateCcw className="size-4" aria-hidden /> Review with flashcards
        </Link>
      </div>
      <p className="text-small font-bold text-fg-2">
        {s.words.length} words · {s.words.filter((w) => (srs[`w:${w}`]?.box ?? 0) >= 4).length} mastered
      </p>
      {words.length ? (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {words.map((w) => {
            const box = srs[`w:${w}`]?.box ?? 0;
            return (
              <li key={w} className="glass rounded-2xl p-3">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => speak(w)} className="grid size-9 place-items-center rounded-full bg-ink-soft text-ink-soft-fg" aria-label={`Hear ${w}`}>
                    <Volume2 className="size-4" aria-hidden />
                  </button>
                  <button type="button" onClick={() => show(w)} className="min-w-0 flex-1 truncate text-left font-bold" aria-expanded={open === w}>
                    {w}
                  </button>
                  <span className="flex gap-0.5" title={`Box ${box} of 5`} aria-label={`Strength ${box} of 5`}>
                    {[1, 2, 3, 4, 5].map((k) => (
                      <span key={k} className={cn("h-3 w-1.5 rounded-full", k <= box ? "bg-ok-strong" : "bg-muted")} />
                    ))}
                  </span>
                </div>
                {open === w ? <p className="mt-2 text-small text-fg-2">{meanings[w] ?? "Looking it up…"}</p> : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="glass grid gap-2 rounded-3xl p-8 text-center">
          <BookA className="mx-auto size-10 text-ink" aria-hidden />
          <p className="font-bold">No words yet</p>
          <p className="text-fg-2">Words from your lessons appear here, and any word you save while reading a book.</p>
        </div>
      )}
      <p className="text-caption font-semibold text-fg-3">
        <Trash2 className="mr-1 inline size-3" aria-hidden />
        Words stay so you can keep reviewing them; they fade as you master them.
      </p>
    </div>
  );
}

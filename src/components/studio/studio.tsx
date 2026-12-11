"use client";

import { GrammarCheck } from "./grammar-check";
import { MyMusic } from "./my-music";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BookmarkPlus, Copy, Feather, Music, Pause, Play, Search, Trash2, Volume2, Wand2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/ui/overlays";
import { logActivity } from "@/lib/learner-store";
import { useTheme } from "@/components/shell/preview";
import { phaseNames, weatherNames } from "@/lib/theme";
import { AmbientSwitch, setAmbient, useAmbient } from "./ambient";

/* Shared ---------------------------------------------------------------- */

function speakText(text: string, rate = 0.95, onend?: () => void) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const v = window.speechSynthesis.getVoices().find((x) => x.lang === "en-GB") ?? null;
  if (v) u.voice = v;
  u.lang = "en-GB";
  u.rate = rate;
  if (onend) u.onend = onend;
  window.speechSynthesis.speak(u);
}

/** Rough English syllable count: good enough to help with rhythm. */
export function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const core = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = core.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/* Writing desk ------------------------------------------------------------ */

type Kind = "Poem" | "Story" | "Journal" | "Letter";
type Piece = { id: string; kind: Kind; title: string; text: string; updated: string };
const PIECES = "wisdawn-pieces";

const prompts: Record<Kind, string[]> = {
  Poem: ["Write four lines about the sky outside your window.", "A poem about a cup of tea, with a rhyme at the end of lines 2 and 4.", "Describe the rain using three of your five senses.", "A short poem that starts: “In the morning, I…”", "Write about a place you love. Use a colour in every line."],
  Story: ["A red bus stops, and someone you know gets on. What happens next?", "Write about a key that opens a door you have never seen before.", "Your phone speaks English to you one morning. What does it say?", "Tell the story of the best day of your last holiday."],
  Journal: ["What did you learn today, and where will you use it?", "Three good things that happened this week.", "Describe your morning routine in five sentences.", "What is one English word you love, and why?"],
  Letter: ["Write to a friend and invite them for a day out in London.", "Write a thank-you note to a teacher.", "Write to your future self, one year from today.", "Write to a hotel to ask about a room for two nights."],
};

const readPieces = () => {
  try {
    return localStorage.getItem(PIECES) ?? "[]";
  } catch {
    return "[]";
  }
};
const piecesListeners = new Set<() => void>();
function usePieces(): Piece[] {
  const raw = useSyncExternalStore(
    (fn) => {
      piecesListeners.add(fn);
      return () => piecesListeners.delete(fn);
    },
    readPieces,
    () => "[]",
  );
  try {
    return JSON.parse(raw) as Piece[];
  } catch {
    return [];
  }
}
function writePieces(list: Piece[]) {
  try {
    localStorage.setItem(PIECES, JSON.stringify(list));
  } catch {}
  piecesListeners.forEach((l) => l());
}

/** Friendly checks a teacher would point out first. */
function checks(text: string) {
  const out: string[] = [];
  if (/(^|[\s(])i([\s',.!?]|$)/.test(text)) out.push("Write “I” with a capital letter.");
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim());
  if (sentences.some((s) => /^[a-z]/.test(s.trim()))) out.push("Start each sentence with a capital letter.");
  const rep = text.match(/\b(\w+)\s+\1\b/i);
  if (rep) out.push(`The word “${rep[1]}” appears twice in a row.`);
  if (/ {2,}/.test(text)) out.push("There are some double spaces.");
  if (/\s[,.!?]/.test(text)) out.push("Put no space before , . ! or ?");
  const long = sentences.find((s) => s.split(/\s+/).length > 30);
  if (long) out.push("One sentence is very long. Try splitting it in two.");
  if (text.trim() && !/[.!?”"]$/.test(text.trim())) out.push("End your last sentence with . ! or ?");
  return out;
}

function WritingDesk() {
  const { toast } = useToast();
  const pieces = usePieces();
  const [kind, setKind] = useState<Kind>("Poem");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [id, setId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<"rel_rhy" | "ml" | "rel_syn">("rel_rhy");
  const [results, setResults] = useState<string[] | null>(null);
  const [searching, setSearching] = useState(false);
  const day = useSyncExternalStore(
    () => () => {},
    () => Math.floor(Date.now() / 86_400_000),
    () => 0,
  );
  const prompt = prompts[kind][day % prompts[kind].length];
  const lines = text.split("\n");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const tips = checks(text);

  const find = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const word = q.trim().toLowerCase();
    if (!word) return;
    setSearching(true);
    try {
      const res = await fetch(`https://api.datamuse.com/words?${mode}=${encodeURIComponent(word)}&max=24`);
      const data = (await res.json()) as { word: string }[];
      setResults(data.map((d) => d.word).filter((w) => !w.includes(" ") || mode === "ml"));
    } catch {
      setResults([]);
      toast({ title: "Couldn’t reach the word finder", body: "Check your internet connection and try again.", tone: "warn" });
    } finally {
      setSearching(false);
    }
  };

  const savePiece = () => {
    if (!text.trim()) return;
    const now = new Date().toISOString();
    const pid = id ?? `p${Date.now()}`;
    const next: Piece = { id: pid, kind, title: title.trim() || `Untitled ${kind.toLowerCase()}`, text, updated: now };
    writePieces([next, ...pieces.filter((p) => p.id !== pid)]);
    setId(pid);
    // writing counts as practice: 10 XP the first time a piece reaches 30 words, once per piece
    const earned = words >= 30 && logActivity({ key: `write-${pid}`, title: `Wrote “${next.title}”`, xp: 10, seconds: Math.min(1800, words * 6) });
    toast({ title: earned ? "Saved · +10 XP" : "Saved", body: earned ? `“${next.title}” is in your pieces. Writing practice counts towards today's goal.` : `“${next.title}” is in your pieces.`, tone: "ok" });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid content-start gap-4">
        <div role="radiogroup" aria-label="What are you writing?" className="flex flex-wrap gap-2">
          {(Object.keys(prompts) as Kind[]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={cn("h-10 rounded-full px-4 text-small font-bold transition-colors", kind === k ? "bg-brand text-white" : "bg-subtle text-fg-2 hover:text-fg")}>
              {k}
            </button>
          ))}
        </div>
        <div className="glass flex items-start gap-3 rounded-2xl p-4">
          <Wand2 className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-small font-bold text-fg-2">Today&rsquo;s idea</p>
            <p className="font-semibold">{prompt}</p>
          </div>
        </div>
        {/* The page */}
        <div className="writing-paper relative overflow-hidden rounded-xl">
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 80))} placeholder="Title" className="w-full bg-transparent px-8 pb-2 pt-7 font-serif-book text-[26px] font-bold text-[#2a2118] placeholder:text-[#b8a888] focus:outline-none" />
          <div className="relative flex">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={kind === "Poem" ? "Write your first line here…" : "Start writing…"}
              spellCheck
              rows={14}
              className="writing-lines min-h-[420px] w-full resize-y bg-transparent px-8 pb-8 font-serif-book text-[18px] text-[#2c241b] placeholder:text-[#b8a888] focus:outline-none"
            />
            {kind === "Poem" && text ? (
              <ol className="pointer-events-none absolute right-3 top-0 font-serif-book text-[12px] leading-[32px] text-[#a08a62]" aria-label="Syllables per line">
                {lines.map((l, i) => (
                  <li key={i}>{l.trim() ? `${l.split(/\s+/).reduce((n, w) => n + syllables(w), 0)} syl` : " "}</li>
                ))}
              </ol>
            ) : null}
          </div>
        </div>
        <GrammarCheck text={text} onChange={setText} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-small font-semibold text-fg-2">
            {words} words · {lines.filter((l) => l.trim()).length} lines
          </span>
          <span className="flex-1" />
          <button type="button" onClick={() => text.trim() && speakText(text.replace(/\n/g, ". "))} className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-small font-bold hover:border-line-strong">
            <Volume2 className="size-4" aria-hidden /> Read it to me
          </button>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(`${title ? `${title}\n\n` : ""}${text}`);
              toast({ title: "Copied", tone: "ok" });
            }}
            className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-small font-bold hover:border-line-strong"
          >
            <Copy className="size-4" aria-hidden /> Copy
          </button>
          <button type="button" onClick={savePiece} disabled={!text.trim()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-small font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)] disabled:opacity-50">
            <BookmarkPlus className="size-4" aria-hidden /> Save
          </button>
        </div>
        {text.trim() ? (
          <div className="glass rounded-2xl p-4">
            <p className="mb-2 font-bold">Teacher&rsquo;s checks</p>
            {tips.length ? (
              <ul className="grid list-disc gap-1 pl-5 text-small font-semibold text-fg-2">
                {tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : (
              <p className="text-small font-semibold text-ok">Looks tidy: capitals, spaces and punctuation are all fine.</p>
            )}
          </div>
        ) : null}
      </div>

      <aside className="grid content-start gap-4">
        <form onSubmit={find} className="glass grid gap-3 rounded-2xl p-4">
          <p className="font-bold">Word finder</p>
          <div role="radiogroup" aria-label="Find" className="flex flex-wrap gap-1.5">
            {(
              [
                ["rel_rhy", "Rhymes"],
                ["rel_syn", "Synonyms"],
                ["ml", "Means like"],
              ] as const
            ).map(([m, label]) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={cn("h-8 rounded-full px-3 text-caption font-bold", mode === m ? "bg-ink-soft text-ink-soft-fg" : "bg-subtle text-fg-2")}>
                {label}
              </button>
            ))}
          </div>
          <div className="relative">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a word, like “sky”" className="h-11 w-full rounded-xl border border-line bg-subtle pl-4 pr-11 text-small focus:border-ink focus:outline-none" />
            <button type="submit" className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg text-fg-2 hover:bg-muted" aria-label="Find words">
              <Search className="size-4" aria-hidden />
            </button>
          </div>
          {searching ? <p className="text-small text-fg-2">Finding words…</p> : null}
          {results ? (
            results.length ? (
              <div className="flex flex-wrap gap-1.5">
                {results.map((w) => (
                  <button key={w} type="button" onClick={() => setText((t) => `${t}${t && !t.endsWith(" ") && !t.endsWith("\n") ? " " : ""}${w}`)} className="rounded-full border border-line px-2.5 py-1 text-small font-semibold hover:border-ink" title="Add to your text">
                    {w}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-small text-fg-2">No words found. Try another word.</p>
            )
          ) : (
            <p className="text-small text-fg-2">Tap a word to add it to your writing.</p>
          )}
        </form>
        <div className="glass rounded-2xl p-4">
          <p className="mb-2 font-bold">Your pieces</p>
          {pieces.length ? (
            <ul className="grid gap-1">
              {pieces.map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setId(p.id);
                      setKind(p.kind);
                      setTitle(p.title);
                      setText(p.text);
                    }}
                    className="min-w-0 flex-1 rounded-lg px-2 py-1.5 text-left hover:bg-subtle"
                  >
                    <span className="block truncate font-bold">{p.title}</span>
                    <span className="text-caption font-semibold text-fg-3">
                      {p.kind} · {new Date(p.updated).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </span>
                  </button>
                  <button type="button" onClick={() => writePieces(pieces.filter((x) => x.id !== p.id))} className="grid size-8 place-items-center rounded-lg text-fg-3 hover:bg-subtle hover:text-bad" aria-label={`Delete ${p.title}`}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-small text-fg-2">Saved poems, stories, journals and letters appear here. They stay on this device.</p>
          )}
        </div>
      </aside>
    </div>
  );
}

/* Calm music ---------------------------------------------------------------- */

function CalmMusic() {
  const { phase, weather } = useTheme();
  const on = useAmbient().on;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="glass relative overflow-hidden rounded-2xl p-8">
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => setAmbient({ on: !on })} className="grid size-20 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_8px_30px_-6px_rgb(47_91_255/0.7)] transition-transform hover:scale-105 active:scale-95" aria-label={on ? "Pause calm music" : "Play calm music"}>
            {on ? <Pause className="size-8" aria-hidden /> : <Play className="ml-1 size-8" aria-hidden />}
          </button>
          <div>
            <p className="font-display text-h2 font-[600]">Calm music</p>
            <p className="text-fg-2">
              Soft music with the sounds of your sky now: {phaseNames[phase].toLowerCase()}, {weatherNames[weather].toLowerCase()}.
            </p>
          </div>
        </div>
        <div className="mt-8 flex h-24 items-end gap-1.5" aria-hidden>
          {Array.from({ length: 36 }, (_, i) => (
            <span key={i} className={cn("w-full rounded-full bg-[linear-gradient(180deg,#2ee6c5,#2f8cff)]", on ? "animate-eq" : "")} style={{ height: `${18 + ((i * 37) % 70)}%`, animationDelay: `${(i % 9) * 0.13}s`, opacity: on ? 0.9 : 0.3 }} />
          ))}
        </div>
        <p className="mt-6 text-small font-semibold text-fg-2">Made live in your browser: no adverts, no downloads. It keeps playing while you study anywhere in Wisdawn.</p>
      </div>
      <div className="glass rounded-2xl p-5">
        <AmbientSwitch />
      </div>
    </div>
  );
}

/* Rhythm chants -------------------------------------------------------------- */

const CHANTS: { title: string; level: string; lines: string[] }[] = [
  { title: "Good morning", level: "Pre-A1", lines: ["Good morning! How are you?", "I'm fine, thanks. And you?", "Very well, thank you.", "Have a lovely day!"] },
  { title: "What time is it?", level: "A1", lines: ["What time is it? It's eight o'clock.", "Time for breakfast, time to walk.", "What time is it? It's half past three.", "Time for a biscuit and a cup of tea."] },
  { title: "Days of the week", level: "A1", lines: ["Monday, Tuesday, Wednesday too,", "Thursday, Friday, me and you.", "Saturday, Sunday, time to play,", "Seven days in every week!"] },
  { title: "Where's my phone?", level: "A2", lines: ["Where's my phone? I can't find my phone!", "Is it in your bag? No, it's not at home.", "Is it on the table? Is it on the chair?", "Here it is, in my pocket! It was always there."] },
];

function Chants() {
  const [current, setCurrent] = useState<number | null>(null);
  const [line, setLine] = useState(-1);
  const [beat, setBeat] = useState(-1);
  const timer = useRef<number | null>(null);
  const ctx = useRef<AudioContext | null>(null);

  const stop = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setCurrent(null);
    setLine(-1);
    setBeat(-1);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };
  useEffect(() => stop, []);

  const click = (strong: boolean) => {
    try {
      ctx.current ??= new AudioContext();
      const c = ctx.current;
      const t = c.currentTime;
      const o = c.createOscillator();
      o.frequency.setValueAtTime(strong ? 150 : 900, t);
      o.frequency.exponentialRampToValueAtTime(strong ? 45 : 400, t + 0.12);
      const g = c.createGain();
      g.gain.setValueAtTime(strong ? 0.5 : 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 0.16);
    } catch {}
  };

  const play = (i: number) => {
    stop();
    setCurrent(i);
    const lines = CHANTS[i].lines;
    const bpm = 92;
    let b = 0;
    const total = (lines.length + 1) * 4 * 2; // each line twice: hear it, then say it
    timer.current = window.setInterval(() => {
      const bar = Math.floor(b / 4);
      const inBar = b % 4;
      click(inBar === 0);
      setBeat(inBar);
      if (bar > 0 && inBar === 0) {
        const li = Math.floor((bar - 1) / 2);
        const yourTurn = (bar - 1) % 2 === 1;
        if (li < lines.length) {
          setLine(li * 2 + (yourTurn ? 1 : 0));
          if (!yourTurn) speakText(lines[li], 1.05);
        }
      }
      b += 1;
      if (b > total) stop();
    }, 60_000 / bpm);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {CHANTS.map((c, i) => {
        const active = current === i;
        return (
          <div key={c.title} className={cn("glass rounded-2xl p-5 transition-shadow", active && "shadow-[0_0_0_2px_var(--ink)]")}>
            <div className="mb-3 flex items-center gap-3">
              <button type="button" onClick={() => (active ? stop() : play(i))} className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white" aria-label={active ? `Stop ${c.title}` : `Play ${c.title}`}>
                {active ? <Pause className="size-5" aria-hidden /> : <Music className="size-5" aria-hidden />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="font-display text-h3 font-[600]">{c.title}</p>
                <p className="text-caption font-bold text-fg-2">{c.level} · Listen, then say it on the beat</p>
              </div>
              {active ? (
                <div className="flex gap-1" aria-hidden>
                  {[0, 1, 2, 3].map((k) => (
                    <span key={k} className={cn("size-2.5 rounded-full transition-colors", beat === k ? "bg-ink" : "bg-muted")} />
                  ))}
                </div>
              ) : null}
            </div>
            <ol className="grid gap-1.5">
              {c.lines.map((l, li) => (
                <li key={l} className={cn("rounded-lg px-3 py-1.5 font-semibold transition-colors", active && line === li * 2 && "bg-ink-soft text-ink-soft-fg", active && line === li * 2 + 1 && "bg-hl-soft text-fg")}>
                  {l}
                  {active && line === li * 2 + 1 ? <span className="ml-2 text-caption font-bold text-warn">Your turn!</span> : null}
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

/* The studio ------------------------------------------------------------------ */

export function Studio() {
  const [tab, setTab] = useState<"write" | "music" | "chants">("write");
  const tabs = [
    { id: "write", label: "Write", icon: Feather },
    { id: "music", label: "Calm music", icon: Volume2 },
    { id: "chants", label: "Rhythm chants", icon: Music },
  ] as const;
  return (
    <div className="grid gap-6">
      <div role="tablist" aria-label="Studio" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold transition-colors", tab === t.id ? "bg-brand text-white shadow-[0_4px_0_rgb(0_0_0/0.2)]" : "glass text-fg-2 hover:text-fg")}>
            <t.icon className="size-4" aria-hidden /> {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === "write" ? (
          <WritingDesk />
        ) : tab === "music" ? (
          <div className="grid gap-6">
            <CalmMusic />
            <MyMusic />
          </div>
        ) : (
          <Chants />
        )}
      </div>
    </div>
  );
}

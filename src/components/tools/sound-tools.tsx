"use client";

import { explainThenAsk } from "@/lib/permissions";
import { useMemo, useState } from "react";
import { Check, Mic, RotateCcw, Volume2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { getRecognition, normalize, speak } from "@/lib/speech";
import { playSfx } from "@/lib/sfx";
import { logActivity } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { useToast } from "@/components/ui/overlays";
import { allQuestions, seededShuffle } from "@/lib/questions";
import { matchWords } from "@/components/library/speak-practice";

/* Minimal pairs: hear the difference, then say it --------------------------------------- */

const PAIRS: [string, string, string][] = [
  ["ship", "sheep", "/ɪ/ short, /iː/ long"],
  ["live", "leave", "/ɪ/ and /iː/"],
  ["full", "fool", "/ʊ/ and /uː/"],
  ["cat", "cut", "/æ/ and /ʌ/"],
  ["bad", "bed", "/æ/ and /e/"],
  ["hat", "heart", "/æ/ and /ɑː/"],
  ["walk", "work", "/ɔː/ and /ɜː/"],
  ["light", "right", "/l/ and /r/"],
  ["very", "berry", "/v/ and /b/"],
  ["think", "sink", "/θ/ and /s/"],
  ["three", "tree", "/θ/ and /t/"],
  ["they", "day", "/ð/ and /d/"],
  ["fan", "van", "/f/ and /v/"],
  ["sip", "zip", "/s/ and /z/"],
  ["chip", "ship", "/tʃ/ and /ʃ/"],
  ["jet", "yet", "/dʒ/ and /j/"],
  ["pen", "pan", "/e/ and /æ/"],
  ["hot", "hut", "/ɒ/ and /ʌ/"],
  ["sing", "sin", "/ŋ/ and /n/"],
  ["wine", "vine", "/w/ and /v/"],
];

export function MinimalPairs() {
  const { toast } = useToast();
  const order = useMemo(() => seededShuffle(PAIRS, dayKey()), []);
  const [i, setI] = useState(0);
  const [target, setTarget] = useState<0 | 1 | null>(null);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [score, setScore] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  const pair = order[i];
  const play = () => {
    const t: 0 | 1 = target ?? (Math.random() < 0.5 ? 0 : 1);
    setTarget(t);
    speak(pair[t], { rate: 0.8 });
  };
  const pick = (w: 0 | 1) => {
    if (target === null || picked !== null) return;
    setPicked(w);
    const ok = w === target;
    if (ok) setScore(score + 1);
    playSfx(ok ? "correct" : "wrong");
  };
  const say = async (w: string) => {
    const r = getRecognition();
    if (!r) return setSaid("Speech recognition works in Chrome, Edge and Safari.");
    if (!(await explainThenAsk("microphone"))) return;
    r.lang = "en-GB";
    r.interimResults = false;
    r.maxAlternatives = 3;
    r.onresult = (e) => {
      const alts = Array.from(e.results[0] as ArrayLike<{ transcript: string }>).map((a) => normalize(a.transcript));
      setSaid(alts.some((a) => a.split(" ").includes(w)) ? `Yes! I heard “${w}”.` : `I heard “${alts[0] ?? "nothing"}”. Try “${w}” again.`);
    };
    r.onerror = () => setSaid("I couldn't hear you. Check the microphone and try again.");
    r.start();
    setSaid("Listening…");
  };
  const nextPair = () => {
    if (i + 1 >= order.length) {
      if (logActivity({ key: `pairs-${dayKey()}`, title: "Minimal pairs", xp: 15, seconds: 300 })) toast({ title: "+15 XP", body: `${score}/${order.length} sounds heard right`, tone: "ok" });
      setI(0);
      setScore(0);
    } else setI(i + 1);
    setTarget(null);
    setPicked(null);
    setSaid(null);
  };
  return (
    <div className="glass mx-auto grid max-w-2xl gap-5 rounded-3xl p-6">
      <div className="flex items-center justify-between">
        <p className="text-small font-bold text-fg-2">
          Pair {i + 1} of {order.length} · {pair[2]}
        </p>
        <p className="text-small font-bold tabular">Score {score}</p>
      </div>
      <button type="button" onClick={play} className="mx-auto grid size-24 place-items-center rounded-full bg-brand text-white shadow-[0_10px_30px_-8px_rgb(61_92_255/0.8)] transition-transform hover:scale-105" aria-label="Play a word">
        <Volume2 className="size-10" aria-hidden />
      </button>
      <p className="text-center text-fg-2">{target === null ? "Press play, then choose the word you heard." : "Which word did you hear?"}</p>
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((k) => {
          const w = pair[k as 0 | 1];
          const show = picked !== null;
          return (
            <button key={w} type="button" onClick={() => pick(k as 0 | 1)} disabled={target === null || picked !== null} className={cn("flex h-20 items-center justify-center gap-2 rounded-2xl border-2 font-display text-h2 font-[600] transition-colors", show && k === target ? "border-ok bg-ok-soft" : show && k === picked ? "border-bad bg-bad-soft" : "border-line hover:border-ink")}>
              {w}
              {show && k === target ? <Check className="size-6 text-ok" aria-hidden /> : show && k === picked ? <X className="size-6 text-bad" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <div className="grid gap-3 rounded-2xl bg-subtle p-4">
          <p className="font-bold">Now say both words:</p>
          <div className="flex flex-wrap gap-2">
            {[pair[0], pair[1]].map((w) => (
              <span key={w} className="inline-flex items-center gap-1 rounded-xl bg-elevated p-1">
                <button type="button" onClick={() => speak(w, { rate: 0.8 })} className="grid size-9 place-items-center rounded-lg hover:bg-subtle" aria-label={`Hear ${w}`}>
                  <Volume2 className="size-4" aria-hidden />
                </button>
                <span className="px-1 font-bold">{w}</span>
                <button type="button" onClick={() => say(w)} className="grid size-9 place-items-center rounded-lg bg-brand text-white" aria-label={`Say ${w}`}>
                  <Mic className="size-4" aria-hidden />
                </button>
              </span>
            ))}
          </div>
          {said ? <p className="text-small font-bold">{said}</p> : null}
          <button type="button" onClick={nextPair} className="h-11 justify-self-start rounded-xl bg-brand px-5 font-bold text-white">
            Next pair
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* Dictation: listen and write --------------------------------------------------------------- */

function sentencesPool() {
  // sentences from the course's gap-fill questions with the right answer put back
  return Array.from(
    new Set(
      allQuestions()
        .filter((q) => q.prompt.includes("___"))
        .map((q) => q.prompt.replace("___", q.options[q.answer]).replace(/\s+/g, " ").trim())
        .filter((t) => t.split(" ").length >= 4 && t.split(" ").length <= 12 && /^[A-Z]/.test(t)),
    ),
  );
}

export function Dictation() {
  const { toast } = useToast();
  const list = useMemo(() => seededShuffle(sentencesPool(), `dict-${dayKey()}`).slice(0, 8), []);
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<{ hit: boolean[]; score: number } | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const target = list[i] ?? "";
  const words = target.split(/\s+/);
  const check = () => {
    const r = matchWords(target, text);
    setChecked(r);
    playSfx(r.score >= 90 ? "correct" : "wrong");
  };
  const next = () => {
    const all = [...scores, checked?.score ?? 0];
    setScores(all);
    if (i + 1 >= list.length) {
      const avg = Math.round(all.reduce((a, b) => a + b, 0) / all.length);
      if (logActivity({ key: `dictation-${dayKey()}`, title: "Dictation", xp: 15, seconds: 360 })) toast({ title: "+15 XP", body: `Dictation: ${avg}% on average`, tone: "ok" });
      setScores([]);
      setI(0);
    } else setI(i + 1);
    setText("");
    setChecked(null);
  };
  if (!target) return <p className="text-fg-2">Dictation is loading…</p>;
  return (
    <div className="glass mx-auto grid max-w-2xl gap-5 rounded-3xl p-6">
      <p className="text-small font-bold text-fg-2">
        Sentence {i + 1} of {list.length}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => speak(target, { rate: 0.9 })} className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white">
          <Volume2 className="size-5" aria-hidden /> Listen
        </button>
        <button type="button" onClick={() => speak(target, { rate: 0.6 })} className="inline-flex h-12 items-center gap-2 rounded-xl border-2 border-line px-5 font-bold hover:border-line-strong">
          <RotateCcw className="size-4" aria-hidden /> Slowly
        </button>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Write what you hear…" className="w-full rounded-2xl border-2 border-line bg-subtle p-4 font-serif-book text-[18px] focus:border-ink focus:outline-none" />
      {checked ? (
        <div className="rounded-2xl bg-subtle p-4">
          <p className="font-serif-book text-[18px]">
            {(() => {
              let k = 0;
              return words.map((w, j) => {
                const isWord = normalize(w).length > 0;
                const ok = isWord ? checked.hit[k++] : true;
                return (
                  <span key={j} className={cn(isWord && (ok ? "text-ok" : "rounded bg-bad-soft text-bad"))}>
                    {w}{" "}
                  </span>
                );
              });
            })()}
          </p>
          <p className="mt-2 font-bold">{checked.score}% of the words right.</p>
        </div>
      ) : null}
      <div className="flex gap-2">
        {!checked ? (
          <button type="button" onClick={check} disabled={!text.trim()} className="h-12 rounded-xl bg-brand px-6 font-bold text-white disabled:opacity-50">
            Check
          </button>
        ) : (
          <button type="button" onClick={next} className="h-12 rounded-xl bg-brand px-6 font-bold text-white">
            {i + 1 >= list.length ? "Finish" : "Next sentence"}
          </button>
        )}
      </div>
    </div>
  );
}

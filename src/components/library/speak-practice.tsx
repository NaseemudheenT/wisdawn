"use client";

import { explainThenAsk } from "@/lib/permissions";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Square, Volume2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { getRecognition, normalize, speak } from "@/lib/speech";

/**
 * Read-aloud trainer: the learner reads a passage, the browser's British-English
 * speech recognition listens, and every word is marked as heard or missed.
 * Works in Chrome, Edge and Safari; other browsers are told plainly.
 */

/** Which target words were said, in order (longest common subsequence on words). */
export function matchWords(target: string, said: string) {
  const t = normalize(target).split(" ").filter(Boolean);
  const s = normalize(said).split(" ").filter(Boolean);
  const dp = Array.from({ length: t.length + 1 }, () => new Array<number>(s.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i -= 1)
    for (let j = s.length - 1; j >= 0; j -= 1) dp[i][j] = t[i] === s[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array<boolean>(t.length).fill(false);
  let i = 0;
  let j = 0;
  while (i < t.length && j < s.length) {
    if (t[i] === s[j]) {
      hit[i] = true;
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i += 1;
    else j += 1;
  }
  return { hit, score: t.length ? Math.round((hit.filter(Boolean).length / t.length) * 100) : 0 };
}

export function SpeakPractice({ passages, onClose, title = "Read aloud" }: { passages: string[]; onClose: () => void; title?: string }) {
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [result, setResult] = useState<{ hit: boolean[]; score: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<ReturnType<typeof getRecognition>>(null);
  const supported = useMemo(() => typeof window !== "undefined" && getRecognition() !== null, []);
  const passage = passages[index] ?? "";
  const words = useMemo(() => passage.split(/\s+/).filter(Boolean), [passage]);

  useEffect(() => () => rec.current?.stop(), []);

  const start = async () => {
    setError(null);
    setResult(null);
    setHeard("");
    const r = getRecognition();
    if (!r) return;
    if (!(await explainThenAsk("microphone"))) return;
    rec.current = r;
    r.lang = "en-GB";
    r.interimResults = true;
    r.maxAlternatives = 1;
    (r as unknown as { continuous: boolean }).continuous = true;
    let finalText = "";
    r.onresult = (e) => {
      let interim = "";
      finalText = "";
      for (let i = 0; i < e.results.length; i += 1) {
        const res = e.results[i] as unknown as { isFinal?: boolean } & ArrayLike<{ transcript: string }>;
        if (res.isFinal) finalText += `${res[0].transcript} `;
        else interim += res[0].transcript;
      }
      setHeard(`${finalText}${interim}`);
    };
    r.onerror = (e) => {
      setError(e.error === "not-allowed" ? "Allow the microphone for this site to practise speaking." : e.error === "no-speech" ? "I didn't hear anything. Try again a little louder." : "Speech recognition stopped. Try again.");
      setListening(false);
    };
    r.onend = () => {
      setListening(false);
      setHeard((h) => {
        if (h.trim()) setResult(matchWords(passage, h));
        return h;
      });
    };
    r.start();
    setListening(true);
  };
  const stop = () => rec.current?.stop();

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl animate-rise rounded-3xl border border-line bg-elevated p-5 shadow-[var(--shadow-3)] sm:bottom-6" role="dialog" aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-h3 font-[600]">{title}</p>
          <p className="text-caption font-bold text-fg-2">
            Passage {index + 1} of {passages.length} · read it in your best British English
          </p>
        </div>
        <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-subtle" aria-label="Close speaking practice">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <p className="max-h-48 overflow-y-auto rounded-2xl bg-subtle p-4 font-serif-book text-[17px] leading-relaxed">
        {result
          ? (() => {
              let k = 0;
              return words.map((w, i) => {
                const isWord = normalize(w).length > 0;
                const ok = isWord ? result.hit[k++] : true;
                return (
                  <span key={i} className={cn(isWord && (ok ? "text-ok" : "rounded bg-bad-soft text-bad"))}>
                    {w}{" "}
                  </span>
                );
              });
            })()
          : passage}
      </p>
      {heard ? <p className="mt-3 text-small text-fg-2">I heard: &ldquo;{heard.trim()}&rdquo;</p> : null}
      {result ? (
        <p className={cn("mt-2 font-bold", result.score >= 85 ? "text-ok" : result.score >= 60 ? "text-warn" : "text-bad")}>
          {result.score}% of the words were clear.{" "}
          {result.score >= 85 ? "Excellent reading!" : result.score >= 60 ? "Good. Try the red words again." : "Listen first, then try again slowly."}
        </p>
      ) : null}
      {error ? <p className="mt-2 text-small font-bold text-bad">{error}</p> : null}
      {!supported ? <p className="mt-2 text-small font-bold text-warn">Speech recognition works in Chrome, Edge and Safari. You can still listen to every passage.</p> : null}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => speak(passage, { rate: 0.9 })} className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-line px-4 font-bold hover:border-line-strong">
          <Volume2 className="size-4" aria-hidden /> Listen first
        </button>
        {supported ? (
          <button type="button" onClick={listening ? stop : start} className={cn("inline-flex h-11 items-center gap-2 rounded-xl px-5 font-bold text-white", listening ? "bg-bad-strong" : "bg-brand shadow-[0_4px_0_rgb(0_0_0/0.2)]")}>
            {listening ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
            {listening ? "Stop" : result ? "Try again" : "Start speaking"}
          </button>
        ) : null}
        <span className="flex-1" />
        <button type="button" disabled={index === 0} onClick={() => { setIndex(index - 1); setResult(null); setHeard(""); }} className="h-11 rounded-xl px-4 font-bold text-fg-2 hover:bg-subtle disabled:opacity-40">
          Back
        </button>
        <button type="button" disabled={index >= passages.length - 1} onClick={() => { setIndex(index + 1); setResult(null); setHeard(""); }} className="h-11 rounded-xl px-4 font-bold text-ink hover:bg-subtle disabled:opacity-40">
          Next passage
        </button>
      </div>
      {listening ? <p className="mt-3 flex items-center gap-2 text-small font-bold text-ok"><span className="size-2.5 animate-pulse rounded-full bg-ok-strong" /> Listening…</p> : null}
    </div>
  );
}

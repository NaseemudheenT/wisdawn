"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookA, Search, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { GlowIcon } from "@/components/art/objects";

type Entry = {
  word: string;
  phonetic?: string;
  phonetics: { text?: string; audio?: string }[];
  meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[]; synonyms: string[] }[];
};

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "found"; entry: Entry } | { kind: "missing"; word: string } | { kind: "offline" };

const starters = ["hello", "travel", "colleague", "though", "receipt", "queue", "brilliant", "achieve"];

/** Looks up any English word with the free Dictionary API (dictionaryapi.dev). */
export function Dictionary() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const audio = useRef<HTMLAudioElement | null>(null);

  const lookup = useCallback(async (raw: string) => {
    const word = raw.trim().toLowerCase();
    if (!word) return;
    setQ(word);
    setStatus({ kind: "loading" });
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      if (res.status === 404) return setStatus({ kind: "missing", word });
      if (!res.ok) return setStatus({ kind: "offline" });
      const data = (await res.json()) as Entry[];
      const first = data[0];
      setStatus({
        kind: "found",
        entry: { ...first, meanings: data.flatMap((d) => d.meanings), phonetics: data.flatMap((d) => d.phonetics) },
      });
    } catch {
      setStatus({ kind: "offline" });
    }
  }, []);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (!initial) return;
    const t = window.setTimeout(() => void lookup(initial), 0);
    return () => window.clearTimeout(t);
  }, [lookup]);

  const play = (entry: Entry) => {
    const uk = entry.phonetics.find((p) => p.audio?.includes("-uk"))?.audio;
    const any = uk ?? entry.phonetics.find((p) => p.audio)?.audio;
    if (any) {
      audio.current?.pause();
      audio.current = new Audio(any);
      void audio.current.play().catch(() => speak(entry.word));
    } else speak(entry.word);
  };

  return (
    <div className="grid gap-6">
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(q);
        }}
      >
        <label htmlFor="dict-q" className="sr-only">
          Look up a word
        </label>
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-fg-3" aria-hidden />
        <input
          id="dict-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Type any English word"
          autoComplete="off"
          className="h-16 w-full rounded-2xl border-2 border-line bg-surface pl-14 pr-32 text-lead font-semibold text-fg outline-none backdrop-blur placeholder:font-medium placeholder:text-fg-3 focus:border-ink"
        />
        <button type="submit" className="absolute right-2 top-1/2 h-12 -translate-y-1/2 rounded-xl bg-brand px-5 font-bold text-white glow">
          Search
        </button>
      </form>

      {status.kind === "idle" ? (
        <div className="glass rounded-xl p-6">
          <p className="mb-3 font-bold text-fg-2">Try one of these</p>
          <ul className="flex flex-wrap gap-2">
            {starters.map((w) => (
              <li key={w}>
                <button type="button" onClick={() => void lookup(w)} className="h-10 rounded-full border-2 border-line px-4 font-bold transition-colors hover:border-ink hover:text-ink">
                  {w}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {status.kind === "loading" ? <div className="h-64 animate-pulse rounded-xl bg-subtle" aria-busy="true" /> : null}

      {status.kind === "missing" ? (
        <div className="glass rounded-xl p-6">
          <p className="font-display text-h3 font-[600]">No entry for “{status.word}”</p>
          <p className="mt-1 text-fg-2">Check the spelling, or try the base form of the word (run, not running).</p>
        </div>
      ) : null}

      {status.kind === "offline" ? (
        <div className="glass rounded-xl p-6">
          <p className="font-display text-h3 font-[600]">The dictionary can&apos;t be reached</p>
          <p className="mt-1 text-fg-2">Check your internet connection and try again.</p>
        </div>
      ) : null}

      {status.kind === "found" ? (
        <article className="glass rounded-xl p-6 sm:p-8" aria-live="polite">
          <header className="flex flex-wrap items-center gap-4">
            <GlowIcon tone="violet" size={56}>
              <BookA className="size-full" aria-hidden />
            </GlowIcon>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-display font-[700] leading-none">{status.entry.word}</h2>
              {status.entry.phonetic || status.entry.phonetics.find((p) => p.text) ? (
                <p className="ipa mt-1 text-lead text-fg-2">{status.entry.phonetic ?? status.entry.phonetics.find((p) => p.text)?.text}</p>
              ) : null}
            </div>
            <button type="button" onClick={() => play(status.entry)} className="grid size-14 place-items-center rounded-full bg-brand text-white glow" aria-label={`Hear ${status.entry.word}`}>
              <Volume2 className="size-6" aria-hidden />
            </button>
          </header>
          <div className="mt-6 grid gap-6">
            {status.entry.meanings.slice(0, 5).map((m, i) => (
              <section key={`${m.partOfSpeech}-${i}`}>
                <h3 className="mb-2 inline-flex rounded-full bg-ink-soft px-3 py-1 text-small font-bold text-ink-soft-fg">{m.partOfSpeech}</h3>
                <ol className="grid list-decimal gap-3 pl-5">
                  {m.definitions.slice(0, 3).map((d) => (
                    <li key={d.definition} className="pl-1">
                      <p className="font-semibold">{d.definition}</p>
                      {d.example ? <p className="mt-0.5 text-fg-2">“{d.example}”</p> : null}
                    </li>
                  ))}
                </ol>
                {m.synonyms.length ? (
                  <p className="mt-2 text-small font-semibold text-fg-2">
                    Similar:{" "}
                    {m.synonyms.slice(0, 5).map((syn, j) => (
                      <button key={syn} type="button" onClick={() => void lookup(syn)} className="font-bold text-ink hover:underline">
                        {syn}
                        {j < Math.min(m.synonyms.length, 5) - 1 ? ", " : ""}
                      </button>
                    ))}
                  </p>
                ) : null}
              </section>
            ))}
          </div>
          <p className="mt-6 text-caption font-semibold text-fg-3">Definitions from Free Dictionary API (Wiktionary, CC BY-SA).</p>
        </article>
      ) : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { canSpeak, speak } from "@/lib/speech";
import { stories } from "@/data/library";
import { Button } from "@/components/ui/button";
import { Tip } from "@/components/ui/overlays";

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

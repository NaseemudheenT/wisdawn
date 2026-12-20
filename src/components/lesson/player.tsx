"use client";

import { explainThenAsk } from "@/lib/permissions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Check,
  CircleAlert,
  Clock,
  Lightbulb,
  Mic,
  RotateCcw,
  Square,
  Target,
  Turtle,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { PRAISE, useAudience } from "@/lib/use-audience";
import { CreditIcon } from "@/components/art/symbols";
import { canSpeak, getRecognition, normalize, speak, speakLines } from "@/lib/speech";
import { useT } from "@/lib/i18n";
import { classifyMistake, hintFor, MISTAKE_INFO, recordEvidence, skillOf, type Hint, type MistakeType } from "@/lib/learning-engine";
import { isInfo, type Exercise, type LessonContent } from "@/data/types";
import { dailyXpGoal } from "@/lib/progress";
import {
  readLearner,
  recordLesson,
  type LessonSummary,
} from "@/lib/learner-store";
import { playSfx } from "@/lib/sfx";
import { confetti } from "@/lib/confetti";
import { useCountUp } from "@/lib/use-count-up";
import { lastDays } from "@/lib/progress";
import { Flame as LiveFlame } from "@/components/art/flame";
import { StreakCelebration } from "./streak-celebration";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { MarkedWord, ProgressRing } from "@/components/ui/primitives";
import { Trophy, TutorBot } from "@/components/art/objects";
import { Input, Textarea } from "@/components/ui/fields";
import { RichText } from "@/components/ui/glyph";

/* ------------------------------------------------------------------------- */
/* Types                                                                      */
/* ------------------------------------------------------------------------- */

type Answer = number | number[] | string | string[] | null;
type Result = {
  correct: boolean;
  practised?: boolean;
  heard?: string;
  checks?: { label: string; ok: boolean }[];
};
type Phase = "brief" | "answering" | "feedback" | "done";

const XP = { completion: 10, perFirstTry: 1, perfectBonus: 5 };
/** A unit test counts as passed at 70% or more. */
const PASS_MARK = 70;

function answerText(ex: Exercise, a: Answer): string {
  if (a === null) return "";
  if (ex.kind === "choice") return ex.options[a as number] ?? "";
  if (ex.kind === "multi")
    return (a as number[]).map((i) => ex.options[i]).join(", ");
  if (Array.isArray(a)) return a.join(" ");
  return String(a);
}

function promptText(ex: Exercise): string {
  if (ex.kind === "blank") return `${ex.before} ___ ${ex.after}`.trim();
  if (ex.kind === "spell") return `Type what you hear: “${ex.answer}”`;
  if (ex.kind === "speak") return `Say: ${ex.target}`;
  if (isInfo(ex)) return ex.title;
  if ("prompt" in ex) return ex.prompt;
  return ex.instruction;
}

function correctAnswerText(ex: Exercise): string {
  switch (ex.kind) {
    case "choice":
      return ex.options[ex.answer];
    case "multi":
      return ex.answers.map((i) => ex.options[i]).join(", ");
    case "spell":
      return ex.answer;
    case "blank":
      return `${ex.before} ${ex.answer}${ex.after}`;
    case "arrange":
      return ex.answer.join(" ");
    case "translate":
      return (
        ex.accepted[0].charAt(0).toUpperCase() + ex.accepted[0].slice(1) + "."
      );
    case "speak":
      return ex.target;
    case "write":
      return ex.model;
    default:
      return "";
  }
}

function isAnswered(ex: Exercise, a: Answer) {
  if (isInfo(ex)) return true;
  if (a === null) return false;
  if (Array.isArray(a)) return a.length > 0;
  if (typeof a === "string") return a.trim().length > 0;
  return true;
}

function evaluate(ex: Exercise, a: Answer): Result {
  switch (ex.kind) {
    case "choice":
      return { correct: a === ex.answer };
    case "multi": {
      const set = new Set(a as number[]);
      return {
        correct:
          set.size === ex.answers.length && ex.answers.every((i) => set.has(i)),
      };
    }
    case "spell":
      return { correct: normalize(String(a)) === normalize(ex.answer) };
    case "blank":
      return { correct: a === ex.answer };
    case "arrange":
      return { correct: (a as string[]).join(" ") === ex.answer.join(" ") };
    case "translate":
      return { correct: ex.accepted.includes(normalize(String(a))) };
    case "write": {
      const text = String(a).trim();
      const words = normalize(text).split(" ").filter(Boolean);
      const checks = [
        {
          label: `At least ${ex.minWords} words`,
          ok: words.length >= ex.minWords,
        },
        {
          label: "Uses one of the target words",
          ok: words.some((w) => ex.targets.includes(w)),
        },
        { label: "Starts with a capital letter", ok: /^[A-Z]/.test(text) },
        { label: "Ends with . ! or ?", ok: /[.!?]$/.test(text) },
        ...(ex.criteria ?? []).map((c) => ({
          label: c.label,
          ok: new RegExp(c.pattern, "i").test(text),
        })),
      ];
      return { correct: checks.every((c) => c.ok), checks };
    }
    default:
      return { correct: true };
  }
}

/* ------------------------------------------------------------------------- */
/* Small pieces                                                               */
/* ------------------------------------------------------------------------- */

/** The lesson's language: voices, speech recognition and source text use it. */
const LessonLang = createContext("en-GB");

function SpeakButton({
  text,
  size = "md",
  label,
  className,
}: {
  text: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}) {
  const lang = useContext(LessonLang);
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(canSpeak());
  }, []);
  const dim =
    size === "lg"
      ? "size-24 [&_svg]:size-10"
      : size === "sm"
        ? "size-10 [&_svg]:size-5"
        : "size-14 [&_svg]:size-6";
  return (
    <button
      type="button"
      onClick={() => speak(text, { accent: lang })}
      disabled={!supported}
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-brand text-on-ink glow transition-transform hover:brightness-110 active:scale-95 disabled:opacity-40",
        dim,
        className,
      )}
      aria-label={label ?? `Play audio: ${text}`}
    >
      <Volume2 aria-hidden />
    </button>
  );
}

function SlowButton({ text }: { text: string }) {
  const lang = useContext(LessonLang);
  return (
    <button
      type="button"
      onClick={() => speak(text, { rate: 0.55, accent: lang })}
      className="grid size-12 place-items-center rounded-full border border-line-strong bg-surface text-fg-2 hover:bg-subtle hover:text-fg"
      aria-label={`Play slowly: ${text}`}
    >
      <Turtle className="size-5" aria-hidden />
    </button>
  );
}

function AnswerTile({
  selected,
  onClick,
  children,
  hotkey,
  state,
  role = "radio",
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  hotkey?: number;
  state?: "correct" | "wrong" | null;
  role?: "radio" | "checkbox";
  className?: string;
}) {
  const letter = hotkey ? String.fromCharCode(64 + hotkey) : null;
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-16 w-full items-center gap-4 rounded-md border-2 bg-surface px-4 py-3 text-left text-lead font-semibold backdrop-blur transition-[border-color,background-color,transform,box-shadow] duration-150 active:scale-[0.99]",
        selected &&
          !state &&
          "border-ink bg-ink-soft shadow-[0_0_0_4px_rgb(124_104_255/0.15)]",
        !selected &&
          !state &&
          "border-line hover:border-line-strong hover:bg-subtle",
        state === "correct" &&
          "border-ok-strong bg-ok-soft shadow-[0_0_24px_-6px_rgb(47_208_142/0.6)]",
        state === "wrong" && "border-bad-strong bg-bad-soft animate-shake",
        className,
      )}
    >
      {letter ? (
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full text-small font-bold",
            state === "correct"
              ? "bg-ok-strong text-[#04231a]"
              : state === "wrong"
                ? "bg-bad-strong text-white"
                : selected
                  ? "bg-brand text-white"
                  : "bg-muted text-fg-2",
          )}
          aria-hidden
        >
          {letter}
        </span>
      ) : null}
      <span className="flex-1">{children}</span>
      {state === "correct" ? (
        <Check
          className="size-5 shrink-0 text-ok"
          strokeWidth={3}
          aria-hidden
        />
      ) : null}
    </button>
  );
}

/* ------------------------------------------------------------------------- */
/* Exercise views                                                             */
/* ------------------------------------------------------------------------- */

function TeachView({ ex }: { ex: Extract<Exercise, { kind: "teach" }> }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-5">
        {ex.sound ? (
          <div className="bg-gold grid shrink-0 place-items-center rounded-lg px-5 py-4 shadow-[0_10px_30px_-10px_rgb(255_190_60/0.8)]">
            <span className="ipa font-display text-[2.75rem] font-[750] leading-none">
              {ex.sound.symbol}
            </span>
            <span className="mt-1 text-caption font-bold">
              {ex.sound.label}
            </span>
          </div>
        ) : null}
        <div>
          <h2 className="font-display text-h1 font-[700]">{ex.title}</h2>
          <p className="mt-2 max-w-[56ch] text-lead text-fg-2">{ex.body}</p>
        </div>
      </div>
      <ul className="glass divide-y divide-line rounded-lg">
        {ex.examples.map((e) => (
          <li key={e.text} className="flex items-center gap-4 px-5 py-4">
            <SpeakButton text={e.text} size="sm" className="lesson-speak" />
            <span className="lesson-ex-text font-display text-display font-[750] tracking-[-0.02em]">
              <MarkedWord text={e.text} mark={e.mark} />
            </span>
            {e.note ? (
              <span className="text-lead text-fg-2"><RichText text={e.note ?? ""} /></span>
            ) : null}
            {e.ipa ? (
              <span className="ipa ml-auto text-lead text-fg-2">{e.ipa}</span>
            ) : null}
          </li>
        ))}
      </ul>
      {ex.tip ? (
        <p className="flex items-start gap-3 rounded-md bg-info-soft px-4 py-3 text-info">
          <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span className="font-semibold">{ex.tip}</span>
        </p>
      ) : null}
    </div>
  );
}

function infoLabel(ex: Exercise) {
  if (ex.kind === "teach") return ex.sound ? "New sound" : "Learn";
  if (ex.kind === "dialogue") return "Listen and read";
  if (ex.kind === "rule") return "How it works";
  if (ex.kind === "pitfall") return "Mistakes to avoid";
  return "Learn";
}

const voices = [
  { rate: 0.92, pitch: 1.15 },
  { rate: 0.9, pitch: 0.85 },
  { rate: 0.92, pitch: 1.0 },
];

function DialogueView({ ex }: { ex: Extract<Exercise, { kind: "dialogue" }> }) {
  const lang = useContext(LessonLang);
  const speakers = Array.from(new Set(ex.lines.map((l) => l.speaker)));
  const playAll = () =>
    speakLines(
      ex.lines.map((l) => {
        const who = speakers.indexOf(l.speaker);
        const v = voices[who % voices.length];
        return { text: l.text, voice: who, rate: v.rate, pitch: v.pitch };
      }),
      { accent: lang, label: "Dialogue" },
    );
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-h1 font-[700]">{ex.title}</h2>
          <p className="mt-1 max-w-[56ch] text-lead text-fg-2">{ex.context}</p>
        </div>
        <Button
          variant="secondary"
          icon={<Volume2 aria-hidden />}
          onClick={playAll}
        >
          Play conversation
        </Button>
      </div>
      <ol className="flex flex-col gap-3">
        {ex.lines.map((l, i) => {
          const who = speakers.indexOf(l.speaker);
          const right = who % 2 === 1;
          return (
            <li
              key={i}
              className={cn(
                "flex items-end gap-3",
                right && "flex-row-reverse",
              )}
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full font-display text-small font-[700] text-white",
                  right
                    ? "bg-[linear-gradient(160deg,#2ee6c5,#1f8fe0)]"
                    : "bg-brand",
                )}
              >
                {l.speaker.slice(0, 1)}
              </span>
              <div
                className={cn(
                  "glass max-w-[80%] rounded-2xl px-4 py-3",
                  right ? "rounded-br-md" : "rounded-bl-md",
                )}
              >
                <p className="text-caption font-bold text-fg-3">{l.speaker}</p>
                <p className="text-lead font-semibold"><RichText text={l.text} /></p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const v = voices[who % voices.length];
                  speakLines([{ text: l.text, voice: who, rate: v.rate, pitch: v.pitch }], { accent: lang, label: l.speaker });
                }}
                className="mb-2 grid size-9 shrink-0 place-items-center rounded-full text-ink hover:bg-ink-soft"
                aria-label={`Play: ${l.text}`}
              >
                <Volume2 className="size-5" aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>
      {ex.tip ? (
        <p className="flex items-start gap-3 rounded-md bg-info-soft px-4 py-3 text-info">
          <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span className="font-semibold">{ex.tip}</span>
        </p>
      ) : null}
    </div>
  );
}

function RuleView({ ex }: { ex: Extract<Exercise, { kind: "rule" }> }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-h1 font-[700]">{ex.title}</h2>
        <p className="mt-2 max-w-[60ch] text-lead text-fg-2">{ex.body}</p>
      </div>
      {ex.table ? (
        <div className="glass overflow-x-auto rounded-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line">
                {ex.table.head.map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-small font-bold text-fg-2"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ex.table.rows.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  {r.map((c, j) => (
                    <td
                      key={j}
                      className={cn(
                        "px-4 py-3 text-lead",
                        j === 0 ? "font-bold" : "font-semibold",
                      )}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {ex.points?.length ? (
        <ul className="grid gap-2">
          {ex.points.map((p) => (
            <li key={p} className="flex items-start gap-3 text-lead">
              <Check
                className="mt-1 size-5 shrink-0 text-ok"
                strokeWidth={3}
                aria-hidden
              />
              <span className="font-semibold">{p}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {ex.examples?.length ? (
        <ul className="glass divide-y divide-line rounded-xl">
          {ex.examples.map((e) => (
            <li key={e.text} className="flex items-center gap-4 px-5 py-3">
              <SpeakButton text={e.text} size="sm" />
              <span className="text-lead font-semibold">
                <MarkedWord text={e.text} mark={e.mark} />
              </span>
              {e.note ? (
                <span className="ml-auto text-small text-fg-2"><RichText text={e.note ?? ""} /></span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function PitfallView({ ex }: { ex: Extract<Exercise, { kind: "pitfall" }> }) {
  return (
    <div className="flex flex-col gap-5">
      <h2 className="font-display text-h1 font-[700]">{ex.title}</h2>
      <ul className="grid gap-4">
        {ex.items.map((it) => (
          <li key={it.wrong} className="glass rounded-xl p-5">
            <p className="flex items-start gap-3 text-lead">
              <X
                className="mt-1 size-5 shrink-0 text-bad"
                strokeWidth={3}
                aria-hidden
              />
              <span className="lesson-line font-semibold text-fg-2 line-through decoration-bad/60">
                {it.wrong}
              </span>
            </p>
            <p className="mt-2 flex items-start gap-3 text-lead">
              <Check
                className="mt-1 size-5 shrink-0 text-ok"
                strokeWidth={3}
                aria-hidden
              />
              <span className="lesson-line font-bold">{it.right}</span>
            </p>
            <p className="mt-2 pl-8 text-small font-semibold text-fg-2">
              {it.why}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Wave({ active, flip }: { active: boolean; flip?: boolean }) {
  const bars = [10, 18, 28, 16, 34, 22, 12, 26, 14];
  const list = flip ? [...bars].reverse() : bars;
  return (
    <span className="flex h-12 items-center gap-1" aria-hidden>
      {list.map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-1 rounded-full bg-gradient-to-b from-[#8f7bff] to-[#36c6ff]",
            active && "animate-pulse",
          )}
          style={{
            height: active ? h + 8 : h,
            animationDelay: `${i * 90}ms`,
            opacity: active ? 1 : 0.55,
          }}
        />
      ))}
    </span>
  );
}

function SpeakView({
  ex,
  onResult,
  disabled,
}: {
  ex: Extract<Exercise, { kind: "speak" }>;
  onResult: (r: Result) => void;
  disabled: boolean;
}) {
  const lang = useContext(LessonLang);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [err, setErr] = useState("");
  const recRef = useRef<ReturnType<typeof getRecognition>>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(getRecognition() !== null);
  }, []);

  const start = async () => {
    const rec = getRecognition();
    if (!rec) return;
    // Wisdawn explains the microphone first; the browser asks only after "Allow".
    if (!(await explainThenAsk("microphone"))) return;
    recRef.current = rec;
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    setErr("");
    setHeard("");
    rec.onresult = (e) => {
      const alts = Array.from(e.results[0]).map((r) => r.transcript);
      const target = normalize(ex.target);
      const match = alts.find((t) => normalize(t) === target);
      const best = match ?? alts[0] ?? "";
      setHeard(best);
      onResult({ correct: Boolean(match), heard: best });
    };
    rec.onerror = (e) => {
      setErr(
        e.error === "not-allowed"
          ? "Microphone access is blocked. Allow it in your browser settings, or tap “Can't speak now”."
          : "We couldn't hear that. Move somewhere quieter and try again.",
      );
    };
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="flex w-full max-w-lg items-start gap-3 text-left">
        <TutorBot size={56} />
        <p className="glass rounded-lg rounded-tl-xs px-4 py-3 font-semibold">
          Great! Now say this phrase:
        </p>
      </div>
      <div className="glass flex w-full max-w-lg items-center gap-4 rounded-xl px-5 py-5">
        <SpeakButton text={ex.target} size="md" label="Hear it first" />
        <div className="text-left">
          <p className="font-display text-display font-[700] tracking-[-0.02em]">
            “{ex.target}”
          </p>
          {ex.ipa ? <p className="ipa text-lead text-fg-2">{ex.ipa}</p> : null}
        </div>
      </div>
      {supported === false ? (
        <div className="w-full max-w-md rounded-md border border-line bg-subtle p-4 text-left">
          <p className="font-bold">
            Speech checking isn&apos;t available in this browser
          </p>
          <p className="mt-1 text-small text-fg-2">
            Say the phrase out loud a few times, then mark it as practised. It
            won&apos;t be scored.
          </p>
          <Button
            className="mt-3"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => onResult({ correct: true, practised: true })}
          >
            I said it out loud
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <Wave active={listening} />
            <button
              type="button"
              disabled={disabled}
              onClick={() => (listening ? recRef.current?.stop() : start())}
              className={cn(
                "relative grid size-28 place-items-center rounded-full text-white ring-8 transition-transform active:scale-95 disabled:opacity-50",
                listening
                  ? "bg-bad-strong ring-bad-strong/25"
                  : "bg-brand glow ring-[rgb(124_104_255/0.25)]",
              )}
              aria-label={listening ? "Stop recording" : "Start recording"}
              aria-pressed={listening}
            >
              {listening ? (
                <>
                  <span
                    className="absolute inset-0 animate-ping rounded-full bg-bad-strong/40 motion-reduce:hidden"
                    aria-hidden
                  />
                  <Square
                    className="relative size-9"
                    fill="currentColor"
                    aria-hidden
                  />
                </>
              ) : (
                <Mic className="size-11" aria-hidden />
              )}
            </button>
            <Wave active={listening} flip />
          </div>
          <p className="text-small font-semibold text-fg-2" aria-live="polite">
            {listening
              ? "Listening… say the phrase, then pause."
              : heard
                ? `We heard: “${heard}”`
                : "Tap the microphone and say the phrase."}
          </p>
          {err ? (
            <p role="alert" className="text-small font-semibold text-bad">
              {err}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

function ExerciseView({
  ex,
  answer,
  setAnswer,
  locked,
  result,
  onSpeakResult,
}: {
  ex: Exercise;
  answer: Answer;
  setAnswer: (a: Answer) => void;
  locked: boolean;
  result: Result | null;
  onSpeakResult: (r: Result) => void;
}) {
  switch (ex.kind) {
    case "teach":
      return <TeachView ex={ex} />;
    case "dialogue":
      return <DialogueView ex={ex} />;
    case "rule":
      return <RuleView ex={ex} />;
    case "pitfall":
      return <PitfallView ex={ex} />;

    case "choice":
      return (
        <div className="flex flex-col gap-6">
          {ex.examples?.length ? (
            <ul className="glass divide-y divide-line rounded-xl">
              {ex.examples.map((t) => (
                <li key={t} className="flex items-center gap-3 px-5 py-3">
                  <SpeakButton text={t} size="sm" className="lesson-speak" />
                  <span className="lesson-line text-lead font-semibold">
                    {t}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {ex.audio ? (
            <div className="flex items-center gap-3">
              <SpeakButton text={ex.audio} size="lg" label="Play the word" />
              <SlowButton text={ex.audio} />
            </div>
          ) : null}
          <div role="radiogroup" aria-label={ex.prompt} className="grid gap-3">
            {ex.options.map((o, i) => (
              <AnswerTile
                key={o}
                hotkey={i + 1}
                selected={answer === i}
                onClick={() => !locked && setAnswer(i)}
                state={
                  result
                    ? i === ex.answer
                      ? "correct"
                      : answer === i
                        ? "wrong"
                        : null
                    : null
                }
                className="lesson-answer"
              >
                {o}
              </AnswerTile>
            ))}
          </div>
        </div>
      );

    case "multi": {
      const sel = (answer as number[]) ?? [];
      return (
        <div
          role="group"
          aria-label={ex.prompt}
          className="flex flex-wrap gap-3"
        >
          {ex.options.map((o, i) => {
            const on = sel.includes(i);
            const state = result
              ? ex.answers.includes(i)
                ? "correct"
                : on
                  ? "wrong"
                  : null
              : null;
            return (
              <AnswerTile
                key={o}
                role="checkbox"
                selected={on}
                onClick={() =>
                  !locked &&
                  setAnswer(on ? sel.filter((x) => x !== i) : [...sel, i])
                }
                state={state}
                className="w-auto min-w-28 justify-center font-display text-h2"
              >
                {o}
              </AnswerTile>
            );
          })}
        </div>
      );
    }

    case "spell":
      return (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <SpeakButton text={ex.audio} size="lg" label="Play the word" />
            <SlowButton text={ex.audio} />
          </div>
          <label className="sr-only" htmlFor="spell-input">
            Type the word you hear
          </label>
          <Input
            id="spell-input"
            value={(answer as string) ?? ""}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={locked}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Type what you hear"
            className="h-16 max-w-sm font-display text-h2 tracking-[0.12em]"
          />
        </div>
      );

    case "blank": {
      const chosen = answer as string | null;
      return (
        <div className="flex flex-col gap-8">
          <p className="lesson-blank font-display text-h1 font-[650] leading-relaxed">
            {ex.before}{" "}
            <span
              className={cn(
                "inline-flex min-w-28 justify-center rounded-sm border-b-4 px-3 align-baseline",
                chosen
                  ? "border-ink bg-ink-soft/60"
                  : "border-dashed border-line-strong",
                result &&
                  (result.correct
                    ? "border-ok-strong bg-ok-soft"
                    : "border-bad-strong bg-bad-soft"),
              )}
            >
              {chosen ?? " "}
            </span>
            {ex.after}
          </p>
          <div
            role="radiogroup"
            aria-label="Choose the missing word"
            className="flex flex-wrap gap-3"
          >
            {ex.options.map((o, i) => (
              <AnswerTile
                key={o}
                hotkey={i + 1}
                selected={chosen === o}
                onClick={() => !locked && setAnswer(o)}
                className="lesson-answer w-auto"
              >
                {o}
              </AnswerTile>
            ))}
          </div>
        </div>
      );
    }

    case "arrange": {
      const built = (answer as string[]) ?? [];
      // Track which bank tiles are used by position so repeated words work.
      const bankUsed = ex.tokens.map((t, i) => {
        const countInBuilt = built.filter((b) => b === t).length;
        const before = ex.tokens.slice(0, i).filter((x) => x === t).length;
        return before < countInBuilt;
      });
      return (
        <div className="flex flex-col gap-6">
          <div
            className={cn(
              "flex min-h-20 flex-wrap content-start gap-2 rounded-md border-2 border-dashed p-3",
              result
                ? result.correct
                  ? "border-ok-strong bg-ok-soft/60"
                  : "border-bad-strong bg-bad-soft/60"
                : "border-line-strong",
            )}
            aria-label="Your sentence"
          >
            {built.length === 0 ? (
              <span className="self-center px-2 text-fg-3">
                Tap the words below to build the sentence
              </span>
            ) : null}
            {built.map((w, i) => (
              <button
                key={`${w}-${i}`}
                type="button"
                disabled={locked}
                onClick={() => setAnswer(built.filter((_, j) => j !== i))}
                className="lesson-token h-12 rounded-sm border border-line-strong bg-surface px-4 text-lead font-bold shadow-[0_2px_0_var(--line-strong)] animate-pop"
                aria-label={`Remove ${w}`}
              >
                {w}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Word bank">
            {ex.tokens.map((t, i) => (
              <button
                key={`${t}-${i}`}
                type="button"
                disabled={locked || bankUsed[i]}
                onClick={() => setAnswer([...built, t])}
                className={cn(
                  "lesson-token h-12 rounded-sm border px-4 text-lead font-bold transition-all",
                  bankUsed[i]
                    ? "border-transparent bg-muted text-transparent"
                    : "border-line-strong bg-surface shadow-[0_2px_0_var(--line-strong)] hover:-translate-y-0.5",
                )}
                aria-label={bankUsed[i] ? `${t} (used)` : `Add ${t}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      );
    }

    case "translate":
      return (
        <div className="flex flex-col gap-5">
          <div className="rounded-lg bg-subtle p-5">
            <p className="text-caption font-bold text-fg-3">
              {ex.sourceLanguage}
            </p>
            <p
              lang={
                (
                  { French: "fr", Spanish: "es", Hindi: "hi" } as Record<
                    string,
                    string
                  >
                )[ex.sourceLanguage]
              }
              className="mt-1 text-h2 font-semibold"
            >
              {ex.source}
            </p>
          </div>
          <label className="sr-only" htmlFor="translate-input">
            Your English sentence
          </label>
          <Textarea
            id="translate-input"
            value={(answer as string) ?? ""}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={locked}
            placeholder="Type in English"
            className="text-lead"
          />
        </div>
      );

    case "speak":
      return <SpeakView ex={ex} onResult={onSpeakResult} disabled={locked} />;

    case "write":
      return (
        <div className="flex flex-col gap-4">
          <p className="text-small font-bold text-fg-2">Try to use</p>
          <ul className="-mt-2 flex flex-wrap gap-2" aria-label="Target words">
            {ex.targets.map((t) => (
              <li
                key={t}
                className="rounded-full bg-hl-soft px-3 py-1 font-bold"
              >
                {t}
              </li>
            ))}
          </ul>
          <label className="sr-only" htmlFor="write-input">
            Your sentence
          </label>
          <Textarea
            id="write-input"
            value={(answer as string) ?? ""}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={locked}
            placeholder="Write your sentence here"
            className="text-lead"
          />
          {result?.checks ? (
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {result.checks.map((c) => (
                <li
                  key={c.label}
                  className={cn(
                    "flex items-center gap-2 text-small font-semibold",
                    c.ok ? "text-ok" : "text-bad",
                  )}
                >
                  {c.ok ? (
                    <Check className="size-4" aria-hidden />
                  ) : (
                    <X className="size-4" aria-hidden />
                  )}
                  {c.label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      );
  }
}

/* ------------------------------------------------------------------------- */
/* Completion                                                                 */
/* ------------------------------------------------------------------------- */

function Completion({
  lesson,
  firstTry,
  questions,
  seconds,
  missed,
  xp,
  summary,
  goal,
  onRestart,
}: {
  lesson: LessonContent;
  firstTry: number;
  questions: number;
  seconds: number;
  missed: number;
  xp: number;
  summary: LessonSummary | null;
  goal: number;
  onRestart: () => void;
}) {
  const home = lesson.home ?? "/learn";
  const isTest = lesson.kind === "exam";
  const accuracy = questions ? Math.round((firstTry / questions) * 100) : 100;
  const xpToday = summary?.xpToday ?? xp;
  const xpShown = useCountUp(xp, { duration: 900, delay: 300 });
  const accShown = useCountUp(accuracy, { duration: 900, delay: 450 });
  const gemsShown = useCountUp(summary?.quillsEarned ?? 0, {
    duration: 700,
    delay: 600,
  });
  useEffect(() => {
    const t = window.setTimeout(() => confetti({ y: 0.3 }), 250);
    return () => window.clearTimeout(t);
  }, []);
  const goalMet = xpToday >= goal;
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");
  const passed = accuracy >= PASS_MARK;
  const headline = isTest
    ? passed
      ? "Test passed!"
      : "Not passed yet"
    : accuracy === 100
      ? "Perfect lesson!"
      : accuracy >= 80
        ? "Lesson complete!"
        : "Good effort!";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-5 py-12 text-center sm:py-16">
      <div className="animate-pop">
        <Trophy size={150} className="animate-float" />
      </div>
      <h1 className="mt-4 font-display text-display font-[700] animate-rise">
        {headline}
      </h1>
      <p className="mt-1 text-lead font-semibold text-fg-2">{lesson.title}</p>
      {isTest ? (
        <p
          className={cn(
            "mt-3 max-w-[46ch] rounded-xl px-4 py-2 font-semibold",
            passed ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn",
          )}
        >
          {passed
            ? `You scored ${accuracy}%. The next unit is open.`
            : `You scored ${accuracy}%. You need ${PASS_MARK}% to pass. Review your mistakes, then take the test again.`}
        </p>
      ) : null}
      {lesson.canDo ? (
        <div className="glass mt-5 flex w-full items-start gap-3 rounded-xl p-4 text-left">
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full",
              accuracy >= 80
                ? "bg-ok-strong text-white"
                : "bg-hl-soft text-[#c98a00]",
            )}
          >
            {accuracy >= 80 ? (
              <Check className="size-5" strokeWidth={3} aria-hidden />
            ) : (
              <Target className="size-5" aria-hidden />
            )}
          </span>
          <div>
            <p className="font-bold">
              {accuracy >= 80
                ? "You can now"
                : "Almost there. Practise again until you can"}
            </p>
            <p className="font-semibold text-fg-2">{lesson.canDo}</p>
          </div>
        </div>
      ) : null}

      <dl className="mt-8 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border-2 border-[#ffbf2e] bg-[#ffbf2e]/10 p-3">
          <dt className="text-caption font-bold uppercase text-[#e0a000] dark:text-[#ffd25e]">
            Total XP
          </dt>
          <dd className="mt-1 flex items-center justify-center gap-1 font-display text-h1 font-[700] tabular">
            <Zap
              className="size-6 text-[#ffbf2e]"
              fill="currentColor"
              aria-hidden
            />
            {xpShown}
          </dd>
        </div>
        <div className="rounded-lg border-2 border-ok-strong bg-ok-soft p-3">
          <dt className="text-caption font-bold uppercase text-ok">Accuracy</dt>
          <dd className="mt-1 flex items-center justify-center gap-1 font-display text-h1 font-[700] tabular">
            <Target className="size-6 text-ok" aria-hidden />
            {accShown}%
          </dd>
        </div>
        <div className="rounded-lg border-2 border-[#3fa9ff] bg-[#3fa9ff]/10 p-3">
          <dt className="text-caption font-bold uppercase text-[#2b8fe0] dark:text-[#7cc4ff]">
            Time
          </dt>
          <dd className="mt-1 flex items-center justify-center gap-1 font-display text-h1 font-[700] tabular">
            <Clock className="size-6 text-[#3fa9ff]" aria-hidden />
            {mm}:{ss}
          </dd>
        </div>
        <div className="rounded-lg border-2 border-quill bg-quill-soft p-3">
          <dt className="text-caption font-bold uppercase text-quill">
            Credits
          </dt>
          <dd className="mt-1 flex items-center justify-center gap-1 font-display text-h1 font-[700] tabular">
            <CreditIcon className="size-6" />+{gemsShown}
          </dd>
        </div>
      </dl>

      <div className="glass mt-4 flex w-full items-center gap-4 rounded-lg p-4 text-left">
        <ProgressRing
          value={Math.min(xpToday, goal)}
          max={goal}
          size={52}
          stroke={6}
          label="Daily goal"
          color="var(--hl-strong)"
        >
          {goalMet ? (
            <Check className="size-5 text-ok" strokeWidth={3} aria-hidden />
          ) : null}
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="font-bold">
            {goalMet
              ? "Daily goal reached"
              : `${goal - xpToday} XP to your daily goal`}
          </p>
          <p className="text-small text-fg-2">
            {summary?.streakExtended
              ? `Streak: ${summary.streakAfter} ${summary.streakAfter === 1 ? "day" : "days"}`
              : `${xpToday} XP today`}
          </p>
        </div>
        {summary?.streakExtended ? (
          <span className="flex items-center gap-1 font-display text-h2 font-[700] text-flame tabular">
            <LiveFlame size={34} />
            {summary.streakAfter}
          </span>
        ) : null}
      </div>

      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href={home} size="lg" className="sm:min-w-48">
          Continue
        </ButtonLink>
        {missed > 0 ? (
          <ButtonLink href="/mistakes" size="lg" variant="secondary">
            Review {missed} {missed === 1 ? "mistake" : "mistakes"}
          </ButtonLink>
        ) : null}
        <Button
          size="lg"
          variant="ghost"
          icon={<RotateCcw aria-hidden />}
          onClick={onRestart}
        >
          Practise again
        </Button>
      </div>
      <p className="sr-only" aria-live="polite">
        {lesson.title} complete. {xp} XP earned, {accuracy}% accuracy.
      </p>
    </div>
  );
}

function LessonBrief({
  lesson,
  questions,
  onStart,
  onClose,
}: {
  lesson: LessonContent;
  questions: number;
  onStart: () => void;
  onClose: () => void;
}) {
  const b = lesson.brief!;
  const rows = [
    {
      icon: <Target className="size-5" aria-hidden />,
      label: "What you will learn",
      text: b.learn,
      tone: "bg-ink-soft text-ink",
    },
    {
      icon: <Lightbulb className="size-5" aria-hidden />,
      label: "Why it matters",
      text: b.why,
      tone: "bg-hl-soft text-[#b07800] dark:text-[#ffd25e]",
    },
    {
      icon: <Clock className="size-5" aria-hidden />,
      label: "Where you will use it",
      text: b.where,
      tone: "bg-info-soft text-info",
    },
  ];
  return (
    <main
      id="main"
      className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center px-5 py-10"
    >
      <button
        type="button"
        onClick={onClose}
        className="mb-6 grid size-10 place-items-center self-start rounded-full text-fg-2 hover:bg-subtle hover:text-fg"
        aria-label="Back"
      >
        <X className="size-6" aria-hidden />
      </button>
      <p className="text-small font-bold text-fg-2">
        {lesson.kind === "exam"
          ? "Unit test"
          : lesson.kind === "task"
            ? "Real-world task"
            : "Lesson"}{" "}
        · {questions} questions
      </p>
      <h1 className="mt-1 font-display text-display font-[700] leading-tight">
        {lesson.title}
      </h1>
      <ul className="mt-8 grid gap-3">
        {rows.map((r) => (
          <li
            key={r.label}
            className="glass flex items-start gap-4 rounded-2xl p-4"
          >
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-xl",
                r.tone,
              )}
            >
              {r.icon}
            </span>
            <div>
              <p className="text-small font-bold text-fg-2">{r.label}</p>
              <p className="text-lead font-semibold">{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
      {lesson.kind === "exam" ? (
        <p className="mt-4 text-small font-semibold text-fg-2">
          Pass with {PASS_MARK}% to open the next unit. You can take the test as
          many times as you need.
        </p>
      ) : null}
      <Button
        size="lg"
        onClick={onStart}
        className="mt-8 h-14 text-lead"
        autoFocus
      >
        Start
      </Button>
    </main>
  );
}

/* ------------------------------------------------------------------------- */
/* Player                                                                     */
/* ------------------------------------------------------------------------- */

const kindName: Record<Exercise["kind"], string> = {
  teach: "Learn",
  dialogue: "Dialogue",
  rule: "How it works",
  pitfall: "Watch out",
  choice: "Choose",
  multi: "Select all",
  spell: "Spelling",
  blank: "Fill the gap",
  arrange: "Build a sentence",
  translate: "Translate",
  speak: "Speaking",
  write: "Writing",
};

function Outline({
  lesson,
  queue,
  index,
  missed,
}: {
  lesson: LessonContent;
  queue: Exercise[];
  index: number;
  missed: Set<string>;
}) {
  return (
    <aside
      className="sticky top-24 hidden h-fit w-72 shrink-0 xl:block"
      aria-label="Lesson outline"
    >
      <div className="glass rounded-xl p-5">
        <p className="text-caption font-bold text-fg-3">Lesson</p>
        <h2 className="font-display text-h3 font-[700]">{lesson.title}</h2>
        <p className="mt-1 text-small text-fg-2">{lesson.objective}</p>
        <ol className="mt-5 space-y-1.5">
          {queue.map((ex, i) => {
            const retriedLater = queue.slice(i + 1).some((q) => q.id === ex.id);
            const state =
              i < index
                ? missed.has(ex.id) && retriedLater
                  ? "missed"
                  : "done"
                : i === index
                  ? "current"
                  : "next";
            return (
              <li
                key={`${ex.id}-${i}`}
                className={cn(
                  "flex items-center gap-3 rounded-md px-2.5 py-2 text-small",
                  state === "current" && "bg-ink-soft",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full text-caption font-bold",
                    state === "done" && "bg-ok-strong text-[#04231a]",
                    state === "missed" && "bg-bad-strong text-white",
                    state === "current" && "bg-brand text-white",
                    state === "next" && "bg-muted text-fg-3",
                  )}
                  aria-hidden
                >
                  {state === "done" ? (
                    <Check className="size-3.5" strokeWidth={3} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span
                  className={cn(
                    "truncate",
                    state === "next" ? "text-fg-3" : "font-semibold",
                  )}
                >
                  {kindName[ex.kind]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="glass mt-4 rounded-xl p-5 text-small text-fg-2">
        <p className="font-bold text-fg">Keyboard</p>
        <p className="mt-1">
          Press 1, 2 or 3 to pick an answer and Enter to check or continue.
        </p>
      </div>
    </aside>
  );
}


export function LessonPlayer({ lesson }: { lesson: LessonContent }) {
  return (
    <LessonLang.Provider value={lesson.lang ?? "en-GB"}>
      <div className="contents" data-lesson-style={lesson.style}>
        <LessonPlayerInner lesson={lesson} />
      </div>
    </LessonLang.Provider>
  );
}

/** One step of the hint ladder (a nudge, the rule, a worked example, the answer with its reason). */
function HintCard({ hint }: { hint: Hint }) {
  return (
    <div className="max-w-[62ch] animate-rise rounded-xl border border-hl/40 bg-hl-soft/70 px-3.5 py-2.5 text-small" role="status" aria-live="polite">
      <p className="flex items-center gap-2 font-bold">
        <span className="flex gap-1" aria-hidden>
          {[1, 2, 3, 4].map((k) => (
            <span key={k} className={cn("h-1.5 w-4 rounded-full", k <= hint.step ? "bg-hl-strong" : "bg-fg/15")} />
          ))}
        </span>
        Hint {hint.step} of 4 · {hint.title}
      </p>
      <p className="mt-0.5 text-fg-2">{hint.body}</p>
    </div>
  );
}

function useLessonActivity(title: string, index: number, total: number, done: boolean) {
  useEffect(() => {
    if (done) {
      clearActivity("lesson");
      return;
    }
    setActivity({ id: "lesson", icon: "📘", title, detail: `${Math.min(index + 1, total)} of ${total}`, progress: total ? index / total : 0, href: window.location.pathname, priority: 2 });
  }, [title, index, total, done]);
  useEffect(() => () => clearActivity("lesson"), []);
}

function LessonPlayerInner({ lesson }: { lesson: LessonContent }) {
  const audience = useAudience();
  const t = useT();
  const router = useRouter();
  const [queue, setQueue] = useState<Exercise[]>(lesson.exercises);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const [phase, setPhase] = useState<Phase>(
    lesson.brief ? "brief" : "answering",
  );
  const [result, setResult] = useState<Result | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [firstTry, setFirstTry] = useState<Set<string>>(new Set());
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [attempted, setAttempted] = useState<Set<string>>(new Set());
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [quitOpen, setQuitOpen] = useState(false);
  const [started, setStarted] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const [earned, setEarned] = useState(0);
  // The learning brain: time on each question, hint steps used, mistake type, and the pace.
  const shownAt = useRef(0);
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [mistakeType, setMistakeType] = useState<MistakeType | null>(null);
  const missRun = useRef(0);
  const fastRun = useRef(0);
  const [pace, setPace] = useState<"support" | "stretch" | null>(null);
  const retaught = useRef(new Set<string>());
  const mistakes = useRef<
    {
      lessonId: string;
      prompt: string;
      yours: string;
      correct: string;
      why: string;
    }[]
  >([]);
  const goal = dailyXpGoal(readLearner().profile);

  useEffect(() => {
    // Timing starts on the client; never during prerender.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStarted(Date.now());
  }, []);

  const ex = queue[index];
  useEffect(() => {
    shownAt.current = Date.now();
  }, [index, ex?.id]);
  // The lesson's own teaching, used by the hint ladder (the rule, then a worked example).
  const teaching = useMemo(() => {
    const info = lesson.exercises.filter((e) => e.kind === "teach" || e.kind === "rule" || e.kind === "pitfall");
    const rule = info.map((e) => ("body" in e ? e.body : "")).find(Boolean) ?? "";
    const ex1 = info.flatMap((e) => ("examples" in e && e.examples ? e.examples : [])).find((x) => x.text);
    return { rule: rule.split(/(?<=[.!?])\s/).slice(0, 2).join(" "), example: ex1 ? `${ex1.text}${ex1.note ? `: ${ex1.note}` : ""}` : "" };
  }, [lesson.exercises]);
  const questions = useMemo(
    () => lesson.exercises.filter((e) => !isInfo(e)).length,
    [lesson.exercises],
  );
  const isRetry = ex
    ? attempted.has(ex.id) && phase === "answering" && !isInfo(ex)
    : false;

  const record = useCallback(
    (r: Result) => {
      if (!ex) return;
      setResult(r);
      setPhase("feedback");
      setShowWhy(false);
      const firstAttempt = !attempted.has(ex.id);
      setAttempted((s) => new Set(s).add(ex.id));
      // Seeing the full answer (hint 4) means the next try is practice, not proof.
      const proved = r.correct && hintStep < 4;
      if (proved && firstAttempt && !r.practised)
        setFirstTry((s) => new Set(s).add(ex.id));
      playSfx(r.correct ? "correct" : "wrong");
      const secs = shownAt.current ? (Date.now() - shownAt.current) / 1000 : 0;
      const kind = !r.correct && !isInfo(ex) ? classifyMistake(ex, r.heard ?? answerText(ex, answer), correctAnswerText(ex), secs) : null;
      setMistakeType(kind);
      if (!isInfo(ex) && !r.practised)
        recordEvidence({
          itemId: ex.id,
          lessonId: lesson.id,
          skill: skillOf(ex),
          correct: proved,
          firstTry: firstAttempt,
          hints: hintStep,
          seconds: secs,
          mistake: kind ?? undefined,
        });
      // Pace: two misses in a row bring the idea back; a fast run of right answers is a stretch.
      if (!r.correct) {
        missRun.current += 1;
        fastRun.current = 0;
      } else {
        missRun.current = 0;
        fastRun.current = secs < 6 && hintStep === 0 ? fastRun.current + 1 : 0;
      }
      setPace(missRun.current >= 2 ? "support" : fastRun.current >= 3 ? "stretch" : null);
      if (missRun.current >= 2) {
        const card = lesson.exercises.find((e) => (e.kind === "rule" || e.kind === "teach") && !retaught.current.has(e.id));
        if (card) {
          retaught.current.add(card.id);
          missRun.current = 0;
          setQueue((q) => [...q.slice(0, index + 1), { ...card, id: `${card.id}-again` }, ...q.slice(index + 1)]);
        }
      }
      if (!r.correct && firstAttempt && !isInfo(ex)) {
        mistakes.current.push({
          lessonId: lesson.id,
          prompt: promptText(ex),
          yours: r.heard ?? answerText(ex, answer),
          correct: correctAnswerText(ex),
          why: "explanation" in ex ? ex.explanation : "",
        });
      }
      if (!r.correct || hintStep >= 4) {
        if (!r.correct) setMissed((s) => new Set(s).add(ex.id));
        // Missed questions (and ones answered after seeing the answer) come back once, as a check, at the end.
        if (firstAttempt) setQueue((q) => [...q, ex]);
      }
    },
    [ex, attempted, answer, lesson.id, lesson.exercises, hintStep, index],
  );

  const check = useCallback(() => {
    if (!ex || isInfo(ex) || ex.kind === "speak") return;
    if (!isAnswered(ex, answer)) return;
    record(evaluate(ex, answer));
  }, [ex, answer, record]);

  const next = useCallback(() => {
    if (index + 1 >= queue.length) {
      const secs = started ? Math.round((Date.now() - started) / 1000) : 0;
      const scored = questions - skipped.size;
      const right = firstTry.size;
      const xp =
        XP.completion +
        right * XP.perFirstTry +
        (scored > 0 && right === scored ? XP.perfectBonus : 0);
      setElapsed(secs);
      setEarned(xp);
      setSummary(
        recordLesson(
          {
            lessonId: lesson.id,
            title: lesson.title,
            xp,
            correct: right,
            answered: scored,
            seconds: secs,
            words: lesson.words ?? [],
            mistakes: mistakes.current,
          },
          goal,
        ),
      );
      mistakes.current = [];
      playSfx("complete");
      setPhase("done");
      return;
    }
    setIndex((i) => i + 1);
    setAnswer(null);
    setResult(null);
    setShowWhy(false);
    setHintStep(0);
    setMistakeType(null);
    setPhase("answering");
  }, [
    index,
    queue.length,
    started,
    questions,
    skipped,
    firstTry,
    lesson,
    goal,
  ]);

  const skip = useCallback(() => {
    // Skipping audio or speaking costs nothing; the question isn't scored.
    if (ex) setSkipped((s) => new Set(s).add(ex.id));
    setAnswer(null);
    next();
  }, [next, ex]);

  const restart = () => {
    mistakes.current = [];
    setSummary(null);
    setCelebrated(false);
    setQueue(lesson.exercises);
    setIndex(0);
    setAnswer(null);
    setResult(null);
    setFirstTry(new Set());
    setMissed(new Set());
    setAttempted(new Set());
    setSkipped(new Set());
    setPhase("answering");
    setStarted(Date.now());
  };

  // Keyboard: Enter checks or continues; number keys pick options.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "TEXTAREA" || target.tagName === "INPUT";
      if (e.key === "Enter" && !e.shiftKey) {
        if (target.tagName === "BUTTON" && !typing) return;
        if (
          phase === "feedback" ||
          (ex && isInfo(ex) && phase === "answering")
        ) {
          e.preventDefault();
          next();
        } else if (phase === "answering") {
          e.preventDefault();
          check();
        }
        return;
      }
      if (typing || phase !== "answering" || !ex) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1) return;
      if (ex.kind === "choice" && n <= ex.options.length) setAnswer(n - 1);
      if (ex.kind === "blank" && n <= ex.options.length)
        setAnswer(ex.options[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, ex, next, check]);

  // Show the lesson on the Dynamic Island while it runs.
  useLessonActivity(lesson.title, index, queue.length, phase === "done" || phase === "brief");

  if (phase === "brief") {
    return (
      <LessonBrief
        lesson={lesson}
        questions={questions}
        onStart={() => {
          setStarted(Date.now());
          setPhase("answering");
        }}
        onClose={() => router.push(lesson.home ?? "/learn")}
      />
    );
  }

  if (phase === "done" && summary?.streakExtended && !celebrated) {
    return (
      <StreakCelebration
        from={summary.streakBefore}
        to={summary.streakAfter}
        week={lastDays(readLearner(), 7)}
        onDone={() => setCelebrated(true)}
      />
    );
  }

  if (phase === "done") {
    return (
      <Completion
        lesson={lesson}
        firstTry={firstTry.size}
        questions={questions - skipped.size}
        seconds={elapsed}
        missed={missed.size}
        xp={earned}
        summary={summary}
        goal={goal}
        onRestart={restart}
      />
    );
  }

  if (!ex) return null;

  const progress = Math.round((index / queue.length) * 100);
  const answered = isAnswered(ex, answer);
  const canSkip =
    ex.kind === "speak" ||
    (ex.kind === "choice" && Boolean(ex.audio)) ||
    ex.kind === "spell";

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-[rgb(7_9_32/0.75)] backdrop-blur-xl light:bg-canvas/90">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-4 px-4 sm:px-6 xl:max-w-6xl">
          <button
            type="button"
            onClick={() => setQuitOpen(true)}
            className="grid size-10 shrink-0 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg"
            aria-label="Leave lesson"
          >
            <X className="size-6" aria-hidden />
          </button>
          <div
            className="h-3 flex-1 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#7a4bff,#36c6ff)] shadow-[0_0_12px_rgb(110_120_255/0.8)] transition-[width] duration-500 ease-[var(--ease-standard)]"
              style={{ width: `${Math.max(progress, 3)}%` }}
            />
          </div>
          <span className="shrink-0 text-small font-bold text-fg-2 tabular">
            {index + 1}/{queue.length}
          </span>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto flex w-full max-w-3xl flex-1 gap-10 xl:max-w-6xl">
        <main
          id="main"
          className="w-full min-w-0 max-w-3xl flex-1 px-5 pb-56 pt-8 sm:px-6 sm:pt-12"
        >
          {!isInfo(ex) ? (
            <div className="mb-6">
              {isRetry ? (
                <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-3 py-1 text-small font-bold text-warn">
                  <RotateCcw className="size-4" aria-hidden /> Let&apos;s try
                  this one again
                </p>
              ) : null}
              <p className="inline-flex rounded-full bg-brand px-3 py-1 text-caption font-bold text-white">
                {ex.instruction}
              </p>
              {"prompt" in ex ? (
                <h1 className="mt-3 font-display text-h1 font-[700]">
                  <RichText text={ex.prompt} />
                </h1>
              ) : null}
            </div>
          ) : (
            <p className="mb-4 inline-flex rounded-full bg-gold px-3 py-1 text-caption font-bold">
              {infoLabel(ex)}
            </p>
          )}
          <ExerciseView
            key={`${ex.id}-${index}`}
            ex={ex}
            answer={answer}
            setAnswer={setAnswer}
            locked={phase !== "answering"}
            result={result}
            onSpeakResult={record}
          />
        </main>
        <div className="pr-6 pt-12">
          <Outline
            lesson={lesson}
            queue={queue}
            index={index}
            missed={missed}
          />
        </div>
      </div>

      {/* Footer: check bar or feedback panel */}
      <footer
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] transition-colors",
          phase === "feedback" &&
            result?.correct &&
            "border-ok-strong/40 bg-[rgb(10_40_40/0.92)] backdrop-blur-xl light:bg-ok-soft",
          phase === "feedback" &&
            result &&
            !result.correct &&
            "border-bad-strong/40 bg-[rgb(50_14_38/0.92)] backdrop-blur-xl light:bg-bad-soft",
          phase === "answering" &&
            "border-line bg-[rgb(9_10_36/0.85)] backdrop-blur-xl light:bg-surface",
        )}
      >
        <div className="mx-auto w-full max-w-3xl px-5 py-4 sm:px-6 sm:py-5 xl:max-w-6xl">
          {phase === "feedback" && result ? (
            <div
              className="flex flex-col gap-4 animate-rise sm:flex-row sm:items-end sm:justify-between"
              role="status"
              aria-live="assertive"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full text-white",
                    result.correct ? "bg-ok-strong" : "bg-bad-strong",
                  )}
                >
                  {result.correct ? (
                    <Check className="size-6" strokeWidth={3} aria-hidden />
                  ) : (
                    <CircleAlert className="size-6" aria-hidden />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "font-display text-h2 font-[750]",
                      result.correct ? "text-ok" : "text-bad",
                    )}
                  >
                    {result.practised
                      ? "Practised"
                      : result.correct
                        ? PRAISE[audience].right[index % PRAISE[audience].right.length]
                        : PRAISE[audience].wrong}
                  </p>
                  {!result.correct ? (
                    <p className="mt-0.5 text-fg">
                      <span className="font-semibold">
                        {ex.kind === "write"
                          ? "A model answer: "
                          : "Correct answer: "}
                      </span>
                      <span className="font-bold">{correctAnswerText(ex)}</span>
                    </p>
                  ) : null}
                  {result.heard && !result.correct ? (
                    <p className="text-small text-fg-2">
                      We heard: “{result.heard}”
                    </p>
                  ) : null}
                  {"explanation" in ex && (showWhy || !result.correct) ? (
                    <p className="mt-2 max-w-[60ch] text-small text-fg-2">
                      {ex.explanation}
                    </p>
                  ) : null}
                  {!result.correct && mistakeType ? (
                    <p className="mt-2 max-w-[60ch] rounded-xl bg-[rgb(255_255_255/0.08)] px-3 py-2 text-small light:bg-white/70">
                      <span className="font-bold">{MISTAKE_INFO[mistakeType].name}. </span>
                      {MISTAKE_INFO[mistakeType].tip}
                    </p>
                  ) : null}
                  {pace === "support" ? (
                    <p className="mt-2 text-small font-bold text-fg">Two in a row were tricky, so we&apos;ll look at the idea again before going on.</p>
                  ) : pace === "stretch" && result.correct ? (
                    <p className="mt-2 text-small font-bold text-ok">You&apos;re flying: quick and right three times running.</p>
                  ) : null}
                  {!result.correct ? (
                    <p className="mt-2 text-caption font-semibold text-fg-2">
                      Added to your review list. You&apos;ll see it again before
                      the lesson ends, and Wisdawn will bring it back on the right day.
                    </p>
                  ) : null}
                  {result.correct && !showWhy && "explanation" in ex ? (
                    <button
                      type="button"
                      onClick={() => setShowWhy(true)}
                      className="mt-1 text-small font-bold text-ok underline-offset-4 hover:underline"
                    >
                      Why is this right?
                    </button>
                  ) : null}
                </div>
              </div>
              <Button
                size="lg"
                variant={result.correct ? "success" : "danger"}
                onClick={next}
                className="sm:min-w-44"
                autoFocus
              >
                {t("lesson.continue")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                {!isInfo(ex) && hintStep > 0 ? (
                  <HintCard hint={hintFor(ex, hintStep as 1 | 2 | 3 | 4, teaching, correctAnswerText(ex))} />
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  {canSkip ? (
                    <Button variant="ghost" onClick={skip}>
                      {ex.kind === "speak" ? "Can't speak now" : "Can't listen now"}
                    </Button>
                  ) : null}
                  {!isInfo(ex) && hintStep < 4 ? (
                    <Button variant="ghost" onClick={() => setHintStep((h) => Math.min(4, h + 1) as 1 | 2 | 3 | 4)}>
                      {hintStep === 0 ? t("lesson.hint") : hintStep === 3 ? t("lesson.showAnswer") : t("lesson.anotherHint")}
                    </Button>
                  ) : null}
                </div>
              </div>
              {isInfo(ex) ? (
                <Button size="lg" onClick={next} className="min-w-44">
                  {t("lesson.gotit")}
                </Button>
              ) : ex.kind === "speak" ? (
                <span className="text-small text-fg-3">
                  Checked automatically when you stop speaking
                </span>
              ) : (
                <Button
                  size="lg"
                  onClick={check}
                  disabled={!answered}
                  className="min-w-44"
                >
                  {t("lesson.check")}
                </Button>
              )}
            </div>
          )}
        </div>
      </footer>

      <Dialog
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        title="Leave this lesson?"
        description="You'll start this lesson from the beginning next time. Finished lessons are never lost."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => router.push(lesson.home ?? "/learn")}
            >
              Leave lesson
            </Button>
            <Button onClick={() => setQuitOpen(false)} autoFocus>
              Keep learning
            </Button>
          </>
        }
      />
      <noscript>
        <p className="p-6 text-center">
          Lessons need JavaScript turned on.{" "}
          <Link href="/learn">Go back to your course</Link>.
        </p>
      </noscript>
    </div>
  );
}

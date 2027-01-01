"use client";

import { explainThenAsk } from "@/lib/permissions";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Bot, Info, Mic, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { getRecognition, speak } from "@/lib/speech";
import { localTutor } from "@/lib/local-tutor";
import { tutorThread } from "@/data/library";
import { useLearner } from "@/lib/learner-store";
import { PersonAvatar } from "@/components/art/objects";

function YouAvatar() {
  const s = useLearner();
  return s?.profile ? <PersonAvatar name={s.profile.name} look={s.profile.look} size={32} /> : <span className="size-8 rounded-full bg-subtle" />;
}
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";

function recognitionMessage(error: string) {
  if (error === "not-allowed" || error === "service-not-allowed") return "Microphone access is blocked. Allow it for Wisdawn in your browser settings.";
  if (error === "network") return "The speech service could not connect. Check your internet connection and try again.";
  if (error === "audio-capture") return "No microphone is available. Connect or select a microphone and try again.";
  if (error === "no-speech") return "I didn't hear any words. Try speaking closer to your microphone.";
  if (error === "language-not-supported") return "This device cannot recognise the selected language. Try English or type your reply.";
  return "Speech recognition stopped. Try again or type your reply.";
}

type Msg =
  | { from: "you"; text: string }
  | { from: "tutor"; text: string; correction?: { wrong: string; right: string }; examples?: string[] }
  | { from: "system"; text: string };

function Bubble({ m }: { m: Msg }) {
  if (m.from === "system") {
    return (
      <li className="mx-auto flex max-w-md items-start gap-2 rounded-md bg-info-soft px-4 py-3 text-small text-info">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span className="font-semibold">{m.text}</span>
      </li>
    );
  }
  const you = m.from === "you";
  return (
    <li className={cn("flex items-end gap-2.5", you && "flex-row-reverse")}>
      {you ? (
        <YouAvatar />
      ) : (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-on-ink">
          <Bot className="size-4" aria-hidden />
        </span>
      )}
      <div
        className={cn(
          "max-w-[min(34rem,85%)] rounded-lg px-4 py-3",
          you ? "rounded-br-xs bg-brand text-on-ink" : "rounded-bl-xs border border-line bg-surface",
        )}
      >
        {m.text ? (
          <div className="grid gap-1.5 whitespace-pre-wrap">
            {m.text.split(/\n{2,}/).map((para, i) => (
              <p key={i}>
                {para.split(/(\*\*[^*]+\*\*)/).map((part, j) => (part.startsWith("**") && part.endsWith("**") ? <b key={j}>{part.slice(2, -2)}</b> : part))}
              </p>
            ))}
          </div>
        ) : (
          <span className="flex gap-1 py-1.5" aria-label="The tutor is writing">
            {[0, 1, 2].map((k) => (
              <span key={k} className="size-2 animate-bounce rounded-full bg-fg-3" style={{ animationDelay: `${k * 0.15}s` }} />
            ))}
          </span>
        )}
        {!you && m.text ? (
          <button type="button" onClick={() => speak(m.text.replace(/\*\*/g, ""))} className="mt-2 inline-flex items-center gap-1.5 text-caption font-bold text-ink hover:underline" aria-label="Listen to this answer">
            <Volume2 className="size-3.5" aria-hidden /> Listen
          </button>
        ) : null}
        {!you && m.correction ? (
          <p className="mt-2 rounded-sm bg-subtle px-3 py-2 text-small">
            <span className="font-semibold text-bad line-through decoration-2">{m.correction.wrong}</span>{" "}
            <span aria-hidden>→</span>
            <span className="sr-only">should be</span> <span className="font-bold text-ok">{m.correction.right}</span>
          </p>
        ) : null}
        {!you && m.examples ? (
          <ul className="mt-2 space-y-1.5">
            {m.examples.map((e) => (
              <li key={e} className="flex items-center gap-2 text-small">
                <button
                  type="button"
                  onClick={() => speak(e)}
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-ink-soft text-ink-soft-fg"
                  aria-label={`Play: ${e}`}
                >
                  <Volume2 className="size-3.5" aria-hidden />
                </button>
                {e}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

/** AI tutor chat. Replies arrive when the AI tutor service is connected; messages stay on this device. */
export function TutorChat() {
  const [msgs, setMsgs] = useState<Msg[]>(tutorThread);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const recognition = useRef<ReturnType<typeof getRecognition>>(null);
  const learner = useLearner();

  useEffect(() => () => recognition.current?.abort(), []);

  const send = async (value: string) => {
    const v = value.trim();
    if (!v || busy) return;
    const history: Msg[] = [...msgs, { from: "you", text: v }];
    setMsgs([...history, { from: "tutor", text: "" }]);
    setText("");
    setBusy(true);
    const put = (t: string) => setMsgs((m) => [...m.slice(0, -1), { from: "tutor", text: t }]);
    try {
      const turns = history.filter((m): m is Exclude<Msg, { from: "system" }> => m.from !== "system" && Boolean(m.text)).map((m) => ({ role: m.from === "you" ? "user" : "assistant", content: m.text }));
      while (turns.length && turns[0].role !== "user") turns.shift();
      const p = learner?.profile;
      const res = await fetch("/api/tutor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: turns, learner: p ? { name: p.name, ageGroup: p.ageGroup, native: p.nativeLanguage, level: String(p.level) } : undefined }) });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let out = "";
      for (;;) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        out += dec.decode(chunk, { stream: true });
        put(out);
      }
      if (!out.trim()) throw new Error("empty");
    } catch {
      put(await localTutor(v));
    } finally {
      setBusy(false);
    }
  };

  const dictate = async () => {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    const r = getRecognition();
    if (!r) {
      setSpeechError("Speech recognition is not available in this browser. Try Chrome or Edge, or type your message.");
      return;
    }
    setSpeechError("");
    if (!(await explainThenAsk("microphone"))) {
      setSpeechError("Allow microphone access in your browser settings, then try again.");
      return;
    }
    r.lang = "en-GB";
    r.continuous = false;
    r.interimResults = true;
    let final = "";
    let interim = "";
    let failed = false;
    r.onresult = (e) => {
      const finals: string[] = [];
      const live: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const transcript = e.results[i][0]?.transcript?.trim();
        if (!transcript) continue;
        if (e.results[i].isFinal) finals.push(transcript);
        else live.push(transcript);
      }
      final = finals.join(" ").trim();
      interim = live.join(" ").trim();
      setText([final, interim].filter(Boolean).join(" "));
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      failed = true;
      setSpeechError(recognitionMessage(e.error));
      setListening(false);
    };
    r.onend = () => {
      recognition.current = null;
      setListening(false);
      const transcript = final || interim;
      if (transcript.trim()) setText(transcript.trim());
      else if (!failed) setSpeechError("I didn't catch that. Try again.");
    };
    recognition.current = r;
    setListening(true);
    try {
      r.start();
    } catch {
      recognition.current = null;
      setListening(false);
      setSpeechError("The microphone could not start. Check browser permissions and try again.");
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-canvas">
      <ol aria-label="Conversation with your tutor" aria-live="polite" className="flex flex-col gap-4 p-4 sm:p-6">
        {msgs.map((m, i) => (
          <Bubble key={i} m={m} />
        ))}
      </ol>
      <div className="border-t border-line bg-surface p-3 sm:p-4">
        <div className="mb-3 flex gap-2 overflow-x-auto scrollbar-none">
          {["Give me 3 quick questions", "Explain it more simply", "More examples, please", "When do I use since?"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void send(s)}
              className="h-9 shrink-0 rounded-full border border-line-strong px-3.5 text-small font-semibold text-fg-2 hover:bg-subtle hover:text-fg"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void send(text);
          }}
          className="flex items-end gap-2"
        >
          <label htmlFor="tutor-input" className="sr-only">
            Message your tutor
          </label>
          <textarea
            id="tutor-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(text);
              }
            }}
            rows={1}
            placeholder="Ask anything, or write a sentence to check"
            className="max-h-40 min-h-12 flex-1 resize-none rounded-md border border-line-strong bg-surface px-4 py-3 focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/15"
          />
          <button type="button" onClick={() => void dictate()} aria-pressed={listening} className={cn("grid size-12 shrink-0 place-items-center rounded-full border border-line-strong text-fg-2 hover:bg-subtle", listening && "border-bad bg-bad-soft text-bad")} aria-label={listening ? "Stop dictation" : "Speak your message"}>
            <Mic className="size-5" aria-hidden />
          </button>
          <button type="submit" disabled={!text.trim() || busy} className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-on-ink disabled:opacity-40" aria-label="Send">
            <ArrowUp className="size-5" aria-hidden />
          </button>
        </form>
        {listening || speechError ? (
          <p role="status" aria-live="polite" className={cn("mt-2 px-1 text-caption font-semibold", speechError ? "text-bad" : "text-fg-3")}>
            {speechError || "Listening. Your recognized words appear in the message field; review them before sending."}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Scenario conversation: the opening line is authored content; the learner replies by voice or text. */
export function ScenarioChat({ opening, goals, hints }: { opening: string; goals: string[]; hints: string[] }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "tutor", text: opening }]);
  const [text, setText] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const recognition = useRef<ReturnType<typeof getRecognition>>(null);

  useEffect(() => () => recognition.current?.abort(), []);

  const dictate = async () => {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    const r = getRecognition();
    if (!r) {
      setSpeechError("Speech recognition is not available in this browser. Try Chrome or Edge, or type your reply.");
      return;
    }
    setSpeechError("");
    if (!(await explainThenAsk("microphone"))) {
      setSpeechError("Allow microphone access in your browser settings, then try again.");
      return;
    }
    r.lang = "en-GB";
    r.continuous = false;
    r.interimResults = true;
    let final = "";
    let interim = "";
    let failed = false;
    r.onresult = (e) => {
      const finals: string[] = [];
      const live: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const transcript = e.results[i][0]?.transcript?.trim();
        if (!transcript) continue;
        if (e.results[i].isFinal) finals.push(transcript);
        else live.push(transcript);
      }
      final = finals.join(" ").trim();
      interim = live.join(" ").trim();
      setText([final, interim].filter(Boolean).join(" "));
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      failed = true;
      setSpeechError(recognitionMessage(e.error));
      setListening(false);
    };
    r.onend = () => {
      recognition.current = null;
      setListening(false);
      const transcript = final || interim;
      if (transcript.trim()) setText(transcript.trim());
      else if (!failed) setSpeechError("I didn't catch that. Try again.");
    };
    recognition.current = r;
    setListening(true);
    try {
      r.start();
    } catch {
      recognition.current = null;
      setListening(false);
      setSpeechError("The microphone could not start. Check browser permissions and try again.");
    }
  };

  const send = (v: string) => {
    if (!v.trim()) return;
    setMsgs((m) => [
      ...m,
      { from: "you", text: v.trim() },
      { from: "system", text: "Live conversation partners are coming soon. Practise saying your reply out loud." },
    ]);
    setText("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
      <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-canvas">
        <ol aria-live="polite" className="flex min-h-72 flex-col gap-4 p-4 sm:p-6">
          {msgs.map((m, i) => (
            <Bubble key={i} m={m} />
          ))}
        </ol>
        <div className="border-t border-line bg-surface p-4">
          <p className="mb-2 text-small font-semibold text-fg-2">Need a start? Tap a hint:</p>
          <div className="mb-4 flex flex-wrap gap-2">
            {hints.map((h) => (
              <button key={h} type="button" onClick={() => setText(h)} className="rounded-full bg-hl-soft px-3 py-1.5 text-small font-semibold hover:bg-hl">
                {h}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void dictate()}
              aria-pressed={listening}
              className={cn("grid size-14 shrink-0 place-items-center rounded-full text-white", listening ? "bg-bad-strong" : "bg-brand")}
              aria-label={listening ? "Stop speaking" : "Speak your reply"}
            >
              <Mic className="size-6" aria-hidden />
            </button>
            <form
              className="flex flex-1 gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void send(text);
              }}
            >
              <label htmlFor="scenario-input" className="sr-only">
                Type your reply
              </label>
              <input
                id="scenario-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Or type your reply"
                className="h-12 min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-4 focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/15"
              />
              <Button type="submit" disabled={!text.trim()}>
                Send
              </Button>
            </form>
          </div>
          {listening || speechError ? (
            <p role="status" aria-live="polite" className={cn("mt-2 text-small font-semibold", speechError ? "text-bad" : "text-fg-2")}>
              {speechError || "Listening. Your recognized words will appear above; review them before sending."}
            </p>
          ) : null}
        </div>
      </div>
      <aside className="flex flex-col gap-4">
        <div className="rounded-lg border border-line bg-surface p-4">
          <h2 className="font-display text-h3 font-[700]">Your goals</h2>
          <ul className="mt-3 space-y-2">
            {goals.map((g) => (
              <li key={g} className="flex items-start gap-2 text-small">
                <span className="mt-0.5 size-4 shrink-0 rounded-full border-2 border-line-strong" aria-hidden />
                {g}
              </li>
            ))}
          </ul>
        </div>
        <Button variant="secondary" onClick={() => setReportOpen(true)}>
          See an example report
        </Button>
      </aside>
      <Dialog open={reportOpen} onClose={() => setReportOpen(false)} title="Speaking report" description="Example of the report shown after every conversation." size="lg">
        <dl className="grid gap-4 pb-3 text-small">
          {[
            { t: "What came across clearly", b: "Your name, where you're from, and that you study engineering." },
            { t: "Grammar", b: "“I am study engineering” → “I study engineering” or “I'm studying engineering”." },
            { t: "Vocabulary to try", b: "Instead of “very good”, try “great” or “really interesting”." },
            { t: "Pronunciation notes", b: "“Three” sounded like “tree”. Put your tongue between your teeth for /θ/." },
            { t: "A more natural version", b: "“Hi, I'm Sara. I'm from Pune, and I'm studying engineering.”" },
            { t: "Practise next", b: "The /θ/ sound in the Pronunciation Lab, 4 minutes." },
          ].map((x) => (
            <div key={x.t} className="rounded-md border border-line p-3">
              <dt className="font-bold">{x.t}</dt>
              <dd className="mt-0.5 text-fg-2">{x.b}</dd>
            </div>
          ))}
        </dl>
        <p className="pb-2 text-caption text-fg-3">
          Pronunciation notes describe what the speech system heard. They are not a score of your overall speaking ability.
        </p>
      </Dialog>
    </div>
  );
}

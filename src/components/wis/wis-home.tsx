"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AudioLines, Ear, EarOff, Mic, Send, Trash2 } from "lucide-react";
import { RecCtor, WAKE_KEY, useWisBrain, type Rec, type WisSource } from "./brain";
import { WisOrb, type OrbState } from "./orb";
import { openWis, setWisWake } from "./wis";
import { SearchSuggestions } from "./search-suggestions";
import { cn } from "@/lib/cn";
import { GUIDE_MODES, type GuideMode } from "@/lib/guide-modes";
import { WIS_VOICE_KEY, canSpeak, pickWisVoice, speak, wisVoices } from "@/lib/speech";
import { isTeacherId, TEACHER_LIST, TEACHERS, type TeacherId } from "@/lib/teachers";
import { TeacherPortrait } from "@/components/teachers/teacher-portrait";

type Line = { who: "you" | "wis"; text: string; source?: WisSource; suggestions?: string };
const CHAT_KEY = "wisdawn-wis-chat";
const EXAMPLES = ["What time is it in Tokyo?", "Turn into evening", "Take me to the ocean", "Switch to French", "Start a focus timer for 25", "Explain inflation simply"];

/**
 * Wis AI in the menu: the place to chat with Wis by text or voice, with the conversation kept on this device.
 * Calling Wis anywhere else ("Hey Wis", Alt+W) brings up the full-screen voice orb instead.
 */
export function WisHome() {
  const { run, voice, name } = useWisBrain();
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [state, setState] = useState<OrbState>("idle");
  const [wake, setWake] = useState(false);
  const rec = useRef<Rec | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(false);
  const [mode, setMode] = useState<GuideMode>("friend");
  // Who is teaching: Wis, or one of the three AI teachers (each keeps their own conversation on this device).
  const [teacher, setTeacher] = useState<TeacherId | null>(null);
  const [ready, setReady] = useState(false);
  const chatKey = teacher ? `${CHAT_KEY}-${teacher}` : CHAT_KEY;

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const q = new URLSearchParams(window.location.search).get("teacher");
        const who = isTeacherId(q) ? q : null;
        const saved = JSON.parse(localStorage.getItem(who ? `${CHAT_KEY}-${who}` : CHAT_KEY) ?? "[]") as Line[];
        setSupported(Boolean(RecCtor()));
        setTeacher(who);
        if (who) setMode("teacher");
        if (Array.isArray(saved) && saved.length) setLines(saved.slice(-60));
        else if (who) setLines([{ who: "wis", text: TEACHERS[who].hello }]);
        setWake(localStorage.getItem(WAKE_KEY) === "on");
      } catch {}
      setReady(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  const pickTeacher = (who: TeacherId | null) => {
    if (who === teacher) return;
    try {
      const saved = JSON.parse(localStorage.getItem(who ? `${CHAT_KEY}-${who}` : CHAT_KEY) ?? "[]") as Line[];
      setLines(Array.isArray(saved) && saved.length ? saved.slice(-60) : who ? [{ who: "wis", text: TEACHERS[who].hello }] : []);
    } catch {
      setLines(who ? [{ who: "wis", text: TEACHERS[who].hello }] : []);
    }
    setTeacher(who);
    setMode(who ? "teacher" : "friend");
    const url = new URL(window.location.href);
    if (who) url.searchParams.set("teacher", who);
    else url.searchParams.delete("teacher");
    window.history.replaceState(null, "", url);
  };
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(chatKey, JSON.stringify(lines.slice(-60)));
    } catch {}
    // Newer browsers return a promise here, so never return it from the effect.
    void end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [lines, chatKey, ready]);

  const send = async (q: string) => {
    const said = q.trim();
    if (!said || state === "thinking") return;
    const next = [...lines, { who: "you" as const, text: said }];
    setLines(next);
    setText("");
    setState("thinking");
    const history = next.slice(-18).map((l) => ({ role: l.who === "you" ? ("user" as const) : ("assistant" as const), content: l.text }));
    const reply = await run(said, history.slice(0, -1), mode, { teacher: teacher ?? undefined });
    setLines((l) => [...l, { who: "wis", text: reply.text, source: reply.source, suggestions: reply.suggestions }]);
    setState("idle");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void send(text);
  };
  const dictate = () => {
    const C = RecCtor();
    if (!C) return;
    if (rec.current) {
      rec.current.stop();
      return;
    }
    const r = new C();
    r.lang = voice;
    r.continuous = false;
    r.interimResults = true;
    let final = "";
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setText((final + interim).trim());
    };
    r.onend = () => {
      rec.current = null;
      setState("idle");
      if (final.trim()) void send(final);
    };
    r.onerror = () => setState("idle");
    rec.current = r;
    setState("listening");
    try {
      r.start();
    } catch {
      setState("idle");
    }
  };
  const toggleWake = () => {
    setWisWake(!wake);
    setWake(!wake);
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <nav className="glass flex gap-1.5 overflow-x-auto rounded-full p-1.5" aria-label="Who teaches you">
        {[null, ...TEACHER_LIST.map((x) => x.id)].map((who) => {
          const on = who === teacher;
          return (
            <button
              key={who ?? "wis"}
              type="button"
              onClick={() => pickTeacher(who)}
              aria-pressed={on}
              className={cn("inline-flex h-11 shrink-0 items-center gap-2 rounded-full pl-1.5 pr-4 text-small font-bold transition-colors", on ? "bg-brand text-white" : "text-fg-2 hover:bg-subtle hover:text-fg")}
            >
              <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-[#0c1033]">
                {who ? <TeacherPortrait id={who} size={32} face /> : <WisOrb state="idle" size={30} />}
              </span>
              {who ? TEACHERS[who].name : "Wis"}
              <span className={cn("hidden text-caption font-semibold sm:inline", on ? "text-white/75" : "text-fg-3")}>{who ? TEACHERS[who].role.split(" and ")[0] : "Advisor"}</span>
            </button>
          );
        })}
      </nav>
      <section className="glass relative overflow-hidden rounded-[32px] p-5 sm:p-7">
        {teacher ? (
          <div className="flex flex-wrap items-center gap-4">
            <div className="-my-4 -ml-2 shrink-0 overflow-hidden rounded-[24px] bg-[radial-gradient(circle_at_50%_30%,#2f3da8,#0c1033)]">
              <TeacherPortrait id={teacher} mood={state === "thinking" ? "thinking" : state === "speaking" ? "speaking" : "idle"} size={104} className="mt-2" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-h1 font-[750] leading-none">{TEACHERS[teacher].name}</h1>
              <p className="mt-1 text-small font-bold text-fg-2">AI teacher: {TEACHERS[teacher].role}</p>
              <p className="mt-1 text-small font-semibold text-fg-3">{TEACHERS[teacher].style}</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <div className="-my-6 -ml-4 shrink-0">
              <WisOrb state={state} size={92} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-h1 font-[750] leading-none">Wis AI</h1>
              <p className="mt-1 text-small font-semibold text-fg-2">Your assistant and study advisor. Chat by text or voice here. Anywhere else, say “Hey Wis” or press Alt + W and Wis answers out loud.</p>
            </div>
          </div>
        )}
        {teacher ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {TEACHERS[teacher].offers.map((o) => (
              <button key={o} type="button" onClick={() => void send(`${o}: let's start a session. Ask me what topic and level if you need to.`)} className="inline-flex h-10 items-center rounded-full bg-subtle px-4 text-small font-bold text-fg-2 hover:text-fg">
                {o}
              </button>
            ))}
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => openWis()} className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-4 text-small font-bold text-white">
            <AudioLines className="size-4" aria-hidden /> Talk to Wis (voice)
          </button>
          <button type="button" onClick={toggleWake} disabled={!supported} aria-pressed={wake} className={cn("inline-flex h-11 items-center gap-2 rounded-full px-4 text-small font-bold disabled:opacity-40", wake ? "bg-ink text-white" : "bg-subtle")}>
            {wake ? <Ear className="size-4" aria-hidden /> : <EarOff className="size-4" aria-hidden />} “Hey Wis” {wake ? "on" : "off"}
          </button>
          {lines.length ? (
            <button type="button" onClick={() => setLines([])} className="ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold">
              <Trash2 className="size-4" aria-hidden /> Clear chat
            </button>
          ) : null}
        </div>
        {wake ? <p className="mt-2 text-caption text-fg-3">Wis listens for its name while this is on (a small glowing dot at the bottom left shows it). Say “Hey Wis” or just “Wis”, then your question. Your browser turns speech into text; Chrome does this on Google&apos;s servers, Safari needs Dictation switched on.</p> : null}
        <WisVoicePicker accent={voice} />
      </section>

      <section className="glass rounded-[28px] p-3" aria-label="How Wis teaches">
        <div role="radiogroup" aria-label="How Wis teaches" className="flex flex-wrap gap-1.5">
          {GUIDE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn("inline-flex h-9 items-center rounded-full px-3 text-small font-bold", mode === m.id ? "bg-brand text-white" : "bg-subtle text-fg-2 hover:text-fg")}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="mt-2 px-1 text-caption font-semibold text-fg-3">{GUIDE_MODES.find((m) => m.id === mode)?.line}</p>
      </section>

      <section className="glass flex min-h-[52dvh] flex-col rounded-[32px]" aria-label="Chat with Wis">
        <div className="flex-1 space-y-2 overflow-y-auto p-4 sm:p-5" aria-live="polite">
          {!lines.length ? (
            <div className="grid gap-3 py-6 text-center">
              <p className="font-display text-h3 font-[700]">{name ? `Hi ${name.split(" ")[0]}, what can I do?` : "What can I do for you?"}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {EXAMPLES.map((c) => (
                  <button key={c} type="button" onClick={() => void send(c)} className="h-9 rounded-full bg-ink-soft px-3 text-small font-bold text-fg">
                    {c}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            lines.map((l, i) => (
              <div key={i} className={cn("max-w-[86%] rounded-3xl px-4 py-2.5 text-body leading-relaxed", l.who === "you" ? "ml-auto bg-brand text-white" : "bg-subtle")}>
                {l.text}
                {l.suggestions ? <SearchSuggestions html={l.suggestions} /> : null}
                {l.source ? (
                  <a href={l.source.url} target="_blank" rel="noreferrer" className="mt-1 block text-caption font-bold text-ink underline">
                    {l.source.title}
                  </a>
                ) : null}
              </div>
            ))
          )}
          {state === "thinking" ? <div className="w-16 rounded-3xl bg-subtle px-4 py-3 text-center text-small font-bold tracking-widest text-fg-3">•••</div> : null}
          <div ref={end} />
        </div>
        <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message Wis" aria-label="Message Wis" className="h-12 min-w-0 flex-1 rounded-full border-2 border-line bg-elevated px-4 font-semibold outline-none focus:border-ink" />
          <button type="button" onClick={dictate} disabled={!supported} aria-label={state === "listening" ? "Stop dictation" : "Speak your message"} className={cn("grid size-12 place-items-center rounded-full disabled:opacity-40", state === "listening" ? "bg-bad text-white" : "bg-subtle")}>
            <Mic className="size-5" aria-hidden />
          </button>
          <button aria-label="Send" disabled={!text.trim() || state === "thinking"} className="grid size-12 place-items-center rounded-full bg-brand text-white disabled:opacity-50">
            <Send className="size-5" aria-hidden />
          </button>
        </form>
      </section>
      <p className="text-caption text-fg-3">Wis answers with Wisdawn&apos;s AI. For today&apos;s news, prices, scores and weather it searches Google and shows Google&apos;s suggestions with the answer; for other facts it may cite Wikipedia. Commands such as opening a feature, switching course or setting a timer always work. The chat stays on this device.</p>
    </div>
  );
}

/** Choose the voice Wis speaks with, from the clear, natural voices on this device, and hear it first. */
function WisVoicePicker({ accent }: { accent: string }) {
  const [list, setList] = useState<{ name: string; lang: string }[]>([]);
  const [chosen, setChosen] = useState("");
  useEffect(() => {
    if (!canSpeak()) return;
    const load = () => {
      setList(wisVoices(accent).slice(0, 10).map((v) => ({ name: v.name, lang: v.lang })));
      setChosen(pickWisVoice(accent)?.name ?? "");
    };
    const t = window.setTimeout(load, 0);
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => {
      window.clearTimeout(t);
      window.speechSynthesis.removeEventListener?.("voiceschanged", load);
    };
  }, [accent]);
  if (list.length < 2) return null;
  const choose = (name: string) => {
    setChosen(name);
    try {
      localStorage.setItem(WIS_VOICE_KEY, name);
    } catch {}
    speak("Hi, I'm Wis. Ask me anything, any time.", { accent, voiceName: name, rate: 1.02, pitch: 1.04, label: "Wis" });
  };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <label htmlFor="wis-voice" className="text-small font-bold">
        Wis&apos;s voice
      </label>
      <select id="wis-voice" value={chosen} onChange={(e) => choose(e.target.value)} className="h-10 max-w-full rounded-full bg-subtle px-3 text-small font-semibold">
        {list.map((v) => (
          <option key={v.name} value={v.name}>
            {v.name.slice(0, 56)} ({v.lang})
          </option>
        ))}
      </select>
      <button type="button" onClick={() => choose(chosen)} className="h-10 rounded-full bg-subtle px-4 text-small font-bold">
        Hear it
      </button>
    </div>
  );
}

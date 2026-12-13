"use client";

import { GUIDE_MODES, type GuideMode } from "@/lib/guide-modes";
import { MISTAKE_INFO, useBrain, weakestSkill, type MistakeType } from "@/lib/learning-engine";
import { explainThenAsk } from "@/lib/permissions";
import { ArrowUp, Check, Copy, Globe, Mic, Pencil, Plus, Square, Volume2 } from "lucide-react";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useLearner } from "@/lib/learner-store";
import { localTutor } from "@/lib/local-tutor";
import { getRecognition, speak } from "@/lib/speech";

/**
 * Wisdawn AI: ask anything, in any language. Answers stream in, with a live "searching the web" status and the
 * sources it used. The learner can give the assistant its own name. The conversation stays on this device.
 */

type Msg = { role: "user" | "assistant"; text: string; sources?: { url: string; title: string }[]; searching?: boolean; offline?: boolean };

const NAME_KEY = "wisdawn-ai-name";
const THREAD_KEY = "wisdawn-ai-thread";
const SEARCH_KEY = "wisdawn-ai-search";
const listeners = new Set<() => void>();
const sub = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const readName = () => localStorage.getItem(NAME_KEY) || "Wisdawn AI";
function saveName(n: string) {
  localStorage.setItem(NAME_KEY, n.trim().slice(0, 24) || "Wisdawn AI");
  listeners.forEach((f) => f());
}
export function useAssistantName() {
  return useSyncExternalStore(sub, readName, () => "Wisdawn AI");
}

/* A small, safe Markdown renderer: paragraphs, headings, lists, code blocks, inline code, bold, italic, links. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${key}-${n++}`;
    if (t.startsWith("**")) out.push(<strong key={k}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={k} className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">{t.slice(1, -1)}</code>);
    else if (t.startsWith("[")) {
      const [, label, url] = /^\[([^\]]+)\]\((.+)\)$/.exec(t) ?? [];
      out.push(
        <a key={k} href={url} target="_blank" rel="noreferrer noopener" className="font-semibold text-ink underline underline-offset-2">
          {label}
        </a>,
      );
    } else out.push(<em key={k}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  let b = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={b++} className="overflow-x-auto rounded-xl bg-[#0e1230] p-3 font-mono text-[13px] leading-relaxed text-[#e6e9ff]">
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      blocks.push(
        <p key={b++} className={cn("font-display font-[700]", h[1].length === 1 ? "text-h3" : "text-body")}>
          {inline(h[2], `h${b}`)}
        </p>,
      );
      i++;
      continue;
    }
    if (/^\s*([-*•]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*•]|\d+[.)])\s+/, ""));
      const L = ordered ? "ol" : "ul";
      blocks.push(
        <L key={b++} className={cn("grid gap-1 pl-5", ordered ? "list-decimal" : "list-disc")}>
          {items.map((it, k) => (
            <li key={k}>{inline(it, `l${b}-${k}`)}</li>
          ))}
        </L>,
      );
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|\s*([-*•]|\d+[.)])\s)/.test(lines[i])) para.push(lines[i++]);
    blocks.push(
      <p key={b++}>
        {para.map((p, k) => (
          <Fragment key={k}>
            {k ? <br /> : null}
            {inline(p, `p${b}-${k}`)}
          </Fragment>
        ))}
      </p>,
    );
  }
  return <div className="grid gap-2.5 leading-relaxed">{blocks}</div>;
}

const STARTERS = ["Explain photosynthesis simply", "Help me write a polite email", "Make me a one-week study plan", "What's happening in the world today?", "Who founded Wisdawn?", "Check my English: I has two brother"];

export function AssistantChat() {
  const name = useAssistantName();
  const learner = useLearner();
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(THREAD_KEY) ?? "[]") as Msg[];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [search, setSearch] = useState(() => (typeof window === "undefined" ? true : localStorage.getItem(SEARCH_KEY) !== "0"));
  const [naming, setNaming] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(THREAD_KEY, JSON.stringify(msgs.slice(-40)));
    } catch {}
    end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [msgs]);

  const brain = useBrain();
  const [mode, setMode] = useState<GuideMode>("teacher");
  const send = async (value: string) => {
    const v = value.trim();
    if (!v || busy) return;
    const history: Msg[] = [...msgs, { role: "user", text: v }];
    setMsgs([...history, { role: "assistant", text: "" }]);
    setText("");
    setBusy(true);
    const put = (patch: Partial<Msg>) => setMsgs((m) => [...m.slice(0, -1), { ...m[m.length - 1], ...patch }]);
    const ctl = new AbortController();
    abort.current = ctl;
    try {
      const p = learner?.profile;
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: ctl.signal,
        body: JSON.stringify({
          name,
          search,
          mode,
          messages: history.filter((m) => m.text).map((m) => ({ role: m.role, content: m.text })),
          learner: p
            ? (() => {
                const weak = weakestSkill(brain);
                const top = (Object.entries(brain.mistakes) as [MistakeType, number][]).sort((a, b) => b[1] - a[1])[0];
                return { name: p.name, ageGroup: p.ageGroup, native: p.nativeLanguage, country: p.country, course: p.courses?.[0], weak: weak ?? undefined, mistake: top ? MISTAKE_INFO[top[0]].name : undefined };
              })()
            : undefined,
        }),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let raw = "";
      for (;;) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        raw += dec.decode(chunk, { stream: true });
        const [body, ...marks] = raw.split("\u001e");
        const src = marks.find((x) => x.startsWith("SOURCES"));
        put({
          text: body.replace(/\u001eSEARCH/g, ""),
          searching: marks.some((x) => x.startsWith("SEARCH")) && !body.trim(),
          sources: src ? (JSON.parse(src.slice(7)) as Msg["sources"]) : undefined,
        });
      }
      if (!raw.trim()) throw new Error("empty");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      put({ text: await localTutor(v), offline: true, searching: false });
    } finally {
      setBusy(false);
      abort.current = null;
    }
  };

  const dictate = async () => {
    const r = getRecognition();
    if (!r) return;
    if (!(await explainThenAsk("microphone"))) return;
    r.lang = navigator.language || "en-GB";
    r.interimResults = false;
    r.onresult = (e) => setText((t) => `${t ? `${t} ` : ""}${(e.results[0] as ArrayLike<{ transcript: string }>)[0].transcript}`);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    setListening(true);
    r.start();
  };

  return (
    <div className="glass mx-auto flex h-[calc(100dvh-150px)] min-h-[520px] w-full max-w-3xl flex-col overflow-hidden rounded-[28px]">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="dock-orb size-9 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          {naming ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveName(draftName);
                setNaming(false);
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="ai-name" className="sr-only">
                Name your assistant
              </label>
              <input id="ai-name" autoFocus value={draftName} maxLength={24} onChange={(e) => setDraftName(e.target.value)} className="h-9 w-44 rounded-full border border-line bg-subtle px-3 font-bold outline-none focus:ring-4 focus:ring-ink/20" />
              <button type="submit" className="liquid-btn liquid-brand h-9 rounded-full px-3 text-small font-bold text-white">
                Save
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => (setDraftName(name), setNaming(true))} className="group flex items-center gap-1.5 text-left" title="Give your assistant a name">
              <span className="truncate font-display text-h3 font-[700]">{name}</span>
              <Pencil className="size-3.5 text-fg-3 group-hover:text-fg" aria-hidden />
            </button>
          )}
          <p className="truncate text-caption font-semibold text-fg-3">Ask anything, in any language</p>
        </div>
        <button
          type="button"
          aria-pressed={search}
          onClick={() => {
            setSearch(!search);
            localStorage.setItem(SEARCH_KEY, search ? "0" : "1");
          }}
          className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-small font-bold", search ? "bg-[rgb(79_91_255/0.14)] text-ink" : "bg-subtle text-fg-3")}
          title="Search the web for current facts"
        >
          <Globe className="size-4" aria-hidden /> Web
        </button>
        <button type="button" onClick={() => setMsgs([])} className="grid size-9 place-items-center rounded-full bg-subtle text-fg-2 hover:text-fg" aria-label="New chat" title="New chat">
          <Plus className="size-4" aria-hidden />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
        {msgs.length === 0 ? (
          <div className="grid h-full content-center justify-items-center gap-5 text-center">
            <span className="dock-orb size-16" aria-hidden />
            <div>
              <p className="font-display text-h2 font-[700]">Hi{learner?.profile ? `, ${learner.profile.name}` : ""}! I&apos;m {name}.</p>
              <p className="mt-1 text-fg-2">Ask me about any subject, or anything at all.</p>
            </div>
            <div className="flex max-w-xl flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)} className="rounded-full border border-line bg-subtle px-3.5 py-2 text-small font-semibold text-fg-2 hover:text-fg">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ol className="grid gap-5">
            {msgs.map((m, k) =>
              m.role === "user" ? (
                <li key={k} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-[22px] rounded-br-md bg-brand px-4 py-2.5 font-semibold text-white">
                  {m.text}
                </li>
              ) : (
                <li key={k} className="max-w-full">
                  {m.searching ? (
                    <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-subtle px-3 py-1 text-small font-bold text-fg-2">
                      <Globe className="size-4 animate-spin [animation-duration:2.4s]" aria-hidden /> Searching the web…
                    </p>
                  ) : null}
                  {m.text ? (
                    <Markdown text={m.text} />
                  ) : !m.searching ? (
                    <span className="inline-flex gap-1" aria-label={`${name} is thinking`}>
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="size-2 animate-bounce rounded-full bg-fg-3" style={{ animationDelay: `${d * 0.15}s` }} />
                      ))}
                    </span>
                  ) : null}
                  {m.sources?.length ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.sources.map((s) => (
                        <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" className="max-w-[240px] truncate rounded-full bg-subtle px-3 py-1 text-caption font-bold text-ink hover:underline">
                          {s.title || new URL(s.url).hostname}
                        </a>
                      ))}
                    </div>
                  ) : null}
                  {m.offline ? <p className="mt-2 text-caption font-semibold text-fg-3">Answered by the built-in English helper: full AI answers need the AI key on the server.</p> : null}
                  {m.text && !(busy && k === msgs.length - 1) ? (
                    <div className="mt-2 flex gap-1">
                      <button type="button" onClick={() => speak(m.text.replace(/[*#`]/g, ""))} className="grid size-8 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-fg" aria-label="Listen">
                        <Volume2 className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(m.text);
                          setCopied(k);
                          window.setTimeout(() => setCopied(null), 1500);
                        }}
                        className="grid size-8 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-fg"
                        aria-label="Copy"
                      >
                        {copied === k ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                      </button>
                    </div>
                  ) : null}
                </li>
              ),
            )}
          </ol>
        )}
        <div ref={end} />
      </div>

      {/* How the Guide teaches: pick a mode. */}
      <div role="radiogroup" aria-label="How the Guide helps" className="flex gap-1.5 overflow-x-auto border-t border-line px-3 pt-2.5 scrollbar-none">
        {GUIDE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            title={m.line}
            onClick={() => setMode(m.id)}
            className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold transition-colors", mode === m.id ? "bg-brand text-white" : "bg-subtle text-fg-2 hover:text-fg")}
          >
            <span aria-hidden>{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>
      <p className="px-4 pt-1 text-caption font-semibold text-fg-3" aria-live="polite">
        {GUIDE_MODES.find((m) => m.id === mode)?.line}
      </p>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void send(text);
        }}
        className="flex items-end gap-2 p-3"
      >
        <label htmlFor="ai-input" className="sr-only">
          Message {name}
        </label>
        <textarea
          id="ai-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(text);
            }
          }}
          rows={1}
          placeholder={`Message ${name}`}
          className="max-h-40 min-h-12 flex-1 resize-none rounded-[22px] border border-line bg-subtle px-4 py-3 font-semibold outline-none focus:ring-4 focus:ring-ink/15"
        />
        <button type="button" onClick={dictate} aria-pressed={listening} className={cn("grid size-12 shrink-0 place-items-center rounded-full bg-subtle text-fg-2", listening && "bg-bad-soft text-bad")} aria-label="Speak your message">
          <Mic className="size-5" aria-hidden />
        </button>
        {busy ? (
          <button type="button" onClick={() => abort.current?.abort()} className="grid size-12 shrink-0 place-items-center rounded-full bg-fg text-canvas" aria-label="Stop">
            <Square className="size-4" fill="currentColor" aria-hidden />
          </button>
        ) : (
          <button type="submit" disabled={!text.trim()} className="liquid-btn liquid-brand grid size-12 shrink-0 place-items-center rounded-full text-white disabled:opacity-40" aria-label="Send">
            <ArrowUp className="size-5" aria-hidden />
          </button>
        )}
      </form>
    </div>
  );
}

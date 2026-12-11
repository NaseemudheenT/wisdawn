"use client";

import { useEffect, useState } from "react";
import { Check, SpellCheck2, Wand2 } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Spelling and grammar help for anything a learner writes. The text is checked a moment
 * after they stop typing (LanguageTool, British English); every problem is listed with a
 * short reason and a one-tap fix, and "Fix all" applies the first suggestion for each.
 */
type Match = { offset: number; length: number; message: string; short: string; fix?: string; kind: "spelling" | "grammar" | "style" };

async function check(text: string): Promise<Match[]> {
  const body = new URLSearchParams({ text, language: "en-GB", enabledOnly: "false" });
  const res = await fetch("https://api.languagetool.org/v2/check", { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  if (!res.ok) throw new Error(String(res.status));
  const data = (await res.json()) as { matches: { offset: number; length: number; message: string; shortMessage?: string; replacements: { value: string }[]; rule: { issueType: string } }[] };
  return data.matches.map((m) => ({
    offset: m.offset,
    length: m.length,
    message: m.message,
    short: m.shortMessage || (m.rule.issueType === "misspelling" ? "Spelling" : "Grammar"),
    fix: m.replacements[0]?.value,
    kind: m.rule.issueType === "misspelling" ? "spelling" : m.rule.issueType === "style" || m.rule.issueType === "typographical" ? "style" : "grammar",
  }));
}

/** Apply fixes from the end of the text backwards so earlier offsets stay right. */
function apply(text: string, fixes: Match[]) {
  let out = text;
  for (const m of [...fixes].sort((a, b) => b.offset - a.offset)) if (m.fix !== undefined) out = out.slice(0, m.offset) + m.fix + out.slice(m.offset + m.length);
  return out;
}

export function GrammarCheck({ text, onChange, className }: { text: string; onChange: (t: string) => void; className?: string }) {
  const [result, setResult] = useState<{ text: string; matches: Match[] } | null>(null);
  const [state, setState] = useState<"idle" | "checking" | "offline">("idle");
  const done = result?.text === text;
  useEffect(() => {
    if (!text.trim() || done) return;
    let live = true;
    const id = window.setTimeout(async () => {
      setState("checking");
      try {
        const m = await check(text);
        if (!live) return;
        setResult({ text, matches: m });
        setState("idle");
      } catch {
        if (live) setState("offline");
      }
    }, 1400);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [text, done]);
  const current = done ? result!.matches : [];
  const fixable = current.filter((m) => m.fix !== undefined);
  if (!text.trim()) return null;
  return (
    <div className={cn("glass grid gap-3 rounded-2xl p-4", className)} aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        <SpellCheck2 className="size-5 text-ink" aria-hidden />
        <p className="flex-1 font-bold">
          {state === "checking" ? "Checking your writing…" : state === "offline" ? "Spelling and grammar check needs the internet." : current.length ? `${current.length} ${current.length === 1 ? "thing" : "things"} to look at` : done ? "No mistakes found. Well written!" : "Checking soon…"}
        </p>
        {fixable.length > 1 ? (
          <button type="button" onClick={() => onChange(apply(text, fixable))} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3 text-small font-bold text-white">
            <Wand2 className="size-4" aria-hidden /> Fix all
          </button>
        ) : null}
        {done && !current.length ? <Check className="size-5 text-ok" aria-hidden /> : null}
      </div>
      {current.length ? (
        <ul className="grid max-h-64 gap-2 overflow-y-auto">
          {current.map((m, i) => (
            <li key={`${m.offset}-${i}`} className="flex items-start gap-3 rounded-xl bg-subtle p-3 text-small">
              <span className={cn("mt-1 size-2.5 shrink-0 rounded-full", m.kind === "spelling" ? "bg-bad" : m.kind === "grammar" ? "bg-warn" : "bg-info")} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="font-bold">
                  <span className="rounded bg-bad-soft px-1 text-bad line-through decoration-1">{text.slice(m.offset, m.offset + m.length)}</span>
                  {m.fix !== undefined ? <> → <span className="rounded bg-ok-soft px-1 text-ok">{m.fix || "(remove)"}</span></> : null}
                </span>
                <span className="block text-fg-2">{m.message}</span>
              </span>
              {m.fix !== undefined ? (
                <button type="button" onClick={() => onChange(apply(text, [m]))} className="h-8 shrink-0 rounded-lg border-2 border-line px-3 font-bold hover:border-ink">
                  Fix
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

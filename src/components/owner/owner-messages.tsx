"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { ownerDeleteFeedback, ownerFeedback, ownerFeedbackDone, type OwnerMessage } from "@/lib/cloud";
import { ConfirmDelete, SwipeRow } from "@/components/ui/swipe-row";
import { cn } from "@/lib/cn";

const KIND: Record<string, string> = { feedback: "Feedback", problem: "Problem", idea: "Idea", privacy: "Privacy", safety: "Safety" };
const TONE: Record<string, string> = { problem: "bg-bad-soft text-bad", safety: "bg-bad-soft text-bad", privacy: "bg-subtle text-fg", idea: "bg-subtle text-fg", feedback: "bg-subtle text-fg" };

/** Help and feedback messages from people using Wisdawn (owner only; the database checks on every load). */
export function MessagesPanel() {
  const [list, setList] = useState<OwnerMessage[] | null>(null);
  const [err, setErr] = useState("");
  const [show, setShow] = useState<"open" | "all">("open");
  const [toDelete, setToDelete] = useState<OwnerMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await ownerDeleteFeedback(toDelete.id);
      setList((l) => l?.filter((x) => x.id !== toDelete.id) ?? l);
      setToDelete(null);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let live = true;
    const load = () =>
      ownerFeedback()
        .then((l) => live && (setList(l), setErr("")))
        .catch((e: Error) => live && setErr(/owner_feedback|function|schema/i.test(e.message) ? "The messages box isn't set up yet: run supabase/RUN_ME.sql in Supabase." : e.message));
    void load();
    const i = window.setInterval(load, 60_000);
    return () => {
      live = false;
      window.clearInterval(i);
    };
  }, []);

  const shown = useMemo(() => (list ?? []).filter((m) => show === "all" || !m.done), [list, show]);
  const open = (list ?? []).filter((m) => !m.done).length;

  const mark = async (m: OwnerMessage, done: boolean) => {
    setList((l) => l?.map((x) => (x.id === m.id ? { ...x, done } : x)) ?? l);
    try {
      await ownerFeedbackDone(m.id, done);
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <section className="glass grid gap-4 rounded-[24px] p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-h3 font-[700]">Messages</h2>
        <span className="text-small font-semibold text-fg-3">{list ? `${open} open · ${list.length} in all` : "Loading…"}</span>
        <div className="ml-auto flex gap-1 rounded-full bg-subtle p-1">
          {(["open", "all"] as const).map((k) => (
            <button key={k} type="button" onClick={() => setShow(k)} className={cn("h-8 rounded-full px-3 text-small font-bold", show === k ? "bg-surface text-fg shadow-sm" : "text-fg-2")}>
              {k === "open" ? "Open" : "All"}
            </button>
          ))}
        </div>
      </div>
      {err ? <p className="text-small font-bold text-bad">{err}</p> : null}
      {list && !shown.length ? <p className="text-small font-semibold text-fg-3">No messages here. People write from Settings, Help and feedback.</p> : null}
      <ul className="grid gap-2">
        {shown.map((m) => (
          <li key={m.id} className="overflow-hidden rounded-2xl">
          <SwipeRow onDelete={() => setToDelete(m)}>
          <div className={cn("grid gap-1.5 rounded-2xl border border-line bg-surface p-4", m.done && "opacity-60")}>
            <div className="flex flex-wrap items-center gap-2 text-caption font-bold">
              <span className={cn("rounded-full px-2.5 py-0.5", TONE[m.kind] ?? "bg-subtle")}>{KIND[m.kind] ?? m.kind}</span>
              <span className="text-fg-2">{m.handle ? `${m.handle}` : "Not signed in"}</span>
              <span className="text-fg-3">{new Date(m.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              {m.page ? <span className="text-fg-3">on {m.page}</span> : null}
              <button type="button" onClick={() => void mark(m, !m.done)} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-subtle px-3 text-fg-2 hover:text-fg">
                {m.done ? <RotateCcw className="size-3.5" aria-hidden /> : <Check className="size-3.5" aria-hidden />}
                {m.done ? "Reopen" : "Done"}
              </button>
            </div>
            <p className="whitespace-pre-wrap text-body">{m.message}</p>
          </div>
          </SwipeRow>
          </li>
        ))}
      </ul>
      {list && shown.length ? <p className="text-caption font-semibold text-fg-3">Swipe a message to the left to delete it.</p> : null}
      {toDelete ? <ConfirmDelete title="Delete this message?" body="It is removed for good. To keep it but clear it from Open, tap Done instead." busy={busy} onCancel={() => setToDelete(null)} onConfirm={() => void remove()} /> : null}
    </section>
  );
}

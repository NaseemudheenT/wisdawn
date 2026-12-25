"use client";

import { useEffect, useState } from "react";
import { HelpCircle, LifeBuoy, RefreshCw } from "lucide-react";
import { Dialog, useToast } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/fields";
import { cloud } from "@/lib/cloud";
import { useAccounts } from "@/lib/accounts";
import { APP_VERSION, BUILD, TRIED_FLAG, UPDATED_FLAG, isNewer, liveVersion } from "@/lib/app-version";
import { cn } from "@/lib/cn";
import { GlassIcon } from "@/components/ui/glyph";

const KINDS = [
  { id: "feedback", label: "Feedback" },
  { id: "problem", label: "Something's wrong" },
  { id: "idea", label: "An idea" },
  { id: "privacy", label: "Privacy" },
  { id: "safety", label: "Safety" },
] as const;

/** Sends a message to the Wisdawn team (the owner console reads it). No email address needed. */
export async function sendFeedback(kind: string, message: string, handle?: string) {
  let token: string | undefined;
  try {
    token = (await cloud()?.auth.getSession())?.data.session?.access_token;
  } catch {}
  const r = await fetch("/api/feedback", {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ kind, message, handle, page: location.pathname, build: BUILD }),
  });
  const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!r.ok || !j.ok) throw new Error(j.error || "Your message couldn't be sent. Try again in a moment.");
}

export function FeedbackForm({ onSent, initialKind = "feedback" }: { onSent?: () => void; initialKind?: string }) {
  const { toast } = useToast();
  const { list, current } = useAccounts();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(t);
  }, []);
  const me = mounted ? list.find((a) => a.id === current) : undefined;
  const [kind, setKind] = useState(initialKind);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await sendFeedback(kind, text, me?.handle);
          setText("");
          toast({ title: "Message sent", body: "Thank you. The Wisdawn team reads every message.", tone: "ok" });
          onSent?.();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What is it about?">
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={kind === k.id}
            onClick={() => setKind(k.id)}
            className={cn("h-9 rounded-full px-3.5 text-small font-bold transition-colors", kind === k.id ? "bg-brand text-white" : "bg-subtle text-fg-2 hover:bg-subtle/70")}
          >
            {k.label}
          </button>
        ))}
      </div>
      <label className="grid gap-1.5">
        <span className="text-small font-bold">Your message</span>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          maxLength={2000}
          required
          minLength={3}
          placeholder={kind === "problem" ? "What happened, and on which page?" : "Tell us what you think"}
                  />
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <p className="text-caption font-semibold text-fg-3">
        {me?.handle ? `Sent from @${me.handle}. ` : ""}No email needed. Please don&apos;t include passwords or private details.
      </p>
      {error ? <p className="text-small font-bold text-bad" role="alert">{error}</p> : null}
      <div className="flex justify-end">
        <Button type="submit" disabled={busy || text.trim().length < 3}>
          {busy ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}


/** Settings → About → Help and feedback. */
export function FeedbackRow() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="ios-cell ios-row flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left font-semibold hover:bg-subtle">
        <GlassIcon icon={LifeBuoy} size={30} />
        <span className="flex-1">Help and feedback</span>
        <span className="text-small font-semibold text-fg-3">Write to us</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Help and feedback" description="Questions, problems, ideas, privacy or safety: the Wisdawn team reads every message." size="md">
        <FeedbackForm onSent={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

/** Settings → About → Version, with automatic updates and a manual check. */
export function VersionRow() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <div className="ios-cell ios-row flex min-h-[52px] items-center gap-3 px-4 py-2 font-semibold">
      <GlassIcon icon={HelpCircle} size={30} />
      <span className="min-w-0 flex-1">
        Version
        <span className="block truncate text-caption font-semibold text-fg-3">Automatic updates on{BUILD !== "local" ? ` · build ${BUILD.slice(0, 7)}` : ""}</span>
      </span>
      <span className="text-small font-semibold text-fg-3">Wisdawn {APP_VERSION}</span>
      <button
        type="button"
        aria-label="Check for updates"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const live = await liveVersion();
          setBusy(false);
          if (!live) return toast({ title: "Couldn't check right now", body: "You may be offline. Wisdawn checks again by itself.", tone: "warn" });
          if (isNewer(live)) {
            try {
              sessionStorage.removeItem(TRIED_FLAG);
              sessionStorage.setItem(UPDATED_FLAG, "1");
            } catch {}
            window.location.reload();
          } else toast({ title: "Wisdawn is up to date", body: "You're on the newest version.", tone: "ok" });
        }}
        className="grid size-8 place-items-center rounded-full bg-subtle text-fg-2 hover:text-fg"
      >
        <RefreshCw className={cn("size-4", busy && "animate-spin")} aria-hidden />
      </button>
    </div>
  );
}

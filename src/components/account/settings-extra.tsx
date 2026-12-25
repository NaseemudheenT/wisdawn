"use client";

import { explainThenAsk } from "@/lib/permissions";
import { useRef, useState, useSyncExternalStore } from "react";
import { Bell, ChevronRight, FileLock2, FileText, KeyRound, ShieldCheck, Upload } from "lucide-react";
import Link from "next/link";
import { notificationState, setReminder, useReminder } from "@/lib/reminders";
import { makeBackup, restoreBackup } from "@/lib/backup";
import { Dialog, useToast } from "@/components/ui/overlays";

/** The same midnight-blue tile as Face ID, like every Settings icon. */
function Tile({ icon: Icon }: { color?: string; icon: typeof Bell }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_1px_2px_rgb(10_16_60/0.25)]">
      <Icon className="size-[17px]" strokeWidth={2.1} aria-hidden />
    </span>
  );
}

const cell = "ios-cell ios-row flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left font-semibold";

/** Settings → Notifications: a daily reminder at the learner's chosen time. */
export function NotificationsGroup() {
  const r = useReminder();
  const perm = useSyncExternalStore(
    () => () => {},
    notificationState,
    () => "default" as const,
  );
  const [, force] = useState(0);
  return (
    <section className="grid gap-2">
      <h2 className="px-4 text-caption font-bold uppercase tracking-wide text-fg-3">Notifications</h2>
      <div className="ios-group overflow-hidden rounded-2xl">
        <div className={cell}>
          <Tile color="#ff3b30" icon={Bell} />
          <span className="flex-1">Daily reminder</span>
          <button
            type="button"
            role="switch"
            aria-checked={r.on}
            aria-label="Daily reminder"
            onClick={async () => {
              setReminder({ on: !r.on });
              if (!r.on && perm !== "granted") {
                await explainThenAsk("notifications");
                force((n) => n + 1);
              }
            }}
            className={`glass-switch relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${r.on ? "bg-ok-strong" : "bg-muted"}`}
          >
            <span className={`glass-knob absolute left-[2px] top-[2px] size-[27px] rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.25)] transition-transform duration-300 ${r.on ? "translate-x-5" : ""}`} />
          </button>
        </div>
        {r.on ? (
          <label className={cell}>
            <span className="w-8" />
            <span className="flex-1">Remind me at</span>
            <input type="time" value={r.time} onChange={(e) => setReminder({ time: e.target.value || "19:00" })} className="h-9 rounded-lg border border-line bg-subtle px-2 font-bold tabular" />
          </label>
        ) : null}
      </div>
      <p className="px-4 text-caption text-fg-3">
        {perm === "granted"
          ? "Reminders appear as notifications on this device while Wisdawn is open or installed."
          : perm === "denied"
            ? "Notifications are blocked in your browser settings, so reminders show inside Wisdawn instead."
            : perm === "unsupported"
              ? "This browser cannot show notifications, so reminders show inside Wisdawn."
              : "Turn the reminder on and allow notifications when your browser asks."}
      </p>
    </section>
  );
}

/** Settings → Privacy and security: encrypted backups and the legal pages. */
export function PrivacyGroup() {
  const { toast } = useToast();
  const [mode, setMode] = useState<null | "save" | "restore">(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const close = () => {
    setMode(null);
    setPw("");
    setPw2("");
    setPicked(null);
  };
  const save = async () => {
    setBusy(true);
    try {
      const blob = await makeBackup(pw);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Wisdawn backup ${new Date().toISOString().slice(0, 10)}.wisdawn.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
      toast({ title: "Encrypted backup saved", body: "Keep your password safe: it is the only way to open the file.", tone: "ok" });
      close();
    } finally {
      setBusy(false);
    }
  };
  const restore = async () => {
    if (!picked) return;
    setBusy(true);
    try {
      const n = await restoreBackup(picked, pw);
      toast({ title: "Backup restored", body: `${n} items brought back. Reloading…`, tone: "ok" });
      window.setTimeout(() => window.location.assign("/home"), 900);
    } catch (e) {
      toast({ title: "Could not restore", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="grid gap-2">
      <h2 className="px-4 text-caption font-bold uppercase tracking-wide text-fg-3">Privacy and security</h2>
      <div className="ios-group overflow-hidden rounded-2xl">
        <button type="button" className={`${cell} hover:bg-subtle`} onClick={() => setMode("save")}>
          <Tile color="#34c759" icon={FileLock2} />
          <span className="flex-1">Save an encrypted backup</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </button>
        <button type="button" className={`${cell} hover:bg-subtle`} onClick={() => setMode("restore")}>
          <Tile color="#007aff" icon={Upload} />
          <span className="flex-1">Restore from a backup</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </button>
        <Link href="/privacy" className={`${cell} hover:bg-subtle`}>
          <Tile color="#5856d6" icon={ShieldCheck} />
          <span className="flex-1">Privacy policy</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </Link>
        <Link href="/terms" className={`${cell} hover:bg-subtle`}>
          <Tile color="#8e8e93" icon={FileText} />
          <span className="flex-1">Terms of use</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </Link>
        <Link href="/safety" className={`${cell} hover:bg-subtle`}>
          <Tile color="#8e8e93" icon={ShieldCheck} />
          <span className="flex-1">Child safety</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </Link>
      </div>
      <p className="px-4 text-caption text-fg-3">Backups are locked with AES-256 encryption and your own password before they leave this page.</p>
      <Dialog open={mode !== null} onClose={close} title={mode === "save" ? "Save an encrypted backup" : "Restore from a backup"} description={mode === "save" ? "Choose a password to lock the file. Without it, nobody can open the backup." : "Choose your backup file and enter its password."}>
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void (mode === "save" ? save() : restore());
          }}
        >
          {mode === "restore" ? (
            <>
              <button type="button" onClick={() => file.current?.click()} className="h-11 rounded-xl border-2 border-dashed border-line-strong font-bold">
                {picked ? picked.name : "Choose backup file"}
              </button>
              <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => setPicked(e.target.files?.[0] ?? null)} />
            </>
          ) : null}
          <label className="grid gap-1 text-small font-bold">
            Password
            <span className="flex items-center gap-2 rounded-xl border border-line bg-subtle px-3">
              <KeyRound className="size-4 text-fg-3" aria-hidden />
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === "save" ? "new-password" : "current-password"} className="h-11 flex-1 bg-transparent font-semibold outline-none" />
            </span>
          </label>
          {mode === "save" ? (
            <label className="grid gap-1 text-small font-bold">
              Type it again
              <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" className="h-11 rounded-xl border border-line bg-subtle px-3 font-semibold outline-none" />
            </label>
          ) : null}
          {mode === "save" && pw && pw.length < 8 ? <p className="text-small font-bold text-bad">Use at least 8 characters.</p> : null}
          {mode === "save" && pw2 && pw !== pw2 ? <p className="text-small font-bold text-bad">The passwords are different.</p> : null}
          <button type="submit" disabled={busy || (mode === "save" ? pw.length < 8 || pw !== pw2 : !picked || !pw)} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
            {busy ? "Working…" : mode === "save" ? "Save backup" : "Restore"}
          </button>
        </form>
      </Dialog>
    </section>
  );
}

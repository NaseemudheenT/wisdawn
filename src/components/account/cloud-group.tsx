"use client";

import { IdText } from "@/components/account/wisdawn-id-chip";
import { useEffect, useState } from "react";
import { LockKeyhole,
  LifeBuoy,
  Smartphone,
  ChevronRight,
  Cloud,
  CloudDownload,
  CloudUpload,
  KeyRound,
  LogOut,
  ScanFace,
  Trash2,
} from "lucide-react";
import {
  assignWisdawnId,
  pullVault,
  pushProgress,
  pushVault,
  deleteCloudAccount,
  signOutCloud,
  useCloud,
  vaultInfo,
} from "@/lib/cloud";
import { confirmItsYou, currentAccountId, keyErrorMessage, setReservedId, useAccounts, forgetCurrentAccount } from "@/lib/accounts";
import { addCloudKey, prepare, prepareSignIn, signInOnce } from "@/lib/passkey-account";
import { SetPasswordForm } from "./password-forms";
import { DeviceCodeCard, RecoveryCodeCard } from "./recovery";
import { Dialog, useToast } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";
import { makeBackup } from "@/lib/backup";
import { cn } from "@/lib/cn";

/** The same midnight-blue tile as Face ID, like every Settings icon. */
function Tile({ icon: Icon }: { color?: string; icon: typeof Cloud }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_1px_2px_rgb(10_16_60/0.25)]">
      <Icon className="size-[17px]" strokeWidth={2.1} aria-hidden />
    </span>
  );
}

const cell =
  "ios-cell ios-row flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left font-semibold";
const field =
  "h-11 w-full rounded-xl border border-line bg-subtle px-3 font-semibold outline-none";

/**
 * Settings → Wisdawn account: sign in with Face ID, a passkey or a password (no email), keep the same
 * account on every device, add another device's key, and move progress through a vault locked with your
 * own sync password. When the cloud is not switched on for this site, the group says so.
 */
export function CloudGroup() {
  const [pwOpen, setPwOpen] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const [recOpen, setRecOpen] = useState(false);
  const c = useCloud();
  const { toast } = useToast();
  const { list, current } = useAccounts();
  const me = list.find((a) => a.id === current);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<null | "save" | "bring">(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [saved, setSaved] = useState<Date | null>(null);
  const [passwordSave, setPasswordSave] = useState(false);
  const [last, setLast] = useState<{ handle?: string; name?: string } | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        setLast(JSON.parse(localStorage.getItem("wisdawn-last-signin") ?? "null"));
      } catch {}
    }, 0);
    return () => window.clearTimeout(t);
  }, [c.id]);
  const [idNote, setIdNote] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [typed, setTyped] = useState("");
  // An encrypted backup saved from the delete dialog, so a learner can start a new account and restore it.
  const [backupPw, setBackupPw] = useState("");
  const [backedUp, setBackedUp] = useState(false);
  const saveBackup = async () => {
    try {
      const blob = await makeBackup(backupPw);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Wisdawn backup ${new Date().toISOString().slice(0, 10)}.wisdawn.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
      setBackedUp(true);
      toast({ title: "Encrypted backup saved", body: "Keep the password safe. After you make your new account, restore it in Settings → Privacy.", tone: "ok" });
    } catch (e) {
      toast({ title: "Backup not saved", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
    }
  };

  // Once signed in: the Wisdawn cloud gives this account its worldwide Wisdawn ID, and we see when
  // the vault was last saved.
  useEffect(() => {
    if (!c.id || !me) return;
    let live = true;
    assignWisdawnId(me.name, me.handle)
      .then((id) => {
        if (!live) return;
        if (id !== me.handle || !me.idReserved) setReservedId(me.id, id);
        setIdNote(`${id} is yours on every device. Nobody else can have it.`);
        // Remember this account on this device, so next time it's one tap: "Welcome back, Face ID".
        try {
          localStorage.setItem("wisdawn-last-signin", JSON.stringify({ handle: id, name: me.name, at: new Date().toISOString() }));
        } catch {}
      })
      .catch((e: Error) => live && setIdNote(e.message));
    vaultInfo()
      .then((d) => {
        if (!live) return;
        setSaved(d?.at ?? null);
        setPasswordSave(Boolean(d?.passwordSave));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [c.id, me]);

  // Fetch the challenge before the tap, so Safari opens Face ID straight from it.
  useEffect(() => {
    if (!c.configured || !c.ready) return;
    if (c.id) void prepare();
    else void prepareSignIn();
  }, [c.configured, c.ready, c.id]);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    try {
      await job();
    } catch (e) {
      toast({
        title: "That didn't work",
        body: keyErrorMessage(e),
        tone: "warn",
      });
    } finally {
      setBusy(false);
    }
  };

  const closeVault = () => {
    setMode(null);
    setPw("");
    setPw2("");
  };

  if (!c.configured)
    return (
      <section className="grid gap-2">
        <h2 className="px-4 text-caption font-bold uppercase tracking-wide text-fg-3">
          Wisdawn account
        </h2>
        <div className="ios-group overflow-hidden rounded-2xl">
          <div className={cell}>
            <Tile color="#8e8e93" icon={Cloud} />
            <span className="flex-1">
              Cloud account
              <span className="block text-caption font-semibold text-fg-3">
                Not connected yet on this site
              </span>
            </span>
          </div>
        </div>
        <p className="px-4 text-caption text-fg-3">
          For now your account and progress stay on this device, locked with
          Face ID or your passkey. When the Wisdawn cloud is switched on, the
          same key opens your account on every device.
        </p>
      </section>
    );

  return (
    <section id="account" className="grid scroll-mt-24 gap-2">
      <h2 className="px-4 text-caption font-bold uppercase tracking-wide text-fg-3">
        Wisdawn account
      </h2>
      <div className="ios-group overflow-hidden rounded-2xl">
        {!c.ready ? (
          <div className={cell}>
            <Tile color="#007aff" icon={Cloud} />
            <span className="flex-1 text-fg-3">Checking your account…</span>
          </div>
        ) : c.id ? (
          <>
            <div className={cell}>
              <Tile color="#007aff" icon={Cloud} />
              <span className="min-w-0 flex-1">
                Signed in
                <span className="block truncate text-caption font-semibold text-fg-3">
                  {me?.handle ? <IdText id={me.handle} wordsClass="text-brand" /> : "Your Wisdawn account"}
                </span>
              </span>
            </div>
            <button
              type="button"
              className={`${cell} hover:bg-subtle`}
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await addCloudKey("face");
                  toast({ title: "Key added", body: "This device can now open your Wisdawn account with Face ID or its passkey.", tone: "ok" });
                })
              }
            >
              <Tile icon={ScanFace} />
              <span className="flex-1">
                Add Face ID or a passkey
                <span className="block text-caption font-semibold text-fg-3">Open this account on this device without anything to type</span>
              </span>
              <ChevronRight className="size-4 text-fg-3" aria-hidden />
            </button>
            <button type="button" className={`${cell} hover:bg-subtle`} onClick={() => setPwOpen((o) => !o)} aria-expanded={pwOpen}>
              <Tile color="#5856d6" icon={LockKeyhole} />
              <span className="flex-1">
                Sign-in password
                <span className="block text-caption font-semibold text-fg-3">Set or change the password for signing in with your Wisdawn ID on any device</span>
              </span>
              <ChevronRight className={`size-4 text-fg-3 transition-transform ${pwOpen ? "rotate-90" : ""}`} aria-hidden />
            </button>
            {pwOpen ? (
              <div className="px-4 pb-4 pt-1">
                <SetPasswordForm
                  id={me?.handle ?? null}
                  onDone={(id) => {
                    setPwOpen(false);
                    toast({ title: "Password saved", body: `Sign in on any device with ${id} and your password.`, tone: "ok" });
                  }}
                />
              </div>
            ) : null}
            <button type="button" className={`${cell} hover:bg-subtle`} onClick={() => setDevOpen((o) => !o)} aria-expanded={devOpen}>
              <Tile color="#1f6fd6" icon={Smartphone} />
              <span className="flex-1">
                Sign in on another device
                <span className="block text-caption font-semibold text-fg-3">A one-time code or QR code that opens your account on a new phone or computer</span>
              </span>
              <ChevronRight className={`size-4 text-fg-3 transition-transform ${devOpen ? "rotate-90" : ""}`} aria-hidden />
            </button>
            {devOpen ? (
              <div className="px-4 pb-4 pt-1">
                <DeviceCodeCard />
              </div>
            ) : null}
            <button type="button" className={`${cell} hover:bg-subtle`} onClick={() => setRecOpen((o) => !o)} aria-expanded={recOpen}>
              <Tile color="#0e2f7a" icon={LifeBuoy} />
              <span className="flex-1">
                Recovery code
                <span className="block text-caption font-semibold text-fg-3">Gets you back in if you forget your password and can&apos;t use your passkey</span>
              </span>
              <ChevronRight className={`size-4 text-fg-3 transition-transform ${recOpen ? "rotate-90" : ""}`} aria-hidden />
            </button>
            {recOpen ? (
              <div className="px-4 pb-4 pt-1">
                <RecoveryCodeCard intro="Make a code and keep it safe. It works once; making a new one cancels the old one." />
              </div>
            ) : null}
            <button
              type="button"
              className={`${cell} hover:bg-subtle`}
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await pushProgress(true);
                  setSaved(new Date());
                  setPasswordSave(false);
                  toast({ title: "Progress saved", body: "It's in your Wisdawn account and opens on any device you sign in on.", tone: "ok" });
                })
              }
            >
              <Tile color="#34c759" icon={CloudUpload} />
              <span className="flex-1">
                Progress in your account
                <span className="block text-caption font-semibold text-fg-3">
                  {saved ? `Saved automatically, last ${saved.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}. Tap to save now.` : "Saved automatically while you learn. Tap to save now."}
                </span>
              </span>
              <ChevronRight className="size-4 text-fg-3" aria-hidden />
            </button>
            {passwordSave ? (
              <button type="button" className={`${cell} hover:bg-subtle`} onClick={() => setMode("bring")}>
                <Tile color="#5856d6" icon={CloudDownload} />
                <span className="flex-1">
                  Open an older save
                  <span className="block text-caption font-semibold text-fg-3">Saved before 25 Dec with a sync password</span>
                </span>
                <ChevronRight className="size-4 text-fg-3" aria-hidden />
              </button>
            ) : null}
            <button
              type="button"
              className={`${cell} hover:bg-subtle`}
              disabled={busy}
              onClick={() => run(signOutCloud)}
            >
              <Tile color="#ff3b30" icon={LogOut} />
              <span className="flex-1">Sign out of the cloud</span>
            </button>
            <button type="button" className={`${cell} text-bad hover:bg-subtle`} disabled={busy} onClick={() => setDeleting(true)}>
              <Tile icon={Trash2} />
              <span className="flex-1">
                Delete account
                <span className="block text-caption font-semibold text-fg-3">Removes your Wisdawn account and everything in it</span>
              </span>
            </button>
          </>
        ) : (
          <button
            type="button"
            className={`${cell} hover:bg-subtle`}
            disabled={busy}
            onClick={() =>
              run(async () => {
                const got = await signInOnce();
                if (got === "none") throw new Error("No key was chosen. Tap again.");
                toast({ title: "Signed in", body: "This device is now part of your Wisdawn account.", tone: "ok" });
              })
            }
          >
            <Tile icon={ScanFace} />
            <span className="min-w-0 flex-1">
              {busy ? "Waiting for Face ID…" : last?.handle ? `Welcome back, ${last.name?.split(" ")[0] || last.handle}` : "Sign in with Face ID or a passkey"}
              <span className="block truncate text-caption font-semibold text-fg-3">{last?.handle ? `Tap to open ${last.handle} with Face ID or its passkey` : "The same account on your iPad, laptop and phone"}</span>
            </span>
            <ChevronRight className="size-4 text-fg-3" aria-hidden />
          </button>
        )}
      </div>
      <p className="px-4 text-caption text-fg-3">
        {c.id
          ? idNote ||
            "Your progress is kept in your Wisdawn account automatically and comes back on any device you sign in on."
          : "One account on every device: sign in with Face ID, the passkey you made in setup, or your Wisdawn ID and password. No email."}
      </p>

      <Dialog
        open={deleting}
        onClose={() => (setDeleting(false), setTyped(""))}
        title="Delete your Wisdawn account?"
        description={`${me?.handle ? `${me.handle}` : "Your account"}, its progress, friends, chat keys and the messages and files you sent are deleted for good, and it's removed from this device too. This can't be undone.`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => (setDeleting(false), setTyped(""))}>
              Keep my account
            </Button>
            <Button
              variant="danger"
              disabled={typed !== "DELETE" || busy}
              onClick={() =>
                void run(async () => {
                  if (!(await confirmItsYou(currentAccountId()))) return;
                  await deleteCloudAccount();
                  setDeleting(false);
                  setTyped("");
                  toast({ title: "Account deleted", body: "Your Wisdawn account and everything in it are gone, on this device too.", tone: "warn" });
                  window.setTimeout(forgetCurrentAccount, 900);
                })
              }
            >
              Delete account
            </Button>
          </>
        }
      >
        <div className="mb-3 grid gap-2 rounded-2xl bg-subtle p-3">
          <p className="text-small font-bold">Keep your progress? Save a backup first</p>
          <p className="text-caption font-semibold text-fg-2">Wisdawn has one account per person. After deleting, you can make a new account and restore this backup into it (Settings → Privacy).</p>
          <div className="flex gap-2">
            <input type="password" value={backupPw} onChange={(e) => setBackupPw(e.target.value)} placeholder="Backup password (8+ characters)" aria-label="Backup password" className={cn(field, "min-w-0 flex-1")} autoComplete="new-password" />
            <Button variant="secondary" disabled={backupPw.length < 8 || backedUp} onClick={() => void saveBackup()}>
              {backedUp ? "Saved" : "Save backup"}
            </Button>
          </div>
        </div>
        <label className="grid gap-1.5 pb-2 text-small font-bold">
          Type DELETE to confirm
          <input value={typed} onChange={(e) => setTyped(e.target.value)} className={field} autoComplete="off" />
        </label>
      </Dialog>

      <Dialog
        open={mode !== null}
        onClose={closeVault}
        title={
          mode === "save"
            ? "Save progress to the cloud"
            : "Bring my progress to this device"
        }
        description={
          mode === "save"
            ? "Choose a sync password. Your progress is locked with it here, on this device, before it is sent."
            : "Enter the sync password you chose when you saved. This replaces the progress on this device."
        }
      >
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              if (mode === "save") {
                await pushVault(pw);
                setSaved(new Date());
                toast({
                  title: "Saved to the cloud",
                  body: "Locked with your sync password.",
                  tone: "ok",
                });
                closeVault();
              } else {
                const n = await pullVault(pw);
                toast({
                  title: "Progress brought over",
                  body: `${n} items. Reloading…`,
                  tone: "ok",
                });
                window.setTimeout(() => window.location.assign("/home"), 900);
              }
            });
          }}
        >
          <label className="grid gap-1 text-small font-bold">
            Sync password
            <span className="flex items-center gap-2 rounded-xl border border-line bg-subtle px-3">
              <KeyRound className="size-4 text-fg-3" aria-hidden />
              <input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoComplete={
                  mode === "save" ? "new-password" : "current-password"
                }
                className="h-11 flex-1 bg-transparent font-semibold outline-none"
              />
            </span>
          </label>
          {mode === "save" ? (
            <label className="grid gap-1 text-small font-bold">
              Type it again
              <input
                type="password"
                value={pw2}
                onChange={(e) => setPw2(e.target.value)}
                autoComplete="new-password"
                className={field}
              />
            </label>
          ) : null}
          {mode === "save" && pw && pw.length < 8 ? (
            <p className="text-small font-bold text-bad">
              Use at least 8 characters.
            </p>
          ) : null}
          {mode === "save" && pw2 && pw !== pw2 ? (
            <p className="text-small font-bold text-bad">
              The passwords are different.
            </p>
          ) : null}
          <button
            type="submit"
            disabled={
              busy || (mode === "save" ? pw.length < 8 || pw !== pw2 : !pw)
            }
            className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50"
          >
            {busy ? "Working…" : mode === "save" ? "Save" : "Bring it over"}
          </button>
        </form>
      </Dialog>
    </section>
  );
}

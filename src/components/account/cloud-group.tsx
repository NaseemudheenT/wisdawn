"use client";

import { useEffect, useState } from "react";
import {
  ChevronRight,
  Cloud,
  CloudDownload,
  CloudUpload,
  KeyRound,
  LogOut,
  Mail,
} from "lucide-react";
import {
  assignWisdawnId,
  pullVault,
  pushVault,
  sendSignInEmail,
  signOutCloud,
  useCloud,
  vaultInfo,
  verifyEmailCode,
} from "@/lib/cloud";
import { setReservedId, useAccounts } from "@/lib/accounts";
import { Dialog, useToast } from "@/components/ui/overlays";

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
 * Settings → Wisdawn account: sign in with an email code (or the link in the email), keep the
 * same account on every device, and move progress through a vault locked with your own sync
 * password. When the cloud is not switched on for this site, the group says so.
 */
export function CloudGroup() {
  const c = useCloud();
  const { toast } = useToast();
  const { list, current } = useAccounts();
  const me = list.find((a) => a.id === current);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<null | "save" | "bring">(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [saved, setSaved] = useState<Date | null>(null);
  const [idNote, setIdNote] = useState("");

  // Once signed in: the Wisdawn cloud gives this account its worldwide Wisdawn ID, and we see when
  // the vault was last saved.
  useEffect(() => {
    if (!c.id || !me) return;
    let live = true;
    assignWisdawnId(me.name)
      .then((id) => {
        if (!live) return;
        if (id !== me.handle || !me.idReserved) setReservedId(me.id, id);
        setIdNote(`@${id} is yours on every device. Nobody else can have it.`);
      })
      .catch((e: Error) => live && setIdNote(e.message));
    vaultInfo()
      .then((d) => live && setSaved(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [c.id, me]);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    try {
      await job();
    } catch (e) {
      toast({
        title: "That didn't work",
        body: e instanceof Error ? e.message : "Try again.",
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
          For now your progress stays in this browser. When the Wisdawn cloud is
          switched on, you can sign in with your email and carry the same
          account to every device.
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
        ) : c.email ? (
          <>
            <div className={cell}>
              <Tile color="#007aff" icon={Cloud} />
              <span className="min-w-0 flex-1">
                Signed in
                <span className="block truncate text-caption font-semibold text-fg-3">
                  {c.email}
                </span>
              </span>
            </div>
            <button
              type="button"
              className={`${cell} hover:bg-subtle`}
              onClick={() => setMode("save")}
            >
              <Tile color="#34c759" icon={CloudUpload} />
              <span className="flex-1">
                Save progress to the cloud
                <span className="block text-caption font-semibold text-fg-3">
                  {saved
                    ? `Last saved ${saved.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`
                    : "Not saved yet"}
                </span>
              </span>
              <ChevronRight className="size-4 text-fg-3" aria-hidden />
            </button>
            <button
              type="button"
              className={`${cell} hover:bg-subtle`}
              onClick={() => setMode("bring")}
            >
              <Tile color="#5856d6" icon={CloudDownload} />
              <span className="flex-1">Bring my progress to this device</span>
              <ChevronRight className="size-4 text-fg-3" aria-hidden />
            </button>
            <button
              type="button"
              className={`${cell} hover:bg-subtle`}
              disabled={busy}
              onClick={() => run(signOutCloud)}
            >
              <Tile color="#ff3b30" icon={LogOut} />
              <span className="flex-1">Sign out of the cloud</span>
            </button>
          </>
        ) : (
          <form
            className="grid gap-3 p-4"
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                if (!sent) {
                  await sendSignInEmail(email.trim());
                  setSent(true);
                  toast({
                    title: "Check your email",
                    body: "Type the code here, or tap the link in the email.",
                    tone: "ok",
                  });
                } else {
                  await verifyEmailCode(email.trim(), code);
                  toast({
                    title: "Signed in",
                    body: "This device is now part of your Wisdawn account.",
                    tone: "ok",
                  });
                }
              });
            }}
          >
            <label className="grid gap-1 text-small font-bold">
              Email
              <span className="flex items-center gap-2 rounded-xl border border-line bg-subtle px-3">
                <Mail className="size-4 text-fg-3" aria-hidden />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={sent}
                  className="h-11 flex-1 bg-transparent font-semibold outline-none"
                />
              </span>
            </label>
            {sent ? (
              <label className="grid gap-1 text-small font-bold">
                Code from the email
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 8))
                  }
                  className={`${field} tracking-[0.3em]`}
                />
              </label>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={
                  busy || !email.includes("@") || (sent && code.length < 6)
                }
                className="h-11 flex-1 rounded-xl bg-brand px-4 font-bold text-white disabled:opacity-50"
              >
                {busy
                  ? "Working…"
                  : sent
                    ? "Sign in"
                    : "Email me a sign-in code"}
              </button>
              {sent ? (
                <button
                  type="button"
                  onClick={() => (setSent(false), setCode(""))}
                  className="h-11 rounded-xl border border-line px-4 font-bold"
                >
                  Use another email
                </button>
              ) : null}
            </div>
          </form>
        )}
      </div>
      <p className="px-4 text-caption text-fg-3">
        {c.email
          ? idNote ||
            "Your progress is locked on this device with your sync password before it is sent. Wisdawn cannot read it, so keep the password safe."
          : "One account on every device: sign in here with the same email on your phone, tablet and computer."}
      </p>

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

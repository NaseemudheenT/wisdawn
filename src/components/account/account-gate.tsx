"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useCloud, assignWisdawnId } from "@/lib/cloud";
import { currentAccountId, ensureAccounts, keyErrorMessage, setReservedId, useAccounts } from "@/lib/accounts";
import { create, deviceKeyReady, markCloudAccount, passkeyIssue, prepare, prepareSignIn, signInOnce } from "@/lib/passkey-account";
import { FaceIdGlyph } from "./face-id";
import { PersonAvatar } from "@/components/art/avatar";
import { cn } from "@/lib/cn";
import { useBiometricName } from "@/lib/use-biometric";
import { useLearner } from "@/lib/learner-store";

/**
 * Everything that talks to other people (WisTalk, friends, WisMeeting invites, card scans) needs the Wisdawn
 * account that setup made, and nothing else. The account is created in setup when Face ID or a passkey is added,
 * and stays signed in on that device, so most people never see this. When it isn't open on this device yet:
 * - an account that already lives in the cloud opens with one Face ID tap ("Continue as @maya.silverfox");
 * - an account made on this device before the cloud was switched on is moved there with one Face ID tap,
 *   keeping its Wisdawn ID ("Turn on WisTalk");
 * - if the cloud's sign-in service isn't switched on yet, it says so plainly (only the owner can fix that).
 * Never "Sign in", never "Create account": the account already exists.
 */
export function AccountGate({ children = null, what = "WisTalk", compact = false }: { children?: ReactNode; what?: string; compact?: boolean }) {
  const bio = useBiometricName();
  const c = useCloud();
  const { list, current } = useAccounts();
  const learner = useLearner();
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [cloudReady, setCloudReady] = useState<boolean | null>(null);
  const [face, setFace] = useState(true);
  const [wasCloud, setWasCloud] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setMounted(true);
      try {
        setWasCloud(Boolean(localStorage.getItem("wisdawn-last-signin")));
      } catch {}
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  // Get both ceremonies ready before the tap, so Safari shows Face ID straight away.
  useEffect(() => {
    if (!c.configured || !c.ready || c.id) return;
    let live = true;
    void deviceKeyReady().then((k) => live && setFace(k.face));
    // An account already in the cloud only needs a sign-in challenge; opening a new cloud account in the
    // background (prepare) is for moving a device-only account up, and would leave an empty account behind.
    let cloudAcct = false;
    try {
      cloudAcct = Boolean(localStorage.getItem("wisdawn-last-signin")) || Boolean(ensureAccounts().find((a) => a.id === currentAccountId())?.idReserved);
    } catch {}
    void Promise.all([prepareSignIn(), cloudAcct ? Promise.resolve(null) : prepare()]).then(([a, b]) => live && setCloudReady(Boolean(a || b)));
    return () => {
      live = false;
    };
  }, [c.configured, c.ready, c.id]);

  if (c.ready && c.id) return <>{children}</>;
  const me = mounted ? list.find((a) => a.id === current) : undefined;

  if (!c.configured)
    return (
      <Shell compact={compact} title={`${what} is getting ready`} body={`${what} connects you with real people through Wisdawn's cloud, which isn't switched on for this site yet. Everything else works now.`} />
    );
  if (!c.ready || !mounted) return <Shell compact={compact} title="Opening…" body="" spinner />;

  const handle = me?.handle;
  const name = me?.name?.split(" ")[0];
  // An account whose ID was reserved in the cloud lives there: it signs in with its passkey, never starts again.
  const inCloud = wasCloud || Boolean(me?.idReserved);
  const run = async () => {
    setBusy(true);
    setErr("");
    try {
      // 1. The account is already in the cloud (or none is on this device): its passkey opens it. A failed or
      //    cancelled sign-in says why; it never makes a second account.
      if (inCloud || !me) {
        const got = await signInOnce();
        if (got === "cloud") return;
        if (inCloud) throw new Error(got === "none" ? "No passkey was chosen. Tap again and pick your Wisdawn passkey." : "That passkey opened an account on this device. Tap again to open the cloud.");
        // No account on this device and no passkey chosen: an account is made in setup (with a name), never here.
        if (!me) throw new Error("No Wisdawn passkey was chosen. New to Wisdawn? Create your account first.");
      }
      // 2. Otherwise move this device's account to the cloud, keeping its Wisdawn ID.
      const made = await create(face ? "face" : "passkey");
      if (made.where !== "cloud") throw new Error(`${what} opens as soon as Wisdawn's sign-in service is switched on by the owner. Your account and progress are safe on this device.`);
      if (me) {
        const id = await assignWisdawnId(me.name, me.handle).catch(() => null);
        if (id) setReservedId(me.id, id);
        markCloudAccount(id ?? me.handle, me.name);
      }
    } catch (e) {
      setErr(keyErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn("glass grid justify-items-center gap-3 rounded-[28px] text-center", compact ? "p-5" : "p-8")}>
      {me ? <PersonAvatar name={me.name} look={learner?.profile?.look as never} size={compact ? 56 : 76} /> : null}
      <div className="grid gap-1">
        <p className="font-display text-h3 font-[700]">{name ? `Hi ${name}, ${what} is one tap away` : `${what} is one tap away`}</p>
        <p className="mx-auto max-w-md text-small font-semibold text-fg-2">
          {handle ? `Your account ${handle} is ready. ` : ""}
          {inCloud ? `Use ${bio} to open it on this device.` : `Use ${bio} once to turn on chats, calls and meetings for your account. Your Wisdawn ID stays the same.`}
        </p>
      </div>
      <button
        type="button"
        onClick={() => void run()}
        disabled={busy || cloudReady === false}
        className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[linear-gradient(160deg,#2234b8,#121a5c)] px-6 font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_24px_-12px_rgb(18_26_92/0.8)] disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <FaceIdGlyph state="idle" size={22} />}
        {busy ? `Waiting for ${bio}…` : handle ? `Continue as ${handle}` : me ? `Turn on ${what}` : "Sign in with my passkey"}
      </button>
      {mounted && !me ? (
        <Link href="/setup" className="text-small font-bold text-ink underline-offset-4 hover:underline">
          New to Wisdawn? Create your account
        </Link>
      ) : null}
      {mounted && (inCloud || !me) ? (
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1">
          <Link href="/login" className="text-small font-bold text-fg-3 underline-offset-4 hover:text-fg-2 hover:underline">
            Use my Wisdawn ID and password
          </Link>
          <Link href="/login?reset=1" className="text-small font-bold text-fg-3 underline-offset-4 hover:text-fg-2 hover:underline">
            Passkey not working?
          </Link>
        </div>
      ) : null}
      {cloudReady === false ? (
        <p className="max-w-md text-caption font-semibold text-fg-3">
          {passkeyIssue() ?? `${what} opens as soon as Wisdawn's sign-in service is switched on.`} Your account and progress are safe on this device.
        </p>
      ) : null}
      {err ? <p className="max-w-md text-small font-bold text-bad" role="alert">{err}</p> : null}
    </div>
  );
}

function Shell({ title, body, spinner, compact }: { title: string; body: string; spinner?: boolean; compact?: boolean }) {
  return (
    <div className={cn("glass grid justify-items-center gap-2 rounded-[28px] text-center", compact ? "p-5" : "p-8")}>
      {spinner ? <Loader2 className="size-6 animate-spin text-fg-3" aria-hidden /> : null}
      <p className="font-display text-h3 font-[700]">{title}</p>
      {body ? <p className="mx-auto max-w-md text-small font-semibold text-fg-2">{body}</p> : null}
    </div>
  );
}

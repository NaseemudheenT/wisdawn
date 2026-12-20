"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BadgeCheck, Loader2 } from "lucide-react";
import { cloud, useCloud } from "@/lib/cloud";

type Services = { payments: boolean; prices: Record<string, boolean> };
let services: Promise<Services> | null = null;
const loadServices = () => (services ??= fetch("/api/services").then((r) => r.json() as Promise<Services>).catch(() => ({ payments: false, prices: {} })));

/** Is the signed-in account a Wisdawn One member? (false when signed out or the cloud is off) */
export function useMembership() {
  const c = useCloud();
  const [member, setMember] = useState(false);
  useEffect(() => {
    if (!c.id) return;
    let alive = true;
    void cloud()
      ?.rpc("is_wisdawn_one")
      .then(({ data }) => alive && setMember(data === true));
    return () => {
      alive = false;
    };
  }, [c.id]);
  return Boolean(c.id) && member;
}

const noop = () => () => {};
const joinedNow = () => new URLSearchParams(window.location.search).has("joined");

export function MemberBanner() {
  const member = useMembership();
  const joined = useSyncExternalStore(noop, joinedNow, () => false);
  if (!member && !joined) return null;
  return (
    <p className="glass flex items-center gap-3 rounded-2xl p-4 font-bold">
      <BadgeCheck className="size-6 text-[#2234b8]" aria-hidden />
      {member ? "You're a Wisdawn One member. Everything is open." : "Thank you! Your membership turns on as soon as the payment is confirmed (usually a few seconds)."}
    </p>
  );
}

/** Join a plan: Stripe Checkout when payments are connected, the owner's payment link otherwise, or "Opening soon". */
export function PlanButton({ plan, link, label }: { plan: string; link?: string; label: string }) {
  const c = useCloud();
  const [svc, setSvc] = useState<Services | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    void loadServices().then(setSvc);
  }, []);
  const cls = "grid h-12 place-items-center rounded-xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] font-bold text-white";
  if (svc?.payments && svc.prices[plan]) {
    if (!c.id)
      return (
        <Link href="/settings" className={cls}>
          Sign in with Face ID to join
        </Link>
      );
    return (
      <div className="grid gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              const { data } = (await cloud()?.auth.getSession()) ?? { data: { session: null } };
              const r = await fetch("/api/one/checkout", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token ?? ""}` }, body: JSON.stringify({ plan }) });
              const j = (await r.json()) as { url?: string; error?: string };
              if (j.url) window.location.href = j.url;
              else setError(j.error ?? "The payment page couldn't be opened.");
            } catch {
              setError("No connection. Try again.");
            } finally {
              setBusy(false);
            }
          }}
          className={cls}
        >
          {busy ? <Loader2 className="size-5 animate-spin" aria-label="Opening the payment page" /> : label}
        </button>
        {error ? <p className="text-caption font-semibold text-bad">{error}</p> : null}
      </div>
    );
  }
  if (link)
    return (
      <a href={link} target="_blank" rel="noopener" className={cls}>
        {label}
      </a>
    );
  return <span className="grid h-12 place-items-center rounded-xl border-2 border-dashed border-line-strong font-bold text-fg-2">{svc ? "Opening soon" : "…"}</span>;
}

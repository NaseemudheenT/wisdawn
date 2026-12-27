"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2 } from "lucide-react";
import { cloud, useCloud } from "@/lib/cloud";

type Services = { payments: boolean; prices: Record<string, boolean>; razorpay?: boolean; razorpayPlans?: Record<string, boolean> };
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
  if (svc?.razorpay && svc.razorpayPlans?.[plan]) {
    if (!c.id)
      return (
        <Link href="/settings" className={cls}>
          Sign in to join
        </Link>
      );
    return <RazorpayButton plan={plan} label={label} className={cls} />;
  }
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

type RazorpayResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayCheckout = { open: () => void; on: (event: string, fn: () => void) => void };
let checkoutScript: Promise<boolean> | null = null;
/** Razorpay's own checkout script, loaded only when someone pays. */
function loadCheckout() {
  return (checkoutScript ??= new Promise<boolean>((resolve) => {
    const el = document.createElement("script");
    el.src = "https://checkout.razorpay.com/v1/checkout.js";
    el.async = true;
    el.onload = () => resolve(true);
    el.onerror = () => {
      checkoutScript = null;
      resolve(false);
    };
    document.head.appendChild(el);
  }));
}

/**
 * Pay with Razorpay (UPI, cards, netbanking, wallets). The server makes the order at the owner's price, Razorpay's
 * checkout takes the payment, and the server confirms it with Razorpay before the membership turns on.
 */
function RazorpayButton({ plan, label, className }: { plan: string; label: string; className: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pay = async () => {
    setBusy(true);
    setError("");
    try {
      const token = ((await cloud()?.auth.getSession()) ?? { data: { session: null } }).data.session?.access_token ?? "";
      const headers = { "content-type": "application/json", authorization: `Bearer ${token}` };
      const [ok, r] = await Promise.all([loadCheckout(), fetch("/api/one/razorpay/order", { method: "POST", headers, body: JSON.stringify({ plan }) })]);
      const j = (await r.json()) as { orderId?: string; amount?: number; currency?: string; keyId?: string; name?: string; description?: string; error?: string };
      if (!r.ok || !j.orderId) throw new Error(j.error ?? "The payment couldn't be started.");
      const Ctor = (window as unknown as { Razorpay?: new (o: Record<string, unknown>) => RazorpayCheckout }).Razorpay;
      if (!ok || !Ctor) throw new Error("Razorpay's payment window couldn't load. Check your connection and try again.");
      const rzp = new Ctor({
        key: j.keyId,
        order_id: j.orderId,
        amount: j.amount,
        currency: j.currency,
        name: j.name ?? "Wisdawn",
        description: j.description,
        theme: { color: "#2234b8" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (resp: RazorpayResponse) => {
          try {
            const v = await fetch("/api/one/razorpay/verify", { method: "POST", headers, body: JSON.stringify(resp) });
            const vj = (await v.json()) as { ok?: boolean; error?: string };
            if (!v.ok || !vj.ok) throw new Error(vj.error ?? "The payment couldn't be confirmed.");
            router.push("/one?joined=1");
          } catch (e) {
            setError(e instanceof Error ? e.message : "The payment couldn't be confirmed.");
            setBusy(false);
          }
        },
      });
      rzp.on("payment.failed", () => {
        setError("The payment didn't go through. Try again or use another way to pay.");
        setBusy(false);
      });
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No connection. Try again.");
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-2">
      <button type="button" disabled={busy} onClick={() => void pay()} className={className}>
        {busy ? <Loader2 className="size-5 animate-spin" aria-label="Opening the payment window" /> : label}
      </button>
      <p className="text-caption font-semibold text-fg-3">UPI, cards, netbanking and wallets, through Razorpay.</p>
      {error ? <p className="text-caption font-semibold text-bad">{error}</p> : null}
    </div>
  );
}

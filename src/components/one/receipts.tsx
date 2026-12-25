"use client";

import { useCallback, useEffect, useState } from "react";
import { ReceiptText } from "lucide-react";
import { ReceiptPrinter } from "@/components/ui/receipt-printer";
import { myReceipts, useCloud, type Receipt } from "@/lib/cloud";

const fmtDate = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const money = (cents: number, cur: string) => new Intl.NumberFormat(undefined, { style: "currency", currency: cur }).format(cents / 100);

/**
 * Your Wisdawn One receipts: every payment Stripe confirmed for this account, printed by the Wisdawn receipt
 * printer. Nothing shows until a real payment exists. Right after paying, the receipt can take a few seconds to
 * arrive from Stripe, so the list checks again a few times.
 */
export function ReceiptsPanel() {
  const c = useCloud();
  const [list, setList] = useState<Receipt[] | null>(null);
  const [error, setError] = useState("");
  const [pick, setPick] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await myReceipts();
      setList(r);
      setError("");
      return r.length;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Receipts couldn't load.");
      setList([]);
      return 0;
    }
  }, []);
  useEffect(() => {
    if (!c.ready || !c.id) return;
    let tries = 0;
    let t = 0;
    const joined = new URLSearchParams(window.location.search).has("joined");
    const run = async () => {
      const n = await load();
      if (joined && n === 0 && tries++ < 5) t = window.setTimeout(run, 4000);
    };
    t = window.setTimeout(run, 0);
    return () => window.clearTimeout(t);
  }, [c.ready, c.id, load]);

  if (!c.configured || !c.id) return null;
  const shown = list?.find((r) => r.id === pick) ?? list?.[0] ?? null;
  return (
    <section aria-labelledby="receipts" className="glass grid gap-5 rounded-[28px] p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <ReceiptText className="size-6 text-[#1b2a9e] dark:text-[#a9b6ec]" aria-hidden />
        <h2 id="receipts" className="font-display text-h2 font-[700]">Your receipts</h2>
      </div>
      {list === null ? <p className="text-small font-semibold text-fg-2">Loading your receipts…</p> : null}
      {error ? <p className="text-small font-semibold text-fg-2">{error}</p> : null}
      {list && !list.length && !error ? <p className="text-small font-semibold text-fg-2">No payments yet. When you join Wisdawn One, the receipt for every payment appears here.</p> : null}
      {shown ? (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px]">
          <ul className="grid content-start gap-2">
            {list!.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setPick(r.id)}
                  aria-pressed={shown.id === r.id}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl bg-subtle px-4 py-3 text-left aria-pressed:ring-2 aria-pressed:ring-[#1b2a9e]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{r.description}</span>
                    <span className="block text-caption font-semibold text-fg-2">{fmtDate(r.paid_at)}</span>
                  </span>
                  <span className="font-bold tabular-nums">{money(r.amount_cents, r.currency)}</span>
                </button>
              </li>
            ))}
          </ul>
          <ReceiptPrinter
            key={shown.id}
            className="mx-auto"
            date={fmtDate(shown.paid_at)}
            receiptNumber={shown.number ?? shown.id.slice(-8).toUpperCase()}
            subtitle={shown.plan ? `Wisdawn One · ${shown.plan}` : "Wisdawn One membership"}
            items={[{ name: shown.description, price: (shown.amount_cents - shown.tax_cents) / 100 }]}
            tax={shown.tax_cents / 100}
            currency={shown.currency}
            label="Paid"
          />
        </div>
      ) : null}
    </section>
  );
}

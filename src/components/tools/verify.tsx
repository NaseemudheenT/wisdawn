"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { verifyCode, type CheckResult } from "@/lib/certificate";

export function VerifyCertificate() {
  // The QR code on a PDF certificate opens /verify?c=CODE&n=NAME and checks it straight away.
  const params = useSearchParams();
  const [code, setCode] = useState(() => params.get("c") ?? "");
  const [name, setName] = useState(() => params.get("n") ?? "");
  const [result, setResult] = useState<CheckResult | null>(() => (params.get("c") && params.get("n") ? verifyCode(params.get("c")!, params.get("n")!) : null));
  return (
    <div className="mx-auto grid max-w-xl gap-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setResult(verifyCode(code, name));
        }}
        className="glass grid gap-4 rounded-3xl p-6"
      >
        <label className="grid gap-1.5 font-bold">
          Certificate code
          <input value={code} onChange={(e) => { setCode(e.target.value); setResult(null); }} placeholder="WD-A1-92-20261211-1A2B3C4" className="h-12 rounded-xl border border-line bg-subtle px-4 font-mono tracking-wider focus:border-ink focus:outline-none" autoComplete="off" spellCheck={false} />
        </label>
        <label className="grid gap-1.5 font-bold">
          Name on the certificate
          <input value={name} onChange={(e) => { setName(e.target.value); setResult(null); }} placeholder="Full name, as printed" className="h-12 rounded-xl border border-line bg-subtle px-4 focus:border-ink focus:outline-none" autoComplete="off" />
        </label>
        <button type="submit" disabled={!code.trim()} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
          Check certificate
        </button>
      </form>
      {result ? (
        result.ok ? (
          <div role="status" className="flex gap-4 rounded-3xl border-2 border-ok bg-ok-soft p-6">
            <BadgeCheck className="size-10 shrink-0 text-ok" aria-hidden />
            <div>
              <p className="font-display text-h3 font-[700]">The details match</p>
              <p className="mt-1">
                <b>{name.trim()}</b> · {result.level} · final score {result.score}% · {new Date(result.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </p>
              <p className="mt-2 text-small text-fg-2">This confirms the level, score, date and name on the certificate have not been changed.</p>
            </div>
          </div>
        ) : (
          <div role="alert" className="flex gap-4 rounded-3xl border-2 border-bad bg-bad-soft p-6">
            <ShieldAlert className="size-10 shrink-0 text-bad" aria-hidden />
            <div>
              <p className="font-display text-h3 font-[700]">Not confirmed</p>
              <p className="mt-1">{result.reason}</p>
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}

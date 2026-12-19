"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, FileCheck2, ShieldAlert } from "lucide-react";
import { verifyCode, type CheckResult } from "@/lib/certificate";
import { checkCredential, credentialError, type PublicCredential } from "@/lib/credentials";

const longDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** The public check page for a Wisdawn credential record (/verify?id=…). */
function RecordCheck({ id }: { id: string }) {
  const [r, setR] = useState<PublicCredential | null | undefined>(undefined);
  const [err, setErr] = useState("");
  useEffect(() => {
    let live = true;
    checkCredential(id)
      .then((x) => live && setR(x))
      .catch((e) => live && (setErr(credentialError(e)), setR(null)));
    return () => {
      live = false;
    };
  }, [id]);
  if (r === undefined) return <div className="glass h-48 animate-pulse rounded-3xl" aria-busy="true" />;
  if (!r)
    return (
      <div role="alert" className="flex gap-4 rounded-3xl border-2 border-bad bg-bad-soft p-6">
        <ShieldAlert className="size-10 shrink-0 text-bad" aria-hidden />
        <div>
          <p className="font-display text-h3 font-[700]">No record found</p>
          <p className="mt-1">{err || "Wisdawn has no certificate with this link. Check that the whole link was copied."}</p>
        </div>
      </div>
    );
  const ok = !r.revoked_at;
  return (
    <div role="status" className={`grid gap-3 rounded-3xl border-2 p-6 ${ok ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft"}`}>
      <div className="flex gap-4">
        {ok ? <BadgeCheck className="size-10 shrink-0 text-ok" aria-hidden /> : <ShieldAlert className="size-10 shrink-0 text-bad" aria-hidden />}
        <div>
          <p className="font-display text-h3 font-[700]">{ok ? "A real Wisdawn certificate" : "This certificate was withdrawn"}</p>
          <p className="mt-1 text-lead">
            <b>{r.holder_name}</b> · {r.title}
          </p>
          <p className="text-small text-fg-2">
            Issued {longDate(r.issued_at)}
            {r.revoked_at ? ` · withdrawn ${longDate(r.revoked_at)}` : ""}
          </p>
        </div>
      </div>
      {r.description ? <p>{r.description}</p> : null}
      {r.criteria ? (
        <p className="text-small">
          <b>How it was earned:</b> {r.criteria}
        </p>
      ) : null}
      <p className="rounded-2xl bg-elevated/70 p-3 text-small font-semibold">
        {r.kind === "teacher"
          ? `Given by ${r.issuer_name ?? "a teacher"}${r.class_name ? ` in the class “${r.class_name}”` : ""} on Wisdawn. The teacher vouches for this work.`
          : "Self-paced: the learner completed this in Wisdawn on their own. Wisdawn recorded it, but the scores were not supervised."}{" "}
        Wisdawn certificates are learning records, not accredited qualifications.
      </p>
    </div>
  );
}

/** Check a signed badge file (Open Badges 3.0, VC-JWT) downloaded from Wisdawn. */
function BadgeFileCheck() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<null | { ok: boolean; reason?: string; credential?: { name?: string; issuanceDate?: string; credentialSubject?: { identifier?: { identityHash?: string }[] } }; id?: string; withdrawn?: boolean | null }>(null);
  const [busy, setBusy] = useState(false);
  const check = async (raw: string) => {
    setBusy(true);
    let jwt = raw.trim();
    try {
      const j = JSON.parse(jwt) as { jwt?: string };
      if (j.jwt) jwt = j.jwt;
    } catch {}
    try {
      const r = await fetch("/api/credentials/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jwt }) });
      if (r.status === 503) setRes({ ok: false, reason: "Signed badges can't be checked on this site yet (the owner hasn't set up the signing key). Use the check link instead." });
      else setRes(await r.json());
    } catch {
      setRes({ ok: false, reason: "Couldn't reach Wisdawn. Check your connection." });
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="glass grid gap-3 rounded-3xl p-6">
      <div className="flex items-center gap-2">
        <FileCheck2 className="size-6 text-ink" aria-hidden />
        <h2 className="font-display text-h3 font-[700]">Check a signed badge file</h2>
      </div>
      <p className="text-small text-fg-2">Choose the badge file (.json) the holder sent you, or paste its contents. Wisdawn checks its digital signature and whether it still stands.</p>
      <input type="file" accept=".json,.jwt,application/json,text/plain" onChange={(e) => void e.target.files?.[0]?.text().then((t) => (setText(t), check(t)))} className="text-small" aria-label="Badge file" />
      <textarea value={text} onChange={(e) => (setText(e.target.value), setRes(null))} placeholder="…or paste it here" className="h-24 rounded-xl border border-line bg-subtle p-3 font-mono text-caption focus:border-ink focus:outline-none" />
      <button type="button" disabled={!text.trim() || busy} onClick={() => void check(text)} className="h-11 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
        {busy ? "Checking…" : "Check the badge"}
      </button>
      {res ? (
        res.ok ? (
          <p role="status" className="rounded-2xl border-2 border-ok bg-ok-soft p-4 font-semibold">
            Genuine: signed by Wisdawn and unchanged. <b>{res.credential?.credentialSubject?.identifier?.[0]?.identityHash}</b> · {res.credential?.name}
            {res.withdrawn ? " · but this certificate has since been withdrawn." : res.withdrawn === false ? " · still valid." : ""}
          </p>
        ) : (
          <p role="alert" className="rounded-2xl border-2 border-bad bg-bad-soft p-4 font-semibold">
            Not confirmed. {res.reason}
          </p>
        )
      ) : null}
    </section>
  );
}

export function VerifyCertificate() {
  // The QR code on a PDF certificate opens /verify?c=CODE&n=NAME and checks it straight away.
  const params = useSearchParams();
  const [code, setCode] = useState(() => params.get("c") ?? "");
  const [name, setName] = useState(() => params.get("n") ?? "");
  const [result, setResult] = useState<CheckResult | null>(() => (params.get("c") && params.get("n") ? verifyCode(params.get("c")!, params.get("n")!) : null));
  const id = params.get("id") ?? "";
  return (
    <div className="mx-auto grid max-w-xl gap-5">
      {/^[0-9a-f-]{36}$/.test(id) ? <RecordCheck id={id} /> : null}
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
      <BadgeFileCheck />
    </div>
  );
}

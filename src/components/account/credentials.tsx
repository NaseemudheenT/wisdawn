"use client";

import { publicOrigin } from "@/lib/site";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Download, Link2, ShieldCheck, Undo2 } from "lucide-react";
import { useCloud } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { earnedCertificates } from "@/lib/earned";
import { credentialError, downloadSigned, myCredentials, recordSelfPaced, withdrawCredential, type Credential } from "@/lib/credentials";
import { CloudGroup } from "./cloud-group";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";

/**
 * Checkable certificates: each earned certificate (and each certificate a teacher gives) gets a record in the
 * Wisdawn cloud with a public check page, and can be downloaded as a signed Open Badges 3.0 credential.
 */
export function VerifiableCredentials() {
  const s = useLearner();
  const c = useCloud();
  const { toast } = useToast();
  const [mine, setMine] = useState<Credential[] | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const earned = s?.profile ? earnedCertificates(s) : [];

  const load = useCallback(async () => {
    if (!c.id) return;
    try {
      setMine(await myCredentials(c.id));
      setErr("");
    } catch (e) {
      setErr(credentialError(e));
      setMine([]);
    }
  }, [c.id]);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const act = async (key: string, run: () => Promise<unknown>, ok?: string) => {
    setBusy(key);
    try {
      await run();
      if (ok) toast({ title: ok, tone: "ok" });
      await load();
    } catch (e) {
      toast({ title: "That didn't work", body: credentialError(e), tone: "warn" });
    } finally {
      setBusy("");
    }
  };
  const link = (id: string) => `${publicOrigin()}/verify?id=${id}`;
  const record = (title: string) => mine?.find((m) => m.title === title && !m.revoked_at);
  const fromTeachers = (mine ?? []).filter((m) => m.kind === "teacher");

  const actions = (m: Credential) => (
    <div className="flex flex-wrap gap-1.5">
      <Link href={`/verify?id=${m.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink-soft px-3 text-small font-bold text-ink">
        <BadgeCheck className="size-4" aria-hidden /> Check page
      </Link>
      <button type="button" onClick={() => void navigator.clipboard?.writeText(link(m.id)).then(() => toast({ title: "Check link copied", tone: "ok" }))} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
        <Link2 className="size-4" aria-hidden /> Copy link
      </button>
      <button type="button" disabled={busy === `d${m.id}`} onClick={() => void act(`d${m.id}`, () => downloadSigned(m))} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold disabled:opacity-60">
        <Download className="size-4" aria-hidden /> Signed badge
      </button>
      {m.kind === "self-paced" ? (
        <button type="button" onClick={() => void act(`w${m.id}`, () => withdrawCredential(m.id), "Withdrawn")} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-small font-bold text-fg-2 hover:bg-subtle">
          <Undo2 className="size-4" aria-hidden /> Withdraw
        </button>
      ) : null}
    </div>
  );

  return (
    <section className="glass grid gap-4 rounded-3xl p-6">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-1 size-7 shrink-0 text-ink" aria-hidden />
        <div>
          <h2 className="font-display text-h2 font-[700]">Checkable certificates</h2>
          <p className="text-small font-semibold text-fg-2">
            Give each certificate a public check page that anyone (a school, an employer) can open, and download it as a signed Open Badges 3.0
            digital badge that works in badge wallets. Each record says honestly how it was earned: self-paced in Wisdawn, or given by a
            teacher. These are learning records, not accredited degrees.
          </p>
        </div>
      </div>
      {!c.configured ? (
        <p className="font-semibold">The Wisdawn cloud is not connected on this site yet.</p>
      ) : !c.id ? (
        <>
          <p className="text-small font-semibold">Sign in to the Wisdawn cloud to make your certificates checkable:</p>
          <CloudGroup />
        </>
      ) : err ? (
        <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{err}</p>
      ) : (
        <>
          {earned.length ? (
            <ul className="grid gap-2">
              {earned.map((e) => {
                const m = record(e.title);
                return (
                  <li key={e.title} className="grid gap-2 rounded-2xl bg-subtle p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-elevated px-2 py-0.5 text-caption font-bold">{e.area}</span>
                      <p className="min-w-0 flex-1 font-bold">{e.title}</p>
                    </div>
                    <p className="text-small text-fg-2">{e.criteria}</p>
                    {m ? (
                      actions(m)
                    ) : (
                      <button
                        type="button"
                        disabled={busy === e.title || mine === null}
                        onClick={() => void act(e.title, () => recordSelfPaced(s?.profile?.name ?? "Learner", e), "Your certificate now has a check page")}
                        className="h-10 justify-self-start rounded-xl bg-brand px-4 font-bold text-white disabled:opacity-60"
                      >
                        {busy === e.title ? "Recording…" : "Make it checkable"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small font-semibold text-fg-2">Pass a level&apos;s final assessment, or finish every lesson in a subject unit, and its certificate appears here.</p>
          )}
          {fromTeachers.length ? (
            <div className="grid gap-2">
              <h3 className="font-display text-h3 font-[650]">From your teachers</h3>
              {fromTeachers.map((m) => (
                <div key={m.id} className={cn("grid gap-2 rounded-2xl bg-subtle p-4", m.revoked_at && "opacity-60")}>
                  <p className="font-bold">
                    {m.title}
                    {m.revoked_at ? " (withdrawn)" : ""}
                  </p>
                  {m.description ? <p className="text-small text-fg-2">{m.description}</p> : null}
                  {!m.revoked_at ? actions(m) : null}
                </div>
              ))}
            </div>
          ) : null}
          <p className="text-caption font-semibold text-fg-3">
            Your record shows the name you choose, what you completed and when. <Link href="/transcript" className="font-bold text-ink underline">See your full transcript</Link>.
          </p>
        </>
      )}
    </section>
  );
}

import type { Metadata } from "next";
import { Award, Lock } from "lucide-react";
import { certificates } from "@/data/gamification";
import { learner } from "@/data/learner";
import { Logo } from "@/components/brand/logo";
import { Badge, PageHeader, ProgressBar } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <>
      <PageHeader title="Certificates" description="Earned by passing every unit exam and the final assessment for a level. Each comes with a full score report." />
      <ScreenState skeleton="grid">
        <ul className="mb-10 grid gap-3">
          {certificates.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-surface p-5">
              <span className={c.status === "locked" ? "grid size-12 place-items-center rounded-md bg-muted text-fg-3" : "grid size-12 place-items-center rounded-md bg-ink-soft text-ink-soft-fg"}>
                {c.status === "locked" ? <Lock className="size-5" aria-hidden /> : <Award className="size-5" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">
                  {c.level}: {c.title}
                </p>
                <p className="text-small text-fg-2">{c.requirement}</p>
              </div>
              {c.status === "in-progress" ? (
                <div className="flex w-full items-center gap-3 sm:w-56">
                  <ProgressBar value={c.progress} size="sm" label={`${c.level} certificate progress`} />
                  <span className="text-small font-bold tabular">{c.progress}%</span>
                </div>
              ) : (
                <Badge>Locked</Badge>
              )}
            </li>
          ))}
        </ul>

        <h2 className="mb-3 font-display text-h3 font-[700]">What a certificate looks like</h2>
        <figure className="relative overflow-hidden rounded-xl border border-line bg-surface p-8 sm:p-12">
          <span className="absolute right-6 top-6 rounded-full bg-warn-soft px-3 py-1 text-caption font-bold text-warn">Sample</span>
          <Logo size={30} />
          <p className="mt-10 text-small font-semibold text-fg-2">This certifies that</p>
          <p className="font-display text-display font-[750]">{learner.name}</p>
          <p className="mt-2 max-w-[52ch] text-fg-2">
            completed the Proverba Pre-A1 Foundations course and passed its final assessment.
          </p>
          <dl className="mt-8 grid max-w-lg grid-cols-2 gap-4 text-small sm:grid-cols-4">
            {[
              ["Listening", "—"],
              ["Reading", "—"],
              ["Writing", "—"],
              ["Speaking", "—"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-fg-3">{k}</dt>
                <dd className="font-display text-h3 font-[700]">{v}</dd>
              </div>
            ))}
          </dl>
          <figcaption className="mt-8 border-t border-line pt-4 text-caption text-fg-3">
            Verification code and score report link appear here. A Proverba certificate reports results on Proverba assessments
            aligned to CEFR levels. It is not an official CEFR certificate or exam result.
          </figcaption>
        </figure>
      </ScreenState>
    </>
  );
}

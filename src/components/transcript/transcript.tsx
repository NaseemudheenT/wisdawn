"use client";

import Link from "next/link";
import { Download, Printer } from "lucide-react";
import { useLearner, type LearnerState } from "@/lib/learner-store";
import { course, finalOf, isDone, PASS_MARK, totalMinutes } from "@/lib/progress";
import { subjects, subjectLessonKey } from "@/data/subjects";
import { earnedCertificates } from "@/lib/earned";

type Row = { what: string; detail: string; date?: string };

function build(s: LearnerState) {
  const dateOf = (key: string) => s.history.find((h) => h.lessonId === `act-${key}`)?.date;
  const english = (["pre-a1", "a1"] as const).map((levelId) => {
    const list = course.filter((l) => l.unit.levelId === levelId);
    const done = list.filter((l) => isDone(s, l)).length;
    const final = finalOf(levelId);
    const r = final ? s.lessons[final.id] : undefined;
    return {
      what: `English ${levelId === "pre-a1" ? "Pre-A1" : "A1"}`,
      detail: `${done} of ${list.length} lessons${r ? ` · final assessment ${r.best}% (${r.best >= PASS_MARK ? "passed" : `pass mark ${PASS_MARK}%`})` : ""}`,
      date: r?.last,
    };
  });
  const subj = subjects.map((sub) => {
    const lessons = sub.units.flatMap((u) => u.lessons);
    const done = lessons.filter((l) => s.claimed.includes(`act:${subjectLessonKey(l.id)}`));
    return { name: `${sub.icon} ${sub.name}`, total: lessons.length, rows: done.map((l): Row => ({ what: l.title, detail: "Learn · lab · check · real world", date: dateOf(subjectLessonKey(l.id)) })) };
  });
  const other = s.history.filter((h) => h.lessonId.startsWith("act-") && !h.lessonId.startsWith("act-subject-"));
  return { english, subj, other, certificates: earnedCertificates(s) };
}

/** A transcript of everything learnt in Wisdawn: printable, and downloadable as a file. */
export function Transcript() {
  const s = useLearner();
  if (!s?.profile) return <div className="glass h-72 animate-pulse rounded-3xl" />;
  const t = build(s);
  const p = s.profile;
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const download = () => {
    const data = {
      format: "Wisdawn transcript (self-reported learning record)",
      learner: p.name,
      since: p.joined,
      printed: new Date().toISOString().slice(0, 10),
      totals: { minutes: totalMinutes(s), xp: s.xp, longestStreakDays: s.longestStreak },
      english: t.english,
      subjects: t.subj.map((x) => ({ subject: x.name, completed: x.rows.length, of: x.total, lessons: x.rows })),
      certificates: t.certificates.map((c) => ({ title: c.title, criteria: c.criteria })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `Wisdawn transcript ${p.name}.json`.replace(/[^\p{L}\p{N} ._-]/gu, "");
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2" data-no-print>
        <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-4 font-bold text-white">
          <Printer className="size-4" aria-hidden /> Print or save as PDF
        </button>
        <button type="button" onClick={download} className="inline-flex h-11 items-center gap-2 rounded-xl bg-subtle px-4 font-bold">
          <Download className="size-4" aria-hidden /> Download file
        </button>
        <Link href="/certificates" className="inline-flex h-11 items-center rounded-xl px-4 font-bold text-ink hover:bg-subtle">
          Checkable certificates
        </Link>
      </div>
      <article className="glass grid gap-6 rounded-3xl p-6 sm:p-8">
        <header className="grid gap-1 border-b border-line pb-4">
          <p className="text-small font-bold text-ink">Wisdawn · learning transcript</p>
          <h1 className="font-display text-h1 font-[700]">{p.name}</h1>
          <p className="text-small font-semibold text-fg-2">
            Learning with Wisdawn since {new Date(p.joined).toLocaleDateString("en-GB", { month: "long", year: "numeric" })} · printed {today}
          </p>
          <dl className="mt-2 grid grid-cols-3 gap-3">
            {[
              ["Time learning", `${Math.floor(totalMinutes(s) / 60)} h ${totalMinutes(s) % 60} min`],
              ["XP", s.xp.toLocaleString()],
              ["Longest streak", `${s.longestStreak} days`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-subtle p-3">
                <dt className="text-caption font-bold text-fg-3">{k}</dt>
                <dd className="font-display text-h3 font-[700]">{v}</dd>
              </div>
            ))}
          </dl>
        </header>
        <section className="grid gap-2">
          <h2 className="font-display text-h2 font-[700]">English</h2>
          <table className="w-full text-left text-small">
            <tbody>
              {t.english.map((r) => (
                <tr key={r.what} className="border-b border-line/60">
                  <th className="py-2 pr-3 font-bold">{r.what}</th>
                  <td className="py-2 pr-3">{r.detail}</td>
                  <td className="py-2 text-right text-fg-3">{r.date ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="grid gap-3">
          <h2 className="font-display text-h2 font-[700]">Subjects</h2>
          {t.subj.map((x) => (
            <div key={x.name} className="grid gap-1">
              <p className="font-bold">
                {x.name} <span className="font-semibold text-fg-3">· {x.rows.length} of {x.total} lessons</span>
              </p>
              {x.rows.length ? (
                <ul className="grid gap-0.5 pl-4 text-small">
                  {x.rows.map((r) => (
                    <li key={r.what} className="flex justify-between gap-3 border-b border-line/50 py-1">
                      <span>{r.what}</span>
                      <span className="shrink-0 text-fg-3">{r.date ?? ""}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </section>
        {t.other.length ? (
          <section className="grid gap-2">
            <h2 className="font-display text-h2 font-[700]">Other activities</h2>
            <ul className="grid gap-0.5 text-small">
              {t.other.slice(0, 40).map((h) => (
                <li key={`${h.lessonId}${h.date}`} className="flex justify-between gap-3 border-b border-line/50 py-1">
                  <span>{h.title}</span>
                  <span className="shrink-0 text-fg-3">{h.date}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <section className="grid gap-2">
          <h2 className="font-display text-h2 font-[700]">Certificates</h2>
          {t.certificates.length ? (
            <ul className="grid gap-1 text-small">
              {t.certificates.map((c) => (
                <li key={c.title} className="rounded-xl bg-subtle p-3">
                  <b>{c.title}</b> — {c.criteria}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-small text-fg-2">No certificates yet.</p>
          )}
        </section>
        <p className="border-t border-line pt-3 text-caption text-fg-3">
          This transcript is made from the learner&apos;s own Wisdawn record. Self-paced work is not supervised; certificates with a check link (Certificates page) can be confirmed by anyone. Wisdawn records are not accredited qualifications.
        </p>
      </article>
    </div>
  );
}

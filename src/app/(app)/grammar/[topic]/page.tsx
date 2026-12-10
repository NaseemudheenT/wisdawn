import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";
import { DEMO_LESSON_ID } from "@/data/curriculum";
import { grammarTopics, presentSimple as g } from "@/data/library";
import { ButtonLink } from "@/components/ui/button";
import { Card, LevelBadge, levelIdFromCode, PageHeader } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/states";
import { ScreenState } from "@/components/shell/preview";

export function generateStaticParams() {
  return grammarTopics.map((t) => ({ topic: t.id }));
}

export const metadata: Metadata = { title: "Grammar" };

export default async function GrammarTopicPage({ params }: PageProps<"/grammar/[topic]">) {
  const { topic } = await params;
  const t = grammarTopics.find((x) => x.id === topic);
  if (!t) notFound();
  const full = t.id === "present-simple";
  return (
    <>
      <PageHeader
        back={{ href: "/grammar", label: "Grammar library" }}
        title={t.title}
        description={full ? g.purpose : undefined}
        actions={<LevelBadge level={levelIdFromCode(t.level)} code={t.level} />}
      />
      <ScreenState skeleton="detail">
        {!full ? (
          <EmptyState
            title="This topic is being written"
            body="Every grammar topic follows the same structure as the present simple page: uses, form, spelling, exceptions, common mistakes and practice. Content arrives in Phase 04."
            action={{ label: "See the present simple", href: "/grammar/present-simple" }}
          />
        ) : (
          <div className="flex flex-col gap-8">
            <section aria-labelledby="pre-h">
              <h2 id="pre-h" className="mb-2 font-display text-h3 font-[700]">Before you start</h2>
              <ul className="flex flex-wrap gap-2">
                {g.prerequisites.map((p) => (
                  <li key={p} className="rounded-full bg-subtle px-3 py-1.5 text-small font-semibold">{p}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="use-h">
              <h2 id="use-h" className="mb-3 font-display text-h2 font-[700]">When to use it</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {g.uses.map((u) => (
                  <Card key={u.use} className="p-4">
                    <p className="font-bold">{u.use}</p>
                    <p className="mt-2 border-l-2 border-hl pl-3 italic text-fg-2">{u.example}</p>
                  </Card>
                ))}
              </div>
            </section>

            <section aria-labelledby="form-h">
              <h2 id="form-h" className="mb-3 font-display text-h2 font-[700]">How to form it</h2>
              <div className="overflow-hidden rounded-lg border border-line bg-surface">
                <table className="w-full text-left">
                  <caption className="sr-only">Present simple forms</caption>
                  <thead className="bg-subtle text-small text-fg-2">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-bold">Form</th>
                      <th scope="col" className="px-4 py-3 font-bold">Pattern</th>
                      <th scope="col" className="px-4 py-3 font-bold">Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {g.form.map((f) => (
                      <tr key={f.label}>
                        <th scope="row" className="px-4 py-3 font-bold">{f.label}</th>
                        <td className="px-4 py-3 text-fg-2">{f.pattern}</td>
                        <td className="px-4 py-3 font-semibold">{f.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="sp-h">
              <h2 id="sp-h" className="mb-3 font-display text-h2 font-[700]">Spelling with he, she and it</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {g.spelling.map((s) => (
                  <li key={s.rule} className="rounded-md border border-line bg-surface p-4">
                    <p className="text-small text-fg-2">{s.rule}</p>
                    <p className="mt-1 font-display text-h3 font-[650]">{s.example}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="mis-h">
              <h2 id="mis-h" className="mb-3 font-display text-h2 font-[700]">Common mistakes</h2>
              <ul className="grid gap-3">
                {g.mistakes.map((m) => (
                  <li key={m.wrong} className="grid gap-2 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2">
                    <p className="flex items-center gap-2 text-bad"><X className="size-4 shrink-0" aria-hidden /><span className="sr-only">Wrong:</span><span className="line-through decoration-2">{m.wrong}</span></p>
                    <p className="flex items-center gap-2 font-semibold text-ok"><Check className="size-4 shrink-0" aria-hidden /><span className="sr-only">Right:</span>{m.right}</p>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex flex-col gap-3 rounded-lg bg-subtle p-5 sm:flex-row sm:items-center">
              <p className="flex-1 text-fg-2">Guided practice, then a 5-question test. Pass it to mark this topic as mastered.</p>
              <ButtonLink href={`/lesson/${DEMO_LESSON_ID}`}>Practise this rule</ButtonLink>
            </div>
          </div>
        )}
      </ScreenState>
    </>
  );
}

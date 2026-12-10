import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { grammarTopics } from "@/data/library";
import { Badge, LevelBadge, levelIdFromCode, PageHeader } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Grammar" };

export default function GrammarPage() {
  const groups = Array.from(new Set(grammarTopics.map((t) => t.group)));
  return (
    <>
      <PageHeader title="Grammar library" description="Every rule with examples, exceptions and common mistakes. Use it as a reference, or practise any topic." />
      <ScreenState skeleton="list">
        <div className="flex flex-col gap-8">
          {groups.map((g) => (
            <section key={g} aria-labelledby={`g-${g}`}>
              <h2 id={`g-${g}`} className="mb-3 font-display text-h3 font-[700]">
                {g}
              </h2>
              <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                {grammarTopics
                  .filter((t) => t.group === g)
                  .map((t) => (
                    <li key={t.id}>
                      <Link href={`/grammar/${t.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-subtle/70">
                        <span className="flex-1 font-bold">{t.title}</span>
                        {t.status === "learning" ? <Badge tone="hl">Learning</Badge> : null}
                        <LevelBadge level={levelIdFromCode(t.level)} code={t.level} />
                        <ChevronRight className="size-5 text-fg-3" aria-hidden />
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </ScreenState>
    </>
  );
}

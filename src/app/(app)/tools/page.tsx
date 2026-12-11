import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/primitives";
import { toolGroups } from "@/data/tools";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <>
      <PageHeader title="Tools" description="Everything that helps you learn, beyond the lessons: tests, flashcards, sound and writing practice, and certificates." />
      <div className="grid gap-10">
        {toolGroups.map((g) => (
          <section key={g.title} aria-labelledby={`tg-${g.title}`}>
            <h2 id={`tg-${g.title}`} className="mb-3 font-display text-h3 font-[700]">
              {g.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {g.tools.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="tool-card glass group flex h-full gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4)] transition-transform group-hover:scale-110" style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${t.tone} 75%, white), ${t.tone})` }}>
                      <t.icon className="size-6" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[1.05rem] font-[600] leading-tight">{t.title}</span>
                      <span className="block text-small text-fg-2">{t.body}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { situations } from "@/data/library";
import { PageHeader } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Real-world English" };

export default function SituationsPage() {
  return (
    <>
      <PageHeader title="Real-world English" description="Practical missions for the places you'll actually use English, from the corner shop to the boardroom." />
      <ScreenState skeleton="grid">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {situations.map((s) => (
            <li key={s.id}>
              <Link href="/speak" className="flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-line-strong">
                <h2 className="font-display text-h3 font-[700]">{s.name}</h2>
                <p className="mt-1 text-small text-fg-2">{s.missions} missions</p>
                <p className="mt-auto pt-4 text-caption font-bold text-ink tabular">Levels {s.range}</p>
              </Link>
            </li>
          ))}
        </ul>
      </ScreenState>
    </>
  );
}

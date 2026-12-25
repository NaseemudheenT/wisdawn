import Link from "next/link";
import type { ReactNode } from "react";
import { Emblem, Wordmark } from "@/components/art/brand";

/** A calm, readable page for the privacy policy, terms, child safety and help. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="relative z-10 mx-auto max-w-3xl px-5 py-10">
      <Link href="/" className="mb-8 inline-flex items-center gap-3">
        <Emblem size={40} />
        <Wordmark className="text-[1.6rem]" />
      </Link>
      <article className="glass legal rounded-[28px] p-7 sm:p-10">
        <h1 className="font-display text-h1 font-[700]">{title}</h1>
        <p className="mt-1 text-small font-semibold text-fg-3">Last updated {updated}</p>
        <div className="mt-6 grid gap-5 leading-relaxed">{children}</div>
      </article>
      <nav aria-label="Legal" className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-small font-semibold text-fg-3">
        <Link href="/privacy" className="hover:underline">Privacy</Link>
        <Link href="/terms" className="hover:underline">Terms</Link>
        <Link href="/safety" className="hover:underline">Child safety</Link>
        <Link href="/help" className="hover:underline">Help and feedback</Link>
      </nav>
    </main>
  );
}

export function H({ children }: { children: ReactNode }) {
  return <h2 className="mt-2 font-display text-h3 font-[700]">{children}</h2>;
}

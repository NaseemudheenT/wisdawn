import Link from "next/link";
import type { ReactNode } from "react";
import { Emblem, Wordmark } from "@/components/art/brand";

/** A calm, readable page for the privacy policy and the terms. */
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
      <p className="mt-6 text-center text-small text-fg-3">
        <Link href="/privacy" className="hover:underline">
          Privacy
        </Link>{" "}
        ·{" "}
        <Link href="/terms" className="hover:underline">
          Terms
        </Link>{" "}
        · <a href="mailto:support@wisdawn.app">support@wisdawn.app</a>
      </p>
    </main>
  );
}

export function H({ children }: { children: ReactNode }) {
  return <h2 className="mt-2 font-display text-h3 font-[700]">{children}</h2>;
}

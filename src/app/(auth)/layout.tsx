import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shell/preview";

/** Auth screens: form on the left, a letter and its sound on the right. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,0.9fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="rounded-md" aria-label="Proverba, back to the welcome page">
            <Logo size={32} />
          </Link>
          <ThemeToggle />
        </div>
        <main id="main" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </main>
      </div>
      <aside aria-hidden className="relative hidden overflow-hidden bg-ink lg:flex lg:flex-col lg:justify-between lg:p-12">
        <p className="font-display text-h3 font-[650] text-on-ink/80">Every English speaker started here.</p>
        <div className="text-on-ink">
          <p className="font-display text-[11rem] font-[800] leading-[0.8] tracking-[-0.06em]">
            A<span className="opacity-60">a</span>
          </p>
          <p className="ipa mt-6 font-display text-h1 font-[600]">
            <span className="rounded-sm bg-hl px-2 text-on-hl">/eɪ/</span>{" "}
            <span className="opacity-70">as in</span> <span className="opacity-90">day</span>
          </p>
          <p className="ipa mt-2 font-display text-h1 font-[600]">
            <span className="rounded-sm bg-on-ink/15 px-2">/æ/</span> <span className="opacity-70">as in</span>{" "}
            <span className="opacity-90">apple</span>
          </p>
        </div>
        <p className="text-small text-on-ink/70">One letter, two sounds. You&apos;ll learn both in your first week.</p>
      </aside>
    </div>
  );
}

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-6 px-6">
      <Link href="/" aria-label="Proverba home">
        <Logo size={32} />
      </Link>
      <p className="font-display text-[5rem] font-[800] leading-none tracking-[-0.04em]">
        4<span className="hl-mark">0</span>4
      </p>
      <h1 className="font-display text-h1 font-[750]">This page doesn&apos;t exist</h1>
      <p className="text-lead text-fg-2">The link may be old, or the address has a typo. Your progress is safe.</p>
      <ButtonLink href="/home">Go to Home</ButtonLink>
    </main>
  );
}

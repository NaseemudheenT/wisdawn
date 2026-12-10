import type { Metadata } from "next";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { SetupForm } from "@/components/setup/setup-form";

export const metadata: Metadata = { title: "Quick setup" };

export default function SetupPage() {
  return (
    <div className="min-h-dvh px-4 pb-16 pt-8">
      <header className="mx-auto flex max-w-3xl justify-center">
        <Link href="/" className="rounded-md" aria-label="Englora, back to the start">
          <BrandLockup size={36} />
        </Link>
      </header>
      <main id="main" className="mx-auto mt-6 max-w-3xl">
        <h1 className="animate-cine-up text-center font-display text-h1 font-[700] sm:text-display">Let&apos;s set up your course</h1>
        <p className="mx-auto mt-2 max-w-[44ch] animate-cine-up text-center text-lead text-fg-2" style={{ animationDelay: "0.05s" }}>
          Three quick questions. No account, no password.
        </p>
        <div className="mt-8">
          <SetupForm />
        </div>
      </main>
    </div>
  );
}

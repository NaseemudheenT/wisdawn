import type { Metadata } from "next";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { SetupForm } from "@/components/setup/setup-form";
import { ThemeToggle } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Welcome to Wisdawn" };

export default function SetupPage() {
  return (
    <div className="relative min-h-dvh px-4 pb-16 pt-6">
      <header className="relative z-10 mx-auto flex max-w-4xl items-center justify-between">
        <Link href="/" className="rounded-md" aria-label="Wisdawn, back to the start">
          <BrandLockup size={38} />
        </Link>
        <ThemeToggle />
      </header>
      <main id="main" className="relative z-10 mx-auto mt-6 max-w-4xl">
        <SetupForm />
      </main>
    </div>
  );
}

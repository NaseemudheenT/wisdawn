import type { Metadata } from "next";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { EnvironmentStage } from "@/components/environment/environment-stage";
import { SetupForm } from "@/components/setup/setup-form";
import { ThemeToggle } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Your profile" };

export default function SetupPage() {
  return (
    <div className="relative min-h-dvh px-4 pb-16 pt-6">
      <div className="fixed inset-0 z-0">
        <EnvironmentStage id="home" className="[--scrim:0.42]" />
      </div>
      <header className="relative z-10 mx-auto flex max-w-4xl items-center justify-between">
        <Link href="/" className="rounded-md" aria-label="Wisdawn, back to the start">
          <BrandLockup size={38} />
        </Link>
        <ThemeToggle />
      </header>
      <main id="main" className="relative z-10 mx-auto mt-8 max-w-4xl">
        <h1 className="animate-cine-up text-center font-display text-h1 font-[600] sm:text-display">Set up your profile</h1>
        <p className="mx-auto mt-2 max-w-[44ch] animate-cine-up text-center text-lead text-fg-2" style={{ animationDelay: "0.05s" }}>
          It takes a minute and stays on this device.
        </p>
        <div className="mt-8">
          <SetupForm />
        </div>
      </main>
    </div>
  );
}

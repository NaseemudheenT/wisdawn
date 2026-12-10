import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { CityNight } from "@/components/art/scenes";
import { AuthTabs } from "@/components/auth/tabs";

/** Auth screens: one glass card over the night city, as in the reference design. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[240px] opacity-70" aria-hidden>
        <CityNight height="100%" />
      </div>
      <header className="relative z-10 flex justify-center px-5 pt-8">
        <Link href="/" className="rounded-md" aria-label="Proverba, back to the start">
          <BrandLockup size={40} />
        </Link>
      </header>
      <main id="main" className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
        <div className="glass rounded-xl p-6 sm:p-8">
          <AuthTabs />
          {children}
        </div>
        <p className="mt-6 text-center text-small text-fg-2">
          Just looking around?{" "}
          <Link href="/home" className="font-bold text-ink hover:underline">
            Start without an account
          </Link>
        </p>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { LoginPanel } from "@/components/setup/login-panel";

export const metadata: Metadata = { title: "Sign in" };

/** After Start: sign in or create an account. */
export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col px-4 pb-16 pt-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-center">
        <Link href="/" className="rounded-md" aria-label="Wisdawn, back to the start">
          <BrandLockup size={38} />
        </Link>
      </header>
      <main id="main" className="mx-auto mt-8 w-full max-w-md">
        <div className="glass rounded-[28px] p-6 sm:p-8">
          <h1 className="animate-cine-up text-center font-display text-h1 font-[700]">Welcome to Wisdawn</h1>
          <p className="mx-auto mt-1 max-w-[36ch] animate-cine-up text-center text-fg-2" style={{ animationDelay: "0.05s" }}>
            Sign in, or create your free account to start learning.
          </p>
          <div className="mt-6">
            <LoginPanel />
          </div>
        </div>
      </main>
    </div>
  );
}

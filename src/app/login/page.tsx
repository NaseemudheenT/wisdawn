import type { Metadata } from "next";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { LoginPanel } from "@/components/setup/login-panel";

export const metadata: Metadata = { title: "Sign in" };

/** After Start: Face ID, a passkey, or a new account. */
export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col px-4 pb-16 pt-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-center">
        <Link href="/" className="rounded-md" aria-label="Wisdawn, back to the start">
          <BrandLockup size={38} />
        </Link>
      </header>
      <main id="main" className="mx-auto mt-8 w-full max-w-md">
        <h1 className="animate-cine-up text-center font-display text-h1 font-[700] [text-shadow:0_1px_18px_rgb(255_255_255/0.5)] dark:[text-shadow:none]">Welcome to Wisdawn</h1>
        <p className="mx-auto mt-1 max-w-[36ch] animate-cine-up text-center font-semibold text-fg-2" style={{ animationDelay: "0.05s" }}>
          Choose how to sign in, or create your free account.
        </p>
        <div className="mt-6">
          <LoginPanel />
        </div>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { BrandLockup } from "@/components/art/brand";
import { EnvironmentStage } from "@/components/environment/environment-stage";
import { LoginHeading, LoginPanel } from "@/components/setup/login-panel";

export const metadata: Metadata = { title: "Sign in" };

/** After Start: Face ID, a passkey, or a new account. */
export default function LoginPage() {
  return (
    <div className="relative flex min-h-dvh flex-col px-4 pb-16 pt-6">
      {/* The home world (lake, hills and mountains) at the learner's time of day, behind sign-in */}
      <div className="fixed inset-0 z-0">
        <EnvironmentStage id="home" className="[--scrim:0.42]" />
      </div>
      <header className="relative z-10 mx-auto flex w-full max-w-md items-center justify-center">
        <Link href="/" className="rounded-md" aria-label="Wisdawn, back to the start">
          <BrandLockup size={38} />
        </Link>
      </header>
      <main id="main" className="relative z-10 mx-auto mt-8 w-full max-w-md">
        <LoginHeading />
        <div className="mt-6">
          <LoginPanel />
        </div>
      </main>
    </div>
  );
}

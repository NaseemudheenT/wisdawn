import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { DesignNav } from "@/components/design/nav";

export const metadata: Metadata = { title: { default: "Design system", template: "%s · Wisdawn design system" } };

export default function DesignLayout({ children }: { children: ReactNode }) {
  // Internal tools stay off the public site until accounts and roles exist (Phase 08).
  if (process.env.WISDAWN_INTERNAL !== "true") notFound();
  return (
    <div className="min-h-dvh">
      <DesignNav />
      <main id="main" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {children}
      </main>
    </div>
  );
}

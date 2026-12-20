import type { Metadata } from "next";
import { Suspense } from "react";
import { SharedPass } from "@/components/account/shared-pass";

export const metadata: Metadata = { title: "Wisdawn account" };

export default function CardPage() {
  return (
    <Suspense fallback={<div className="mx-auto aspect-[1.586] w-full max-w-[420px] animate-pulse rounded-[22px] bg-subtle" />}>
      <SharedPass />
    </Suspense>
  );
}

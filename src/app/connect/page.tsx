import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnectCard } from "@/components/account/connect-card";

export const metadata: Metadata = { title: "Connect on Wisdawn" };

/** Opened by the scan code on every Wisdawn account card. Public, on any device. */
export default function ConnectPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-16 aspect-[1.586] w-full max-w-[420px] animate-pulse rounded-[22px] bg-subtle" />}>
      <ConnectCard />
    </Suspense>
  );
}

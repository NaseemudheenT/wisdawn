import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/primitives";
import { VerifyCertificate } from "@/components/tools/verify";

export const metadata: Metadata = { title: "Verify a certificate" };

export default function VerifyPage() {
  return (
    <>
      <PageHeader title="Verify a certificate" description="Check a Wisdawn certificate with its code and the holder's name." />
      <Suspense fallback={<div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl bg-subtle" />}>
        <VerifyCertificate />
      </Suspense>
    </>
  );
}

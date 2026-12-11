import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { VerifyCertificate } from "@/components/tools/verify";

export const metadata: Metadata = { title: "Verify a certificate" };

export default function VerifyPage() {
  return (
    <>
      <PageHeader title="Verify a certificate" description="Enter the code and the name printed on a Wisdawn certificate to check that its details are genuine." />
      <VerifyCertificate />
    </>
  );
}

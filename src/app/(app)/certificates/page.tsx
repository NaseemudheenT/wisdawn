import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { CertificatesView } from "@/components/account/live";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <>
      <PageHeader title="Certificates" />
      <CertificatesView />
    </>
  );
}

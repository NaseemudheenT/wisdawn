import type { Metadata } from "next";
import { OwnerConsole } from "@/components/owner/owner-console";
import { ClientOnly } from "@/components/tools/client-only";

// The tab title and the page give nothing away: everyone but the owner sees the normal "page doesn't exist" screen.
export const metadata: Metadata = { title: { absolute: "Wisdawn" }, robots: { index: false, follow: false } };

export default function OwnerPage() {
  return (
    <ClientOnly>
      <OwnerConsole />
    </ClientOnly>
  );
}

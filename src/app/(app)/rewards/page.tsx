import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { ShopView } from "@/components/account/live";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <>
      <PageHeader title="Shop" />
      <ShopView />
    </>
  );
}

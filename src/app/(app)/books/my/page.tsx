import type { Metadata } from "next";
import { Suspense } from "react";
import { MyBookReader } from "@/components/library/my-book-reader";

export const metadata: Metadata = { title: "My book" };

export default function MyBookPage() {
  return (
    <Suspense fallback={<div className="grid h-[60vh] place-items-center text-fg-2">Opening your book…</div>}>
      <MyBookReader />
    </Suspense>
  );
}

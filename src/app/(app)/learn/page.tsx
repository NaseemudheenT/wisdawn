import type { Metadata } from "next";
import { LearnView } from "@/components/learn/course-path";
import { LearnRedirect } from "@/components/learn/learn-redirect";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <>
      <LearnRedirect />
      <LearnView />
    </>
  );
}

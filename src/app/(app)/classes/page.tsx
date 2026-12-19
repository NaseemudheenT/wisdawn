import type { Metadata } from "next";
import { Classroom } from "@/components/classes/classroom";

export const metadata: Metadata = { title: "Classes" };

export default function ClassesPage() {
  return <Classroom />;
}

import type { Metadata } from "next";
import { Classroom } from "@/components/teachers/classroom";

export const metadata: Metadata = { title: "Virtual classroom" };

export default function ClassroomPage() {
  return <Classroom />;
}

import { redirect } from "next/navigation";

/** Subjects are courses now: the catalogue lives at /courses. */
export default function SubjectsPage() {
  redirect("/courses");
}

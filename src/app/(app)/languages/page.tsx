import { redirect } from "next/navigation";

/** Every language is a course: the address on its own opens the course catalogue. */
export default function LanguagesPage() {
  redirect("/courses");
}

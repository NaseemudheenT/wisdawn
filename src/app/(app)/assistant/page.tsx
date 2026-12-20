import { redirect } from "next/navigation";

/** Wisdawn has one AI, Wis. The old "Wisdawn AI" page now opens Wis AI, which has the same teaching modes. */
export default function AssistantPage() {
  redirect("/wis");
}

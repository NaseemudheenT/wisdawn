import type { Metadata } from "next";
import { ProfileForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Set up your profile" };

export default function Page() {
  return <ProfileForm />;
}

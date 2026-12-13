import type { Metadata } from "next";
import { SetupForm } from "@/components/setup/setup-form";

export const metadata: Metadata = { title: "Edit profile" };

export default function EditProfilePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-h1 font-[700]">Edit profile</h1>
      <p className="mt-1 text-lead text-fg-2">Change your name, avatar, birthday, language and goals. Your Wisdawn ID stays the same.</p>
      <div className="mt-6">
        <SetupForm edit />
      </div>
    </div>
  );
}

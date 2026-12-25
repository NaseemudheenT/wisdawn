import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { ClientOnly } from "@/components/tools/client-only";
import { AvatarStudio } from "@/components/account/avatar-studio";

export const metadata: Metadata = { title: "Avatar studio" };

/** The avatar studio: the Wisdawn Persona, large, with every customization. Reached by tapping the avatar three times. */
export default function AvatarPage() {
  return (
    <>
      <PageHeader title="Avatar studio" description="Your Wisdawn Persona appears on your account card, in WisTalk and everywhere you learn." />
      <ClientOnly>
        <AvatarStudio />
      </ClientOnly>
    </>
  );
}

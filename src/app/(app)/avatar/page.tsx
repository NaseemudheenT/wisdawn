import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { ClientOnly } from "@/components/tools/client-only";
import { AvatarStudio } from "@/components/account/avatar-studio";

export const metadata: Metadata = { title: "Wismemoji Studio" };

/** The Wismemoji Studio: build a personal 3D character and customise its complete appearance. */
export default function AvatarPage() {
  return (
    <>
      <PageHeader title="Wismemoji Studio" description="Create your own 3D Wisdawn character. Customise the face, hair, outfits and accessories, then use the same saved look across your learning profile." />
      <ClientOnly>
        <AvatarStudio />
      </ClientOnly>
    </>
  );
}

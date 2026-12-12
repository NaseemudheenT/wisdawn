import type { Metadata } from "next";
import { ComponentGallery } from "@/components/design/gallery";

export const metadata: Metadata = { title: "Components" };

export default function ComponentsPage() {
  return (
    <>
      <h1 className="font-display text-display font-[750]">Components</h1>
      <p className="mb-10 mt-2 max-w-[64ch] text-lead text-fg-2">Live components from the codebase, in every state. Switch the theme in the header to check dark mode.</p>
      <ComponentGallery />
    </>
  );
}

import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { brand } from "@/lib/brand";
import { StartButton } from "@/components/setup/start-button";
import { GrandIntro } from "@/components/intro/grand-intro";

export const metadata: Metadata = { title: { absolute: brand.name } };

/**
 * The first page: Wisdawn's opening (an electric orb forms in smoke and dust, collapses in a flash, and the logo
 * assembles from its parts), then the name, the living sky behind every page, and the single Start button, which
 * leads to the login page.
 */
export default function StartPage() {
  return (
    <GrandIntro
      name={brand.name}
      start={
        <StartButton iconRight={<ArrowRight aria-hidden />} className="h-16 text-h3 shadow-[0_18px_50px_-12px_rgb(53_82_240/0.95)] hover:-translate-y-0.5">
          Start
        </StartButton>
      }
    />
  );
}

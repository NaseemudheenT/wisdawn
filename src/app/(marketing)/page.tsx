import type { Metadata } from "next";
import { ArrowRight, Sparkles } from "lucide-react";
import { brand } from "@/lib/brand";
import { ButtonLink } from "@/components/ui/button";
import { Emblem } from "@/components/art/brand";
import { CityNight } from "@/components/art/scenes";

export const metadata: Metadata = { title: { absolute: `${brand.name}: learn English from your first letter to fluency` } };

export default function WelcomePage() {
  return (
    <main id="main" className="relative flex min-h-dvh flex-col overflow-hidden">
      {/* soft halo behind the emblem */}
      <div className="pointer-events-none absolute left-1/2 top-[12%] size-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(124_77_255/0.45),transparent_65%)] blur-2xl" aria-hidden />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-6 pt-14 text-center sm:pt-16">
        <Emblem size={128} className="animate-pop" />
        <h1 className="mt-5 font-display text-[clamp(3.25rem,11vw,6.25rem)] font-[700] leading-[1] tracking-[-0.04em]">
          <span className="text-gradient">{brand.name}</span>
        </h1>
        <p className="mt-3 font-display text-lead font-[500] tracking-wide text-fg-2">Learn · Practice · Speak · Achieve</p>
        <p className="mt-5 max-w-[34ch] text-[1.25rem] leading-relaxed text-fg">
          Your complete English journey, from your very first letter to full fluency.
        </p>

        <div className="mt-9 flex w-full max-w-sm flex-col gap-3">
          <ButtonLink href="/home" size="lg" block iconRight={<ArrowRight aria-hidden />} className="h-14 text-lead">
            Start learning
          </ButtonLink>
          <ButtonLink href="/onboarding/level" size="lg" variant="secondary" block className="h-14 border-line-strong bg-subtle text-lead backdrop-blur">
            Find my level first
          </ButtonLink>
        </div>

        <ul className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 text-small text-fg-2">
          <li className="flex items-center gap-1.5">
            <Sparkles className="size-4 text-gold" aria-hidden /> Pre-A1 to C2
          </li>
          <li className="flex items-center gap-1.5">
            <Sparkles className="size-4 text-gold" aria-hidden /> 8 skills, measured separately
          </li>
          <li className="flex items-center gap-1.5">
            <Sparkles className="size-4 text-gold" aria-hidden /> No English needed to begin
          </li>
        </ul>
      </div>

      <div className="pointer-events-none relative h-[220px] md:-mt-24 md:h-[min(34vw,440px)]" aria-hidden>
        <div className="absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#070920] to-transparent light:from-canvas" />
        <CityNight height="100%" />
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { GlassLogo } from "@/components/brand/glass-logo";
import { EnvironmentStage } from "@/components/environment/environment-stage";

export const metadata: Metadata = { title: { absolute: `${brand.name}: learn by doing, in every course` } };

/**
 * Cinematic start: the mark forms in liquid glass, the name rises letter by letter,
 * then the tagline, then the single Start button, which leads to the login page.
 */
export default function StartPage() {
  const letters = brand.name.split("");
  return (
    <main id="main" className="start-screen relative flex min-h-dvh flex-col overflow-hidden">
      {/* The Wisdawn World: a lakeside campus that follows the time of day */}
      <EnvironmentStage id="home" className="z-0 [--scrim:0.2]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[85%] animate-halo light:opacity-30 bg-[radial-gradient(ellipse_45%_50%_at_50%_42%,rgb(124_77_255/0.42),rgb(60_108_242/0.14)_55%,transparent_100%)]" aria-hidden />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-4 pt-12 text-center">
        {/* The mark forms in a drop of liquid glass, slowly, every time Wisdawn opens. */}
        <GlassLogo tile={150} className="-my-10 size-[270px]" />

        <h1 className="mt-6 font-brand text-[clamp(3.6rem,12vw,7.4rem)] font-[700] leading-none tracking-[-0.025em] [perspective:600px] dark:[text-shadow:0_8px_40px_rgb(53_82_240/0.55)]">
          <span className="sr-only">{brand.name}</span>
          <span aria-hidden className="inline-flex">
            {letters.map((ch, i) => (
              <span key={i} className="relative inline-block animate-cine-letter bg-[linear-gradient(180deg,#1b2a8f,#121a5c)] bg-clip-text text-transparent [filter:drop-shadow(0_6px_18px_rgb(255_255_255/0.55))] dark:bg-[linear-gradient(180deg,#ffffff,#cfd8ff)] dark:[filter:none]" style={{ animationDelay: `${1.3 + i * 0.08}s` }}>
                {ch === "i" ? "\u0131" : ch}
                {ch === "i" ? <span className="sun-dot cine-sun-dot" /> : null}
              </span>
            ))}
          </span>
        </h1>

        <p className="mt-5 max-w-[30ch] animate-cine-up rounded-full text-[1.3rem] font-bold leading-relaxed text-[#1c2268] [text-shadow:0_1px_12px_rgb(255_255_255/0.9)] dark:text-white/85 dark:[text-shadow:0_2px_12px_rgb(0_0_0/0.5)]" style={{ animationDelay: "2.4s" }}>
          {brand.tagline}
        </p>

        <div className="mt-10 w-full max-w-xs animate-cine-up" style={{ animationDelay: "2.8s" }}>
          <ButtonLink
            href="/login"
            size="lg"
            block
            iconRight={<ArrowRight aria-hidden />}
            className="h-16 text-h3 shadow-[0_18px_50px_-12px_rgb(53_82_240/0.95)] hover:-translate-y-0.5"
          >
            Start
          </ButtonLink>
        </div>
      </div>

      {/* Room for the city and the river, which live in the sky behind every page */}
      <div className="pointer-events-none h-[clamp(220px,37vh,430px)]" aria-hidden />
    </main>
  );
}

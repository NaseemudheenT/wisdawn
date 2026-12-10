import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { brand } from "@/lib/brand";
import { ButtonLink } from "@/components/ui/button";
import { Emblem } from "@/components/art/brand";
import { CityNight } from "@/components/art/scenes";

export const metadata: Metadata = { title: { absolute: `${brand.name}: learn English from your first letter to fluency` } };

/**
 * Cinematic start: the emblem turns into view, the name rises letter by letter,
 * then the tagline, then the single Start button. No sign-in anywhere.
 */
export default function StartPage() {
  const letters = brand.name.split("");
  return (
    <main id="main" className="relative flex min-h-dvh flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[85%] animate-halo bg-[radial-gradient(ellipse_45%_50%_at_50%_42%,rgb(124_77_255/0.42),rgb(60_108_242/0.14)_55%,transparent_100%)]" aria-hidden />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-4 pt-12 text-center">
        <div className="parallax-tilt">
          <div className="animate-cine-emblem">
            <div className="animate-float">
              <Emblem size={150} />
            </div>
          </div>
        </div>

        <h1 className="mt-6 font-display text-[clamp(3.5rem,12vw,7rem)] font-[700] leading-none tracking-[-0.04em] [perspective:600px]">
          <span className="sr-only">{brand.name}</span>
          <span aria-hidden className="inline-flex">
            {letters.map((ch, i) => (
              <span key={i} className="text-gradient inline-block animate-cine-letter" style={{ animationDelay: `${1.3 + i * 0.08}s` }}>
                {ch}
              </span>
            ))}
          </span>
        </h1>

        <p className="mt-4 animate-cine-up font-display text-lead font-[500] tracking-wide text-fg-2" style={{ animationDelay: "2.3s" }}>
          Learn · Practice · Speak · Achieve
        </p>
        <p className="mt-5 max-w-[32ch] animate-cine-up text-[1.25rem] leading-relaxed text-fg" style={{ animationDelay: "2.6s" }}>
          Your complete English journey, from your very first letter to full fluency.
        </p>

        <div className="mt-10 w-full max-w-xs animate-cine-up" style={{ animationDelay: "3.05s" }}>
          <ButtonLink href="/setup" size="lg" block iconRight={<ArrowRight aria-hidden />} className="h-16 text-h3 shadow-[0_18px_50px_-12px_rgb(110_82_255/0.95)] hover:-translate-y-0.5">
            Start
          </ButtonLink>
          <p className="mt-4 text-small text-fg-3">No sign-up. Three quick questions, then your first lesson.</p>
        </div>
      </div>

      <div className="pointer-events-none relative h-[220px] animate-cine-city md:-mt-20 md:h-[min(32vw,420px)]" aria-hidden>
        <div className="parallax-near absolute -inset-x-10 inset-y-0 [mask-image:linear-gradient(to_bottom,transparent,black_35%)]">
          <CityNight height="100%" />
        </div>
      </div>
    </main>
  );
}

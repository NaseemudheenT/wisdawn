import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { StartButton } from "@/components/setup/start-button";
import { ThemeToggle } from "@/components/shell/preview";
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
    <main id="main" className="start-screen relative flex min-h-dvh flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[85%] animate-halo light:opacity-30 bg-[radial-gradient(ellipse_45%_50%_at_50%_42%,rgb(124_77_255/0.42),rgb(60_108_242/0.14)_55%,transparent_100%)]" aria-hidden />

      <div className="absolute right-5 top-5 z-30 animate-cine-up" style={{ animationDelay: "0.4s" }}>
        <ThemeToggle />
      </div>
      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-4 pt-12 text-center">
        <div className="parallax-tilt">
          <div className="animate-cine-emblem">
            <div className="animate-float">
              <Emblem size={150} />
            </div>
          </div>
        </div>

        <h1 className="mt-6 font-display text-[clamp(4rem,13vw,8rem)] font-[700] lowercase leading-none tracking-[-0.03em] [perspective:600px] dark:[text-shadow:0_8px_40px_rgb(124_77_255/0.55)]">
          <span className="sr-only">{brand.name}</span>
          <span aria-hidden className="inline-flex">
            {letters.map((ch, i) => (
              <span key={i} className="inline-block animate-cine-letter text-[#4b2fe0] dark:text-white" style={{ animationDelay: `${1.3 + i * 0.08}s` }}>
                {ch}
              </span>
            ))}
          </span>
        </h1>

        <p className="mt-5 max-w-[30ch] animate-cine-up text-[1.3rem] font-semibold leading-relaxed text-fg-2" style={{ animationDelay: "2.4s" }}>
          {brand.tagline}
        </p>

        <div className="mt-10 w-full max-w-xs animate-cine-up" style={{ animationDelay: "2.8s" }}>
          <StartButton />
        </div>
      </div>

      <div className="pointer-events-none relative h-[220px] animate-cine-city md:-mt-20 md:h-[min(32vw,420px)]" aria-hidden>
        <div className="parallax-near absolute -inset-x-10 inset-y-0 [mask-image:linear-gradient(to_bottom,transparent,black_35%)]">
          <CityNight height="100%" celestial={false} />
        </div>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { StartButton } from "@/components/setup/start-button";
import { ThemeToggle } from "@/components/shell/preview";
import { Emblem } from "@/components/art/brand";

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
              <span key={i} className="relative inline-block animate-cine-letter bg-[linear-gradient(180deg,#3d5cff,#2a2fe8)] bg-clip-text text-transparent [filter:drop-shadow(0_6px_18px_rgb(255_255_255/0.55))] dark:bg-[linear-gradient(180deg,#ffffff,#cfd8ff)] dark:[filter:none]" style={{ animationDelay: `${1.3 + i * 0.08}s` }}>
                {ch === "i" ? "\u0131" : ch}
                {ch === "i" ? <span className="cine-sun-dot absolute left-1/2 top-[0.03em] size-[0.24em] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,#fff6c9,#ffd23f_55%,#ffa51c)] shadow-[0_0_0.25em_0.06em_rgb(255_200_60/0.8)]" /> : null}
              </span>
            ))}
          </span>
        </h1>

        <p className="mt-5 max-w-[30ch] animate-cine-up rounded-full text-[1.3rem] font-bold leading-relaxed text-[#1c2268] [text-shadow:0_1px_12px_rgb(255_255_255/0.9)] dark:text-white/85 dark:[text-shadow:0_2px_12px_rgb(0_0_0/0.5)]" style={{ animationDelay: "2.4s" }}>
          {brand.tagline}
        </p>

        <div className="mt-10 w-full max-w-xs animate-cine-up" style={{ animationDelay: "2.8s" }}>
          <StartButton />
        </div>
      </div>

      {/* Room for the city and the river, which live in the sky behind every page */}
      <div className="pointer-events-none h-[clamp(220px,37vh,430px)]" aria-hidden />
    </main>
  );
}

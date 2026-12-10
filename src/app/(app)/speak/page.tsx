import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Mic, ShieldCheck, Volume2 } from "lucide-react";
import { GlowIcon, TutorBot } from "@/components/art/objects";
import { scenarios } from "@/data/library";
import { ButtonLink } from "@/components/ui/button";
import { Card, LevelBadge, levelIdFromCode, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Speak" };

export default function SpeakPage() {
  const bands = ["Beginner", "Intermediate", "Advanced"] as const;
  return (
    <>
      <PageHeader title="Speak" description="Talk through real situations, ask your tutor anything, and train the sounds that are hardest for you." />
      <ScreenState skeleton="list">
        <section className="mb-10 overflow-hidden rounded-xl bg-brand text-white glow">
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <TutorBot size={84} className="animate-float" />
            <div className="flex-1">
              <h2 className="font-display text-h2 font-[700]">Your English tutor</h2>
              <p className="mt-1 max-w-[52ch] text-white/85">
                Ask why a sentence is wrong, get simpler explanations, or request extra practice. It explains at your level and says when something is a matter of style.
              </p>
            </div>
            <ButtonLink href="/speak/tutor" variant="highlight" size="lg">
              Ask the tutor
            </ButtonLink>
          </div>
        </section>

        <section aria-labelledby="sc-h" className="mb-10">
          <SectionTitle id="sc-h">Conversations</SectionTitle>
          <div className="flex flex-col gap-6">
            {bands.map((band) => (
              <div key={band}>
                <h3 className="mb-2 text-small font-bold text-fg-3">{band}</h3>
                <ul className="glass divide-y divide-line overflow-hidden rounded-lg">
                  {scenarios
                    .filter((s) => s.band === band)
                    .map((s) => (
                      <li key={s.id}>
                        <Link href={`/speak/conversation/${s.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-subtle/70">
                          <GlowIcon tone={band === "Beginner" ? "green" : band === "Intermediate" ? "blue" : "violet"} size={40}>
                            <Mic className="size-full" aria-hidden />
                          </GlowIcon>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold">{s.title}</span>
                            <span className="block truncate text-small text-fg-2">{s.setting}</span>
                          </span>
                          <LevelBadge level={levelIdFromCode(s.level)} code={s.level} />
                          <ChevronRight className="size-5 text-fg-3" aria-hidden />
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="pr-h" className="mb-10">
          <SectionTitle id="pr-h">Sounds to practise</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { pair: "/θ/ think, /ð/ this", note: "Tongue between your teeth" },
              { pair: "/æ/ bad, /e/ bed", note: "Open wider for /æ/" },
              { pair: "/ɪ/ ship, /iː/ sheep", note: "Short and relaxed vs long and tense" },
              { pair: "/v/ vest, /w/ west", note: "Teeth on lip for /v/, round lips for /w/" },
            ].map((p) => (
              <Link key={p.pair} href="/practice/pronunciation" className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4 hover:border-line-strong">
                <Volume2 className="size-5 shrink-0 text-ink" aria-hidden />
                <span>
                  <span className="ipa block font-display text-h3 font-[700]">{p.pair}</span>
                  <span className="block text-small text-fg-2">{p.note}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <Stat icon={<Mic aria-hidden />} tone="bad" value="14 min" label="Spoken this week, 3 sessions" />
          </Card>
          <Card className="flex items-start gap-3 p-5">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
            <p className="text-small text-fg-2">
              Recordings are used only to give you feedback. Delete them any time in{" "}
              <Link href="/settings/privacy" className="font-bold text-ink hover:underline">Privacy settings</Link>.
            </p>
          </Card>
        </div>
      </ScreenState>
    </>
  );
}

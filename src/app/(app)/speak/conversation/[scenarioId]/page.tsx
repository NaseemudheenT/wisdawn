import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { scenarios } from "@/data/library";
import { LevelBadge, levelIdFromCode, PageHeader } from "@/components/ui/primitives";
import { ScenarioChat } from "@/components/speak/chat";
import { ScreenState } from "@/components/shell/preview";

export function generateStaticParams() {
  return scenarios.map((s) => ({ scenarioId: s.id }));
}

export const metadata: Metadata = { title: "Conversation" };

const scripts: Record<string, { opening: string; goals: string[]; hints: string[] }> = {
  "introduce-yourself": {
    opening: "Hi! I'm Leo. Is this seat free? Are you new in this class?",
    goals: ["Say your name", "Say where you're from", "Ask your partner a question"],
    hints: ["Yes, it's free.", "Hi, I'm …", "I'm from …", "What about you?"],
  },
};

export default async function ConversationPage({ params }: PageProps<"/speak/conversation/[scenarioId]">) {
  const { scenarioId } = await params;
  const s = scenarios.find((x) => x.id === scenarioId);
  if (!s) notFound();
  const script = scripts[s.id] ?? {
    opening: `Let's begin. ${s.setting}`,
    goals: ["Understand the situation", "Respond politely", "Ask at least one question"],
    hints: ["Could you say that again, please?", "I'd like to …", "What do you think?"],
  };
  return (
    <>
      <PageHeader
        back={{ href: "/speak", label: "Speak" }}
        title={s.title}
        description={s.setting}
        actions={<LevelBadge level={levelIdFromCode(s.level)} code={s.level} />}
      />
      <ScreenState skeleton="list" error={{ title: "Speech service unavailable", body: "Switch to typing, or try a text-based dialogue in the Conversation Lab." }}>
        <ScenarioChat opening={script.opening} goals={script.goals} hints={script.hints} />
      </ScreenState>
    </>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { TutorChat } from "@/components/speak/chat";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "AI tutor" };

export default function TutorPage() {
  return (
    <>
      <PageHeader
        back={{ href: "/speak", label: "Speak" }}
        title="Your English tutor"
        description="Ask anything about English."
      />
      <ScreenState
        skeleton="list"
        empty={{ title: "Ask your first question", body: "Paste a sentence to check, or ask about a word or rule you've met in a lesson.", action: { label: "Back to Speak", href: "/speak" } }}
        error={{ title: "The tutor isn't available right now", body: "You can keep learning: lessons, labs and the grammar library all work without the tutor." }}
      >
        <TutorChat />
      </ScreenState>
    </>
  );
}

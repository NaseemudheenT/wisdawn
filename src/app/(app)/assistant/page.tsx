import type { Metadata } from "next";
import { AssistantChat } from "@/components/assistant/assistant-chat";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Wisdawn AI" };

export default function AssistantPage() {
  return (
    <ClientOnly>
      <AssistantChat />
    </ClientOnly>
  );
}

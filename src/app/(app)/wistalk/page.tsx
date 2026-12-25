import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { ClientOnly } from "@/components/tools/client-only";
import { PeopleView } from "@/components/campus/people";

export const metadata: Metadata = { title: "WisTalk" };

/** WisTalk: chat, voice and video calls with real friends, end-to-end locked. Friends are added by Wisdawn ID. */
export default function WisTalkPage() {
  return (
    <>
      <PageHeader title="WisTalk" description="Chat, voice messages, voice and video calls. Connect with anyone by their Wisdawn ID. Every message is locked end to end." />
      <ClientOnly>
        <PeopleView />
      </ClientOnly>
    </>
  );
}

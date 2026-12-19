import type { Metadata } from "next";
import { Transcript } from "@/components/transcript/transcript";

export const metadata: Metadata = { title: "Transcript" };

export default function TranscriptPage() {
  return <Transcript />;
}

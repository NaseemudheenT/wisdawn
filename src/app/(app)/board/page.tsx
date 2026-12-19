import type { Metadata } from "next";
import { BoardHome } from "@/components/board/board-home";

export const metadata: Metadata = { title: "Smart board" };

export default function BoardPage() {
  return <BoardHome />;
}

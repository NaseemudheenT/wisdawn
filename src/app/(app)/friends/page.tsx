import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { FriendsPanel } from "@/components/account/friends";

export const metadata: Metadata = { title: "Friends" };

export default function FriendsPage() {
  return (
    <>
      <PageHeader title="Friends" description="Find people by their Wisdawn ID, answer requests and learn together." />
      <section className="glass mx-auto w-full max-w-2xl rounded-xl p-5 sm:p-6">
        <Link href="/wistalk" className="mb-4 flex items-center gap-3 rounded-2xl bg-[linear-gradient(160deg,#1d2aa6,#0e1550)] p-4 text-white">
          <MessageCircle className="size-6 shrink-0" aria-hidden />
          <span className="min-w-0">
            <span className="block font-bold">Open WisTalk</span>
            <span className="block text-caption font-semibold text-white/75">Chat, voice messages and calls with your friends</span>
          </span>
        </Link>
        <FriendsPanel />
      </section>
    </>
  );
}

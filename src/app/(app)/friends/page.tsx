import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { FriendsPanel } from "@/components/account/friends";

export const metadata: Metadata = { title: "Friends" };

export default function FriendsPage() {
  return (
    <>
      <PageHeader title="Friends" description="Find people by their Wisdawn ID, answer requests and learn together." />
      <section className="glass mx-auto w-full max-w-2xl rounded-xl p-5 sm:p-6">
        <FriendsPanel />
      </section>
    </>
  );
}

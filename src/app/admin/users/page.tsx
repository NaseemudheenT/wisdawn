import type { Metadata } from "next";
import { Search } from "lucide-react";
import { usersAdmin } from "@/data/admin";
import { AdminHeader, DataTable, StatusPill } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Learners" };

export default function UsersAdmin() {
  return (
    <>
      <AdminHeader title="Learners" description="Emails are masked by default. Opening a full profile is logged in the audit trail." />
      <ScreenState skeleton="table" empty={{ title: "No learners found", body: "Try a different name or email." }}>
        <label className="relative mb-4 block max-w-md">
          <span className="sr-only">Search learners</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-fg-3" aria-hidden />
          <input placeholder="Search by name or email" className="h-11 w-full rounded-full border border-line-strong bg-surface pl-11 pr-4 focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/15" />
        </label>
        <DataTable
          caption="Learners"
          columns={[
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "level", label: "Level" },
            { key: "streak", label: "Streak", align: "right" },
            { key: "lastActive", label: "Last active" },
            { key: "status", label: "Status" },
          ]}
          rows={usersAdmin.map((u) => ({ ...u, status: <StatusPill status={u.status} /> }))}
        />
      </ScreenState>
    </>
  );
}

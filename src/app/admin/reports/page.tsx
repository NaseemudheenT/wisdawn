import type { Metadata } from "next";
import { reports } from "@/data/admin";
import { AdminHeader, DataTable, StatusPill } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsAdmin() {
  return (
    <>
      <AdminHeader title="Reports and support" description="Content errors and support requests from learners. Content reports go straight to the lesson's reviewers." />
      <ScreenState skeleton="table" empty={{ title: "No open reports", body: "Learner reports about content, audio or accounts appear here." }}>
        <DataTable
          caption="Reports"
          columns={[{ key: "id", label: "ID" }, { key: "kind", label: "Type" }, { key: "item", label: "About" }, { key: "text", label: "Message" }, { key: "when", label: "Received" }, { key: "status", label: "Status" }]}
          rows={reports.map((r) => ({ ...r, status: <StatusPill status={r.status} /> }))}
        />
      </ScreenState>
    </>
  );
}

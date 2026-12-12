import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { lessonsAdmin } from "@/data/admin";
import { Button } from "@/components/ui/button";
import { AdminHeader, DataTable, StatusPill } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Lessons" };

const flow = ["Draft", "Editorial review", "Educational review", "Approved", "Published"];

export default function LessonsAdmin() {
  return (
    <>
      <AdminHeader title="Lessons" description="Every lesson moves through review before learners see it. Published lessons keep their version history." actions={<Button icon={<Plus aria-hidden />}>New lesson</Button>} />
      <ScreenState skeleton="table" empty={{ title: "No lessons match", body: "Clear the filters or create a new lesson." }}>
        <ol className="mb-6 flex flex-wrap items-center gap-2 text-small" aria-label="Review workflow">
          {flow.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <StatusPill status={s} />
              {i < flow.length - 1 ? <span aria-hidden className="text-fg-3">→</span> : null}
            </li>
          ))}
        </ol>
        <DataTable
          caption="Lessons"
          columns={[
            { key: "title", label: "Lesson" },
            { key: "id", label: "ID" },
            { key: "level", label: "Level" },
            { key: "status", label: "Status" },
            { key: "version", label: "Version", align: "right" },
            { key: "updated", label: "Updated" },
            { key: "author", label: "Author" },
          ]}
          rows={lessonsAdmin.map((l) => ({
            title: l.title,
            id: <span className="text-fg-2">{l.id}</span>,
            level: l.level,
            status: <StatusPill status={l.status} />,
            version: `v${l.version}`,
            updated: l.updated,
            author: l.author,
          }))}
        />
      </ScreenState>
    </>
  );
}

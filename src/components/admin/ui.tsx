import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge, type Tone } from "@/components/ui/primitives";

export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: { key: string; label: string; align?: "left" | "right" }[];
  rows: Record<string, ReactNode>[];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-[44rem] text-left text-small">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-subtle text-fg-2">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-4 py-3 font-bold", c.align === "right" && "text-right")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={i} className="hover:bg-subtle/50">
              {columns.map((c, j) =>
                j === 0 ? (
                  <th key={c.key} scope="row" className="px-4 py-3 font-semibold">
                    {r[c.key]}
                  </th>
                ) : (
                  <td key={c.key} className={cn("px-4 py-3", c.align === "right" && "text-right tabular")}>
                    {r[c.key]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const statusTone: Record<string, Tone> = {
  Draft: "neutral",
  "Editorial review": "info",
  "Educational review": "quill",
  Approved: "ink",
  Published: "ok",
  Retired: "warn",
  Open: "bad",
  "In progress": "info",
  Resolved: "ok",
  Active: "ok",
  Dormant: "warn",
  Internal: "neutral",
};

export function StatusPill({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? "neutral"}>{status}</Badge>;
}

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-h1 font-[750]">{title}</h1>
        {description ? <p className="mt-1 max-w-[64ch] text-fg-2">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

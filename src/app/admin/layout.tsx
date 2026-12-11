import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Wisdawn Admin" } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  // Internal tools stay off the public site until accounts and roles exist (Phase 08).
  if (process.env.WISDAWN_INTERNAL !== "true") notFound();
  return <AdminShell>{children}</AdminShell>;
}

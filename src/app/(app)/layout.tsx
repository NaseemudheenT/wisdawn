import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { RightRail } from "@/components/shell/right-rail";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell rail={<RightRail />}>{children}</AppShell>;
}

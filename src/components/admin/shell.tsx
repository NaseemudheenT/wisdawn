"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BarChart3, BookCopy, ClipboardList, Flag, FolderOpen, Gauge, ListTree, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shell/preview";

const items = [
  { href: "/admin", label: "Dashboard", icon: Gauge },
  { href: "/admin/curriculum", label: "Curriculum", icon: ListTree },
  { href: "/admin/lessons", label: "Lessons", icon: BookCopy },
  { href: "/admin/assessments", label: "Assessments", icon: ClipboardList },
  { href: "/admin/content", label: "Content and media", icon: FolderOpen },
  { href: "/admin/users", label: "Learners", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/reports", label: "Reports", icon: Flag },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2 rounded-md">
            <Logo size={28} />
            <span className="rounded-full bg-fg px-2 py-0.5 text-caption font-bold text-canvas">Admin</span>
          </Link>
          <ThemeToggle className="lg:hidden" />
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 scrollbar-none lg:flex-col lg:overflow-visible">
          {items.map((it) => {
            const active = it.href === "/admin" ? pathname === "/admin" : pathname.startsWith(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 shrink-0 items-center gap-3 rounded-sm px-3 text-small font-semibold transition-colors",
                  active ? "bg-ink-soft text-ink-soft-fg" : "text-fg-2 hover:bg-subtle hover:text-fg",
                )}
              >
                <it.icon className="size-[18px]" aria-hidden />
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden px-5 py-4 lg:block">
          <Link href="/home" className="text-small font-semibold text-fg-2 hover:text-fg">
            Back to learner app
          </Link>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="border-b border-warn/30 bg-warn-soft px-5 py-2 text-small font-semibold text-warn lg:px-10">
          Sample figures. These screens connect to the live database in Phase 09.
        </div>
        <main id="main" className="mx-auto max-w-6xl px-5 py-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}

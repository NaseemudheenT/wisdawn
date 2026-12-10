"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Bell, Feather, Flame, Highlighter, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/cn";
import { isActive, primaryNav, secondaryNav } from "@/lib/nav";
import { learner } from "@/data/learner";
import { Logo } from "@/components/brand/logo";
import { Dialog } from "@/components/ui/overlays";
import { ThemeToggle } from "./preview";

export function StatPills({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Link
        href="/profile/stats"
        className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-display text-body font-[750] text-flame hover:bg-flame-soft tabular"
        aria-label={`${learner.streak}-day streak`}
      >
        <Flame className="size-5" fill="currentColor" aria-hidden />
        {learner.streak}
      </Link>
      <Link
        href="/leagues"
        className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-display text-body font-[750] text-fg hover:bg-hl-soft tabular"
        aria-label={`${learner.xpToday} XP today`}
      >
        <Highlighter className="size-5 text-hl-strong dark:text-hl" aria-hidden />
        {learner.xpToday}
      </Link>
      <Link
        href="/rewards"
        className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-display text-body font-[750] text-quill hover:bg-quill-soft tabular"
        aria-label={`${learner.quills} quills`}
      >
        <Feather className="size-5" aria-hidden />
        {learner.quills}
      </Link>
    </div>
  );
}

function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
      <Link href="/home" className="mb-8 self-start rounded-md px-2" aria-label="Proverba home">
        <Logo size={34} />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {primaryNav.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-12 items-center gap-3.5 rounded-md px-3 text-body font-bold transition-colors",
                active ? "bg-ink-soft text-ink-soft-fg" : "text-fg-2 hover:bg-subtle hover:text-fg",
              )}
            >
              <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 min-h-0 flex-1 overflow-y-auto border-t border-line pt-4 scrollbar-none">
        {secondaryNav.slice(0, 3).map((g) => (
          <div key={g.group} className="mb-4">
            <p className="px-3 pb-1 text-caption font-bold text-fg-3">{g.group}</p>
            {g.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-sm px-3 text-small font-semibold transition-colors",
                    active ? "bg-subtle text-fg" : "text-fg-2 hover:bg-subtle hover:text-fg",
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <Link
          href="/settings"
          className="rounded-sm px-3 py-2 text-small font-semibold text-fg-2 hover:bg-subtle hover:text-fg"
        >
          Settings
        </Link>
        <ThemeToggle />
      </div>
    </aside>
  );
}

function TopBar() {
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-2 border-b border-line bg-canvas/90 px-3 backdrop-blur-md sm:px-5 lg:hidden">
        <Link href="/home" className="rounded-md" aria-label="Proverba home">
          <Logo size={30} wordmark={false} />
        </Link>
        <StatPills />
        <div className="flex items-center">
          <Link
            href="/notifications"
            className="relative grid size-10 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg"
            aria-label="Notifications, 2 unread"
          >
            <Bell className="size-5" aria-hidden />
            <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-canvas bg-bad-strong" />
          </Link>
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="grid size-10 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg"
            aria-label="More destinations"
            aria-haspopup="dialog"
          >
            <LayoutGrid className="size-5" aria-hidden />
          </button>
        </div>
      </header>
      <Dialog open={moreOpen} onClose={() => setMoreOpen(false)} title="More" size="lg">
        <div className="space-y-5 pb-2">
          {secondaryNav.map((g) => (
            <div key={g.group}>
              <p className="mb-2 text-small font-bold text-fg-3">{g.group}</p>
              <div className="grid grid-cols-2 gap-2">
                {g.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className="flex items-center gap-3 rounded-md border border-line p-3 font-semibold hover:bg-subtle"
                    >
                      <Icon className="size-5 shrink-0 text-ink" aria-hidden />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-md bg-subtle px-3 py-2">
            <span className="text-small font-semibold">Theme</span>
            <ThemeToggle />
          </div>
        </div>
      </Dialog>
    </>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-[4.5rem] max-w-xl grid-cols-5">
        {primaryNav.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-caption font-bold transition-colors",
                  active ? "text-ink" : "text-fg-3 hover:text-fg",
                )}
              >
                <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", active && "bg-ink-soft")}>
                  <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children, rail }: { children: ReactNode; rail?: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div className="mx-auto flex w-full max-w-[1180px] flex-1 gap-8 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          <main id="main" className="min-w-0 flex-1">
            {children}
          </main>
          {rail ? <aside className="hidden w-[330px] shrink-0 xl:block">{rail}</aside> : null}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

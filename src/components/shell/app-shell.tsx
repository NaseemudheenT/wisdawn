"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Bell, Feather, Flame, Highlighter, LayoutGrid, MoreHorizontal, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { isActive, primaryNav, secondaryNav, sidebarNav } from "@/lib/nav";
import { learner } from "@/data/learner";
import { Logo } from "@/components/brand/logo";
import { Dialog } from "@/components/ui/overlays";
import { Crown, PersonAvatar } from "@/components/art/objects";
import { ThemeToggle } from "./preview";

export function StatPills({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Link href="/profile/stats" className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-display text-small font-[700] text-flame hover:bg-flame-soft tabular" aria-label={`${learner.streak}-day streak`}>
        <Flame className="size-[18px]" fill="currentColor" aria-hidden />
        {learner.streak}
      </Link>
      <Link href="/leagues" className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-display text-small font-[700] text-gold hover:bg-hl-soft tabular" aria-label={`${learner.xpToday} XP today`}>
        <Highlighter className="size-[18px]" aria-hidden />
        {learner.xpToday}
      </Link>
      <Link href="/rewards" className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-display text-small font-[700] text-quill hover:bg-quill-soft tabular" aria-label={`${learner.quills} quills`}>
        <Feather className="size-[18px]" aria-hidden />
        {learner.quills}
      </Link>
    </div>
  );
}

function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Everything in Englora" size="lg">
      <div className="space-y-5 pb-2">
        {secondaryNav.map((g) => (
          <div key={g.group}>
            <p className="mb-2 text-small font-bold text-fg-3">{g.group}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {g.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} onClick={onClose} className="flex items-center gap-3 rounded-md border border-line bg-subtle p-3 font-semibold hover:border-line-strong">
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
  );
}

function Sidebar({ onMore }: { onMore: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-[252px] shrink-0 flex-col border-r border-line bg-[rgb(10_11_40/0.55)] px-4 py-6 backdrop-blur-xl lg:flex light:bg-surface">
      <Link href="/home" className="mb-8 self-start rounded-md px-2" aria-label="Englora home">
        <Logo size={30} />
      </Link>
      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto scrollbar-none">
        {sidebarNav.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 shrink-0 items-center gap-3.5 rounded-md px-3.5 text-body font-semibold transition-all",
                active ? "bg-brand glow text-white" : "text-fg-2 hover:bg-subtle hover:text-fg",
              )}
            >
              <Icon className="size-[20px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
              {item.label}
            </Link>
          );
        })}
        <button type="button" onClick={onMore} className="flex h-11 shrink-0 items-center gap-3.5 rounded-md px-3.5 text-body font-semibold text-fg-2 hover:bg-subtle hover:text-fg">
          <MoreHorizontal className="size-[20px]" aria-hidden />
          More
        </button>
      </nav>
      <Link href="/settings/subscription" className="relative mt-4 overflow-hidden rounded-lg border border-line-strong p-4 [background:linear-gradient(150deg,rgb(124_77_255/0.35),rgb(40_50_160/0.25))]">
        <Crown size={44} className="absolute -right-1 -top-1 rotate-12 animate-float" />
        <p className="text-small text-fg-2">Upgrade to</p>
        <p className="font-display text-h3 font-[700] text-gold">Premium</p>
        <p className="mt-1 text-caption text-fg-2">More AI practice and offline lessons</p>
      </Link>
    </aside>
  );
}

function TopBar({ onMore }: { onMore: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[rgb(7_9_32/0.7)] backdrop-blur-xl light:bg-canvas/90">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-10">
        <Link href="/home" className="rounded-md lg:hidden" aria-label="Englora home">
          <Logo size={26} wordmark={false} />
        </Link>
        <form
          role="search"
          className="relative hidden max-w-md flex-1 md:block"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/dictionary${q ? `?q=${encodeURIComponent(q)}` : ""}`);
          }}
        >
          <label htmlFor="global-search" className="sr-only">
            Search words, lessons and rules
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-fg-3" aria-hidden />
          <input
            id="global-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search anything…"
            className="h-11 w-full rounded-full border border-line bg-subtle pl-11 pr-4 text-small text-fg placeholder:text-fg-3 focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/20"
          />
        </form>
        <StatPills className="ml-auto" />
        <Link href="/notifications" className="relative grid size-10 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg" aria-label="Notifications, 2 unread">
          <Bell className="size-5" aria-hidden />
          <span className="absolute right-2 top-2 size-2.5 rounded-full bg-bad-strong ring-2 ring-canvas" />
        </Link>
        <Link href="/profile" className="hidden rounded-full sm:block" aria-label="Your profile">
          <PersonAvatar look={learner.look} name={learner.name} size={40} ring />
        </Link>
        <button type="button" onClick={onMore} className="grid size-10 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg lg:hidden" aria-label="More destinations" aria-haspopup="dialog">
          <LayoutGrid className="size-5" aria-hidden />
        </button>
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[rgb(9_10_36/0.82)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden light:bg-surface">
      <ul className="mx-auto grid h-[4.5rem] max-w-xl grid-cols-5 px-2">
        {primaryNav.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-full flex-col items-center justify-center gap-1 text-caption font-semibold transition-colors", active ? "text-fg" : "text-fg-3 hover:text-fg")}
              >
                <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-all", active && "bg-brand glow text-white")}>
                  <Icon className="size-[21px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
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

export function AppShell({ children }: { children: ReactNode; rail?: ReactNode }) {
  const [more, setMore] = useState(false);
  return (
    <div className="flex min-h-dvh">
      <Sidebar onMore={() => setMore(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMore={() => setMore(true)} />
        <main id="main" className="mx-auto w-full max-w-[1240px] flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-8">
          {children}
        </main>
      </div>
      <BottomNav />
      <MoreSheet open={more} onClose={() => setMore(false)} />
    </div>
  );
}

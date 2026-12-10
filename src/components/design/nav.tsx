"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shell/preview";

const tabs = [
  { href: "/design", label: "Foundations" },
  { href: "/design/components", label: "Components" },
  { href: "/design/screens", label: "Screens" },
];

export function DesignNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:px-8">
        <Link href="/" className="rounded-md">
          <Logo size={28} />
        </Link>
        <span className="hidden text-small font-bold text-fg-3 sm:inline">Design system</span>
        <nav aria-label="Design system" className="ml-auto flex gap-1">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={pathname === t.href ? "page" : undefined}
              className={cn(
                "h-9 rounded-full px-3 text-small font-bold leading-9 transition-colors",
                pathname === t.href ? "bg-brand text-on-ink" : "text-fg-2 hover:bg-subtle hover:text-fg",
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

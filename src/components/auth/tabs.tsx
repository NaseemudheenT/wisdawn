"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

/** Sign in / Sign up switch shown on the two main auth screens. */
export function AuthTabs() {
  const pathname = usePathname();
  if (pathname !== "/login" && pathname !== "/signup") return null;
  return (
    <nav aria-label="Account" className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-subtle p-1">
      {[
        { href: "/login", label: "Sign in" },
        { href: "/signup", label: "Sign up" },
      ].map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={pathname === t.href ? "page" : undefined}
          className={cn("grid h-10 place-items-center rounded-full text-small font-bold transition-all", pathname === t.href ? "bg-brand glow text-white" : "text-fg-2 hover:text-fg")}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

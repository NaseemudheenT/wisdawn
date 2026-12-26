"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { ensureAccounts } from "@/lib/accounts";
import { readLearner } from "@/lib/learner-store";

/**
 * The Start button on the Wisdawn intro page. A new device goes straight to setup (the account and its ID are
 * made at the end of setup); a device that already has its Wisdawn account goes to sign in.
 */
export function StartButton({ children, className, iconRight }: { children: ReactNode; className?: string; iconRight?: ReactNode }) {
  const [href, setHref] = useState("/setup");
  useEffect(() => {
    const t = window.setTimeout(() => {
      const has = Boolean(readLearner()?.profile) || ensureAccounts().some((a) => a.name.trim() && !/^learner$/i.test(a.name.trim()));
      setHref(has ? "/login" : "/setup");
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <ButtonLink href={href} size="lg" block iconRight={iconRight} className={className}>
      {children}
    </ButtonLink>
  );
}

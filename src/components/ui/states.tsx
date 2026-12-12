import type { ReactNode } from "react";
import { Lock, RotateCw, SearchX, WifiOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { ButtonLink } from "./button";

/**
 * Every screen has five states: default, loading, empty, error and locked.
 * These are the shared building blocks; ScreenState decides which to show.
 */

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-lg border border-dashed border-line-strong px-6 py-14 text-center", className)}>
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-hl-soft text-fg [&_svg]:size-6">
        {icon ?? <SearchX aria-hidden />}
      </span>
      <h2 className="font-display text-h3 font-[700]">{title}</h2>
      <p className="mt-1.5 max-w-[46ch] text-fg-2">{body}</p>
      {action ? (
        <ButtonLink href={action.href} className="mt-6">
          {action.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "This page didn't load",
  body = "Check your connection, then try again. Your progress is saved on this device until you're back online.",
  offline,
  retryHref,
  className,
}: {
  title?: string;
  body?: string;
  offline?: boolean;
  retryHref?: string;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center rounded-lg border border-bad/30 bg-bad-soft/50 px-6 py-14 text-center", className)}>
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-bad-soft text-bad [&_svg]:size-6">
        {offline ? <WifiOff aria-hidden /> : <RotateCw aria-hidden />}
      </span>
      <h2 className="font-display text-h3 font-[700]">{title}</h2>
      <p className="mt-1.5 max-w-[46ch] text-fg-2">{body}</p>
      <ButtonLink href={retryHref ?? "?"} variant="secondary" className="mt-6" icon={<RotateCw aria-hidden />}>
        Try again
      </ButtonLink>
    </div>
  );
}

export function LockedState({
  title,
  body,
  requirement,
  action,
  className,
}: {
  title: string;
  body: string;
  requirement?: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-lg border border-line bg-subtle/60 px-6 py-14 text-center", className)}>
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-muted text-fg-2 [&_svg]:size-6">
        <Lock aria-hidden />
      </span>
      <h2 className="font-display text-h3 font-[700]">{title}</h2>
      <p className="mt-1.5 max-w-[46ch] text-fg-2">{body}</p>
      {requirement ? (
        <p className="mt-4 rounded-full bg-surface px-4 py-2 text-small font-semibold text-fg-2 ring-1 ring-line">{requirement}</p>
      ) : null}
      {action ? (
        <ButtonLink href={action.href} className="mt-6">
          {action.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}

/* Skeletons ------------------------------------------------------------------ */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

export type SkeletonLayout = "list" | "grid" | "dashboard" | "detail" | "form" | "table";

export function SkeletonScreen({ layout }: { layout: SkeletonLayout }) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-4">
      <span className="sr-only">Loading…</span>
      {layout === "dashboard" ? (
        <>
          <Skeleton className="h-40 rounded-lg" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-24 rounded-lg" />
            <Skeleton className="h-24 rounded-lg" />
            <Skeleton className="h-24 rounded-lg" />
          </div>
          <Skeleton className="h-56 rounded-lg" />
        </>
      ) : null}
      {layout === "list"
        ? Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="size-12 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))
        : null}
      {layout === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      ) : null}
      {layout === "detail" ? (
        <>
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
          <Skeleton className="mt-4 h-48 rounded-lg" />
        </>
      ) : null}
      {layout === "form" ? (
        <div className="mx-auto w-full max-w-md space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-12 rounded-md" />
          <Skeleton className="h-12 rounded-md" />
          <Skeleton className="h-12 rounded-full" />
        </div>
      ) : null}
      {layout === "table" ? (
        <div className="space-y-2">
          <Skeleton className="h-10 rounded-md" />
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-md" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

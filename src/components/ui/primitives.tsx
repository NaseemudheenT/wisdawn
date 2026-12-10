import Link from "next/link";
import type { ComponentProps, CSSProperties, HTMLAttributes, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { levelColor, skillMeta } from "@/data/curriculum";
import type { LevelId, Skill } from "@/data/types";

/* Card ----------------------------------------------------------------- */

export function Card({
  className,
  as: Tag = "section",
  interactive,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "article" | "li"; interactive?: boolean }) {
  return (
    <Tag
      className={cn(
        "rounded-lg border border-line bg-surface",
        interactive && "transition-colors hover:border-line-strong",
        className,
      )}
      {...rest}
    />
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
  level = 2,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <H className="font-display text-h3 font-[650]">{title}</H>
        {description ? <p className="mt-1 text-small text-fg-2">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* Page header and sections ------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
  back,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
  className?: string;
}) {
  return (
    <header className={cn("mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        {back ? (
          <Link
            href={back.href}
            className="mb-3 inline-flex items-center gap-1 rounded-full text-small font-semibold text-fg-2 hover:text-fg"
          >
            <ChevronRight className="size-4 rotate-180" aria-hidden />
            {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-h1 font-[700] sm:text-display">{title}</h1>
        {description ? <p className="mt-2 max-w-[62ch] text-lead text-fg-2">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function SectionTitle({
  children,
  action,
  className,
  id,
}: {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 id={id} className="font-display text-h3 font-[650]">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function TextLink({ className, children, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex items-center gap-0.5 rounded-sm text-small font-bold text-ink underline-offset-4 hover:underline",
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}

/* Badges ------------------------------------------------------------------ */

export type Tone = "neutral" | "ink" | "ok" | "bad" | "warn" | "info" | "hl" | "flame" | "quill";

const tones: Record<Tone, string> = {
  neutral: "bg-subtle text-fg-2",
  ink: "bg-ink-soft text-ink-soft-fg",
  ok: "bg-ok-soft text-ok",
  bad: "bg-bad-soft text-bad",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
  hl: "bg-hl text-on-hl",
  flame: "bg-flame-soft text-flame",
  quill: "bg-quill-soft text-quill",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  icon,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-caption font-bold",
        "[&_svg]:size-3.5",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function LevelBadge({ level, code, className }: { level: LevelId; code?: string; className?: string }) {
  const label = code ?? (level === "pre-a1" ? "Pre-A1" : level.toUpperCase());
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2 text-caption font-bold tabular",
        className,
      )}
      style={{ color: levelColor[level], borderColor: `color-mix(in oklab, ${levelColor[level]} 45%, transparent)` } as CSSProperties}
    >
      {label}
    </span>
  );
}

export function levelIdFromCode(code: string): LevelId {
  const c = code.toLowerCase();
  if (c.startsWith("pre")) return "pre-a1";
  return (c.slice(0, 2) as LevelId) ?? "a1";
}

export function SkillTag({ skill, className }: { skill: Skill; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-caption font-semibold text-fg-2", className)}>
      <span className="size-2 rounded-full" style={{ background: skillMeta[skill].color }} aria-hidden />
      {skillMeta[skill].label}
    </span>
  );
}

/* Progress ----------------------------------------------------------------- */

const barTones = {
  ink: "bg-ink",
  ok: "bg-ok-strong",
  hl: "bg-hl-strong",
  flame: "bg-flame",
  quill: "bg-quill",
} as const;

export function ProgressBar({
  value,
  max = 100,
  tone = "ink",
  size = "md",
  label,
  className,
  color,
}: {
  value: number;
  max?: number;
  tone?: keyof typeof barTones;
  size?: "sm" | "md" | "lg";
  label: string;
  className?: string;
  color?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const h = size === "sm" ? "h-1.5" : size === "lg" ? "h-3.5" : "h-2.5";
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("w-full overflow-hidden rounded-full bg-muted", h, className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500 ease-[var(--ease-standard)]", !color && barTones[tone])}
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  max = 100,
  size = 56,
  stroke = 6,
  label,
  color = "var(--ink)",
  children,
  className,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  label: string;
  color?: string;
  children?: ReactNode;
  className?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 600ms var(--ease-standard)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/* Avatar --------------------------------------------------------------------- */

export const avatarHues = ["#2f62e0", "#0f9483", "#c93b80", "#d0620f", "#6a3cc9", "#3b8a29", "#1683c9", "#a17400"];

export function Avatar({
  initials,
  name,
  size = 40,
  className,
  ring,
  color,
}: {
  initials: string;
  name: string;
  size?: number;
  className?: string;
  ring?: boolean;
  color?: string;
}) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const bg = color ?? avatarHues[h % avatarHues.length];
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-display font-bold text-white",
        ring && "ring-2 ring-hl ring-offset-2 ring-offset-surface",
        className,
      )}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

/* Stat tile ----------------------------------------------------------------- */

export function Stat({
  icon,
  value,
  label,
  className,
  tone = "neutral",
}: {
  icon?: ReactNode;
  value: ReactNode;
  label: ReactNode;
  className?: string;
  tone?: Tone;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {icon ? (
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-md [&_svg]:size-5", tones[tone])}>{icon}</span>
      ) : null}
      <div className="min-w-0">
        <div className="font-display text-h3 font-[700] leading-tight tabular">{value}</div>
        <div className="text-small text-fg-2">{label}</div>
      </div>
    </div>
  );
}

/* List row ------------------------------------------------------------------- */

export function RowLink({
  href,
  icon,
  title,
  description,
  meta,
  className,
}: {
  href: string;
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-md px-3 py-3 transition-colors hover:bg-subtle",
        className,
      )}
    >
      {icon}
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{title}</div>
        {description ? <div className="truncate text-small text-fg-2">{description}</div> : null}
      </div>
      {meta}
      <ChevronRight className="size-5 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-line", className)} />;
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-xs border border-line-strong bg-surface px-1.5 text-caption font-bold text-fg-2">
      {children}
    </kbd>
  );
}

/* Highlighted word: the core teaching mark ----------------------------------- */

export function Mark({ children, animate }: { children: ReactNode; animate?: boolean }) {
  return <mark className={cn("hl-mark", animate && "hl-mark-animate")}>{children}</mark>;
}

/** Highlight every occurrence of `mark` inside `text`. */
export function MarkedWord({ text, mark }: { text: string; mark?: string }) {
  if (!mark) return <>{text}</>;
  const i = text.indexOf(mark);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <Mark>{mark}</Mark>
      {text.slice(i + mark.length)}
    </>
  );
}

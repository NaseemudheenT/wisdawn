import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Buttons are pills. Containers are rounded rectangles. Lesson tiles are
 * squircles. Keeping shapes distinct tells people what can be pressed.
 */
export type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "highlight" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-ink glow hover:brightness-110 active:brightness-95",
  secondary: "bg-surface text-fg border border-line-strong hover:bg-subtle hover:border-fg-3",
  soft: "bg-ink-soft text-ink-soft-fg hover:bg-ink-soft/70",
  ghost: "text-fg-2 hover:bg-subtle hover:text-fg",
  highlight: "bg-hl text-on-hl hover:bg-hl-strong",
  danger: "bg-bad-strong text-white hover:brightness-95 dark:text-canvas",
  success: "bg-ok-strong text-white hover:brightness-95 dark:text-canvas",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-small gap-1.5",
  md: "h-11 px-5 text-body gap-2",
  lg: "h-13 px-7 text-lead gap-2.5",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  block,
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold tracking-[0.005em]",
    "transition-[background-color,border-color,color,transform,filter] duration-150 ease-[var(--ease-standard)]",
    "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45",
    "[&_svg]:size-[1.15em] [&_svg]:shrink-0",
    variants[variant],
    sizes[size],
    block && "w-full",
    className,
  );
}

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
};

export function Button({
  variant,
  size,
  block,
  icon,
  iconRight,
  loading,
  className,
  children,
  type = "button",
  disabled,
  ...rest
}: Common & ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, block, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : icon}
      {children}
      {iconRight}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  iconRight,
  className,
  children,
  ...rest
}: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonStyles({ variant, size, block, className })} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}

export function IconButton({
  label,
  className,
  children,
  variant = "ghost",
  size = "md",
  ...rest
}: { label: string; variant?: ButtonVariant; size?: ButtonSize } & ComponentProps<"button">) {
  const dim = size === "sm" ? "size-9" : size === "lg" ? "size-13" : "size-11";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(buttonStyles({ variant, size }), "px-0", dim, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

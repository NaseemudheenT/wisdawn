"use client";

import { cloneElement, isValidElement, useId, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

/* Field wrapper: label, hint, error wired up for screen readers. */
export function Field({
  label,
  hint,
  error,
  children,
  className,
  id,
  optional,
}: {
  label: string;
  hint?: string;
  error?: string;
  /** A render function, or a single input element (usable from server components). */
  children:
    | ((props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode)
    | ReactElement<Record<string, unknown>>;
  className?: string;
  id?: string;
  optional?: boolean;
}) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="text-small font-bold text-fg">
        {label}
        {optional ? <span className="font-normal text-fg-3"> (optional)</span> : null}
      </label>
      {typeof children === "function"
        ? children({ id: fieldId, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })
        : isValidElement(children)
          ? cloneElement(children, { id: fieldId, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })
          : null}
      {hint && !error ? (
        <p id={hintId} className="text-small text-fg-3">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-small font-semibold text-bad">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputBase =
  "w-full rounded-md border border-line-strong bg-surface px-4 text-body text-fg placeholder:text-fg-3 " +
  "transition-[border-color,box-shadow] duration-150 hover:border-fg-3 " +
  "focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/15 " +
  "aria-[invalid=true]:border-bad aria-[invalid=true]:focus:ring-bad/15 disabled:opacity-50";

export function Input({ className, icon, ...rest }: ComponentProps<"input"> & { icon?: ReactNode }) {
  if (icon) {
    return (
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-3 [&_svg]:size-5">{icon}</span>
        <input className={cn(inputBase, "h-12 pl-11", className)} {...rest} />
      </div>
    );
  }
  return <input className={cn(inputBase, "h-12", className)} {...rest} />;
}

export function PasswordInput(props: ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={shown ? "text" : "password"} className={cn(inputBase, "h-12 pr-12", props.className)} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-fg"
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
      >
        {shown ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
}

export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputBase, "min-h-28 resize-y py-3 leading-relaxed", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        inputBase,
        "h-12 appearance-none bg-[length:20px] bg-[right_14px_center] bg-no-repeat pr-11",
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235f6790' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
}

export function Checkbox({
  label,
  description,
  className,
  ...rest
}: Omit<ComponentProps<"input">, "type"> & { label: ReactNode; description?: ReactNode }) {
  return (
    <label className={cn("group flex cursor-pointer items-start gap-3", className)}>
      <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
        <input
          type="checkbox"
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-xs border-2 border-line-strong bg-surface transition-colors checked:border-ink checked:bg-brand focus-visible:outline-3 focus-visible:outline-ink focus-visible:outline-offset-2"
          {...rest}
        />
        <Check className="pointer-events-none relative size-3.5 text-on-ink opacity-0 peer-checked:opacity-100" strokeWidth={3.5} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-fg">{label}</span>
        {description ? <span className="block text-small text-fg-2">{description}</span> : null}
      </span>
    </label>
  );
}

export function Switch({
  checked,
  defaultChecked,
  onChange,
  label,
  description,
  className,
  disabled,
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (value: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const [inner, setInner] = useState(defaultChecked ?? false);
  const on = checked ?? inner;
  const id = useId();
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer font-semibold text-fg">
          {label}
        </label>
        {description ? <p className="text-small text-fg-2">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        disabled={disabled}
        onClick={() => {
          const next = !on;
          setInner(next);
          onChange?.(next);
        }}
        className={cn(
          "glass-switch relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60",
          on ? "bg-brand" : "bg-muted ring-1 ring-inset ring-line-strong",
        )}
      >
        <span
          className={cn(
            "glass-knob absolute left-0 top-1 size-5 rounded-full bg-white shadow-hair transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
            on ? "translate-x-6" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}

/** Large selectable card used in onboarding and settings. Radio or checkbox semantics. */
export function ChoiceCard({
  selected,
  onSelect,
  title,
  description,
  icon,
  multiple,
  className,
  trailing,
}: {
  selected: boolean;
  onSelect: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  multiple?: boolean;
  className?: string;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-4 rounded-md border-2 bg-surface p-4 text-left transition-[border-color,background-color] duration-150",
        selected ? "border-ink bg-ink-soft/60" : "border-line hover:border-line-strong",
        className,
      )}
    >
      {icon ? (
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-sm [&_svg]:size-5",
            selected ? "bg-brand text-on-ink" : "bg-subtle text-fg-2",
          )}
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-fg">{title}</span>
        {description ? <span className="mt-0.5 block text-small text-fg-2">{description}</span> : null}
      </span>
      {trailing}
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center border-2 transition-colors",
          multiple ? "rounded-xs" : "rounded-full",
          selected ? "border-ink bg-brand text-on-ink" : "border-line-strong",
        )}
        aria-hidden
      >
        {selected ? <Check className="size-3.5" strokeWidth={3.5} /> : null}
      </span>
    </button>
  );
}

/** Segmented control for 2–5 mutually exclusive views. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-full bg-subtle p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 rounded-full px-4 text-small font-bold transition-colors",
            value === o.value ? "bg-surface text-fg shadow-hair" : "text-fg-2 hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Tabs with proper tablist semantics and arrow-key support. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: { value: T; label: ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("flex gap-1 overflow-x-auto border-b border-line scrollbar-none", className)}
      onKeyDown={(e) => {
        const i = tabs.findIndex((t) => t.value === value);
        if (e.key === "ArrowRight") onChange(tabs[(i + 1) % tabs.length].value);
        if (e.key === "ArrowLeft") onChange(tabs[(i - 1 + tabs.length) % tabs.length].value);
      }}
    >
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.value)}
            className={cn(
              "relative -mb-px flex h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-small font-bold transition-colors",
              active ? "border-ink text-fg" : "border-transparent text-fg-2 hover:text-fg",
            )}
          >
            {t.label}
            {typeof t.count === "number" ? (
              <span className={cn("rounded-full px-1.5 text-caption tabular", active ? "bg-brand text-on-ink" : "bg-subtle")}>
                {t.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { GlassIcon } from "@/components/ui/glyph";

/**
 * Dialog built on the native <dialog> element: focus is trapped, Escape
 * closes it, and the page behind is inert. On phones it becomes a bottom sheet.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  sheetOnMobile = true,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  sheetOnMobile?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="dialog-title"
      className={cn(
        "m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-visible bg-transparent p-0 text-fg backdrop:bg-overlay",
        size === "sm" && "max-w-sm",
        size === "md" && "max-w-lg",
        size === "lg" && "max-w-2xl",
        sheetOnMobile && "max-sm:mb-0 max-sm:w-full max-sm:max-w-none",
      )}
    >
      <div
        className={cn(
          "flex max-h-[90dvh] flex-col overflow-hidden rounded-xl border border-line-strong bg-elevated shadow-modal animate-rise",
          sheetOnMobile && "max-sm:rounded-b-none",
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-6">
          <div>
            <h2 id="dialog-title" className="font-display text-h2 font-[700]">
              {title}
            </h2>
            {description ? <p className="mt-1 text-fg-2">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-fg-2 hover:bg-subtle hover:text-fg"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children ? <div className="overflow-y-auto px-6 py-3">{children}</div> : null}
        {footer ? (
          <div className="flex flex-col-reverse gap-2 border-t border-line px-6 py-4 sm:flex-row sm:justify-end">{footer}</div>
        ) : null}
      </div>
    </dialog>
  );
}

/* Toasts ------------------------------------------------------------------ */

type ToastTone = "ok" | "info" | "warn";
type ToastItem = { id: number; title: string; body?: string; tone: ToastTone; action?: { label: string; run: () => void } };

const ToastContext = createContext<{ toast: (t: Omit<ToastItem, "id">) => void }>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const toast = useCallback((t: Omit<ToastItem, "id">) => {
    seq.current += 1;
    const id = seq.current;
    setItems((list) => [...list.slice(-2), { ...t, id }]);
    window.setTimeout(() => setItems((list) => list.filter((x) => x.id !== id)), t.action ? 6500 : 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 top-[calc(64px+env(safe-area-inset-top))] z-[60] flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className="glass-banner pointer-events-auto flex w-full max-w-md items-center gap-3 p-3 pr-3.5 animate-[banner-drop_0.45s_cubic-bezier(0.2,0.9,0.25,1.15)_both]"
          >
            <GlassIcon icon={t.tone === "ok" ? CheckCircle2 : t.tone === "warn" ? TriangleAlert : Info} hue={t.tone === "ok" ? 150 : t.tone === "warn" ? 36 : 212} size={40} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate font-bold">{t.title}</span>
                <span className="shrink-0 text-caption font-semibold opacity-60">now</span>
              </p>
              {t.body ? <p className="line-clamp-2 text-small opacity-85">{t.body}</p> : null}
            </div>
            {t.action ? (
              <button
                type="button"
                className="-my-1 h-8 shrink-0 rounded-full bg-brand px-3.5 text-small font-bold text-white"
                onClick={() => {
                  t.action!.run();
                  setItems((list) => list.filter((x) => x.id !== t.id));
                }}
              >
                {t.action.label}
              </button>
            ) : null}
            <button
              type="button"
              className="-m-1 grid size-8 shrink-0 place-items-center rounded-full opacity-60 hover:bg-white/20 hover:opacity-100"
              aria-label="Dismiss"
              onClick={() => setItems((list) => list.filter((x) => x.id !== t.id))}
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Small inline popover-style tip, opened by click or focus. */
export function Tip({ label, children }: { label: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className="rounded-sm underline decoration-dotted decoration-2 underline-offset-4 hover:decoration-ink"
      >
        {label}
      </button>
      {open ? (
        <span
          role="tooltip"
          className="absolute left-1/2 top-full z-30 mt-2 w-60 -translate-x-1/2 rounded-md border border-line-strong bg-elevated p-3 text-small text-fg shadow-float animate-pop"
        >
          {children}
        </span>
      ) : null}
    </span>
  );
}

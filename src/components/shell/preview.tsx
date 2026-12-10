"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Eye, Moon, Sun, MonitorSmartphone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { designPreview } from "@/lib/brand";
import { THEME_KEY, type ThemeChoice } from "@/lib/theme";
import { EmptyState, ErrorState, LockedState, SkeletonScreen, type SkeletonLayout } from "@/components/ui/states";

/* Theme ------------------------------------------------------------------ */


function applyTheme(choice: ThemeChoice) {
  const dark =
    choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeChoice>("dark");
  useEffect(() => {
    try {
      const stored = (localStorage.getItem(THEME_KEY) as ThemeChoice) || "dark";
      // Reading a browser-only value after mount; this cannot happen during render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setThemeState(stored);
    } catch {}
  }, []);
  const setTheme = useCallback((t: ThemeChoice) => {
    setThemeState(t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
    applyTheme(t);
  }, []);
  return { theme, setTheme };
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const next: ThemeChoice = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const label = theme === "light" ? "Light theme" : theme === "dark" ? "Dark theme" : "Match device theme";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className={cn(
        "grid size-10 place-items-center rounded-full text-fg-2 transition-colors hover:bg-subtle hover:text-fg",
        className,
      )}
      aria-label={`${label}. Switch theme`}
      title={label}
    >
      {theme === "light" ? <Sun className="size-5" aria-hidden /> : theme === "dark" ? <Moon className="size-5" aria-hidden /> : <MonitorSmartphone className="size-5" aria-hidden />}
    </button>
  );
}

/* Screen-state preview ----------------------------------------------------------- */

export type PreviewState = "default" | "loading" | "empty" | "error" | "locked";
const STATES: PreviewState[] = ["default", "loading", "empty", "error", "locked"];

const PreviewContext = createContext<{ state: PreviewState; setState: (s: PreviewState) => void }>({
  state: "default",
  setState: () => {},
});

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<PreviewState>("default");

  useEffect(() => {
    const read = () => {
      const s = new URLSearchParams(window.location.search).get("state") as PreviewState | null;
      setStateRaw(s && STATES.includes(s) ? s : "default");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const setState = useCallback((s: PreviewState) => {
    setStateRaw(s);
    const url = new URL(window.location.href);
    if (s === "default") url.searchParams.delete("state");
    else url.searchParams.set("state", s);
    window.history.replaceState(null, "", url);
  }, []);

  return <PreviewContext.Provider value={{ state, setState }}>{children}</PreviewContext.Provider>;
}

export function usePreviewState() {
  return useContext(PreviewContext);
}

/**
 * Wrap a screen's main content. In design preview, reviewers can flip the
 * screen into each state from the floating bar. In production the real
 * data layer drives these same states (Phase 02).
 */
export function ScreenState({
  skeleton = "list",
  empty,
  error,
  locked,
  children,
}: {
  skeleton?: SkeletonLayout;
  empty?: { title: string; body: string; action?: { label: string; href: string }; icon?: ReactNode };
  error?: { title?: string; body?: string };
  locked?: { title: string; body: string; requirement?: string; action?: { label: string; href: string } };
  children: ReactNode;
}) {
  const { state } = usePreviewState();
  if (state === "loading") return <SkeletonScreen layout={skeleton} />;
  if (state === "empty" && empty) return <EmptyState {...empty} />;
  if (state === "error") return <ErrorState {...error} />;
  if (state === "locked" && locked) return <LockedState {...locked} />;
  return <>{children}</>;
}

export function PreviewBar() {
  const { state, setState } = usePreviewState();
  const [open, setOpen] = useState(false);
  if (!designPreview) return null;
  return (
    <div className="fixed bottom-[5.25rem] left-3 z-50 print:hidden lg:bottom-4 lg:left-auto lg:right-4">
      {open ? (
        <div className="w-64 rounded-md border border-line-strong bg-elevated p-3 shadow-float animate-pop">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-small font-bold">Design preview</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-8 place-items-center rounded-full text-fg-2 hover:bg-subtle"
              aria-label="Close design preview"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="mb-3 text-caption text-fg-2">
            Screens use sample data and nothing is saved yet. Show this screen as:
          </p>
          <div role="radiogroup" aria-label="Screen state" className="grid grid-cols-2 gap-1.5">
            {STATES.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={state === s}
                onClick={() => setState(s)}
                className={cn(
                  "h-9 rounded-full text-small font-bold capitalize transition-colors",
                  state === s ? "bg-brand text-on-ink" : "bg-subtle text-fg-2 hover:text-fg",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-9 items-center gap-2 rounded-full border border-line-strong bg-elevated/90 px-3.5 text-caption font-bold text-fg-2 shadow-float backdrop-blur hover:text-fg"
        >
          <Eye className="size-4" aria-hidden />
          Preview{state !== "default" ? `: ${state}` : ""}
        </button>
      )}
    </div>
  );
}

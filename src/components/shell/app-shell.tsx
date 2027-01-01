"use client";

import { useT } from "@/lib/i18n";
import type { ExtraKey, MessageKey } from "@/data/i18n";
import Link from "next/link";
import { useMembership } from "@/components/one/plan-button";
import { searchTarget } from "@/lib/smart-search";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type ReactNode, type RefObject } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  AudioLines,
  ChevronLeft,
  LayoutGrid,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { MENU_KEY, setPref, usePref } from "@/lib/prefs";
import { CreditIcon, StreakIcon, XpIcon } from "@/components/art/symbols";
import { cn } from "@/lib/cn";
import { myCourses, otherCourses } from "@/lib/my-courses";
import { FREE_COURSE_LIMIT, ROYAL_COURSE_LIMIT } from "@/lib/courses";
import { learnHref, switchCourse, useActiveCourse } from "@/lib/active-course";
import { isActive, primaryNav, secondaryNav, sidebarNav } from "@/lib/nav";
import { useUnreadTotal } from "@/lib/chat-recent";
import { openWis } from "@/components/wis/wis";
import { useIsOwner } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import {
  dailyXpGoal,
  liveStreak,
  missions,
  studiedToday,
  today,
} from "@/lib/progress";
import { Logo } from "@/components/brand/logo";
import { PendingConnectPrompt } from "@/components/account/pending-connect-prompt";
import { GlassLogo } from "@/components/brand/glass-logo";
import { Wordmark } from "@/components/art/brand";
import { Dialog } from "@/components/ui/overlays";
import { PersonAvatar } from "@/components/art/objects";
import { ProgressBar } from "@/components/ui/primitives";
import { ThemeToggle, useTheme } from "./preview";
import { ControlCenter } from "./control-center";
import { DynamicIsland } from "./dynamic-island";
import { CourseIcon, GlassIcon } from "@/components/ui/glyph";

export function StatPills({ className }: { className?: string }) {
  const s = useLearner();
  const streak = s ? liveStreak(s) : 0;
  const lit = s ? studiedToday(s) : false;
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Link
        href="/profile/stats"
        className={cn(
          "flex h-10 items-center gap-1.5 rounded-full px-3 font-display text-body font-[700] tabular transition-colors hover:bg-flame-soft",
          lit ? "text-flame" : "text-fg-3",
        )}
        aria-label={`${streak}-day streak`}
        title="Day streak"
      >
        <StreakIcon lit={lit} />
        {streak}
      </Link>
      <Link
        href="/rewards"
        className="flex h-10 items-center gap-1.5 rounded-full px-3 font-display text-body font-[700] text-[#9a5c00] tabular transition-colors hover:bg-hl-soft dark:text-[#ffd25e]"
        aria-label={`${s?.quills ?? 0} credits`}
        title="Wisdawn credits"
      >
        <CreditIcon />
        {s?.quills ?? 0}
      </Link>
      <Link
        href="/leagues"
        className="hidden h-10 items-center gap-1.5 rounded-full px-3 font-display text-body font-[700] text-[#9a5c00] tabular transition-colors hover:bg-hl-soft sm:flex dark:text-[#ffd25e]"
        aria-label={`${s?.xp ?? 0} total XP`}
        title="Total XP"
      >
        <XpIcon />
        {s?.xp ?? 0}
      </Link>
    </div>
  );
}

const NAV_KEYS: Record<string, MessageKey | ExtraKey> = {
  "/home": "nav.home",
  "/campus": "nav.campus",
  "/learn": "nav.learn",
  "/practice": "nav.practice",
  "/speak": "nav.speak",
  "/profile": "nav.profile",
  "/books": "nav.library",
  "/tools": "nav.tools",
  "/courses": "nav.subjects",
  "/classes": "nav.classes",
  "/reels": "nav.reels",
};
/** A menu label in the learner's language (falls back to the English label). */
function useNavLabel() {
  const t = useT();
  return (href: string, label: string) => (NAV_KEYS[href] ? t(NAV_KEYS[href]) : label);
}

/** Wisdawn grows course by course: English first, then more languages, chess and coding. */
/**
 * The course switcher in the menu panel. `mini` is the slim menu: a round flag button whose list opens to the
 * side. Choosing a course switches the whole app to it (with the course-change transition).
 */
function CourseSwitcher({ mini = false, below = false, onPick }: { mini?: boolean; below?: boolean; onPick?: () => void }) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const current = useActiveCourse();
  const learner = useLearner();
  const mine = myCourses(learner?.profile);
  const member = useMembership();
  const others = otherCourses(learner?.profile);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className={cn("relative", mini ? "mb-3 flex justify-center" : "mb-5")}>
      {mini ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Course: ${current.name}. Change course`}
          title={`Course: ${current.name}`}
          className="dock-item grid size-11 place-items-center rounded-full border-2 border-line bg-subtle text-[20px] transition-transform hover:scale-105 active:scale-95"
        >
          <span className="mag-icon grid place-items-center" aria-hidden>
            <CourseIcon id={current.id} size={18} />
          </span>
        </button>
      ) : (
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Course: ${current.name}. Change course`}
        className="flex h-12 w-full items-center gap-3 rounded-xl border-2 border-line bg-subtle px-3 text-left transition-colors hover:border-line-strong"
      >
        <span className="grid place-items-center" aria-hidden>
          <CourseIcon id={current.id} size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-caption font-bold text-fg-3">Course</span>
          <span className="block truncate font-display font-[600] leading-tight">
            {current.name}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "size-4 text-fg-3 transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      )}
      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute z-50 animate-rise max-h-[min(72dvh,600px)] overflow-y-auto overscroll-contain rounded-xl border border-line-strong bg-elevated p-1.5 shadow-float [scrollbar-width:thin]",
            mini ? "left-[calc(100%+10px)] top-0 w-64" : below ? "inset-x-0 top-[calc(100%+6px)]" : "inset-x-0 top-[calc(100%+6px)]",
          )}
        >
          <p className="px-2.5 pb-1 pt-1.5 text-caption font-bold text-fg-3">My courses</p>
          {mine.map((c) => (
            <button
              key={c.id}
              type="button"
              role="menuitem"
              aria-current={c.id === current.id || undefined}
              onClick={() => {
                setOpen(false);
                onPick?.();
                if (c.id !== current.id) switchCourse(c.id);
              }}
              className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left", c.id === current.id ? "bg-ink-soft" : "hover:bg-subtle")}
            >
              <span className="grid place-items-center" aria-hidden>
                <CourseIcon id={c.id} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-tight">{c.name}</span>
                <span className="block text-caption font-semibold text-fg-2">{c.note}</span>
              </span>
              {c.id === current.id ? <Check className="size-4 text-ink" strokeWidth={3} aria-hidden /> : null}
            </button>
          ))}
          {others.length && mine.length >= (member ? ROYAL_COURSE_LIMIT : FREE_COURSE_LIMIT) ? (
            <p className="mt-1 border-t border-line px-2.5 pb-1.5 pt-2.5 text-caption font-semibold text-fg-2">
              {member ? (
                <>You&apos;re taking {ROYAL_COURSE_LIMIT} courses, the most at once with Wisdawn One.</>
              ) : (
                <>
                  You&apos;re taking {FREE_COURSE_LIMIT} courses, the most at once. <Link href="/one" className="font-bold text-ink underline">Wisdawn One</Link> allows {ROYAL_COURSE_LIMIT}.
                </>
              )}
            </p>
          ) : others.length ? (
            <>
              <button
                type="button"
                role="menuitem"
                aria-expanded={adding}
                onClick={() => setAdding((a) => !a)}
                className="mt-1 flex w-full items-center gap-3 rounded-lg border-t border-line px-2.5 pb-2 pt-2.5 text-left font-bold text-ink hover:bg-subtle"
              >
                <span className="grid size-7 place-items-center rounded-full bg-ink-soft text-lg leading-none" aria-hidden>
                  +
                </span>
                Add a course
              </button>
              {adding
                ? others.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                        setAdding(false);
                        onPick?.();
                        switchCourse(c.id);
                      }}
                      className="flex w-full animate-rise items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-subtle"
                    >
                      <span className="text-xl" aria-hidden>
                        <CourseIcon id={c.id} size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-tight">{c.name}</span>
                        <span className="block text-caption font-semibold text-fg-2">{c.note}</span>
                      </span>
                      <span className="text-caption font-bold text-ink">Add</span>
                    </button>
                  ))
                : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function GoalCard() {
  const s = useLearner();
  if (!s) return <div className="mt-4 h-[104px] rounded-lg bg-subtle" />;
  const goal = dailyXpGoal(s.profile);
  const xp = today(s).xp;
  const met = xp >= goal;
  return (
    <Link
      href="/quests"
      className="glass mt-3 block rounded-[18px] px-3.5 py-3 transition-colors hover:border-line-strong"
    >
      <p className="flex items-center justify-between text-small font-bold">
        Daily goal
        <span className={cn("tabular", met ? "text-ok" : "text-fg-2")}>
          {Math.min(xp, goal)}/{goal} XP
        </span>
      </p>
      <ProgressBar
        value={Math.min(xp, goal)}
        max={goal}
        className="mt-2.5"
        color={met ? "var(--ok-strong)" : "var(--hl-strong)"}
        label="Daily goal"
      />
      <p className="mt-2 text-caption font-semibold text-fg-2">
        {met
          ? "Goal reached. Great work today!"
          : xp > 0
            ? "Keep going, you're close."
            : "Do a lesson to start today."}
      </p>
    </Link>
  );
}

function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const owner = useIsOwner();
  const label = useNavLabel();
  // The left rail already contains the core destinations. Keep More focused on secondary tools,
  // account features and destinations that would otherwise be difficult to discover.
  const primaryHrefs = new Set(sidebarNav.map((item) => item.href));
  const groups = secondaryNav
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => (!item.ownerOnly || owner) && !primaryHrefs.has(item.href)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <Dialog open={open} onClose={onClose} title={t("more.title")} size="lg">
      <div className="space-y-5 pb-2">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-subtle/70 p-3">
          <div className="min-w-0">
            <p className="font-display text-h3 font-[700]">Explore Wisdawn</p>
            <p className="text-small text-fg-2">Your learning tools, spaces and account.</p>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand text-white">
            <LayoutGrid className="size-5" aria-hidden />
          </span>
        </div>
        <div className="lg:hidden">
          <CourseSwitcher below onPick={onClose} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {groups.map((group, gi) => (
            <section key={group.group} className="min-w-0 rounded-2xl border border-line bg-subtle/40 p-3">
              <h3
                className="menu-tile mb-2 px-1 text-small font-bold text-fg-3"
                style={{ "--i": gi * 4 } as CSSProperties}
              >
                {group.group}
              </h3>
              <div className="grid gap-1.5">
                {group.items.map((item, ii) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      style={{ "--i": gi * 4 + ii } as CSSProperties}
                      className="menu-tile group flex min-w-0 items-center gap-3 rounded-xl border border-transparent bg-elevated p-2.5 transition-[border-color,translate,box-shadow] hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_10px_24px_-16px_rgb(20_30_80/0.5)] active:scale-[0.99]"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink-soft transition-transform duration-300 group-hover:scale-105">
                        <GlassIcon icon={Icon} name={item.href} size={27} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-small font-bold">{label(item.href, item.label)}</span>
                        {item.description ? (
                          <span className="mt-0.5 block line-clamp-2 text-caption font-medium leading-snug text-fg-2">
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <ThemeRow />
      </div>
    </Dialog>
  );
}

/** In the More menu: the night switch only when the theme is set by hand. */
function ThemeRow() {
  const { theme } = useTheme();
  if (theme === "auto") return null;
  return (
    <div className="flex items-center justify-between rounded-md bg-subtle px-3 py-2">
      <span className="text-small font-semibold">Night mode</span>
      <ThemeToggle />
    </div>
  );
}

/** The white pill that glides behind the current page in a menu panel. */
function useDockIndicator(key: string) {
  const nav = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = nav.current;
    const pill = marker.current;
    if (!box || !pill) return;
    const place = () => {
      const current = box.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.width = `${current.offsetWidth}px`;
      pill.style.height = `${current.offsetHeight}px`;
      pill.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
      pill.style.opacity = "1";
      // Jump into place the first time, glide after that.
      requestAnimationFrame(() => (pill.dataset.ready = "true"));
    };
    const ro = new ResizeObserver(place);
    ro.observe(box);
    box.querySelectorAll("a").forEach((a) => ro.observe(a));
    place();
    return () => ro.disconnect();
  }, [key]);
  return { nav, marker };
}

/**
 * The macOS dock effect: icons near the pointer grow (a smooth cosine bump) and their neighbours slide apart, so the
 * icon under the pointer stays where it is. Pointer devices only; off with Reduce motion or Calm motion.
 */
function useMagnify(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const box = ref.current;
    if (!box || !enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = () => document.documentElement.classList.contains("calm-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;
    let frame = 0;
    let y = 0;
    let inside = false;
    const MAX = 0.52;
    const RANGE = 116;
    const apply = () => {
      frame = 0;
      const items = Array.from(box.querySelectorAll<HTMLElement>("[data-mag]"));
      const on = inside && !calm();
      const grow = items.map((el) => {
        const tile = el.querySelector<HTMLElement>(".mag-icon");
        const size = tile?.offsetWidth ?? 36;
        const c = el.offsetTop + el.offsetHeight / 2;
        const k = on ? Math.cos((Math.min(Math.abs(y - c) / RANGE, 1) * Math.PI) / 2) : 0;
        const sc = 1 + MAX * k;
        return { el, tile, sc, extra: (sc - 1) * size, top: el.offsetTop, h: el.offsetHeight };
      });
      // How much extra room sits above the pointer: that part slides up, the rest slides down.
      const above = grow.reduce((sum, g) => sum + g.extra * Math.min(1, Math.max(0, (y - g.top) / g.h)), 0);
      let before = 0;
      for (const g of grow) {
        const shift = on ? before + g.extra / 2 - above : 0;
        g.el.style.transform = shift ? `translateY(${shift.toFixed(1)}px)` : "";
        g.el.style.setProperty("--mag-x", `${(g.extra * 0.95).toFixed(1)}px`);
        if (g.tile) g.tile.style.transform = g.sc > 1.001 ? `scale(${g.sc.toFixed(3)})` : "";
        before += g.extra;
      }
    };
    const move = (e: PointerEvent) => {
      y = e.clientY - box.getBoundingClientRect().top;
      inside = true;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const leave = () => {
      inside = false;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, [ref, enabled]);
}

/** A little hop when an icon is opened, like an app launching from the dock. */
function bounce(e: { currentTarget: HTMLElement }) {
  const el = e.currentTarget;
  el.classList.remove("dock-hop");
  void el.offsetWidth;
  el.classList.add("dock-hop");
  window.setTimeout(() => el.classList.remove("dock-hop"), 800);
}

/**
 * The side panel, floating in the middle of the left edge. By default a slim glass rail of icons (labels pop up as tips). Rest the pointer
 * on it and the full panel glides out over the page; move away and it slides back. The pin button
 * keeps the full panel open, and the page makes room for it.
 */
function Sidebar({ onMore }: { onMore: () => void }) {
  const pathname = usePathname();
  const open = usePref(MENU_KEY);
  // The side menu always stays; only the top panel folds away while you scroll down to read.
  const full = open;
  const { nav, marker } = useDockIndicator(`${pathname}|${full}`);
  const label = useNavLabel();
  const course = useActiveCourse();
  const unreadTotal = useUnreadTotal();
  useMagnify(nav, !full);
  const item =
    "dock-item flex h-10 shrink-0 items-center gap-3 whitespace-nowrap text-body font-semibold transition-colors";
  return (
    <div
      className={cn(
        "ml-3 hidden shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.24,0.89,0.26,1)] lg:block",
        open ? "w-[208px]" : "w-[68px]",
      )}
    >
      <aside
        data-full={full}
        className={cn(
          "side-glass side-menu fixed left-3 top-1/2 z-50 flex max-h-[calc(100dvh-24px)] -translate-y-1/2 flex-col rounded-[28px] py-3.5 transition-[width,padding,box-shadow,translate,opacity] duration-300 ease-[cubic-bezier(0.24,0.89,0.26,1)]",
          full ? "w-[208px] overflow-x-clip px-3" : "w-[68px] px-2",
        )}
      >
        {/* Tap the Wisdawn icon to open the full menu, and again to make it slim. */}
        <button
          type="button"
          onClick={() => setPref(MENU_KEY, !open)}
          className={cn("mb-3 flex items-center gap-1 rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-ink/25", full ? "-ml-1 pr-2" : "justify-center")}
          aria-expanded={open}
          aria-label={open ? "Make the menu slim" : "Open the full menu"}
          title={open ? "Make the menu slim" : "Open the full menu"}
        >
          <GlassLogo tile={36} className="-m-[9px] size-[64px] shrink-0" />
          {full ? <Wordmark size={21} className="animate-[fade-in_0.25s_ease-out]" /> : null}
        </button>
        {full ? (
          <div className="animate-[fade-in_0.25s_ease-out]">
            <CourseSwitcher />
          </div>
        ) : (
          <CourseSwitcher mini />
        )}
        <nav
          ref={nav}
          aria-label="Main"
          className={cn(
            "relative mt-1 flex min-h-0 flex-col gap-0.5 scrollbar-none",
            full ? "overflow-y-auto" : "overflow-visible",
          )}
        >
          <span ref={marker} className="dock-indicator" aria-hidden />
          {sidebarNav.map((n, i) => {
            const href = n.href === "/learn" ? learnHref(course) : n.href;
            const active = isActive(pathname, href);
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={href}
                data-mag
                onClick={bounce}
                aria-current={active ? "page" : undefined}
                title={full ? undefined : n.label}
                className={cn(
                  item,
                  full ? "px-3.5" : "justify-center px-0",
                  !active && "text-fg-2",
                )}
              >
                <span className="mag-icon grid shrink-0 place-items-center">
                  <GlassIcon icon={Icon} name={n.href} size={30} />
                </span>
                <span
                  className={full ? "menu-label" : "sr-only"}
                  style={full ? ({ "--i": i } as CSSProperties) : undefined}
                >
                  {label(n.href, n.label)}
                </span>
                {n.href === "/wistalk" && unreadTotal ? (
                  <span className={cn("grid min-w-5 place-items-center rounded-full bg-[#1f2fa8] px-1.5 text-[11px] font-bold leading-5 text-white", full ? "ml-auto" : "absolute right-1 top-0.5")} aria-label={`${unreadTotal} unread`}>
                    {unreadTotal > 99 ? "99+" : unreadTotal}
                  </span>
                ) : null}
                {full ? null : (
                  <span className="dock-tip" aria-hidden>
                    {label(n.href, n.label)}
                  </span>
                )}
              </Link>
            );
          })}
          <button
            type="button"
            data-mag
            onClick={(e) => {
              bounce(e);
              onMore();
            }}
            title={full ? undefined : "More"}
            className={cn(
              item,
              "text-fg-2",
              full ? "px-3.5" : "justify-center px-0",
            )}
          >
            <span className="mag-icon grid shrink-0 place-items-center">
              <GlassIcon icon={MoreHorizontal} hue={222} size={30} />
            </span>
            <span
              className={full ? "animate-[fade-in_0.25s_ease-out]" : "sr-only"}
            >
              More
            </span>
            {full ? null : (
              <span className="dock-tip" aria-hidden>
                More
              </span>
            )}
          </button>
        </nav>
        {full ? (
          <div className="animate-[fade-in_0.25s_ease-out]">
            <GoalCard />
          </div>
        ) : null}
      </aside>
    </div>
  );
}

/** Pages people reach from the menu: these need no Back button. */
const TOP_LEVEL = new Set(["/home", ...primaryNav.map((n) => n.href), ...sidebarNav.map((n) => n.href)]);
let inAppSteps = 0;

/**
 * Back, on every page below the menu's own pages (a Settings detail, a lesson, a book...): returns to where you came
 * from inside Wisdawn, or to the page above when the page was opened directly.
 */
function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    inAppSteps += 1;
  }, [pathname]);
  if (TOP_LEVEL.has(pathname)) return null;
  const up = pathname.split("/").slice(0, -1).join("/") || "/home";
  return (
    <button
      type="button"
      onClick={() => (inAppSteps > 1 && window.history.length > 1 ? router.back() : router.push(TOP_LEVEL.has(up) || up.split("/").length > 2 ? up : "/home"))}
      className="grid size-10 place-items-center rounded-full hover:bg-subtle"
      aria-label="Back"
      title="Back"
    >
      <ChevronLeft className="size-6" aria-hidden />
    </button>
  );
}

/** The floating top bar slides away while you scroll down to read, and comes back when you scroll up. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}

/** Search folds into a round button and opens into a field inside the island, like a live activity. */
function SearchPill({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const t = useT();
  const router = useRouter();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      data-open={open}
      className="search-pill relative hidden items-center md:flex"
      onSubmit={(e) => {
        e.preventDefault();
        // Smart search: a page, a course, a person, a question for Wis, or a word for the dictionary.
        const to = searchTarget(q);
        if (to.kind === "wis") openWis(to.text);
        else router.push(to.href);
        setQ("");
        setOpen(false);
      }}
    >
      <label htmlFor="global-search" className="sr-only">
        Search pages, courses, people and words, or ask Wis
      </label>
      <button
        type="button"
        className="dock-icon shrink-0"
        aria-label={open ? "Close search" : "Search anything"}
        aria-expanded={open}
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) window.setTimeout(() => input.current?.focus(), 60);
        }}
      >
        <Search className="size-5" strokeWidth={2.4} aria-hidden />
      </button>
      <input
        ref={input}
        id="global-search"
        value={q}
        tabIndex={open ? 0 : -1}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        onBlur={() => !q && setOpen(false)}
        placeholder={t("search.placeholder")}
        className="search-pill-input dock-ask h-[38px] rounded-full px-4 text-small font-semibold text-fg placeholder:text-fg-2 focus:outline-none focus:ring-4 focus:ring-ink/20"
      />
    </form>
  );
}

/**
 * The top panel is one Dynamic Island in the middle of the page: it opens out of the island when the page loads,
 * folds back into the island while you scroll down to read, and opens again when you scroll up, point at it or
 * use the keyboard.
 */
function TopBar({ onMore }: { onMore: () => void }) {
  const scrolledDown = useHideOnScroll();
  const [hover, setHover] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const compact = scrolledDown && !hover && !searchOpen;
  const s = useLearner();
  const m = s ? missions(s) : null;
  const ready = m
    ? [...m.daily, ...m.weekly, ...m.monthly].filter(
        (x) => x.done && !x.claimed,
      ).length
    : 0;
  return (
    <>
    {/* The top panel is centred: the Dynamic Island at the exact top centre, search and your stats on the left,
        the controls on the right, balanced. While you scroll down only this panel folds away (the island, Wis and
        the Control Center stay as small bubbles); the side menu never moves. */}
    <header
      data-compact={compact}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        // Keyboard focus opens the island; a mouse click leaves it free to fold away on scroll.
        if ((e.target as HTMLElement).matches?.(":focus-visible")) setHover(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(false);
      }}
      className="top-island pointer-events-none fixed inset-x-0 top-[calc(10px+env(safe-area-inset-top))] z-40 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 px-2 sm:gap-2 sm:px-3"
    >
        <div className="top-glass side-pill side-pill-left island-side island-left pointer-events-auto h-[52px] justify-self-end rounded-full px-1.5">
          <Link
            href="/home"
            className="grid size-10 place-items-center rounded-full lg:hidden"
            aria-label="Wisdawn home"
          >
            <Logo size={26} wordmark={false} />
          </Link>
          <BackButton />
          <SearchPill open={searchOpen} setOpen={setSearchOpen} />
          <div className="island-side island-left-b">
            <StatPills className="hidden lg:flex" />
          </div>
        </div>
        <div className="island-wrap pointer-events-auto flex">
          <DynamicIsland />
        </div>
        <div className="top-glass side-pill side-pill-right pointer-events-auto flex h-[52px] items-center justify-self-start rounded-full px-1.5">
        <div className="island-side island-right">
          <ThemeToggle className="hidden sm:block" />
        </div>
        {/* Wis and the Control Center keep their places. When the bar folds while scrolling (on every page), they
            stay and join the island as round bubbles; Wis looks like every other control. */}
        <div className={cn("cc-slot", compact && "cc-slot-merged")}>
          <button
            type="button"
            onClick={() => openWis()}
            className={compact ? "cc-merged island island-rim grid size-[38px] place-items-center rounded-full text-white transition-transform active:scale-90" : "dock-icon"}
            aria-label="Talk to Wis"
            title="Talk to Wis (Alt + W)"
          >
            <AudioLines className={compact ? "size-[18px]" : "size-5"} aria-hidden />
          </button>
        </div>
        <div className={cn("cc-slot", compact && "cc-slot-merged")}>
          <ControlCenter merged={compact} />
        </div>
        <div className="island-side island-right island-right-b">
          {/* On phones the bell lives in More (with a dot here when something's waiting), so the bar fits. */}
          <Link
            href="/notifications"
            className="dock-icon max-sm:hidden"
            aria-label={
              ready ? `Notifications, ${ready} rewards ready` : "Notifications"
            }
          >
            <Bell className="size-5" strokeWidth={2.4} aria-hidden />
            {ready ? (
              <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-bad-strong text-[10px] font-bold text-white ring-2 ring-canvas">
                {ready}
              </span>
            ) : null}
          </Link>
          <Link
            href="/profile"
            className="hidden rounded-full sm:block"
            aria-label="Your profile"
          >
            {s?.profile ? (
              <PersonAvatar
                look={s.profile.look}
                name={s.profile.name}
                size={36}
                ring
              />
            ) : (
              <span className="block size-9 rounded-full bg-subtle" />
            )}
          </Link>
          <button
            type="button"
            onClick={onMore}
            className="dock-icon lg:hidden"
            aria-label={ready ? `More destinations, ${ready} rewards ready` : "More destinations"}
            aria-haspopup="dialog"
          >
            <LayoutGrid className="size-5" strokeWidth={2.4} aria-hidden />
            {ready ? <span aria-hidden className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-bad-strong ring-2 ring-canvas sm:hidden" /> : null}
          </button>
        </div>
      </div>
    </header>
    <div aria-hidden className="h-[calc(62px+env(safe-area-inset-top))] shrink-0" />
    </>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const { nav, marker } = useDockIndicator(pathname);
  const label = useNavLabel();
  const course = useActiveCourse();
  return (
    <nav
      ref={nav}
      aria-label="Main"
      className="dock-bar fixed inset-x-3 bottom-[calc(9px+env(safe-area-inset-bottom))] z-40 flex items-center gap-0.5 rounded-full p-1 lg:hidden"
    >
      <span ref={marker} className="dock-indicator" aria-hidden />
      {primaryNav.map((item) => {
        const href = item.href === "/learn" ? learnHref(course) : item.href;
        const active = isActive(pathname, href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "dock-item flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] font-bold leading-tight transition-colors",
              !active && "text-fg-2",
            )}
          >
            <GlassIcon icon={Icon} name={item.href} size={27} />
            {label(item.href, item.label)}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({
  children,
}: {
  children: ReactNode;
  rail?: ReactNode;
}) {
  const [more, setMore] = useState(false);
  const s = useLearner();
  const router = useRouter();
  const pathname = usePathname();
  const needsSetup = s !== null && !s.profile;
  useEffect(() => {
    if (!needsSetup) return;
    // Someone scanned an older card link on a new device: show the person (the connect page), not setup.
    if (window.location.pathname === "/card" && new URLSearchParams(window.location.search).get("n")) router.replace(`/connect${window.location.search}`);
    else router.replace("/setup");
  }, [needsSetup, router]);
  return (
    <div className="flex min-h-dvh">
      <Sidebar onMore={() => setMore(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMore={() => setMore(true)} />
        <PendingConnectPrompt />
        <main
          id="main"
          className="mx-auto w-full max-w-[1240px] flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-8"
        >
          {/* Pages change with a soft dissolve: the old page fades back, the new one rises into focus. */}
          <ViewTransition key={pathname} enter="page-enter" exit="page-exit" default="none">
            <div>{children}</div>
          </ViewTransition>
        </main>
      </div>
      <BottomNav />
      <MoreSheet open={more} onClose={() => setMore(false)} />
    </div>
  );
}

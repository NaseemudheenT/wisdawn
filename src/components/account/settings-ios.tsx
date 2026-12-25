"use client";

import { fitScale } from "@/lib/fit-text";
import { confirmItsYou, currentAccountId as itsYouId } from "@/lib/accounts";

import { languageByCode, usableLanguages } from "@/lib/languages";
import { setAppLanguage, useT } from "@/lib/i18n";
import type { ExtraKey } from "@/data/i18n";
import { AccountsGroup } from "./accounts-group";
import { PushRow } from "./push-row";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode, useSyncExternalStore } from "react";
import {
  Award,
  BadgeCheck,
  BookA,
  BookOpen,
  ChevronRight,
  CloudSun,
  Download,
  Gauge,
  Headphones,
  PlayCircle,
  Info,
  Keyboard,
  MoveDiagonal,
  Music,
  Palette,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Type,
  Languages,
  Mountain,
  SunDim,
  Gauge as GaugeIcon,
  Bell, ChevronLeft, IdCard, Search, Shield, ShieldCheck, Sun, Volume2,
} from "lucide-react";
import { LIGHT_NAMES, setLightChoice, useLightChoice, useLightPhase, type LightChoice } from "@/lib/light-phase";
import { setWorldChoice, useWorldChoice, type WorldChoice } from "@/lib/world-choice";
import { setQuality, useQuality, type Quality } from "@/lib/quality";
import { cn } from "@/lib/cn";
import { GlassIcon } from "@/components/ui/glyph";
import { ageFrom } from "@/lib/audience";
import { useAccounts } from "@/lib/accounts";
import { NotificationsGroup, PrivacyGroup } from "./settings-extra";
import { CloudGroup } from "./cloud-group";
import { FeedbackRow, VersionRow } from "./help-feedback";
import { useIsOwner } from "@/lib/cloud";
import { PersonAvatar } from "@/components/art/avatar";
import { ThemeToggle, useTheme } from "@/components/shell/preview";
import { useToast, Dialog } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { dailyGoals } from "@/lib/progress";
import {
  forgetEverything,
  resetProgress,
  saveProfile,
  setSound,
  STORE_KEY,
  useLearner,
} from "@/lib/learner-store";
import {
  phaseNames,
  weatherNames,
  type WeatherChoice,
} from "@/lib/theme";
import { setAmbient, useAmbient } from "@/components/studio/ambient";
import { MOTION_KEY, SMOOTH_KEY, TEXT_KEY, setPref, usePref } from "@/lib/prefs";

/* Building blocks, in the manner of iOS Settings ---------------------------------- */

function Group({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-1.5">
      {title ? (
        <h2 className="px-4 text-caption font-bold uppercase tracking-wide text-fg-3">
          {title}
        </h2>
      ) : null}
      <div className="ios-group overflow-hidden rounded-2xl">{children}</div>
      {footer ? (
        <p className="px-4 text-caption font-semibold text-fg-3">{footer}</p>
      ) : null}
    </section>
  );
}

/**
 * Every Settings icon sits on the same midnight-blue tile as Face ID: one calm, consistent set. (`color` is kept
 * on the rows so a future accent can come back without touching each row.)
 */
function IconTile({ icon }: { color?: string; icon: typeof Info }) {
  return <GlassIcon icon={icon} size={30} />;
}

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "glass-switch relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors",
        on ? "bg-ok-strong" : "bg-muted",
      )}
    >
      <span
        className={cn(
          "glass-knob absolute left-[2px] top-[2px] size-[27px] rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.25)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]",
          on && "translate-x-5",
        )}
      />
    </button>
  );
}

function Row({
  icon,
  color,
  label,
  value,
  href,
  onClick,
  toggle,
  danger,
  open,
  children,
}: {
  icon: typeof Info;
  color: string;
  label: string;
  value?: ReactNode;
  href?: string;
  onClick?: () => void;
  toggle?: { on: boolean; onChange: (v: boolean) => void };
  danger?: boolean;
  open?: boolean;
  children?: ReactNode;
}) {
  const inner = (
    <>
      <IconTile color={color} icon={icon} />
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-left font-semibold",
          danger && "text-bad",
        )}
      >
        {label}
      </span>
      {value !== undefined ? (
        <span className="max-w-[45%] truncate text-small font-semibold text-fg-3">
          {value}
        </span>
      ) : null}
      {toggle ? (
        <Toggle on={toggle.on} onChange={toggle.onChange} label={label} />
      ) : href || onClick ? (
        <ChevronRight
          className={cn(
            "size-4 shrink-0 text-fg-3 transition-transform",
            open && "rotate-90",
          )}
          aria-hidden
        />
      ) : null}
    </>
  );
  const cls =
    "ios-row flex min-h-[52px] w-full items-center gap-3 px-4 py-2 transition-colors";
  return (
    <div className="ios-cell">
      {href ? (
        <Link href={href} className={cn(cls, "hover:bg-subtle")}>
          {inner}
        </Link>
      ) : toggle ? (
        <div className={cls}>{inner}</div>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-expanded={children ? open : undefined}
          className={cn(cls, "hover:bg-subtle")}
        >
          {inner}
        </button>
      )}
      {open && children ? (
        <div className="animate-rise px-4 pb-4 pl-[60px]">{children}</div>
      ) : null}
    </div>
  );
}

function Choices<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex flex-wrap gap-1.5 rounded-2xl bg-subtle p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex-1 rounded-xl px-3 py-2 text-small font-bold transition-colors",
            value === o.value
              ? "bg-elevated text-fg shadow"
              : "text-fg-2 hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* Worlds: the light in the rendered environments, the world behind the app, and visual quality. */
const WORLD_NAMES: Record<WorldChoice, string> = { auto: "Auto", space: "Space", ocean: "Ocean" };

function WorldRows({ open, toggle }: { open: string | null; toggle: (k: string) => void }) {
  const light = useLightChoice();
  const now = useLightPhase();
  const world = useWorldChoice();
  const q = useQuality();
  return (
    <>
      <Row icon={SunDim} color="#ff9f0a" label="Light in the worlds" value={light === "auto" ? `Auto · ${LIGHT_NAMES[now]}` : LIGHT_NAMES[light]} onClick={() => toggle("light")} open={open === "light"}>
        <div className="grid gap-2">
          <Choices
            label="Light in the worlds"
            value={light}
            options={[{ value: "auto" as LightChoice, label: "Auto" }, ...(Object.keys(LIGHT_NAMES) as (keyof typeof LIGHT_NAMES)[]).map((k) => ({ value: k as LightChoice, label: LIGHT_NAMES[k] }))]}
            onChange={(c) => setLightChoice(c)}
          />
          <p className="text-caption font-semibold text-fg-3">Auto follows your own clock: dawn, morning, afternoon, sunset, evening and night. The worlds change light without reloading.</p>
        </div>
      </Row>
      <Row icon={Mountain} color="#30b0c7" label="World behind Wisdawn" value={WORLD_NAMES[world]} onClick={() => toggle("world")} open={open === "world"}>
        <div className="grid gap-2">
          <Choices
            label="World behind Wisdawn"
            value={world}
            options={(Object.keys(WORLD_NAMES) as WorldChoice[]).map((k) => ({ value: k, label: WORLD_NAMES[k] }))}
            onChange={(c) => setWorldChoice(c)}
          />
          <p className="text-caption font-semibold text-fg-3">Auto shows your course&apos;s country (London for English, Paris for French...), and space or the ocean in those courses.</p>
        </div>
      </Row>
      <Row icon={GaugeIcon} color="#8e8e93" label="Visual quality" value={q.auto ? `Auto · ${q.quality}` : q.quality} onClick={() => toggle("quality")} open={open === "quality"}>
        <div className="grid gap-2">
          <Choices
            label="Visual quality"
            value={(q.auto ? "auto" : q.quality) as "auto" | Quality}
            options={[
              { value: "auto", label: "Auto" },
              { value: "high", label: "High" },
              { value: "balanced", label: "Balanced" },
              { value: "efficient", label: "Efficient" },
            ]}
            onChange={(c) => setQuality(c === "auto" ? null : c)}
          />
          <p className="text-caption font-semibold text-fg-3">Efficient uses smaller images, fewer particles and simpler 3D, which helps on older phones and slow connections.</p>
        </div>
      </Row>
    </>
  );
}

/* The page --------------------------------------------------------------------------- */

const noop = () => () => {};
function zoneName() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
  } catch {
    return "your time zone";
  }
}
/** Auto weather follows the place's climate in three-hour spells. */
const weatherUntil = () => {
  const n = new Date();
  const next = new Date(n.getFullYear(), n.getMonth(), n.getDate(), Math.floor(n.getHours() / 3) * 3 + 3);
  return next.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

type PaneId = "account" | "learning" | "appearance" | "sound" | "notifications" | "privacy" | "library" | "about";
const PANES: { id: PaneId; label: string; icon: typeof Info; keys: string }[] = [
  { id: "account", label: "Wisdawn Account", icon: IdCard, keys: "face id passkey sign in security cloud sync devices card" },
  { id: "learning", label: "Learning", icon: Target, keys: "daily goal level reminders languages courses" },
  { id: "appearance", label: "Appearance", icon: Sun, keys: "theme dark light weather sky text size motion place" },
  { id: "sound", label: "Sound", icon: Volume2, keys: "voice music wismusic speech effects" },
  { id: "notifications", label: "Notifications", icon: Bell, keys: "reminders alerts focus" },
  { id: "privacy", label: "Privacy and data", icon: Shield, keys: "privacy download reset delete data" },
  { id: "library", label: "Library", icon: BookOpen, keys: "books certificates verify" },
  { id: "about", label: "About", icon: Info, keys: "version help feedback shortcuts intro" },
];

const PANE_KEYS: Partial<Record<PaneId, ExtraKey | "nav.library">> = {
  account: "settings.account",
  learning: "settings.learning",
  appearance: "settings.appearance",
  sound: "settings.sound",
  notifications: "settings.notifications",
  privacy: "settings.privacy",
  library: "nav.library",
  about: "settings.about",
};

export function SettingsView() {
  const t = useT();
  const paneLabel = (id: PaneId, fallback: string) => (PANE_KEYS[id] ? t(PANE_KEYS[id]!) : fallback);
  const owner = useIsOwner();
  const s = useLearner();
  const accounts = useAccounts();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, setTheme, phase, weather, weatherChoice, setWeather } =
    useTheme();
  const amb = useAmbient();
  const large = usePref(TEXT_KEY);
  const calm = usePref(MOTION_KEY);
  const smooth = usePref(SMOOTH_KEY);
  const [open, setOpen] = useState<string | null>(null);
  const [pane, setPane] = useState<PaneId | null>(null);
  const [find, setFind] = useState("");
  // On a wide screen a pane is always showing (the account first); on a phone the list comes first.
  const show: PaneId = pane ?? "account";
  const [resetOpen, setResetOpen] = useState(false);
  const [wipeOpen, setWipeOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const exportHref = useMemo(
    () =>
      s
        ? `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(s, null, 2))}`
        : "#",
    [s],
  );
  const zone = useSyncExternalStore(noop, zoneName, () => "your time zone");
  const until = useSyncExternalStore(noop, weatherUntil, () => "");
  if (!s?.profile)
    return (
      <div
        className="h-[60vh] animate-pulse rounded-2xl bg-subtle"
        aria-busy="true"
      />
    );
  const p = s.profile;
  const goal =
    dailyGoals.find((g) => g.minutes === p.dailyMinutes) ?? dailyGoals[1];
  const toggle = (id: string) => setOpen(open === id ? null : id);
  const joined = new Date(p.joined).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  const myHandle = accounts.list.find((a) => a.id === accounts.current)?.handle;
  return (
    <div className="mx-auto grid max-w-6xl gap-6 pb-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
      {/* Sidebar, as in System Settings on a Mac: search, the Wisdawn Account, then each settings pane. */}
      <aside className={cn("grid min-w-0 gap-3 lg:sticky lg:top-24", pane && "hidden lg:grid")} aria-label="Settings">
        <label className="relative block">
          <span className="sr-only">Search settings</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
          <input value={find} onChange={(e) => setFind(e.target.value.slice(0, 40))} placeholder="Search" className="h-9 w-full rounded-[10px] bg-subtle pl-9 pr-3 text-small font-semibold outline-none focus:ring-2 focus:ring-ink/40" />
        </label>
        <button type="button" onClick={() => setPane("account")} aria-current={show === "account" ? "page" : undefined} className={cn("flex w-full min-w-0 items-center gap-3 rounded-[12px] p-2.5 text-left transition-colors", show === "account" ? "bg-[#1f2fa8] text-white" : "hover:bg-subtle")}>
          <PersonAvatar name={p.name} look={p.look} size={44} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-bold leading-tight" style={{ fontSize: `${16 * fitScale(p.name, 20, 0.72)}px` }}>{p.name}</span>
            <span className={cn("block truncate text-caption font-semibold", show === "account" ? "text-white/75" : "text-fg-3")}>{t("settings.account")}</span>
          </span>
        </button>
        <nav className="ios-group grid gap-0.5 rounded-2xl p-1.5">
          {PANES.filter((x) => x.id !== "account" && (!find.trim() || `${x.label} ${x.keys}`.toLowerCase().includes(find.trim().toLowerCase()))).map((x) => (
            <button key={x.id} type="button" onClick={() => setPane(x.id)} aria-current={show === x.id ? "page" : undefined} className={cn("flex items-center gap-2.5 rounded-[9px] px-2 py-1.5 text-left text-small font-semibold transition-colors", show === x.id ? "bg-[#1f2fa8] text-white" : "hover:bg-subtle")}>
              <IconTile icon={x.icon} />
              <span className="flex-1">{paneLabel(x.id, x.label)}</span>
              <ChevronRight className={cn("size-4 lg:hidden", show === x.id ? "text-white/70" : "text-fg-3")} aria-hidden />
            </button>
          ))}
        </nav>
      </aside>
      <main className={cn("grid min-w-0 gap-7", !pane && "hidden lg:grid")}>
        <header className="flex items-center gap-2">
          <button type="button" onClick={() => setPane(null)} className="grid size-9 place-items-center rounded-full hover:bg-subtle lg:hidden" aria-label="All settings">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <h1 className="font-display text-h2 font-[700]">{paneLabel(show, PANES.find((x) => x.id === show)?.label ?? "")}</h1>
        </header>
          {show === "account" ? (
            <>
      <Link
        href="/profile/edit"
        className="ios-group flex items-center gap-4 rounded-2xl p-4 transition-colors hover:bg-subtle"
      >
        <PersonAvatar name={p.name} look={p.look} size={68} ring />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-h2 font-[600] leading-tight" style={{ fontSize: `calc(var(--text-h2) * ${fitScale(p.name, 22, 0.62)})` }}>
            {p.name}
          </span>
          {myHandle ? (
            <span className="block truncate text-small font-bold text-ink">
              @{myHandle}
            </span>
          ) : null}
          <span className="block truncate text-small font-semibold text-fg-2">
            {p.birthDate ? `${ageFrom(p.birthDate)} years old · ` : ""}
            {p.country || "Avatar, name, country and goals"}
          </span>
          <span className="block text-caption font-semibold text-fg-3">
            Learning with Wisdawn since {joined}
          </span>
        </span>
        <ChevronRight className="size-5 text-fg-3" aria-hidden />
      </Link>

      <AccountsGroup />
      <CloudGroup />
            <Group>
              <Row icon={IdCard} color="#1f2fa8" label="Wisdawn account card" href="/card" />
              {owner ? <Row icon={ShieldCheck} color="#0f6d82" label="Owner console" value="Everyone who uses Wisdawn" href="/owner" /> : null}
            </Group>
            </>
          ) : null}
          {show === "learning" ? (
            <>
      <Group title="Learning">
        <Row
          icon={Target}
          color="#ff9f1c"
          label="Daily goal"
          value={`${goal.label} · ${goal.xp} XP`}
          onClick={() => toggle("goal")}
          open={open === "goal"}
        >
          <Choices
            label="Daily goal"
            value={String(p.dailyMinutes)}
            options={dailyGoals.map((g) => ({
              value: String(g.minutes),
              label: `${g.label}`,
            }))}
            onChange={(v) => {
              const g = dailyGoals.find((x) => String(x.minutes) === v)!;
              saveProfile({ ...p, dailyMinutes: g.minutes });
              toast({
                title: `Daily goal: ${g.label}`,
                body: `${g.xp} XP a day`,
                tone: "ok",
              });
            }}
          />
        </Row>
        <Row
          icon={Languages}
          color="#5856d6"
          label="Wisdawn's language"
          value={languageByCode(p.appLanguage).native}
          onClick={() => toggle("lang")}
          open={open === "lang"}
        >
          <Choices
            label="Wisdawn's language"
            value={p.appLanguage ?? "en"}
            options={usableLanguages().map((l) => ({ value: l.code, label: l.native }))}
            onChange={(v) => {
              saveProfile({ ...p, appLanguage: v });
              setAppLanguage(v);
            }}
          />
          <p className="px-1 pt-2 text-caption font-semibold text-fg-3">
            This is the language of Wisdawn itself: menus, search, Settings, sign-in, Home and lesson buttons. It is
            separate from the languages you learn (those are your courses). Longer pages are still in English while
            they are being translated.
          </p>
        </Row>
        <Row
          icon={Gauge}
          color="#3d5cff"
          label="Placement test"
          value="Find your level"
          href="/placement"
        />
        <Row
          icon={BookA}
          color="#14a38b"
          label="My words"
          value={`${s.words.length}`}
          href="/words"
        />
        <Row
          icon={Award}
          color="#e0962b"
          label="Certificates"
          href="/certificates"
        />
      </Group>

            </>
          ) : null}
          {show === "appearance" ? (
            <>
      <Group
        title="Appearance"
        footer={
          theme === "auto"
            ? `Auto follows your clock (${zone}). Now: ${phaseNames[phase].toLowerCase()} in London.`
            : "Choose morning, day, evening or night, turn the dial, or choose Auto to follow your clock."
        }
      >
        <Row
          icon={Palette}
          color="#5856d6"
          label="Sky and theme"
          value={
            theme === "auto" ? "Auto" : phaseNames[phase]
          }
          onClick={() => toggle("theme")}
          open={open === "theme"}
        >
          <div className="mb-3 flex justify-center">
            <ThemeToggle size={200} />
          </div>
          <Choices
            label="Sky and theme"
            value={theme}
            options={[
              { value: "auto", label: "Auto" },
              { value: "morning", label: "Morning" },
              { value: "day", label: "Day" },
              { value: "evening", label: "Evening" },
              { value: "night", label: "Night" },
            ]}
            onChange={(t) => setTheme(t)}
          />
        </Row>
        <WorldRows open={open} toggle={toggle} />
        <Row
          icon={CloudSun}
          color="#2fa8ff"
          label="Weather"
          value={
            weatherChoice === "auto"
              ? `Auto · ${weatherNames[weather]}`
              : weatherNames[weather]
          }
          onClick={() => toggle("weather")}
          open={open === "weather"}
        >
          <div className="grid gap-2">
            <Choices
              label="Weather"
              value={weatherChoice}
              options={(
                [
                  "auto",
                  "clear",
                  "cloudy",
                  "rain",
                  "snow",
                  "fog",
                  "storm",
                ] as WeatherChoice[]
              ).map((w) => ({
                value: w,
                label:
                  w === "auto"
                    ? "Auto"
                    : weatherNames[w]
                        .replace("Thunderstorm", "Storm")
                        .replace("Clear skies", "Clear"),
              }))}
              onChange={(w) => setWeather(w)}
            />
            <p className="text-caption font-semibold text-fg-3">
              Auto follows the climate of the place behind the page and changes every few hours. The next change is at {until}.
            </p>
          </div>
        </Row>
        <Row
          icon={Type}
          color="#636366"
          label="Larger text"
          toggle={{ on: large, onChange: (v) => setPref(TEXT_KEY, v) }}
        />
        <Row
          icon={MoveDiagonal}
          color="#34c759"
          label="Calm motion"
          toggle={{ on: calm, onChange: (v) => setPref(MOTION_KEY, v) }}
        />
        <Row
          icon={Gauge}
          color="#0a84ff"
          label="Smooth mode"
          value="Recommended for iPad and laptops"
          toggle={{ on: smooth, onChange: (v) => setPref(SMOOTH_KEY, v) }}
        />
      </Group>

            </>
          ) : null}
          {show === "sound" ? (
            <>
      <Group title="Sound">
        <Row
          icon={Sparkles}
          color="#ff6b3d"
          label="Sound effects"
          toggle={{ on: s.sound, onChange: (v) => setSound(v) }}
        />
        <Row
          icon={Headphones}
          color="#3d5cff"
          label="Calm music and nature"
          toggle={{ on: amb.on, onChange: (v) => setAmbient({ on: v }) }}
        />
        {amb.on ? (
          <div className="ios-cell grid gap-3 px-4 py-3 pl-[60px] sm:grid-cols-2">
            {(["music", "nature"] as const).map((k) => (
              <label key={k} className="grid gap-1.5 text-small font-bold">
                {k === "music" ? "Music volume" : "Nature volume"}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={amb[k]}
                  onChange={(e) => setAmbient({ [k]: Number(e.target.value) })}
                  className="accent-[var(--ink)]"
                />
              </label>
            ))}
          </div>
        ) : null}
        <Row
          icon={Music}
          color="#af52de"
          label="Studio: music and chants"
          href="/studio"
        />
      </Group>

            </>
          ) : null}
          {show === "notifications" ? (
            <>
      <NotificationsGroup />
      <PushRow />
            </>
          ) : null}
          {show === "privacy" ? (
            <>
      <PrivacyGroup />

      <Group
        title="Your data"
        footer="Your progress and your books are saved in this browser on this device. Download a copy to keep it safe."
      >
        <a
          href={exportHref}
          download="wisdawn-progress.json"
          className="ios-cell ios-row flex min-h-[52px] items-center gap-3 px-4 py-2 font-semibold hover:bg-subtle"
        >
          <IconTile color="#007aff" icon={Download} />
          <span className="flex-1">Download my progress</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </a>
        <Row
          icon={RotateCcw}
          color="#ff9500"
          label="Reset progress"
          danger
          onClick={() => setResetOpen(true)}
        />
        <Row
          icon={Trash2}
          color="#ff3b30"
          label="Delete everything"
          danger
          onClick={() => setWipeOpen(true)}
        />
      </Group>

            </>
          ) : null}
          {show === "library" ? (
            <>
      <Group title="Library">
        <Row
          icon={BookOpen}
          color="#b8862a"
          label="Books and My books"
          href="/books"
        />
        <Row
          icon={BadgeCheck}
          color="#14a38b"
          label="Verify a certificate"
          href="/verify"
        />
      </Group>

            </>
          ) : null}
          {show === "about" ? (
            <>
      <Group title="About">
        <Row
          icon={Keyboard}
          color="#636366"
          label="Keyboard shortcuts"
          value="Press ?"
          onClick={() =>
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "?" }))
          }
        />
        <a
          href="/welcome"
          className="ios-cell ios-row flex min-h-[52px] items-center gap-3 px-4 py-2 font-semibold hover:bg-subtle"
        >
          <IconTile color="#3d5cff" icon={PlayCircle} />
          <span className="flex-1">Watch the Wisdawn intro</span>
          <ChevronRight className="size-4 text-fg-3" aria-hidden />
        </a>
        <FeedbackRow />
        <VersionRow />
      </Group>

            </>
          ) : null}
      </main>
      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all progress?"
        description="Your XP, streak, lessons, credits and mistakes on this device will be cleared. Your profile stays."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirm !== "RESET"}
              onClick={async () => {
                if (!(await confirmItsYou(itsYouId()))) return setResetOpen(false);
                resetProgress();
                setResetOpen(false);
                setConfirm("");
                toast({ title: "Progress reset", tone: "warn" });
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        <label className="grid gap-1.5 pb-2">
          <span className="text-small font-bold">Type RESET to confirm</span>
          <Input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="off"
          />
        </label>
      </Dialog>
      <Dialog
        open={wipeOpen}
        onClose={() => setWipeOpen(false)}
        title="Delete everything?"
        description="Your profile and all progress on this device will be deleted. You will start again from the beginning."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setWipeOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                // Deleting everything needs Face ID or the passkey first.
                if (!(await confirmItsYou(itsYouId()))) return setWipeOpen(false);
                forgetEverything();
                try {
                  localStorage.removeItem(STORE_KEY);
                } catch {}
                router.replace("/");
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
}

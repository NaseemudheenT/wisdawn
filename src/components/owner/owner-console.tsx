"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Inbox,
  Activity,
  ShieldAlert,
  Radio,
  Lock,
  Megaphone,
  Palette,
  ServerCog,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { ensureAccounts, useAccounts } from "@/lib/accounts";
import { FaceIdGlyph } from "@/components/account/face-id";
import { cn } from "@/lib/cn";
import { ownerStats, useCloud, useIsOwner, type OwnerStats } from "@/lib/cloud";
import { MessagesPanel } from "./owner-messages";
import { AnnouncePanel, OverviewPanel, ReportsPanel } from "./owner-powers";
import { PeoplePanel } from "@/components/owner/owner-people";
import { SetupCheck } from "@/components/owner/setup-check";

/**
 * The owner console. Opens only for the owner account (@wisdawn.founder), checked by the database on every visit.
 * - People: everyone who uses Wisdawn, live. Setup check: what the cloud still needs.
 * - This device: every account here and its progress.
 * - Poster studio: make promotion posters in the Wisdawn style and download them as PNG.
 * - Brand kit: the logo files, colours and type.
 * Live sign-ins and paying customers from every device need the Wisdawn server; the panel
 * says so plainly instead of showing invented numbers.
 */

const COLOURS = [
  ["Wisdawn Navy", "#121a5c"],
  ["Royal Blue", "#2234b8"],
  ["Sky Blue", "#3552f0"],
  ["Sun Gold", "#ffc43a"],
  ["Dawn Amber", "#ff8f1f"],
  ["Paper", "#fffdf7"],
] as const;

type Size = { label: string; w: number; h: number };
const SIZES: Size[] = [
  { label: "Instagram post 1080×1080", w: 1080, h: 1080 },
  { label: "Story / Reel 1080×1920", w: 1080, h: 1920 },
  { label: "Banner 1920×1080", w: 1920, h: 1080 },
];
const THEMES = {
  dawn: {
    bg: ["#121a5c", "#2234b8", "#3552f0"],
    ink: "#ffffff",
    accent: "#ffc43a",
  },
  sunset: {
    bg: ["#30287e", "#8a5cc0", "#ff9a5c"],
    ink: "#ffffff",
    accent: "#ffe07a",
  },
  royal: {
    bg: ["#2d1909", "#5a3519", "#8a5a2b"],
    ink: "#fbeed3",
    accent: "#ffd34d",
  },
  paper: {
    bg: ["#fffdf7", "#fff4dc", "#ffe9b8"],
    ink: "#121a5c",
    accent: "#2234b8",
  },
};

function drawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  const k = s / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  const g = ctx.createLinearGradient(8, 2, 56, 62);
  g.addColorStop(0, "#121c6e");
  g.addColorStop(0.55, "#2234b8");
  g.addColorStop(1, "#3552f0");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(2, 2, 60, 60, 15);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(14, 25);
  ctx.lineTo(22.5, 45);
  ctx.lineTo(32, 31);
  ctx.lineTo(41.5, 45);
  ctx.lineTo(50, 25);
  ctx.stroke();
  ctx.fillStyle = "#ffc43a";
  ctx.beginPath();
  ctx.arc(50, 13.8, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function PosterStudio() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(0);
  const [theme, setTheme] = useState<keyof typeof THEMES>("dawn");
  const [headline, setHeadline] = useState("Learn English the joyful way");
  const [sub, setSub] = useState(
    "Short lessons, real books, a coach in your pocket. For every age.",
  );
  const [offer, setOffer] = useState("Start free today");
  const [site, setSite] = useState("wisdawn.app");
  const S = SIZES[size];
  const T = THEMES[theme];

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = S.w;
    c.height = S.h;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, S.w * 0.4, S.h);
    T.bg.forEach((col, i) => g.addColorStop(i / (T.bg.length - 1), col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S.w, S.h);
    // a rising sun and soft rings
    const cx = S.w * 0.78;
    const cy = S.h * 0.22;
    const r = Math.min(S.w, S.h) * 0.16;
    const sun = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
    sun.addColorStop(0, "rgba(255,240,180,0.95)");
    sun.addColorStop(0.25, "rgba(255,196,58,0.55)");
    sun.addColorStop(1, "rgba(255,196,58,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, S.w, S.h);
    ctx.fillStyle = T.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    const pad = S.w * 0.08;
    drawMark(ctx, pad, pad, S.w * 0.1);
    ctx.fillStyle = T.ink;
    ctx.font = `700 ${S.w * 0.05}px "Bricolage Grotesque Variable", system-ui`;
    ctx.textBaseline = "middle";
    ctx.fillText("Wisdawn", pad + S.w * 0.125, pad + S.w * 0.05);
    // headline
    const hs = S.w * (S.h > S.w ? 0.1 : S.w > S.h ? 0.06 : 0.085);
    ctx.font = `700 ${hs}px "Bricolage Grotesque Variable", system-ui`;
    ctx.textBaseline = "alphabetic";
    const lines = wrap(ctx, headline, S.w - pad * 2);
    let y = S.h * (S.h > S.w ? 0.5 : 0.48);
    for (const l of lines) {
      ctx.fillText(l, pad, y);
      y += hs * 1.08;
    }
    ctx.globalAlpha = 0.88;
    const ss = hs * 0.38;
    ctx.font = `600 ${ss}px "Nunito Variable", system-ui`;
    for (const l of wrap(ctx, sub, S.w - pad * 2)) {
      y += ss * 0.4;
      ctx.fillText(l, pad, y + ss);
      y += ss * 1.25;
    }
    ctx.globalAlpha = 1;
    // offer button
    if (offer.trim()) {
      ctx.font = `800 ${ss * 1.05}px "Nunito Variable", system-ui`;
      const bw = ctx.measureText(offer).width + ss * 2.2;
      const bh = ss * 2.4;
      const by = Math.min(S.h - pad - bh - ss * 2, y + ss * 1.6);
      ctx.fillStyle = T.accent;
      ctx.beginPath();
      ctx.roundRect(pad, by, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = theme === "paper" ? "#ffffff" : "#121a5c";
      ctx.textBaseline = "middle";
      ctx.fillText(offer, pad + ss * 1.1, by + bh / 2);
    }
    ctx.fillStyle = T.ink;
    ctx.globalAlpha = 0.75;
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 ${ss * 0.9}px "Nunito Variable", system-ui`;
    ctx.fillText(site, pad, S.h - pad);
    ctx.globalAlpha = 1;
  }, [S, T, headline, sub, offer, site, theme]);

  const download = () => {
    const a = document.createElement("a");
    a.href = ref.current!.toDataURL("image/png");
    a.download = `Wisdawn poster ${S.w}x${S.h}.png`;
    a.click();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="glass grid content-start gap-3 rounded-2xl p-4">
        <label className="grid gap-1 text-small font-bold">
          Size
          <select
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="h-11 rounded-xl border border-line bg-subtle px-3 font-semibold"
          >
            {SIZES.map((s, i) => (
              <option key={s.label} value={i}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div
          role="radiogroup"
          aria-label="Style"
          className="grid grid-cols-4 gap-2"
        >
          {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={theme === k}
              onClick={() => setTheme(k)}
              className={cn(
                "h-12 rounded-xl border-2 text-caption font-bold capitalize text-white",
                theme === k ? "border-ink" : "border-transparent",
              )}
              style={{
                background: `linear-gradient(160deg, ${THEMES[k].bg.join(",")})`,
                color: THEMES[k].ink,
              }}
            >
              {k}
            </button>
          ))}
        </div>
        {(
          [
            ["Headline", headline, setHeadline, 60],
            ["Line under it", sub, setSub, 110],
            ["Button", offer, setOffer, 30],
            ["Website", site, setSite, 40],
          ] as const
        ).map(([label, v, set, max]) => (
          <label key={label} className="grid gap-1 text-small font-bold">
            {label}
            <input
              value={v}
              maxLength={max}
              onChange={(e) => set(e.target.value)}
              className="h-11 rounded-xl border border-line bg-subtle px-3 font-semibold focus:border-ink focus:outline-none"
            />
          </label>
        ))}
        <button
          type="button"
          onClick={download}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white"
        >
          <Download className="size-4" aria-hidden /> Download PNG
        </button>
      </div>
      <div className="grid place-items-center rounded-2xl bg-subtle p-4">
        <canvas
          ref={ref}
          className="h-auto max-h-[70vh] w-auto max-w-full rounded-xl shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)]"
          aria-label="Poster preview"
        />
      </div>
    </div>
  );
}

function BrandKit() {
  const svg = useMemo(
    () =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="8" y1="2" x2="56" y2="62" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#121c6e"/><stop offset=".55" stop-color="#2234b8"/><stop offset="1" stop-color="#3552f0"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#bg)"/><path d="M14 25 L22.5 45 L32 31 L41.5 45 L50 25" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="13.8" r="5.2" fill="#ffc43a"/></svg>`,
    [],
  );
  const dl = (href: string, name: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
  };
  const png = () => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    drawMark(c.getContext("2d")!, 0, 0, 1024);
    dl(c.toDataURL("image/png"), "Wisdawn logo 1024.png");
  };
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="glass grid gap-3 rounded-2xl p-5">
        <p className="font-display text-h3 font-[600]">Logo</p>
        <div className="flex items-center gap-4">
          <span className="size-20" dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="grid gap-2">
            <button
              type="button"
              onClick={() =>
                dl(
                  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
                  "Wisdawn logo.svg",
                )
              }
              className="h-10 rounded-xl border-2 border-line px-4 text-small font-bold"
            >
              Download SVG
            </button>
            <button
              type="button"
              onClick={png}
              className="h-10 rounded-xl border-2 border-line px-4 text-small font-bold"
            >
              Download PNG 1024
            </button>
          </div>
        </div>
        <p className="text-small text-fg-2">
          Typeface: Bricolage Grotesque for headings and the name; Nunito for
          reading. Both are free, open-licence fonts.
        </p>
      </div>
      <div className="glass grid gap-3 rounded-2xl p-5">
        <p className="font-display text-h3 font-[600]">Colours</p>
        <ul className="grid grid-cols-3 gap-2">
          {COLOURS.map(([n, hex]) => (
            <li key={hex}>
              <button
                type="button"
                onClick={() => void navigator.clipboard?.writeText(hex)}
                className="grid w-full gap-1 text-left"
                title="Copy"
              >
                <span
                  className="h-12 rounded-xl border border-line"
                  style={{ background: hex }}
                />
                <span className="text-caption font-bold">{n}</span>
                <span className="font-mono text-caption text-fg-2">{hex}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DeviceOverview() {
  const { list } = useAccounts();
  const rows = list.map((a) => {
    let xp = 0;
    let lessons = 0;
    try {
      const raw =
        localStorage.getItem(`wisdawn-acct-${a.id}`) ??
        (localStorage.getItem("wisdawn-account-current") === a.id
          ? localStorage.getItem("wisdawn-learner")
          : null);
      const s = raw
        ? (JSON.parse(raw) as {
            xp?: number;
            lessons?: Record<string, unknown>;
          })
        : null;
      xp = s?.xp ?? 0;
      lessons = Object.keys(s?.lessons ?? {}).length;
    } catch {}
    return { ...a, xp, lessons };
  });
  return (
    <div className="glass overflow-x-auto rounded-2xl">
      <table className="w-full text-left text-small">
        <thead className="bg-subtle">
          <tr>
            {["Account", "Created", "Lessons", "XP", "Face ID"].map((h) => (
              <th key={h} className="px-4 py-3 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="px-4 py-3 font-bold">{r.name}</td>
              <td className="px-4 py-3">
                {new Date(r.created).toLocaleDateString("en-GB")}
              </td>
              <td className="px-4 py-3 tabular">{r.lessons}</td>
              <td className="px-4 py-3 tabular">
                {r.xp.toLocaleString("en-GB")}
              </td>
              <td className="px-4 py-3">{r.faceId ? "Face ID" : r.passkey ? "Passkey" : "Off"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LivePanel() {
  const c = useCloud();
  const [stats, setStats] = useState<OwnerStats | null | "none">(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!c.id) return;
    let live = true;
    ownerStats()
      .then((s) => live && setStats(s ?? "none"))
      .catch((e: Error) => live && setErr(e.message));
    return () => {
      live = false;
    };
  }, [c.id]);
  const note = (t: string) => (
    <div className="glass grid max-w-2xl gap-3 rounded-2xl p-6">
      <p className="font-display text-h3 font-[600]">
        Live users and Royal customers
      </p>
      <p className="text-fg-2">{t}</p>
    </div>
  );
  if (!c.configured)
    return note(
      "The Wisdawn cloud is not connected to this site yet, so there are no live numbers to show. Once it is, sign in under Settings → Wisdawn account with Face ID or the passkey of the owner account and this tab fills in by itself.",
    );
  if (!c.id)
    return note(
      "Sign in under Settings → Wisdawn account with Face ID or the passkey of the owner account to see everyone who has signed up, from every device.",
    );
  if (err) return note(`Could not load the numbers: ${err}`);
  if (stats === "none")
    return note(
      "This account is not on the owner list in the database, so the live numbers stay closed.",
    );
  if (!stats) return note("Loading live numbers…");
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ["Accounts", stats.users],
            ["New this week", stats.new_7d],
            ["Synced today", stats.active_1d],
            ["Wisdawn One members", stats.royal],
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="glass rounded-2xl p-4">
            <p className="text-caption font-bold text-fg-3">{label}</p>
            <p className="font-display text-h2 font-[700] tabular">
              {n.toLocaleString("en-GB")}
            </p>
          </div>
        ))}
      </div>
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-small">
          <thead className="bg-subtle">
            <tr>
              {["Wisdawn ID", "Name", "Joined"].map((h) => (
                <th key={h} className="px-4 py-3 font-bold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.latest.map((r, i) => (
              <tr key={i} className="border-t border-line">
                <td className="px-4 py-3 font-bold">
                  {r.handle ? `@${r.handle}` : "—"}
                </td>
                <td className="px-4 py-3">{r.display_name ?? "—"}</td>
                <td className="px-4 py-3">
                  {new Date(r.created_at).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Which services are switched on (yes or no only: no key is ever shown) and what each one still needs. */
function ServicesPanel() {
  const [s, setS] = useState<{ ai: boolean; payments: boolean; push: boolean; cloudAdmin: boolean } | null>(null);
  useEffect(() => {
    void fetch("/api/services").then((r) => r.json()).then(setS).catch(() => {});
  }, []);
  const rows: [string, boolean | undefined, string][] = [
    ["Wis AI, Writing Tools, timetable photos", s?.ai, "Add ANTHROPIC_API_KEY in Vercel, Settings, Environment Variables."],
    ["Wisdawn One payments", s?.payments, "Add STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, a STRIPE_PRICE_ for each plan, and SUPABASE_SERVICE_ROLE_KEY. Point Stripe's webhook at /api/one/webhook."],
    ["Notifications while Wisdawn is closed", s?.push, "Run node scripts/make-vapid-keys.mjs on your computer, then add NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and SUPABASE_SERVICE_ROLE_KEY."],
  ];
  return (
    <section className="glass grid gap-2 rounded-2xl p-5" aria-label="Services">
      <h2 className="font-display text-h3 font-[700]">Services</h2>
      {rows.map(([name, on, need]) => (
        <div key={name} className="flex items-start gap-3 rounded-xl bg-subtle/60 p-3">
          <span className={on ? "mt-1 size-2.5 shrink-0 rounded-full bg-good" : "mt-1 size-2.5 shrink-0 rounded-full bg-warn"} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-bold">{name}: {s ? (on ? "on" : "not set up") : "checking…"}</span>
            {s && !on ? <span className="block text-caption font-semibold text-fg-2">{need}</span> : null}
          </span>
        </div>
      ))}
      <p className="text-caption font-semibold text-fg-3">After adding variables, redeploy on Vercel so they take effect. Keys are never shown here.</p>
    </section>
  );
}

export function OwnerConsole() {
  const c = useCloud();
  // The database decides who the owner is (is_app_owner: the owner account @wisdawn.founder). Nothing in the
  // browser can open this console: no Wisdawn ID typed in and no saved flag.
  const owner = useIsOwner();
  const [checked, setChecked] = useState(false);
  const [tab, setTab] = useState<"overview" | "people" | "reports" | "messages" | "announce" | "setup" | "device" | "posters" | "brand" | "live">("overview");
  useEffect(() => {
    ensureAccounts();
    const t = window.setTimeout(() => setChecked(true), c.id ? 2500 : 0);
    return () => window.clearTimeout(t);
  }, [c.id]);

  // Everyone else sees only a locked door: no numbers, no settings. A signed-in owner who isn't on the list yet
  // sees their account code and the one line to run in the Supabase SQL editor (only the dashboard can run it).
  if (!owner) return <OwnerLocked signedIn={Boolean(c.id)} checking={Boolean(c.id) && !checked} code={c.id} />;

  return (
    <div className="grid gap-6">
      <OwnerLiveBar />
      <div
        role="tablist"
        aria-label="Owner console"
        className="glass flex w-fit flex-wrap gap-1 rounded-2xl p-1"
      >
        {(
          [
            ["overview", Activity, "Overview"],
            ["people", Users, "People"],
            ["reports", ShieldAlert, "Reports"],
            ["messages", Inbox, "Messages"],
            ["announce", Radio, "Announce"],
            ["setup", ShieldCheck, "Setup check"],
            ["live", ServerCog, "Services"],
            ["posters", Megaphone, "Poster studio"],
            ["brand", Palette, "Brand kit"],
            ["device", Smartphone, "This device"],
          ] as const
        ).map(([k, Icon, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-xl px-4 font-bold",
              tab === k ? "bg-brand text-white" : "text-fg-2",
            )}
          >
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>
      {tab === "posters" ? <PosterStudio /> : null}
      {tab === "brand" ? <BrandKit /> : null}
      {tab === "device" ? <DeviceOverview /> : null}
      {tab === "overview" ? <OverviewPanel /> : null}
      {tab === "people" ? <PeoplePanel /> : null}
      {tab === "reports" ? <ReportsPanel /> : null}
      {tab === "announce" ? <AnnouncePanel /> : null}
      {tab === "messages" ? <MessagesPanel /> : null}
      {tab === "setup" ? <SetupCheck /> : null}
      {tab === "live" ? (
        <>
          <ServicesPanel />
          <LivePanel />
        </>
      ) : null}
    </div>
  );
}

function OwnerLocked({ signedIn, checking, code }: { signedIn: boolean; checking: boolean; code: string | null }) {
  const [copied, setCopied] = useState(false);
  // Makes exactly this signed-in account the owner and @wisdawn.founder, and removes any other account from the owner list.
  const line = code ? `delete from public.app_owner_accounts where user_id <> '${code}'; select public.make_owner('${code}', 'wisdawn.founder');` : "";
  return (
    <div className="mx-auto grid w-full max-w-xl justify-items-center gap-4 rounded-[32px] bg-[linear-gradient(160deg,#121a5c,#2234b8)] p-10 text-center text-white shadow-[0_30px_70px_-30px_rgb(0_0_0/0.7)]">
      {checking ? <FaceIdGlyph state="scanning" size={96} /> : <Lock className="size-10 text-white/85" aria-hidden />}
      <div>
        <p className="font-display text-h2 font-[700]">Owner console</p>
        <p className="mt-1 text-white/80">{checking ? "Checking…" : "This page is only for the owner of Wisdawn."}</p>
      </div>
      {signedIn && !checking && code ? (
        <details className="w-full rounded-2xl bg-white/10 p-4 text-left text-small">
          <summary className="cursor-pointer font-bold">I am the owner</summary>
          <p className="mt-2 text-white/80">Open Supabase, then SQL Editor, and run this line once. Only someone with access to the Wisdawn Supabase dashboard can do this.</p>
          <code className="mt-2 block break-all rounded-xl bg-black/30 p-3 font-mono text-caption">{line}</code>
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(line).then(() => setCopied(true))}
            className="mt-2 inline-flex h-9 items-center rounded-full bg-white px-4 text-small font-bold text-[#121a5c]"
          >
            {copied ? "Copied" : "Copy the line"}
          </button>
          <p className="mt-2 text-white/70">Then reopen this page. Your account becomes the owner and receives the permanent Wisdawn ID @wisdawn.founder, which nobody else can ever take.</p>
        </details>
      ) : null}
    </div>
  );
}

/** A live strip at the top of the console: it updates by itself, and the owner can turn on notifications here. */
function OwnerLiveBar() {
  const [perm, setPerm] = useState<string>("default");
  useEffect(() => {
    const t = window.setTimeout(() => setPerm("Notification" in window ? Notification.permission : "unsupported"), 0);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3">
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
        <span className="relative inline-flex size-2.5 rounded-full bg-ok-strong" />
      </span>
      <p className="text-small font-bold">Live</p>
      <p className="text-small font-semibold text-fg-2">Numbers, people and reports update by themselves every 20 seconds. New accounts, reports and messages are announced on any page while Wisdawn is open.</p>
      {perm === "default" ? (
        <button
          type="button"
          onClick={() => void Notification.requestPermission().then(setPerm)}
          className="ml-auto inline-flex h-9 items-center rounded-full bg-brand px-4 text-small font-bold text-white"
        >
          Notify me on this device
        </button>
      ) : perm === "granted" ? (
        <span className="ml-auto text-small font-bold text-ok-strong">Notifications on</span>
      ) : perm === "denied" ? (
        <span className="ml-auto text-caption font-semibold text-fg-3">Notifications are blocked in this browser’s settings.</span>
      ) : null}
    </div>
  );
}

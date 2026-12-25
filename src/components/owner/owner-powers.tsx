"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, CalendarCheck, Check, Crown, FileDown, Handshake, IdCard, Megaphone, Percent, ShieldAlert, Sparkles, Trash2, TrendingDown, TrendingUp, UserPlus, UserX, Users, Zap } from "lucide-react";
import { HoloTile } from "./holo";
import {
  currentAnnouncement,
  ownerAnnounce,
  ownerDeleteMessage,
  ownerEndAnnouncements,
  ownerGrowth,
  ownerReportDone,
  ownerReports,
  ownerStats,
  ownerSuspend,
  type Announcement,
  type GrowthDay,
  type OwnerReport,
  type OwnerStats,
} from "@/lib/cloud";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const setupMsg = (m: string) => (/function|schema|does not exist|owner only/i.test(m) ? "This needs the latest supabase/RUN_ME.sql in Supabase (and your account on the owner list)." : m);

/** Overview: the headline numbers and 30 days of growth (counts only, never content). */
export function OverviewPanel() {
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [days, setDays] = useState<GrowthDay[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    let live = true;
    const load = () =>
      Promise.all([ownerStats(), ownerGrowth(30)])
        .then(([s, g]) => live && (setStats(s), setDays(g), setErr("")))
        .catch((e: Error) => live && setErr(setupMsg(e.message)));
    void load();
    const t = window.setInterval(load, 20_000);
    return () => {
      live = false;
      window.clearInterval(t);
    };
  }, []);
  const total = useMemo(() => (days ?? []).reduce((a, d) => ({ s: a.s + d.signups, m: a.m + d.messages }), { s: 0, m: 0 }), [days]);
  // Insights worked out from the same real figures: this week against the week before, the best day, and how many
  // accounts have a Wisdawn ID or Wisdawn One. Nothing here is estimated.
  const insight = useMemo(() => {
    const d = days ?? [];
    const sum = (a: GrowthDay[], k: "signups" | "active" | "messages") => a.reduce((n, x) => n + x[k], 0);
    const thisWeek = d.slice(-7);
    const lastWeek = d.slice(-14, -7);
    const tw = sum(thisWeek, "signups");
    const lw = sum(lastWeek, "signups");
    const peak = d.reduce<GrowthDay | null>((b, x) => (!b || x.signups > b.signups ? x : b), null);
    const pct = (a?: number, b?: number) => (a != null && b ? Math.round((a / b) * 100) : null);
    return {
      tw,
      change: lw ? Math.round(((tw - lw) / lw) * 100) : null,
      peak: peak && peak.signups > 0 ? peak : null,
      idRate: pct(stats?.with_id, stats?.users),
      oneRate: pct(stats?.royal, stats?.users),
      activeAvg: thisWeek.length ? Math.round(sum(thisWeek, "active") / thisWeek.length) : null,
    };
  }, [days, stats]);
  const exportCsv = () => {
    const rows = [["Day", "New accounts", "Seen that day", "Messages sent"], ...(days ?? []).map((x) => [x.day, x.signups, x.active, x.messages])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wisdawn-growth-30-days.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  };
  const pctFmt = (n: number) => `${n}%`;
  return (
    <div className="grid gap-4">
      {err ? <p className="glass rounded-2xl p-4 text-small font-bold text-bad">{err}</p> : null}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <HoloTile label="Accounts" value={stats?.users} icon={Users} hue={211} />
        <HoloTile label="New this week" value={stats?.new_7d} icon={UserPlus} hue={186} />
        <HoloTile label="Active today" value={stats?.active_1d} icon={Activity} hue={135} />
        <HoloTile label="With a Wisdawn ID" value={stats?.with_id} icon={IdCard} hue={238} />
        <HoloTile label="Friendships" value={stats?.friendships} icon={Handshake} hue={165} />
        <HoloTile label="Wisdawn One" value={stats?.royal} icon={Crown} hue={46} />
      </div>
      <section className="glass grid gap-3 rounded-[24px] p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-h3 font-[700]">Insights</h2>
          <span className="text-small font-semibold text-fg-3">Worked out from the live numbers</span>
          <button type="button" onClick={exportCsv} disabled={!days?.length} className="ml-auto inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-small font-bold text-white disabled:opacity-50">
            <FileDown className="size-4" aria-hidden /> Download 30 days (CSV)
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <HoloTile
            label="Sign-ups, last 7 days"
            value={days ? insight.tw : null}
            icon={insight.change != null && insight.change < 0 ? TrendingDown : TrendingUp}
            hue={insight.change != null && insight.change < 0 ? 4 : 135}
            note={insight.change == null ? "No week before to compare" : `${insight.change > 0 ? "+" : ""}${insight.change}% on the week before`}
          />
          <HoloTile label="Best day" value={insight.peak?.signups ?? (days ? 0 : null)} icon={CalendarCheck} hue={30} note={insight.peak ? `${insight.peak.day}: new accounts` : "No sign-ups yet"} />
          <HoloTile label="Seen per day, this week" value={insight.activeAvg} icon={Zap} hue={198} note="Average" />
          <HoloTile label="Have a Wisdawn ID" value={insight.idRate} format={pctFmt} icon={Percent} hue={238} note="Share of all accounts" />
          <HoloTile label="On Wisdawn One" value={insight.oneRate} format={pctFmt} icon={Sparkles} hue={268} note="Share of all accounts" />
        </div>
      </section>
      <section className="glass grid gap-3 rounded-[24px] p-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="font-display text-h3 font-[700]">Last 30 days</h2>
          <span className="text-small font-semibold text-fg-3">{total.s} new accounts · {total.m} messages sent</span>
        </div>
        {days ? <GrowthChart days={days} /> : <div className="h-48 animate-pulse rounded-2xl bg-subtle" />}
        <p className="flex flex-wrap gap-4 text-caption font-semibold text-fg-3">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#3d5cff]" /> New accounts</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#f5a623]" /> Last seen that day</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-[#22b07d]" /> Messages (count only)</span>
        </p>
      </section>
    </div>
  );
}

function GrowthChart({ days }: { days: GrowthDay[] }) {
  const W = 720;
  const H = 200;
  const pad = 24;
  const maxBar = Math.max(1, ...days.map((d) => Math.max(d.signups, d.active)));
  const maxMsg = Math.max(1, ...days.map((d) => d.messages));
  const bw = (W - pad * 2) / days.length;
  const y = (v: number, m: number) => H - pad - (v / m) * (H - pad * 2);
  const line = days.map((d, i) => `${i ? "L" : "M"}${pad + i * bw + bw / 2} ${y(d.messages, maxMsg)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-52 w-full" role="img" aria-label="New accounts, activity and messages for the last 30 days">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad} x2={W - pad} y1={y(f * maxBar, maxBar)} y2={y(f * maxBar, maxBar)} stroke="currentColor" strokeOpacity="0.08" />
      ))}
      {days.map((d, i) => (
        <g key={d.day}>
          <rect x={pad + i * bw + bw * 0.18} y={y(d.signups, maxBar)} width={bw * 0.64} height={H - pad - y(d.signups, maxBar)} rx="3" fill="#3d5cff">
            <title>{`${d.day}: ${d.signups} new, ${d.active} last seen, ${d.messages} messages`}</title>
          </rect>
          {d.active ? <circle cx={pad + i * bw + bw / 2} cy={y(d.active, maxBar)} r="3" fill="#f5a623" /> : null}
        </g>
      ))}
      <path d={line} fill="none" stroke="#22b07d" strokeWidth="2" strokeLinejoin="round" />
      <text x={pad} y={H - 6} fontSize="11" fill="currentColor" opacity="0.5">{days[0]?.day.slice(5)}</text>
      <text x={W - pad} y={H - 6} fontSize="11" fill="currentColor" opacity="0.5" textAnchor="end">today</text>
      <text x={pad} y={14} fontSize="11" fill="currentColor" opacity="0.5">{maxBar}</text>
    </svg>
  );
}

const REASON: Record<string, string> = { adult: "Adult content", violence: "Violence", bullying: "Bullying", spam: "Spam", other: "Other" };

/** Reports from WisTalk: act on each one. The message text appears only if the reporter chose to include it. */
export function ReportsPanel() {
  const [list, setList] = useState<OwnerReport[] | null>(null);
  const [err, setErr] = useState("");
  const [show, setShow] = useState<"open" | "all">("open");
  const load = () =>
    ownerReports()
      .then((l) => (setList(l), setErr("")))
      .catch((e: Error) => setErr(setupMsg(e.message)));
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    const i = window.setInterval(() => void load(), 20_000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(i);
    };
  }, []);
  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const shown = (list ?? []).filter((r) => show === "all" || !r.handled);
  return (
    <section className="glass grid gap-4 rounded-[24px] p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-h3 font-[700]">Reports</h2>
        <span className="text-small font-semibold text-fg-3">{list ? `${list.filter((r) => !r.handled).length} open` : "Loading…"}</span>
        <div className="ml-auto flex gap-1 rounded-full bg-subtle p-1">
          {(["open", "all"] as const).map((k) => (
            <button key={k} type="button" onClick={() => setShow(k)} className={cn("h-8 rounded-full px-3 text-small font-bold", show === k ? "bg-surface shadow-sm" : "text-fg-2")}>
              {k === "open" ? "Open" : "All"}
            </button>
          ))}
        </div>
      </div>
      {err ? <p className="text-small font-bold text-bad">{err}</p> : null}
      {list && !shown.length ? <p className="text-small font-semibold text-fg-3">Nothing to review. Reports from WisTalk appear here.</p> : null}
      <ul className="grid gap-2">
        {shown.map((r) => (
          <li key={r.id} className={cn("grid gap-2 rounded-2xl border border-line bg-surface/60 p-4", r.handled && "opacity-60")}>
            <div className="flex flex-wrap items-center gap-2 text-caption font-bold">
              <span className="rounded-full bg-bad-soft px-2.5 py-0.5 text-bad">{REASON[r.reason] ?? r.reason}</span>
              <span className="text-fg-2">About {r.sender_handle ? `${r.sender_handle}` : "a deleted message"}</span>
              <span className="text-fg-3">by {r.reporter_handle ? `${r.reporter_handle}` : "someone"} · {new Date(r.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
            </div>
            <p className="whitespace-pre-wrap text-body">{r.shown_text || "The reporter didn't include the message text (chats are end-to-end encrypted)."}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void act(() => ownerReportDone(r.id, !r.handled))} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
                <Check className="size-4" aria-hidden /> {r.handled ? "Reopen" : "Handled"}
              </button>
              {r.message_id && r.sender_handle ? (
                <button type="button" onClick={() => void act(() => ownerDeleteMessage(r.message_id!))} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
                  <Trash2 className="size-4" aria-hidden /> Delete message
                </button>
              ) : null}
              {r.sender_id ? (
                <button type="button" onClick={() => void act(async () => (await ownerSuspend(r.sender_id!, 7, `Reported: ${REASON[r.reason] ?? r.reason}`), await ownerReportDone(r.id)))} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-bad-soft px-3 text-small font-bold text-bad">
                  <UserX className="size-4" aria-hidden /> Pause sender 7 days
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Announcements: one message shown to everyone in the app until it ends. */
export function AnnouncePanel() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [days, setDays] = useState(7);
  const [now, setNow] = useState<Announcement | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const load = () => currentAnnouncement().then(setNow);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <section className="glass grid gap-4 rounded-[24px] p-5">
      <h2 className="flex items-center gap-2 font-display text-h3 font-[700]">
        <Megaphone className="size-5" aria-hidden /> Announcement to everyone
      </h2>
      {now ? (
        <div className="grid gap-1 rounded-2xl bg-ink-soft p-4">
          <p className="text-caption font-bold text-ink">Showing now</p>
          <p className="font-bold">{now.title}</p>
          {now.body ? <p className="text-small font-semibold text-fg-2">{now.body}</p> : null}
          <button type="button" disabled={busy} onClick={async () => (setBusy(true), await ownerEndAnnouncements().catch((e: Error) => setMsg(setupMsg(e.message))), await load(), setBusy(false))} className="mt-1 justify-self-start text-small font-bold underline">
            End it
          </button>
        </div>
      ) : (
        <p className="text-small font-semibold text-fg-3">No announcement is showing.</p>
      )}
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMsg("");
          try {
            await ownerAnnounce(title.trim(), body.trim(), days);
            setTitle("");
            setBody("");
            setMsg("Published. Everyone sees it the next time they open Wisdawn.");
            await load();
          } catch (err) {
            setMsg(setupMsg((err as Error).message));
          } finally {
            setBusy(false);
          }
        }}
      >
        <input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} maxLength={80} placeholder="Title, e.g. New courses this week" className="h-11 rounded-xl border border-line bg-subtle px-3 font-semibold outline-none" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={400} rows={3} placeholder="A short message (optional)" className="rounded-xl border border-line bg-subtle px-3 py-2 font-semibold outline-none" />
        <label className="flex items-center gap-3 text-small font-bold">
          Show for
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="h-10 rounded-xl border border-line bg-subtle px-2 font-semibold">
            {[1, 3, 7, 14, 30].map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? "day" : "days"}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={busy || title.trim().length < 2}>
            Publish to everyone
          </Button>
          {msg ? <p className="text-small font-semibold text-fg-2">{msg}</p> : null}
        </div>
      </form>
      <p className="flex items-start gap-2 text-caption font-semibold text-fg-3">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> Announcements are public: everyone using Wisdawn can read them.
      </p>
    </section>
  );
}

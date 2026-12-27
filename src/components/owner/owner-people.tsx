"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, BadgeCheck, CalendarClock, Copy, Crown, Download, FileText, Globe2, Heart, KeyRound, MessageSquare, RefreshCw, Search, ShieldAlert, Users } from "lucide-react";
import { Dialog } from "@/components/ui/overlays";
import { PersonAvatar, type AvatarLook } from "@/components/art/avatar";
import { IdText } from "@/components/account/wisdawn-id-chip";
import { HoloTile } from "./holo";
import { formatWisNumber, ownerCleanup, ownerDeleteAccount, ownerPeople, ownerPerson, ownerRestore, ownerStats, ownerSuspend, ownerWorld, type OwnerPerson, type OwnerPersonDetail, type OwnerStats, type WorldPerson } from "@/lib/cloud";
import { ConfirmDelete, SwipeRow } from "@/components/ui/swipe-row";
import { cn } from "@/lib/cn";

type Filter = "real" | "online" | "today" | "week" | "members" | "unfinished";
type Sort = "recent" | "newest" | "name";

const DAY = 86_400_000;
const lastActive = (p: OwnerPerson, w?: WorldPerson) => Math.max(Date.parse(p.last_seen ?? p.joined), Date.parse(p.synced ?? p.joined), Date.parse(p.joined), w?.lastSeen ? Date.parse(w.lastSeen) : 0);
/** A country code ("IN") as its name in English ("India"). */
const countryName = (code?: string | null) => {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

function ago(t: number, now: number) {
  if (!now) return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const m = Math.max(0, Math.round((now - t) / 60000));
  if (m < 2) return "now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const AGE: Record<string, string> = { child: "Child", teen: "Teen", adult: "Adult" };

/** Who uses Wisdawn, live from the database (owner only). Messages and progress details are never shown. */
export function PeoplePanel() {
  const [people, setPeople] = useState<OwnerPerson[] | null>(null);
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("real");
  // Where and when each account was last on Wisdawn, and on what device (from Wisdawn's server).
  const [world, setWorld] = useState<Map<string, WorldPerson>>(new Map());
  const [toDelete, setToDelete] = useState<OwnerPerson | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [cleanupAsk, setCleanupAsk] = useState(false);
  const [notice, setNotice] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [now, setNow] = useState(0);
  // The person whose full profile is open (tap any row).
  const [openPerson, setOpenPerson] = useState<OwnerPerson | null>(null);

  const [tick, setTick] = useState(0);
  const reload = () => setTick((n) => n + 1);
  useEffect(() => {
    let live = true;
    const load = () =>
      // The database's list and the server's list of every account are joined, so nobody who signed up anywhere is
      // missed (an account with no profile row yet still shows as an unfinished sign-up), and either one alone is enough.
      Promise.all([ownerPeople("", 1000).catch((e: Error) => e), ownerStats().catch(() => null), ownerWorld().catch(() => null)]).then(([p, s, w]) => {
        if (!live) return;
        if (p instanceof Error && !w) {
          setErr(p.message);
          return;
        }
        const base = p instanceof Error ? [] : p;
        const known = new Set(base.map((x) => x.id).filter(Boolean));
        const extra: OwnerPerson[] = (w ?? [])
          .filter((x) => !known.has(x.id))
          .map((x) => ({ id: x.id, is_owner: x.owner, handle: x.handle, wis_number: x.wisNumber, display_name: x.name, age_band: x.band, country: x.country, level: null, joined: x.joined, last_seen: x.lastSeen, synced: null, member: x.member, friends: 0, discoverable: false }));
        setErr("");
        setPeople([...base, ...extra]);
        setStats(s);
        if (w) setWorld(new Map(w.map((x) => [x.id, x])));
        setNow(Date.now());
      });
    void load();
    // Fresh every minute while the console is open.
    const t = window.setInterval(load, 20_000);
    return () => {
      live = false;
      window.clearInterval(t);
    };
  }, [tick]);

  const shown = useMemo(() => {
    if (!people) return [];
    const needle = q.trim().toLowerCase().replace(/^@/, "");
    const digits = needle.replace(/\s/g, "");
    const w = (p: OwnerPerson) => (p.id ? world.get(p.id) : undefined);
    let list = people.filter((p) => {
      if (needle && !((p.handle ?? "").includes(needle) || (p.display_name ?? "").toLowerCase().includes(needle) || (digits && /^\d+$/.test(digits) && String(p.wis_number ?? "").startsWith(digits)))) return false;
      if (filter === "unfinished") return !p.handle;
      if (!p.handle) return false;
      if (filter === "online") return now - lastActive(p, w(p)) < 4 * 60_000;
      if (filter === "today") return now - lastActive(p, w(p)) < DAY;
      if (filter === "week") return now - Date.parse(p.joined) < 7 * DAY;
      if (filter === "members") return p.member;
      return true;
    });
    list = [...list].sort((a, b) =>
      sort === "name" ? (a.display_name ?? a.handle ?? "").localeCompare(b.display_name ?? b.handle ?? "") : sort === "newest" ? Date.parse(b.joined) - Date.parse(a.joined) : lastActive(b, w(b)) - lastActive(a, w(a)),
    );
    return list;
  }, [people, q, filter, sort, now, world]);

  const counts = useMemo(() => {
    const all = people ?? [];
    const p = all.filter((x) => x.handle);
    const w = (x: OwnerPerson) => (x.id ? world.get(x.id) : undefined);
    return {
      real: p.length,
      online: p.filter((x) => now - lastActive(x, w(x)) < 4 * 60_000).length,
      today: p.filter((x) => now - lastActive(x, w(x)) < DAY).length,
      week: p.filter((x) => now - Date.parse(x.joined) < 7 * DAY).length,
      members: p.filter((x) => x.member).length,
      unfinished: all.length - p.length,
      countries: new Set(p.map((x) => (x.id && world.get(x.id)?.seenCountry) || x.country).filter(Boolean)).size,
    };
  }, [people, now, world]);

  const deleteNow = async () => {
    if (!toDelete?.id) return;
    setDeleting(true);
    try {
      await ownerDeleteAccount(toDelete.id);
      setPeople((list) => (list ?? []).filter((x) => x.id !== toDelete.id));
      setNotice(`${toDelete.display_name || toDelete.handle || "The account"} was deleted.`);
      setToDelete(null);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "That account couldn't be deleted.");
    } finally {
      setDeleting(false);
    }
  };
  const cleanupNow = async () => {
    setDeleting(true);
    try {
      const n = await ownerCleanup();
      setNotice(n ? `${n} unfinished sign-up${n === 1 ? "" : "s"} removed.` : "No unfinished sign-ups older than a week.");
      setCleanupAsk(false);
      reload();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "That didn't go through.");
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    const rows = [["Wisdawn ID", "Number", "Name", "Age group", "Country", "Level", "Joined", "Last active", "Friends", "Wisdawn One", "Searchable"]];
    for (const p of shown)
      rows.push([p.handle ?? "", p.wis_number ? String(p.wis_number) : "", p.display_name ?? "", AGE[p.age_band ?? ""] ?? "", p.country ?? "", p.level ?? "", p.joined, new Date(lastActive(p)).toISOString(), String(p.friends), p.member ? "yes" : "no", p.discoverable ? "yes" : "no"]);
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "wisdawn-people.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (err)
    return (
      <div className="glass grid max-w-2xl gap-2 rounded-2xl p-6">
        <p className="font-display text-h3 font-[600]">People</p>
        <p className="text-fg-2">The people list couldn&apos;t load: {err}. If it says owner_people is missing, run supabase/RUN_ME.sql in Supabase (Setup check shows every step).</p>
      </div>
    );
  if (!people) return <p className="glass rounded-2xl p-6 font-semibold text-fg-2">Loading everyone who uses Wisdawn…</p>;

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <HoloTile label="Real accounts" value={counts.real} icon={Users} hue={211} />
        <HoloTile label="On Wisdawn now" value={counts.online} icon={Activity} hue={135} />
        <HoloTile label="Countries" value={counts.countries} icon={Globe2} hue={186} />
        <HoloTile label="Wisdawn One members" value={stats?.royal ?? counts.members} icon={Crown} hue={46} />
      </div>

      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl p-2">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl bg-subtle/70 px-3">
          <Search className="size-4 text-fg-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, Wisdawn ID or number" aria-label="Search people" className="h-10 min-w-0 flex-1 bg-transparent font-semibold outline-none" />
        </label>
        {(
          [
            ["real", `Real accounts ${counts.real}`],
            ["online", `On now ${counts.online}`],
            ["today", `Active today ${counts.today}`],
            ["week", `New this week ${counts.week}`],
            ["members", `Members ${counts.members}`],
            ["unfinished", `Unfinished ${counts.unfinished}`],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k} className={cn("h-10 rounded-xl px-3 text-small font-bold", filter === k ? "bg-brand text-white" : "text-fg-2 hover:bg-subtle")}>
            {label}
          </button>
        ))}
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort" className="h-10 rounded-xl bg-subtle/70 px-3 text-small font-bold">
          <option value="recent">Last active</option>
          <option value="newest">Newest</option>
          <option value="name">Name</option>
        </select>
        <button type="button" onClick={exportCsv} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-small font-bold text-fg-2 hover:bg-subtle">
          <Download className="size-4" aria-hidden /> Export
        </button>
      </div>

      {notice ? (
        <p className="glass flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-small font-semibold" role="status">
          {notice}
          <button type="button" onClick={() => setNotice("")} className="text-fg-3 hover:text-fg">
            Close
          </button>
        </p>
      ) : null}
      {filter === "unfinished" && counts.unfinished ? (
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <p className="text-small font-semibold text-fg-2">Unfinished sign-ups are accounts the app opened for setup that never got a Wisdawn ID. They aren&apos;t people you can reach.</p>
          <button type="button" onClick={() => setCleanupAsk(true)} className="h-10 rounded-full bg-[linear-gradient(160deg,#ef4444,#b91c1c)] px-4 text-small font-bold text-white">
            Remove those older than a week
          </button>
        </div>
      ) : null}

      {shown.length === 0 ? (
        <p className="glass rounded-2xl p-6 font-semibold text-fg-2">{people.length ? "No one matches." : "No accounts yet. Everyone who makes a Wisdawn account appears here."}</p>
      ) : (
        <div className="glass overflow-hidden rounded-2xl">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 bg-subtle/80 px-4 py-3 text-small font-bold md:grid">
            <span>Person</span>
            <span>Where</span>
            <span>Device</span>
            <span>Last on</span>
            <span>Joined</span>
            <span>Account</span>
          </div>
          <p className="border-t border-line px-4 py-2 text-caption font-semibold text-fg-3">Swipe a row to the left to delete it.</p>
          {shown.map((p, i) => {
            const w = p.id ? world.get(p.id) : undefined;
            const name = p.display_name || p.handle || "No name yet";
            const t = lastActive(p, w);
            const online = now - t < 4 * 60_000;
            const where = [w?.seenCity, countryName(w?.seenCountry) ?? p.country].filter(Boolean).join(", ");
            return (
              <SwipeRow key={(p.id ?? p.handle ?? "") + i} disabled={!p.id || Boolean(p.is_owner) || Boolean(w?.owner)} onDelete={() => setToDelete(p)}>
                <div
                  className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-line px-4 py-2.5 text-small md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto]", p.id && "cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04]")}
                  onClick={() => p.id && setOpenPerson(p)}
                  onKeyDown={(e) => e.key === "Enter" && p.id && setOpenPerson(p)}
                  tabIndex={p.id ? 0 : undefined}
                  role={p.id ? "button" : undefined}
                  aria-label={p.id ? `Open the full profile of ${name}` : undefined}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#3b82f6,#2445c8)] text-small font-bold text-white">
                      {name.slice(0, 1).toUpperCase()}
                      {online ? <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[var(--bg)] bg-ok" aria-label="On Wisdawn now" /> : null}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 font-bold">
                        <span className="truncate">{name}</span>
                        {p.member ? <BadgeCheck className="size-4 shrink-0 text-[#2f6bf0]" aria-label="Wisdawn One member" /> : null}
                        {p.age_band ? <span className="rounded-full bg-subtle px-1.5 text-caption font-bold text-fg-2">{AGE[p.age_band]}</span> : null}
                      </span>
                      <span className="block truncate text-caption font-semibold text-fg-3">
                        {p.handle ?? "No Wisdawn ID yet"}
                        {p.wis_number ? ` · ${formatWisNumber(p.wis_number)}` : ""}
                        <span className="md:hidden">{where ? ` · ${where}` : ""} · {online ? "on now" : ago(t, now)}</span>
                      </span>
                    </span>
                  </span>
                  <span className="hidden min-w-0 truncate md:block">{where || "–"}</span>
                  <span className="hidden min-w-0 truncate text-fg-2 md:block">{w?.device ?? "–"}</span>
                  <span className={cn("hidden md:block", online && "font-bold text-ok")}>{online ? "On now" : ago(t, now)}</span>
                  <span className="hidden md:block">{new Date(p.joined).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    <AccountActions person={p} onChanged={reload} />
                  </span>
                </div>
              </SwipeRow>
            );
          })}
        </div>
      )}
      {toDelete ? (
        <ConfirmDelete
          title={`Delete ${toDelete.display_name || toDelete.handle || "this account"}?`}
          body="Their account, Wisdawn ID, progress copy, friends, messages and files are removed for good. This can't be undone. To stop someone for a while instead, pause the account."
          busy={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={() => void deleteNow()}
        />
      ) : null}
      {cleanupAsk ? (
        <ConfirmDelete title="Remove unfinished sign-ups?" body="Accounts that never finished setup (no Wisdawn ID) and are more than a week old are removed for good. Real accounts are never touched." busy={deleting} onCancel={() => setCleanupAsk(false)} onConfirm={() => void cleanupNow()} />
      ) : null}
      <PersonSheet person={openPerson} onClose={() => setOpenPerson(null)} onChanged={reload} />
      <p className="text-caption font-semibold text-fg-3">Live from the Wisdawn cloud, refreshed every 20 seconds. Where and on what device come from each person&apos;s last visit (country for everyone, city for adults). Messages are end-to-end locked and learners&apos; progress is locked on their devices, so neither is shown here.</p>
    </div>
  );
}

/** Pause or restore an account (the database blocks a paused account from messaging, friend requests, groups
 *  and reels). Owner accounts can't be paused. */
function AccountActions({ person, onChanged }: { person: OwnerPerson; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!person.id) return <span className="text-fg-3">–</span>;
  if (person.is_owner) return <span className="rounded-full bg-subtle px-2.5 py-1 text-caption font-bold">Owner</span>;
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr("");
    try {
      await fn();
      setOpen(false);
      setWhy("");
      onChanged();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  if (person.suspended)
    return (
      <span className="flex items-center gap-2">
        <span className="rounded-full bg-bad-soft px-2.5 py-1 text-caption font-bold text-bad">
          Paused{person.suspended_until ? ` to ${new Date(person.suspended_until).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
        </span>
        <button type="button" disabled={busy} onClick={() => void run(() => ownerRestore(person.id!))} className="text-caption font-bold underline">
          Restore
        </button>
      </span>
    );
  return (
    <span className="relative inline-block">
      <button type="button" onClick={() => setOpen((x) => !x)} className="rounded-full bg-subtle px-3 py-1 text-caption font-bold hover:bg-subtle/70">
        Pause…
      </button>
      {open ? (
        <span className="absolute right-0 top-9 z-20 grid w-64 gap-2 rounded-2xl border border-line bg-surface p-3 text-left shadow-xl">
          <span className="text-caption font-bold">Pause {person.handle ?? "account"}</span>
          <input value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Reason (shown to them)" maxLength={300} className="h-9 rounded-xl border border-line bg-subtle px-3 text-small font-semibold outline-none" />
          <span className="grid grid-cols-3 gap-1.5">
            {[
              ["7 days", 7],
              ["30 days", 30],
              ["Until restored", null],
            ].map(([label, days]) => (
              <button key={String(label)} type="button" disabled={busy} onClick={() => void run(() => ownerSuspend(person.id!, days as number | null, why || "Broke the community rules"))} className="rounded-xl bg-bad-soft px-2 py-1.5 text-caption font-bold text-bad">
                {label}
              </button>
            ))}
          </span>
          {err ? <span className="text-caption font-bold text-bad">{err}</span> : null}
        </span>
      ) : null}
    </span>
  );
}

function InfoRow({ label, value, copyText, copied, onCopy }: { label: string; value: React.ReactNode; copyText?: string; copied: string; onCopy: (label: string, text: string) => void }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="text-small font-semibold text-fg-3">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1.5 text-right text-small font-bold">
        <span className="min-w-0 break-words">{value}</span>
        {copyText ? (
          <button type="button" onClick={() => onCopy(label, copyText)} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-subtle" aria-label={copied === label ? `${label} copied` : `Copy ${label}`}>
            <Copy className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </dd>
    </div>
  );
}

function InfoSection({ icon: Icon, hue, title, children }: { icon: typeof Users; hue: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-subtle/60 p-4 ring-1 ring-line">
      <h3 className="mb-1 flex items-center gap-2 font-display text-[1.02rem] font-[700]">
        <span className="glass-icon size-7 rounded-lg" style={{ ["--h" as string]: hue }} aria-hidden>
          <Icon className="size-3.5" />
        </span>
        {title}
      </h3>
      <dl className="divide-y divide-line">{children}</dl>
    </section>
  );
}

const when = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Never";
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : b >= 1024 ? `${Math.round(b / 1024)} KB` : `${b} bytes`);
const money = (cents: number, cur: string) => {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: cur }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${cur}`;
  }
};

/**
 * One person's full profile for the owner, live from the database (owner_person): who they are, how they sign
 * in, their Wisdawn One plan and payments, friends, and what they have done (as counts). Message text and
 * learning progress are locked end-to-end and on their own devices, so they are never shown, to anyone.
 */
function PersonSheet({ person, onClose, onChanged }: { person: OwnerPerson | null; onClose: () => void; onChanged: () => void }) {
  const [d, setD] = useState<OwnerPersonDetail | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [n, setN] = useState(0);
  const [copied, setCopied] = useState("");
  const [clock, setClock] = useState(0);
  const id = person?.id;
  useEffect(() => {
    if (!id) return;
    let live = true;
    const t = window.setTimeout(() => {
      setLoading(true);
      setErr("");
      ownerPerson(id)
        .then((x) => live && setD(x))
        .catch((e: Error) => live && setErr(e.message))
        .finally(() => live && setLoading(false));
    }, 0);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [id, n]);
  useEffect(() => {
    if (!id) return;
    const t0 = window.setTimeout(() => setClock(Date.now()), 0);
    const t = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(t);
    };
  }, [id]);
  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1500);
    } catch {}
  };
  if (!person) return null;
  const p = d?.profile;
  const name = p?.display_name || person.display_name || p?.handle || person.handle || "No name yet";
  const handle = p?.handle ?? person.handle;
  const lastSeen = Math.max(Date.parse(d?.last_sign_in_at ?? person.last_seen ?? person.joined), Date.parse(d?.synced ?? person.synced ?? person.joined));
  const activeNow = clock > 0 && clock - lastSeen < 15 * 60_000;
  const signIn = d
    ? [d.email ? `Email ${d.email}` : null, d.phone ? `Phone ${d.phone}` : null, d.is_anonymous ? "Passkey or Face ID (no email)" : null, ...(d.providers ?? []).filter((x) => x !== "anonymous" && x !== "email").map((x) => x[0].toUpperCase() + x.slice(1))].filter(Boolean).join(" · ") || "Passkey"
    : "…";
  return (
    <Dialog open={Boolean(person)} onClose={onClose} size="lg" title="Profile" description="Live from the Wisdawn cloud. Only you can see this.">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[linear-gradient(135deg,#3552f0,#5a5cff_55%,#7a4dff)] p-4 text-white">
          <span className="relative">
            <PersonAvatar name={name} size={64} look={(d?.look ?? undefined) as AvatarLook | undefined} ring />
            {activeNow ? <span className="absolute bottom-0 right-0 size-4 rounded-full border-2 border-white bg-ok" aria-label="Active now" /> : null}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-h3 font-[700]">{name}</p>
            <p className="truncate font-display text-[1.05rem] font-[700]">{handle ? <IdText id={handle} wordsClass="text-white/75" /> : "No Wisdawn ID yet"}</p>
            <p className="mt-1 flex flex-wrap gap-1.5 text-caption font-bold">
              {d?.is_owner || person.is_owner ? <span className="rounded-full bg-white/20 px-2 py-0.5">Owner</span> : null}
              {person.member ? <span className="rounded-full bg-white/20 px-2 py-0.5">Wisdawn One</span> : null}
              {person.suspended ? <span className="rounded-full bg-[#ffd0c2] px-2 py-0.5 text-[#8a1c00]">Paused</span> : null}
              <span className="rounded-full bg-white/20 px-2 py-0.5">{activeNow ? "Active now" : `Last active ${clock ? ago(lastSeen, clock) : "…"}`}</span>
            </p>
          </div>
          <button type="button" onClick={() => setN((x) => x + 1)} className="grid size-10 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Refresh this profile">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
          </button>
        </div>
        {err ? <p className="rounded-2xl bg-bad-soft p-3 text-small font-bold text-bad">{err}</p> : null}
        <div className="grid gap-3 md:grid-cols-2">
          <InfoSection icon={KeyRound} hue={211} title="Account">
            <InfoRow copied={copied} onCopy={copy} label="Name" value={name} />
            <InfoRow copied={copied} onCopy={copy} label="Wisdawn ID" value={handle ?? "None yet"} copyText={handle ?? undefined} />
            <InfoRow copied={copied} onCopy={copy} label="Wisdawn number" value={p?.wis_number || person.wis_number ? formatWisNumber((p?.wis_number ?? person.wis_number)!) : "–"} />
            <InfoRow copied={copied} onCopy={copy} label="Account code" value={<span className="font-mono text-[12px]">{person.id}</span>} copyText={person.id} />
            <InfoRow copied={copied} onCopy={copy} label="Signs in with" value={signIn} />
          </InfoSection>
          <InfoSection icon={CalendarClock} hue={30} title="Dates and times">
            <InfoRow copied={copied} onCopy={copy} label="Joined" value={when(d?.created_at ?? person.joined)} />
            <InfoRow copied={copied} onCopy={copy} label="Last signed in" value={when(d?.last_sign_in_at ?? person.last_seen)} />
            <InfoRow copied={copied} onCopy={copy} label="Progress last saved" value={when(d?.synced ?? person.synced)} />
            <InfoRow copied={copied} onCopy={copy} label="Profile changed" value={when(p?.updated_at)} />
            <InfoRow copied={copied} onCopy={copy} label="Last message sent" value={d ? when(d.messages.last) : "…"} />
          </InfoSection>
          <InfoSection icon={Globe2} hue={186} title="Profile">
            <InfoRow copied={copied} onCopy={copy} label="Age group" value={AGE[p?.age_band ?? person.age_band ?? ""] ?? "Not given"} />
            <InfoRow copied={copied} onCopy={copy} label="Country" value={p?.country || person.country || "Not given"} />
            <InfoRow copied={copied} onCopy={copy} label="Level" value={p?.level || person.level || "Not given"} />
            <InfoRow copied={copied} onCopy={copy} label="Findable by others" value={(p?.discoverable ?? person.discoverable) ? "Yes" : "No"} />
          </InfoSection>
          <InfoSection icon={Crown} hue={46} title="Wisdawn One and payments">
            <InfoRow copied={copied} onCopy={copy} label="Plan" value={d?.membership ? `${d.membership.plan ?? "Wisdawn One"} (${d.membership.status ?? "active"})` : person.member ? "Wisdawn One" : "Free"} />
            <InfoRow copied={copied} onCopy={copy} label="Started" value={when(d?.membership?.started_at)} />
            <InfoRow copied={copied} onCopy={copy} label="Renews or ends" value={d?.membership?.ends_at ? when(d.membership.ends_at) : d?.membership ? "No end date" : "–"} />
            <InfoRow copied={copied} onCopy={copy} label="Receipts" value={d ? String(d.receipts.count) : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Paid in total" value={d && Object.keys(d.receipts.totals).length ? Object.entries(d.receipts.totals).map(([c, v]) => money(v, c)).join(" + ") : d ? "Nothing yet" : "…"} />
          </InfoSection>
          <InfoSection icon={MessageSquare} hue={238} title="Activity">
            <InfoRow copied={copied} onCopy={copy} label="Messages sent" value={d ? d.messages.count.toLocaleString("en-GB") : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Groups" value={d ? String(d.groups) : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Reels posted" value={d ? String(d.reels) : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Files uploaded" value={d ? `${d.files.count} (${size(d.files.bytes)})` : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Help messages sent" value={d ? String(d.feedback) : "…"} />
          </InfoSection>
          <InfoSection icon={ShieldAlert} hue={4} title="Safety">
            <InfoRow copied={copied} onCopy={copy} label="Reports they made" value={d ? String(d.reports_made) : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Reports about their messages" value={d ? String(d.reports_against) : "…"} />
            <InfoRow copied={copied} onCopy={copy} label="Status" value={d?.suspension && (!d.suspension.until || Date.parse(d.suspension.until) > clock) ? `Paused${d.suspension.until ? ` until ${when(d.suspension.until)}` : ""}${d.suspension.reason ? `: ${d.suspension.reason}` : ""}` : "Active"} />
            <div className="flex justify-end py-2">
              <AccountActions person={person} onChanged={() => { onChanged(); setN((x) => x + 1); }} />
            </div>
          </InfoSection>
        </div>
        <InfoSection icon={Heart} hue={135} title={`Friends${d ? ` (${d.friends.length})` : ""}`}>
          {d && d.friends.length ? (
            d.friends.slice(0, 60).map((f) => <InfoRow copied={copied} onCopy={copy} key={f.id} label={f.name || "No name"} value={<span>{f.handle ?? "No ID"} <span className="font-semibold text-fg-3">since {new Date(f.since).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></span>} />)
          ) : (
            <p className="py-2 text-small font-semibold text-fg-3">{d ? "No friends yet." : "…"}</p>
          )}
          {d?.pending_requests ? <InfoRow copied={copied} onCopy={copy} label="Friend requests waiting" value={String(d.pending_requests)} /> : null}
        </InfoSection>
        <p className="flex items-start gap-2 text-caption font-semibold text-fg-3">
          <FileText className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Message text and learning progress are locked end-to-end and on their own devices, so they are never shown here, not even to the owner. Everything else is live.
        </p>
      </div>
    </Dialog>
  );
}

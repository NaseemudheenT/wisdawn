"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Download, Search } from "lucide-react";
import { formatWisNumber, ownerPeople, ownerRestore, ownerStats, ownerSuspend, type OwnerPerson, type OwnerStats } from "@/lib/cloud";
import { cn } from "@/lib/cn";

type Filter = "all" | "today" | "week" | "members";
type Sort = "recent" | "newest" | "name";

const DAY = 86_400_000;
const lastActive = (p: OwnerPerson) => Math.max(Date.parse(p.last_seen ?? p.joined), Date.parse(p.synced ?? p.joined), Date.parse(p.joined));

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
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [now, setNow] = useState(0);

  const [tick, setTick] = useState(0);
  const reload = () => setTick((n) => n + 1);
  useEffect(() => {
    let live = true;
    const load = () =>
      Promise.all([ownerPeople("", 1000), ownerStats()])
        .then(([p, s]) => {
          if (!live) return;
          setPeople(p);
          setStats(s);
          setNow(Date.now());
        })
        .catch((e: Error) => live && setErr(e.message));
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
    let list = people.filter((p) => {
      if (needle && !((p.handle ?? "").includes(needle) || (p.display_name ?? "").toLowerCase().includes(needle) || (digits && /^\d+$/.test(digits) && String(p.wis_number ?? "").startsWith(digits)))) return false;
      if (filter === "today") return now - lastActive(p) < DAY;
      if (filter === "week") return now - Date.parse(p.joined) < 7 * DAY;
      if (filter === "members") return p.member;
      return true;
    });
    list = [...list].sort((a, b) =>
      sort === "name" ? (a.display_name ?? a.handle ?? "").localeCompare(b.display_name ?? b.handle ?? "") : sort === "newest" ? Date.parse(b.joined) - Date.parse(a.joined) : lastActive(b) - lastActive(a),
    );
    return list;
  }, [people, q, filter, sort, now]);

  const counts = useMemo(() => {
    const p = people ?? [];
    return {
      all: p.length,
      today: p.filter((x) => now - lastActive(x) < DAY).length,
      week: p.filter((x) => now - Date.parse(x.joined) < 7 * DAY).length,
      members: p.filter((x) => x.member).length,
    };
  }, [people, now]);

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
        {(
          [
            ["Accounts", stats?.users ?? counts.all],
            ["Active today", counts.today],
            ["New this week", stats?.new_7d ?? counts.week],
            ["Wisdawn One members", stats?.royal ?? counts.members],
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="glass rounded-2xl p-4">
            <p className="text-caption font-bold text-fg-3">{label}</p>
            <p className="font-display text-h2 font-[700] tabular">{n.toLocaleString("en-GB")}</p>
          </div>
        ))}
      </div>

      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl p-2">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl bg-subtle/70 px-3">
          <Search className="size-4 text-fg-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, Wisdawn ID or number" aria-label="Search people" className="h-10 min-w-0 flex-1 bg-transparent font-semibold outline-none" />
        </label>
        {(
          [
            ["all", `Everyone ${counts.all}`],
            ["today", `Active today ${counts.today}`],
            ["week", `New this week ${counts.week}`],
            ["members", `Members ${counts.members}`],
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

      {shown.length === 0 ? (
        <p className="glass rounded-2xl p-6 font-semibold text-fg-2">{people.length ? "No one matches." : "No accounts yet. Everyone who makes a Wisdawn account appears here."}</p>
      ) : (
        <div className="glass overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[760px] text-left text-small">
            <thead className="bg-subtle/80">
              <tr>
                {["Person", "Wisdawn number", "Age group", "Country", "Last active", "Joined", "Friends", "Account"].map((h) => (
                  <th key={h} className="px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((p, i) => {
                const name = p.display_name || p.handle || "No name yet";
                const active = now - lastActive(p) < 15 * 60_000;
                return (
                  <tr key={(p.handle ?? "") + i} className="border-t border-line">
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-3">
                        <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#3b82f6,#2445c8)] text-small font-bold text-white">
                          {name.slice(0, 1).toUpperCase()}
                          {active ? <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[var(--bg)] bg-good" aria-label="Active now" /> : null}
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 font-bold">
                            <span className="truncate">{name}</span>
                            {p.member ? <BadgeCheck className="size-4 shrink-0 text-[#2f6bf0]" aria-label="Wisdawn One member" /> : null}
                          </span>
                          <span className="block truncate text-caption font-semibold text-fg-3">{p.handle ? `@${p.handle}` : "No Wisdawn ID yet"}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 tabular">{p.wis_number ? formatWisNumber(p.wis_number) : "–"}</td>
                    <td className="px-4 py-2.5">{AGE[p.age_band ?? ""] ?? "–"}</td>
                    <td className="px-4 py-2.5">{p.country || "–"}</td>
                    <td className="px-4 py-2.5">{ago(lastActive(p), now)}</td>
                    <td className="px-4 py-2.5">{new Date(p.joined).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="px-4 py-2.5 tabular">{p.friends}</td>
                    <td className="px-4 py-2.5">
                      <AccountActions person={p} onChanged={reload} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-caption font-semibold text-fg-3">Live from the Wisdawn cloud, refreshed every minute. Messages are end-to-end locked and learners&apos; progress is locked on their devices, so neither is shown here.</p>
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
          <span className="text-caption font-bold">Pause @{person.handle ?? "account"}</span>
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

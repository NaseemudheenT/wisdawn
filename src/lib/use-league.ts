"use client";

import { useEffect, useState } from "react";
import { leagueBoard, leagueSubmit, useCloud, type LeagueRow } from "@/lib/cloud";
import { dayKey } from "@/lib/dates";
import { weekStart, weekXp } from "@/lib/progress";
import type { LearnerState } from "@/lib/learner-store";

/**
 * The real weekly league. While signed in, the learner's XP for this week (one number) is saved to the Wisdawn
 * cloud and the board of real learners in their age group is fetched, then refreshed every minute. Signed out or
 * offline it returns null, and the league shows only the learner: never made-up people.
 */
export function useLeague(s: LearnerState | null | undefined) {
  const c = useCloud();
  const [board, setBoard] = useState<LeagueRow[] | null>(null);
  const [state, setState] = useState<"off" | "loading" | "live" | "error">("off");
  const xp = s ? weekXp(s) : 0;
  useEffect(() => {
    if (!c.configured || !c.id || !s?.profile) return;
    let live = true;
    const week = weekStart(dayKey(new Date()));
    const load = async () => {
      try {
        await leagueSubmit(week, xp).catch(() => {});
        const rows = await leagueBoard(week);
        if (live) {
          setBoard(rows);
          setState("live");
        }
      } catch {
        if (live) setState("error");
      }
    };
    const t0 = window.setTimeout(() => {
      setState((x) => (x === "live" ? x : "loading"));
      void load();
    }, 0);
    const t = window.setInterval(load, 60_000);
    return () => {
      live = false;
      window.clearTimeout(t0);
      window.clearInterval(t);
    };
  }, [c.configured, c.id, s?.profile, xp]);
  return { board: c.id ? board : null, state: c.id ? state : ("off" as const) };
}

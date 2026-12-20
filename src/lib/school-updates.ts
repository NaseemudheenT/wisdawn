"use client";

/**
 * Updates from the learner's own school or university: the latest notices, circulars, exam and holiday news from
 * its public website (read by /api/institution/news). New ones are flagged in Campus and announced with a
 * notification while Wisdawn is open. The website comes from setup (where the school was found) and can be changed.
 */
import { localStore } from "./local-store";

export type SchoolItem = { title: string; link: string; date?: string };
export type SchoolState = { site?: string; items: SchoolItem[]; seen: string[]; checked?: string; error?: string; source?: "feed" | "page" };

export const school = localStore<SchoolState>("wisdawn-school-updates", { items: [], seen: [] });

const id = (i: SchoolItem) => `${i.link}|${i.title}`.slice(0, 300);

export function setSchoolSite(site: string) {
  school.set((s) => ({ ...s, site: site.trim() || undefined, items: [], seen: [], checked: undefined, error: undefined }));
}

/** Reads the site now. Returns the items that are new since the last look (none on the very first read). */
export async function checkSchool(fallbackSite?: string): Promise<SchoolItem[]> {
  const st = school.get();
  const site = st.site ?? fallbackSite;
  if (!site) return [];
  try {
    const r = await fetch(`/api/institution/news?url=${encodeURIComponent(site)}`);
    const j = (await r.json()) as { ok?: boolean; reason?: string; items?: SchoolItem[]; source?: "feed" | "page" };
    if (!j.ok) {
      school.set((s) => ({ ...s, site, error: j.reason ?? "The website couldn't be read.", checked: new Date().toISOString() }));
      return [];
    }
    const items = (j.items ?? []).slice(0, 15);
    const first = st.checked === undefined || st.site !== site;
    const fresh = first ? [] : items.filter((i) => !st.seen.includes(id(i)));
    school.set((s) => ({ ...s, site, items, source: j.source, error: undefined, checked: new Date().toISOString(), seen: first ? items.map(id) : s.seen }));
    return fresh;
  } catch {
    school.set((s) => ({ ...s, site, error: "No connection right now.", checked: new Date().toISOString() }));
    return [];
  }
}

export function markSchoolSeen() {
  school.set((s) => ({ ...s, seen: [...new Set([...s.seen, ...s.items.map(id)])].slice(-200) }));
}
export const isNew = (s: SchoolState, i: SchoolItem) => !s.seen.includes(id(i));

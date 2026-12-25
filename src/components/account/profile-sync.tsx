"use client";

import { useEffect } from "react";
import { publishProfile, useCloud } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { estimatedLevel } from "@/lib/progress";

const FIND_KEY = "wisdawn-findable";
const SENT_KEY = "wisdawn-profile-sent";

/**
 * Keeps what other people see in WisTalk and Friends (name, avatar, level, country and age group) up to date in
 * the Wisdawn cloud, from the moment the learner is signed in and setup has saved their real name, and again
 * whenever any of it changes. Before, it was only sent when the Friends page was opened, so people appeared in
 * WisTalk without their avatar, level or age group (and the age group decides who may chat with whom).
 * The learner's own "findable" choice in Friends is kept.
 */
export function ProfileSync() {
  const c = useCloud();
  const s = useLearner();
  const p = s?.profile;
  const level = s ? estimatedLevel(s).working : null;
  const levelText = level ? `${level.code} ${level.name}` : "";
  const band = p ? audienceOf(p) : "adult";
  const ageBand: "child" | "teen" | "adult" = band === "child" || band === "teen" ? band : "adult";
  const lookJson = p?.look ? JSON.stringify(p.look) : "";
  useEffect(() => {
    if (!c.configured || !c.id || !p?.name || /^learner$/i.test(p.name.trim())) return;
    let findable = true;
    try {
      findable = localStorage.getItem(FIND_KEY) !== "0";
    } catch {}
    const sig = JSON.stringify([c.id, p.name, lookJson, levelText, p.country ?? "", findable, ageBand]);
    try {
      if (sessionStorage.getItem(SENT_KEY) === sig) return;
    } catch {}
    const t = window.setTimeout(() => {
      publishProfile({ name: p.name, look: p.look, level: levelText, country: p.country, discoverable: findable, ageBand })
        .then(() => {
          try {
            sessionStorage.setItem(SENT_KEY, sig);
          } catch {}
        })
        .catch(() => {});
    }, 1200);
    return () => window.clearTimeout(t);
    // p.look is covered by lookJson.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.configured, c.id, p?.name, lookJson, levelText, p?.country, ageBand]);
  return null;
}

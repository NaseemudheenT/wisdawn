"use client";

import { useEffect, useRef } from "react";
import { useCloud } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { earnedCertificates } from "@/lib/earned";
import { recordSelfPaced } from "@/lib/credentials";
import { useToast } from "@/components/ui/overlays";
import { islandNotice } from "@/lib/live-activity";

const SEEN = "wisdawn-certs-seen";
const ISSUED = (uid: string) => `wisdawn-certs-issued:${uid}`;
const readSet = (k: string) => {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(k) ?? "[]") as string[]);
  } catch {
    return new Set<string>();
  }
};
const writeSet = (k: string, v: Set<string>) => {
  try {
    localStorage.setItem(k, JSON.stringify([...v]));
  } catch {}
};

/**
 * Certificates come by themselves: when a learner passes a level or finishes a course unit, Wisdawn tells them,
 * and (when they're signed in to the cloud) records it with a public check page, without a button to press.
 */
export function AutoCredentials() {
  const s = useLearner();
  const c = useCloud();
  const { toast } = useToast();
  const busy = useRef(false);
  const titles = s?.profile ? earnedCertificates(s).map((e) => e.title).join("|") : "";

  useEffect(() => {
    if (!s?.profile || !titles) return;
    const earned = earnedCertificates(s);
    const seen = readSet(SEEN);
    const fresh = earned.filter((e) => !seen.has(e.title));
    if (fresh.length) {
      fresh.forEach((e) => seen.add(e.title));
      writeSet(SEEN, seen);
      for (const e of fresh) toast({ title: `Certificate earned: ${e.title}`, body: "Find it in Profile → Certificates.", tone: "ok" });
      islandNotice("🏅", fresh.length > 1 ? `${fresh.length} certificates earned` : "Certificate earned");
    }
    if (!c.id || busy.current) return;
    const uid = c.id;
    const issued = readSet(ISSUED(uid));
    const todo = earned.filter((e) => !issued.has(e.title));
    if (!todo.length) return;
    busy.current = true;
    void (async () => {
      for (const e of todo) {
        try {
          await recordSelfPaced(s.profile?.name ?? "Learner", e);
          issued.add(e.title);
          writeSet(ISSUED(uid), issued);
        } catch {
          break; // cloud not ready (or offline): try again next time
        }
      }
      busy.current = false;
    })();
  }, [titles, c.id, s, toast]);
  return null;
}

"use client";

import { useEffect } from "react";
import { assignWisdawnId, myCloudHandle, useCloud } from "@/lib/cloud";
import { currentAccountId, ensureAccounts, setAccountName, setReservedId } from "@/lib/accounts";
import { readLearner } from "@/lib/learner-store";
import { idNamePart } from "@/lib/wisdawn-id";

/**
 * Keeps the Wisdawn ID this device shows the same as the cloud's, once setup has saved the person's real name.
 * It only reads the cloud's ID (setup makes it), so it can never make an ID from the placeholder name "Learner".
 * One repair: an account whose cloud ID was made from that placeholder asks Wisdawn once for an ID from its real
 * name (the database replaces only such placeholder IDs; see supabase/FIX_IDS.sql).
 */
export function IdSync() {
  const c = useCloud();
  // Repair: accounts made before setup saved the name with a cloud ID kept "Learner" on this device, which hid
  // them on the sign-in page. Their real name is in the learner's own profile.
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const me = ensureAccounts().find((a) => a.id === currentAccountId());
        const real = readLearner()?.profile?.name?.trim();
        if (me && real && !/^learner$/i.test(real) && (!me.name.trim() || /^learner$/i.test(me.name.trim()))) setAccountName(me.id, real);
      } catch {}
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!c.id) return;
    let live = true;
    const t = window.setTimeout(async () => {
      const me = ensureAccounts().find((a) => a.id === currentAccountId());
      // Setup has not saved a real name yet: leave the ID to setup.
      if (!me || !me.name.trim() || /^learner$/i.test(me.name.trim())) return;
      try {
        let id = await myCloudHandle();
        if (!id) return;
        if (id.startsWith("learner.") && idNamePart(me.name) !== "learner") id = await assignWisdawnId(me.name);
        if (live && id && (id !== me.handle || !me.idReserved)) setReservedId(me.id, id);
      } catch {}
    }, 2000);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [c.id]);
  return null;
}

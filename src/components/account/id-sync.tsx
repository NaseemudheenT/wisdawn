"use client";

import { useEffect } from "react";
import { assignWisdawnId, useCloud } from "@/lib/cloud";
import { currentAccountId, ensureAccounts, setReservedId } from "@/lib/accounts";

/**
 * Keeps the Wisdawn ID this device shows the same as the cloud's, on every start once signed in. The cloud is
 * the source of truth (for example after the founder receives @wisdawn.founder from the dashboard, or after an
 * ID was only saved on the device during setup): the device's copy follows it.
 */
export function IdSync() {
  const c = useCloud();
  useEffect(() => {
    if (!c.id) return;
    let live = true;
    const t = window.setTimeout(() => {
      const me = ensureAccounts().find((a) => a.id === currentAccountId());
      if (!me) return;
      void assignWisdawnId(me.name, me.handle)
        .then((id) => {
          if (live && id && (id !== me.handle || !me.idReserved)) setReservedId(me.id, id);
        })
        .catch(() => {});
    }, 1500);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [c.id]);
  return null;
}

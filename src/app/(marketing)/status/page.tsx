import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { PASSKEY_SITE, passkeyStatus, proxyStatus } from "@/lib/server/passkey-status";
import { adminReady } from "@/lib/server/supabase-admin";
import { aiStatus } from "@/lib/server/ai";
import { DeviceCheck } from "@/components/account/device-check";

export const metadata: Metadata = { title: "Status" };

/**
 * Public status: is Wisdawn's sign-in ready? No accounts or data, only whether each service answers. Checked at
 * most once a minute and served like any other page.
 */
export default async function StatusPage() {
  "use cache";
  cacheLife("minutes");
  const [p, route, ai] = await Promise.all([passkeyStatus(), proxyStatus(), aiStatus()]);
  const checked = new Date().toISOString().slice(0, 16).replace("T", " ");
  const rows = [
    { name: "Sign-in service", ok: p.status !== null && p.status < 500, line: p.status === null ? `Not reachable: ${p.error}` : `Answering (status ${p.status})` },
    { name: "Passkeys", ok: p.status === 200, line: p.status === 200 ? "Switched on" : `Not ready: ${p.error ?? "no answer"}` },
    { name: "Wisdawn route to the cloud", ok: route.status === 200, line: route.status === null ? `Not reachable: ${route.note}` : `Status ${route.status}${route.note ? `: ${route.note}` : ""}` },
    { name: "Passkey sign-in through that route", ok: route.post === 200, line: route.post === null ? `Not reachable: ${route.postNote}` : `Status ${route.post}${route.postNote ? `: ${route.postNote}` : ""}` },
    { name: "Password sign-in", ok: adminReady(), line: adminReady() ? "Ready: accounts can set a password and sign in with their Wisdawn ID" : "Needs the server key (SUPABASE_SERVICE_ROLE_KEY) in Vercel's settings" },
    { name: "Wis AI", ok: ai.ok, line: ai.line },
    { name: "Passkey site", ok: p.matches, line: p.rpId ? `Made for ${p.rpId}${p.matches ? "" : `, but Wisdawn runs at ${PASSKEY_SITE}`}` : "Not reported" },
  ];
  return (
    <main className="mx-auto grid max-w-2xl gap-4 px-5 py-16">
      <h1 className="font-display text-[2.2rem] font-[800]">Wisdawn status</h1>
      <ul className="grid gap-3">
        {rows.map((r) => (
          <li key={r.name} className="glass rounded-2xl p-4">
            <p className="font-bold">
              {r.name}: {r.ok ? "OK" : "Needs attention"}
            </p>
            <p className="text-small font-semibold text-fg-2">{r.line}</p>
          </li>
        ))}
      </ul>
      <p className="text-caption font-semibold text-fg-3">Checked {checked} UTC. Refreshes every minute.</p>
      <DeviceCheck />
    </main>
  );
}

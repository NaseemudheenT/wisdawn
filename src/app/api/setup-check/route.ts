/**
 * Setup check: is the Wisdawn cloud ready for accounts, Face ID, friends, WisTalk, WisMeeting, files and the
 * owner console? Answers yes or no for each piece; never any data, key or value. Only the owner may ask: the request
 * must carry the owner's sign-in token, and the database itself confirms the account is the owner (is_app_owner).
 */
import { connection } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { admin, adminHeaders, adminReady } from "@/lib/server/supabase-admin";

const TABLES = ["profiles", "vaults", "friendships", "chat_keys", "chat_groups", "chat_members", "chat_messages", "chat_reports", "push_subscriptions", "royal_customers", "app_owner_accounts", "feedback", "announcements", "account_suspensions", "reserved_handles", "payment_receipts"] as const;

async function table(name: string, column = "*") {
  try {
    const r = await admin(`${name}?select=${column}&limit=1`);
    return r.ok;
  } catch {
    return false;
  }
}

async function fn(name: string, args: Record<string, unknown>) {
  try {
    const r = await admin(`rpc/${name}`, { method: "POST", body: JSON.stringify(args) });
    if (r.ok) return true;
    // An owner-only function that answers "owner only" exists; only "not found" means it is missing.
    const j = (await r.json().catch(() => ({}))) as { code?: string };
    return j.code === "P0001";
  } catch {
    return false;
  }
}

/** Does this sign-in token belong to the owner? Asked of the database with the caller's own token, never trusted from the browser. */
async function isOwner(req: Request) {
  const token = /^Bearer\s+(.+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token || !SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_app_owner`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
    return r.ok && (await r.json()) === true;
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  await connection();
  if (!(await isOwner(req))) return Response.json({ error: "Owner only." }, { status: 403, headers: { "cache-control": "no-store" } });
  const auth = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY }, cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<{ external?: Record<string, boolean>; passkeys_enabled?: boolean }>) : null))
    .catch(() => null);
  const signIn = {
    anonymousSignIns: Boolean(auth?.external?.anonymous_users),
    passkeys: Boolean(auth?.passkeys_enabled),
    emailSignIn: Boolean(auth?.external?.email),
  };
  if (!adminReady()) return Response.json({ signIn, database: null, note: "SUPABASE_SERVICE_ROLE_KEY is not set on the server, so the database can't be checked." }, { headers: { "cache-control": "no-store" } });

  // Does the server's key open this project at all? (401 means the key is wrong or from another project.)
  const keyStatus = await admin("").then((r) => r.status).catch(() => 0);
  const keyWorks = keyStatus >= 200 && keyStatus < 300;
  const tables = Object.fromEntries(await Promise.all(TABLES.map(async (t) => [t, await table(t)] as const)));
  const columns = {
    wisNumber: await table("profiles", "wis_number"),
    ageBand: await table("profiles", "age_band"),
    stripeSubscription: await table("royal_customers", "stripe_subscription"),
  };
  const functions = {
    findPeople: await fn("find_people", { q: "zzzz-no-one" }),
    inChatRoom: await fn("in_chat_room", { room: "dm:none" }),
    isWisdawnOne: await fn("is_wisdawn_one", {}),
    isAppOwner: await fn("is_app_owner", {}),
    ownerPeople: await fn("owner_people", { q: "", lim: 1 }),
    ownerGrowth: await fn("owner_growth", { days: 1 }),
    // From the same update as delete_my_account (which is never called here: it deletes).
    deleteMyAccount: await fn("my_files", {}),
  };
  const bucket = await fetch(`${SUPABASE_URL}/storage/v1/bucket/campus-files`, { headers: adminHeaders(), cache: "no-store" })
    .then((r) => r.ok)
    .catch(() => false);
  let ownerSet = false;
  try {
    const r = await admin("app_owner_accounts?select=user_id&limit=1");
    ownerSet = r.ok && ((await r.json()) as unknown[]).length > 0;
  } catch {}
  return Response.json({ signIn, keyWorks, database: { tables, columns, functions, filesBucket: bucket, ownerSet } }, { headers: { "cache-control": "no-store" } });
}

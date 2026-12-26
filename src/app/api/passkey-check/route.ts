/** Passkey check for the owner's tools: whether the cloud answers and which site its passkeys are made for. */
import { connection } from "next/server";
import { PASSKEY_SITE, passkeyStatus } from "@/lib/server/passkey-status";

export async function GET() {
  await connection();
  return Response.json({ ...(await passkeyStatus()), site: PASSKEY_SITE }, { headers: { "cache-control": "no-store" } });
}

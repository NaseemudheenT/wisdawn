/**
 * Network servers for WisMeeting and calls. STUN always; a TURN relay when the owner sets one up, so calls also
 * connect on strict school, office and mobile networks:
 *  - Cloudflare Realtime TURN: CF_TURN_KEY_ID + CF_TURN_API_TOKEN (short-lived credentials are made per request), or
 *  - any TURN service: TURN_URLS (comma-separated), TURN_USERNAME, TURN_CREDENTIAL.
 * The API token never leaves the server; only the relay's address and a short-lived login go to the browser.
 */
import { connection } from "next/server";

const STUN: RTCIceServer = { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] };

export async function GET() {
  await connection();
  const servers: RTCIceServer[] = [STUN];
  const keyId = process.env.CF_TURN_KEY_ID;
  const token = process.env.CF_TURN_API_TOKEN;
  if (keyId && token) {
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${keyId}/credentials/generate-ice-servers`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ ttl: 86400 }),
        cache: "no-store",
      });
      if (r.ok) {
        const j = (await r.json()) as { iceServers?: RTCIceServer | RTCIceServer[] };
        const got = Array.isArray(j.iceServers) ? j.iceServers : j.iceServers ? [j.iceServers] : [];
        servers.push(...got);
      }
    } catch {}
  } else if (process.env.TURN_URLS && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL) {
    servers.push({ urls: process.env.TURN_URLS.split(",").map((u) => u.trim()).filter(Boolean), username: process.env.TURN_USERNAME, credential: process.env.TURN_CREDENTIAL });
  }
  return Response.json({ iceServers: servers, relay: servers.length > 1 }, { headers: { "cache-control": "no-store" } });
}

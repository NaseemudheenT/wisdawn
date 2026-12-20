/**
 * Wakes the other people in a WisMessage room with a notification while Wisdawn is closed. The sender must be
 * signed in and in the room (the database's own rule decides, with the sender's token). Notifications say only
 * "New message" or "Incoming call": message text never leaves the devices. Needs VAPID keys
 * (NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT) and the cloud's service key on the server.
 */
import webpush from "web-push";
import { admin, adminReady, rpcAsUser, userFrom } from "@/lib/server/supabase-admin";

export async function POST(req: Request) {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv || !adminReady()) return Response.json({ sent: 0, reason: "not set up" }, { status: 503 });
  const { room, kind } = ((await req.json().catch(() => ({}))) ?? {}) as { room?: string; kind?: string };
  if (!room || room.length > 120 || (kind !== "message" && kind !== "call")) return Response.json({ error: "bad request" }, { status: 400 });
  const me = await userFrom(req);
  if (!me) return Response.json({ error: "sign in" }, { status: 401 });
  if ((await rpcAsUser<boolean>(req, "in_chat_room", { room })) !== true) return Response.json({ error: "not in this room" }, { status: 403 });

  let people: string[] = [];
  if (room.startsWith("dm:")) people = room.split(":").slice(1).filter((x) => x !== me.id);
  else {
    const r = await admin(`chat_members?group_id=eq.${encodeURIComponent(room.slice(2))}&select=user_id`);
    people = ((await r.json()) as { user_id: string }[]).map((x) => x.user_id).filter((x) => x !== me.id);
  }
  if (!people.length) return Response.json({ sent: 0 });
  const subs = (await (await admin(`push_subscriptions?user_id=in.(${people.map(encodeURIComponent).join(",")})&select=endpoint,p256dh,auth`)).json()) as { endpoint: string; p256dh: string; auth: string }[];
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:support@wisdawn.app", pub, priv);
  const payload = JSON.stringify(
    kind === "call"
      ? { title: "Incoming call", body: "A friend is calling you on WisMessage", url: "/campus?tab=people", tag: "call", renotify: true }
      : { title: "New message", body: "You have a new message on WisMessage", url: "/campus?tab=people", tag: `msg-${room}` },
  );
  let sent = 0;
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: kind === "call" ? 45 : 3600, urgency: kind === "call" ? "high" : "normal" });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await admin(`push_subscriptions?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: "DELETE" });
      }
    }),
  );
  return Response.json({ sent });
}

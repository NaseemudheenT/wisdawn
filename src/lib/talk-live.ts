"use client";

import { useEffect, useRef, useState } from "react";
import { cloud } from "./cloud";

/**
 * Online and typing indicators for a WisTalk chat. They travel on a private Realtime channel that only the
 * chat's members can join (the database checks membership), and carry no message content: only "here" and
 * "typing". If the private channel can't be opened (setup not finished), the chat simply shows neither.
 */
export function useTalkLive(room: string, me: string) {
  const [online, setOnline] = useState(false);
  const [typing, setTyping] = useState(false);
  const chan = useRef<ReturnType<NonNullable<ReturnType<typeof cloud>>["channel"]> | null>(null);
  const lastSent = useRef(0);
  useEffect(() => {
    const c = cloud();
    if (!c || !room || !me) return;
    let typingTimer = 0;
    const ch = c.channel(`talk:${room}`, { config: { private: true, presence: { key: me }, broadcast: { self: false } } });
    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState();
      setOnline(Object.keys(state).some((k) => k !== me));
    });
    ch.on("broadcast", { event: "typing" }, (msg) => {
      if ((msg.payload as { from?: string } | undefined)?.from === me) return;
      setTyping(true);
      window.clearTimeout(typingTimer);
      typingTimer = window.setTimeout(() => setTyping(false), 3500);
    });
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") void ch.track({ at: Date.now() });
    });
    chan.current = ch;
    return () => {
      window.clearTimeout(typingTimer);
      chan.current = null;
      void c.removeChannel(ch);
      setOnline(false);
      setTyping(false);
    };
  }, [room, me]);
  /** Call while the person types; sends at most every two seconds. */
  const sayTyping = () => {
    const now = Date.now();
    if (!chan.current || now - lastSent.current < 2000) return;
    lastSent.current = now;
    void chan.current.send({ type: "broadcast", event: "typing", payload: { from: me } });
  };
  return { online, typing, sayTyping };
}

"use client";

import { publicOrigin } from "@/lib/site";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPlus, Copy, GraduationCap, LogIn, Send, Trash2, UserPlus, Video } from "lucide-react";
import { Dialog, useToast } from "@/components/ui/overlays";
import { InvitePeople } from "./invite-people";
import { inviteToMeeting } from "@/lib/chat";
import type { Person } from "@/lib/cloud";
import { cleanRoom, newRoomCode, validRoom, MAX_PEOPLE } from "@/lib/live-room";
import { addPlan, planner, removePlan, dayKeyOf, fromKey } from "@/lib/planner";
import { Btn, Empty, field, Pane, Tile } from "./ui";

const noop = () => () => {};
const todayKey = () => dayKeyOf(new Date());
const originNow = () => publicOrigin();

/** Meetings: start one now, join with a code, or schedule one with a reminder and an invite link. */
export function MeetingsView() {
  const router = useRouter();
  const { toast } = useToast();
  const plans = planner.use();
  const today = useSyncExternalStore(noop, todayKey, () => "");
  const origin = useSyncExternalStore(noop, originNow, () => "");
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [picked, setPicked] = useState<Person[]>([]);
  const [meetName, setMeetName] = useState("");
  const [sending, setSending] = useState(false);
  const [inviteFor, setInviteFor] = useState<{ room: string; title: string } | null>(null);
  const [laterPicked, setLaterPicked] = useState<Person[]>([]);
  const invite = async (people: Person[], room: string, name: string) => {
    if (!people.length) return true;
    try {
      await inviteToMeeting(people.map((p) => p.id), room, name);
      toast({ title: people.length === 1 ? `${people[0].display_name || "@" + people[0].handle} is invited` : `${people.length} people invited`, body: "Their device rings with your WisMeeting invite.", tone: "ok" });
      return true;
    } catch (e) {
      toast({ title: "Invites weren't sent", body: (e as Error).message, tone: "warn" });
      return false;
    }
  };
  const startWith = async () => {
    setSending(true);
    const room = newRoomCode();
    const name = meetName.trim() || "WisMeeting";
    await invite(picked, room, name);
    setSending(false);
    router.push(`/live?room=${room}&host=1&name=${encodeURIComponent(name)}`);
  };
  const meetings = plans.filter((p) => p.kind === "meeting" && p.date >= today).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const link = (room: string, name: string) => `${origin}/live?room=${room}&name=${encodeURIComponent(name)}`;
  const copy = async (room: string, name: string) => {
    try {
      await navigator.clipboard.writeText(link(room, name));
      toast({ title: "Invite link copied", body: "Send it to the people you're meeting.", tone: "ok" });
    } catch {
      toast({ title: "Couldn't copy", body: link(room, name), tone: "warn" });
    }
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="grid content-start gap-5">
        <Pane title="Meet now">
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => router.push(`/live?room=${newRoomCode()}&host=1&name=${encodeURIComponent("Meeting")}`)} className="flex items-center gap-3 rounded-2xl bg-[#1f2fa8] p-4 text-left text-white">
              <Tile icon={Video} size={44} className="bg-white/15" />
              <span><span className="block font-bold">Start a meeting</span><span className="block text-caption font-semibold text-white/75">Video, screen share and chat, up to {MAX_PEOPLE} people</span></span>
            </button>
            <form
              className="flex items-center gap-2 rounded-2xl bg-subtle/70 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                const c = cleanRoom(code);
                if (validRoom(c)) router.push(`/live?room=${c}`);
                else toast({ title: "Check the code", body: "Meeting codes have 6 to 12 letters and numbers.", tone: "warn" });
              }}
            >
              <input className={field} value={code} onChange={(e) => setCode(cleanRoom(e.target.value))} placeholder="Meeting code" aria-label="Meeting code" />
              <Btn type="submit" disabled={code.length < 6} label="Join"><LogIn className="size-4" aria-hidden /></Btn>
            </form>
          </div>
          <p className="mt-3 text-caption font-semibold text-fg-3">Video and sound travel directly between your devices, encrypted. Nothing is recorded.</p>
        </Pane>
        <Pane title="Invite people">
          <div className="grid gap-3">
            <input className={field} value={meetName} onChange={(e) => setMeetName(e.target.value.slice(0, 80))} placeholder="Meeting name (optional), e.g. Physics study group" aria-label="Meeting name" />
            <InvitePeople picked={picked} onPick={setPicked} />
            <button type="button" disabled={sending} onClick={() => void startWith()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#1f2fa8] font-bold text-white disabled:opacity-60">
              <Video className="size-5" aria-hidden />
              {picked.length ? `Start and invite ${picked.length === 1 ? picked[0].display_name || "@" + picked[0].handle : `${picked.length} people`}` : "Start a meeting"}
            </button>
          </div>
        </Pane>
        <Pane title="Coming up">
          {meetings.length ? (
            <ul className="grid gap-2">
              {meetings.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-subtle/60 p-3">
                  <Tile icon={Video} size={38} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{m.title}</span>
                    <span className="block text-caption font-semibold text-fg-2">
                      {fromKey(m.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                      {m.time ? ` · ${m.time}` : ""} · code {m.room}
                    </span>
                  </span>
                  <Btn kind="quiet" onClick={() => { setLaterPicked([]); setInviteFor({ room: m.room!, title: m.title }); }} label="Invite friends"><UserPlus className="size-4" aria-hidden /></Btn>
                  <Btn kind="quiet" onClick={() => void copy(m.room!, m.title)} label="Copy invite link"><Copy className="size-4" aria-hidden /></Btn>
                  <Btn onClick={() => router.push(`/live?room=${m.room}&host=1&name=${encodeURIComponent(m.title)}`)}>Start</Btn>
                  <Btn kind="danger" onClick={() => removePlan(m.id)} label="Delete meeting"><Trash2 className="size-4" aria-hidden /></Btn>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={CalendarPlus} title="No meetings planned" body="Schedule one for a study group, a project or a club. Wisdawn reminds you ten minutes before." />
          )}
        </Pane>
      </div>
      <Dialog open={inviteFor !== null} onClose={() => setInviteFor(null)} title={`Invite to ${inviteFor?.title ?? "the meeting"}`} description="Friends get a WisMeeting invite in WisMessage and their device rings when it arrives.">
        <div className="grid gap-3">
          <InvitePeople picked={laterPicked} onPick={setLaterPicked} />
          <button
            type="button"
            disabled={!laterPicked.length || sending}
            onClick={async () => {
              if (!inviteFor) return;
              setSending(true);
              const ok = await invite(laterPicked, inviteFor.room, inviteFor.title);
              setSending(false);
              if (ok) setInviteFor(null);
            }}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#1f2fa8] font-bold text-white disabled:opacity-50"
          >
            <Send className="size-4" aria-hidden /> {laterPicked.length ? `Send ${laterPicked.length} invite${laterPicked.length === 1 ? "" : "s"}` : "Pick people to invite"}
          </button>
        </div>
      </Dialog>
      <div className="grid content-start gap-5">
        <Pane title="Schedule a meeting">
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const room = newRoomCode();
              const name = title.trim() || "Meeting";
              addPlan({ kind: "meeting", title: name, date, time: time || undefined, room, remind: 10 });
              setTitle("");
              void copy(room, name);
            }}
          >
            <input className={field} value={title} onChange={(e) => setTitle(e.target.value.slice(0, 80))} placeholder="What's it for?" aria-label="Meeting title" />
            <div className="grid grid-cols-2 gap-2">
              <input type="date" className={field} value={date} min={today} onChange={(e) => setDate(e.target.value)} aria-label="Date" required />
              <input type="time" className={field} value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time" />
            </div>
            <Btn type="submit" disabled={!date}>Schedule and copy invite</Btn>
          </form>
        </Pane>
        <Pane title="Classes">
          <p className="text-small font-semibold text-fg-2">Teachers and students: run a class with posts, assignments and submissions.</p>
          <Link href="/classes" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold"><GraduationCap className="size-4" aria-hidden /> Open Classes</Link>
        </Pane>
      </div>
    </div>
  );
}

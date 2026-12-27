"use client";

import { AccountGate } from "./account-gate";
import { PersonRow, ProfileSheet } from "@/components/campus/talk-profile";

import { audienceOf } from "@/lib/audience";

import { useRouter } from "next/navigation";
import { QrScanner, handleFromPass } from "@/components/ui/qr-scanner";

import { Check, ScanLine, Search, UserPlus, UserRoundX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PersonAvatar, type AvatarLook } from "@/components/art/avatar";
import { Switch } from "@/components/ui/fields";
import { acceptFriend, addFriend, findPeople, myFriends, publishProfile, removeFriend, suggestPeople, useCloud, type Friend, type Person } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { estimatedLevel } from "@/lib/progress";

const FIND_KEY = "wisdawn-findable";

/** Friendly words for database errors (most often: the Wisdawn setup has not been run in Supabase yet). */
function bandOf(p: Parameters<typeof audienceOf>[0]): "child" | "teen" | "adult" {
  const a = audienceOf(p);
  return a === "child" || a === "teen" ? a : "adult";
}

function say(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (/does not exist|schema cache|function .* not found|relation/i.test(m)) return "Friends are not switched on yet: the Wisdawn database setup still needs to be run.";
  if (/fetch|network/i.test(m)) return "No connection. Check the internet and try again.";
  if (/permission denied|row-level security|not allowed/i.test(m)) return "Friends couldn't load just now. Pull down to refresh, or try again in a moment.";
  return m;
}

function Row({ p, children }: { p: Person; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-subtle">
      <PersonAvatar name={p.display_name ?? p.handle} look={(p.look ?? undefined) as AvatarLook | undefined} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{p.display_name ?? p.handle}</span>
        <span className="block truncate text-small text-fg-3">
          {p.handle}
          {p.level ? ` · ${p.level}` : ""}
          {p.country ? ` · ${p.country}` : ""}
        </span>
      </span>
      <span className="flex shrink-0 gap-1.5">{children}</span>
    </li>
  );
}

/** Find people by Wisdawn ID or name, answer friend requests and see your friends. Needs a Wisdawn account. */
export function FriendsPanel() {
  const [scan, setScan] = useState(false);
  const router = useRouter();
  const cloud = useCloud();
  const s = useLearner();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Person[] | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [error, setError] = useState("");
  // The person whose profile is open from search: their full card comes before "Add friend".
  const [viewing, setViewing] = useState<Person | null>(null);
  const [findable, setFindable] = useState(() => (typeof window === "undefined" ? true : localStorage.getItem(FIND_KEY) !== "0"));
  const published = useRef(false);
  // Passkey and Face ID accounts have no email: being signed in is having a cloud account id.
  const signedIn = Boolean(cloud.id);

  // People you might know: real learners of your own age circle, picked by Wisdawn's server.
  const [suggested, setSuggested] = useState<Person[]>([]);
  const [asked, setAsked] = useState<Set<string>>(new Set());
  const refresh = () =>
    Promise.all([
      myFriends()
        .then(setFriends)
        .catch((e) => setError(say(e))),
      suggestPeople()
        .then(setSuggested)
        .catch(() => setSuggested([])),
    ]);

  // Show your name, avatar, level and country to people who search (if you allow it), then load your friends.
  useEffect(() => {
    if (!signedIn || !s?.profile || published.current) return;
    published.current = true;
    const { working } = estimatedLevel(s);
    publishProfile({ name: s.profile.name, look: s.profile.look, level: `${working.code} ${working.name}`, country: s.profile.country, discoverable: findable, ageBand: bandOf(s.profile) })
      .catch((e) => setError(say(e)))
      .finally(refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, s?.profile]);

  // Smart search in the top bar sends a Wisdawn ID or number here as ?find=… : search for it straight away.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const f = new URLSearchParams(window.location.search).get("find");
      if (f) setQ(f);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  // Search as you type (3 letters or more).
  useEffect(() => {
    if (!signedIn) return;
    const term = q.trim();
    if (term.length < 3) return;
    const t = window.setTimeout(() => {
      // People are added only from their account card: its scan code, or the exact Wisdawn ID printed on it.
      // Names can't be searched, so nobody can be found by browsing.
      const id = term.replace(/^@/, "").toLowerCase();
      const digits = term.replace(/\s/g, "");
      const isNumber = /^\d{10}$/.test(digits);
      if (!isNumber && /\d/.test(term)) return;
      findPeople(isNumber ? digits : id)
        .then((r) => {
          setFound(r.filter((p) => (isNumber ? String(p.wis_number) === digits : p.handle === id)));
          setError("");
        })
        .catch((e) => setError(say(e)));
    }, 350);
    return () => window.clearTimeout(t);
  }, [q, signedIn]);

  if (!cloud.configured || !signedIn) return <AccountGate compact what="Friends" />;

  const incoming = friends.filter((f) => f.status === "pending" && f.incoming);
  const outgoing = friends.filter((f) => f.status === "pending" && !f.incoming);
  const accepted = friends.filter((f) => f.status === "accepted");
  const act = (fn: () => Promise<void>) => fn().then(refresh).catch((e) => setError(say(e)));

  return (
    <div className="grid gap-4">
      <button type="button" onClick={() => setScan(true)} className="liquid-btn liquid-brand inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 font-bold text-white">
        <ScanLine className="size-4" aria-hidden /> Scan a friend&apos;s Wisdawn account card
      </button>
      <ProfileSheet
        me={cloud.id ?? ""}
        person={viewing}
        friend={viewing ? friends.find((f) => f.id === viewing.id) : undefined}
        onClose={() => setViewing(null)}
        onChanged={() => void refresh()}
        onMessage={() => {
          setViewing(null);
          router.push("/wistalk");
        }}
      />
      {scan ? (
        <QrScanner
          title="Scan a Wisdawn account card"
          hint="Your friend opens their Wisdawn account card. Scan its code to add them."
          onClose={() => setScan(false)}
          onResult={(text) => {
            setScan(false);
            if (!handleFromPass(text)) return setError("That isn't a Wisdawn account card.");
            const u = new URL(text);
            router.push(`/card${u.search}`);
          }}
        />
      ) : null}
      <label className="relative block">
        <span className="sr-only">Their Wisdawn ID name or Wisdawn number</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (e.target.value.trim().length < 3) setFound(null);
          }}
          placeholder="Their Wisdawn ID (@amira.silverlark) or 10-digit number"
          className="h-11 w-full rounded-full border border-line bg-subtle pl-10 pr-4 font-semibold outline-none focus:ring-4 focus:ring-ink/20"
          autoComplete="off"
        />
      </label>
      {error ? <p className="rounded-xl bg-bad-soft px-3 py-2 text-small font-semibold text-bad-strong">{error}</p> : null}
      {found ? (
        found.length ? (
          <div className="grid gap-2">
            {found.map((p) => (
              <PersonRow key={p.id} person={p} friend={friends.find((f) => f.id === p.id)} onOpen={() => setViewing(p)} />
            ))}
          </div>
        ) : (
          <p className="text-small text-fg-2">No account has that exact Wisdawn ID or number. Check it on their card, or scan the card.</p>
        )
      ) : null}

      {incoming.length ? (
        <section>
          <h3 className="mb-1 text-small font-bold text-fg-3">Friend requests</h3>
          <ul className="grid">
            {incoming.map((p) => (
              <Row key={p.id} p={p}>
                <button type="button" onClick={() => act(() => acceptFriend(p.id))} className="liquid-btn liquid-green inline-flex h-9 items-center gap-1 rounded-full px-3 text-small font-bold text-white">
                  <Check className="size-4" aria-hidden /> Accept
                </button>
                <button type="button" onClick={() => act(() => removeFriend(p.id))} aria-label={`Decline ${p.display_name ?? p.handle}`} className="grid size-9 place-items-center rounded-full bg-subtle text-fg-2">
                  <X className="size-4" aria-hidden />
                </button>
              </Row>
            ))}
          </ul>
        </section>
      ) : null}

      {suggested.filter((p) => !friends.some((f) => f.id === p.id)).length ? (
        <section>
          <h3 className="mb-1 text-small font-bold text-fg-3">People you might know</h3>
          <p className="mb-2 text-caption font-semibold text-fg-3">Real Wisdawn learners of your own age who let others find them, nearest first.</p>
          <ul className="flex gap-3 overflow-x-auto pb-2">
            {suggested
              .filter((p) => !friends.some((f) => f.id === p.id))
              .map((p) => (
                <li key={p.id} className="grid w-36 shrink-0 justify-items-center gap-1.5 rounded-2xl border border-line bg-elevated/70 p-3 text-center">
                  <button type="button" onClick={() => setViewing(p)} className="grid justify-items-center gap-1.5" aria-label={`Open ${p.display_name ?? p.handle}'s card`}>
                    <PersonAvatar name={p.display_name ?? p.handle} look={(p.look ?? undefined) as AvatarLook | undefined} size={56} />
                    <span className="w-full truncate text-small font-bold">{p.display_name ?? p.handle}</span>
                    <span className="w-full truncate text-caption text-fg-3">{p.country ?? p.level ?? ""}</span>
                  </button>
                  <button
                    type="button"
                    disabled={asked.has(p.id)}
                    onClick={() =>
                      act(async () => {
                        await addFriend(p.id);
                        setAsked((set) => new Set(set).add(p.id));
                      })
                    }
                    className="liquid-btn liquid-brand inline-flex h-8 items-center gap-1 rounded-full px-3 text-caption font-bold text-white disabled:opacity-60"
                  >
                    {asked.has(p.id) ? "Asked" : "Add friend"}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h3 className="mb-1 text-small font-bold text-fg-3">Your friends {accepted.length ? `(${accepted.length})` : ""}</h3>
        {accepted.length ? (
          <ul className="grid">
            {accepted.map((p) => (
              <Row key={p.id} p={p}>
                <button type="button" onClick={() => act(() => removeFriend(p.id))} aria-label={`Remove ${p.display_name ?? p.handle}`} className="grid size-9 place-items-center rounded-full bg-subtle text-fg-3 hover:text-bad-strong">
                  <UserRoundX className="size-4" aria-hidden />
                </button>
              </Row>
            ))}
          </ul>
        ) : (
          <p className="text-small text-fg-2">No friends yet. Search for someone above, or let them scan the QR code on the back of your pass.</p>
        )}
        {outgoing.length ? <p className="mt-2 text-small text-fg-3">Waiting for {outgoing.length} to accept.</p> : null}
      </section>

      <Switch
        checked={findable}
        onChange={(v) => {
          setFindable(v);
          localStorage.setItem(FIND_KEY, v ? "1" : "0");
          if (s?.profile) {
            const { working } = estimatedLevel(s);
            publishProfile({ name: s.profile.name, look: s.profile.look, level: `${working.code} ${working.name}`, country: s.profile.country, discoverable: v, ageBand: bandOf(s.profile) }).catch((e) => setError(say(e)));
          }
        }}
        label="Let people find me"
        description="Shows your name, avatar, level and country to people who search for your Wisdawn ID. Never your progress or email."
      />
    </div>
  );
}

/** "Add as friend" on a shared pass. */
export function AddFromPass({ handle, name }: { handle: string; name: string }) {
  const cloud = useCloud();
  const [state, setState] = useState<"idle" | "busy" | "done" | "self">("idle");
  const [error, setError] = useState("");
  if (!cloud.configured || !cloud.id) return <AccountGate compact what={`Adding ${name}`} />;
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        disabled={state !== "idle"}
        onClick={() => {
          setState("busy");
          findPeople(handle)
            .then((r) => {
              const p = r.find((x) => x.handle === handle.toLowerCase());
              if (!p) {
                setState("self");
                return;
              }
              return addFriend(p.id).then(() => setState("done"));
            })
            .catch((e) => {
              setError(say(e));
              setState("idle");
            });
        }}
        className="liquid-btn liquid-brand inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold text-white disabled:opacity-70"
      >
        {state === "done" ? <Check className="size-4" aria-hidden /> : <UserPlus className="size-4" aria-hidden />}
        {state === "done" ? "Request sent" : state === "self" ? "This is your own pass" : `Add ${name} as a friend`}
      </button>
      {error ? <p className="text-small font-semibold text-bad-strong">{error}</p> : null}
    </div>
  );
}

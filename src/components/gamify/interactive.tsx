"use client";

import { useState } from "react";
import { Check, Feather, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { learner } from "@/data/learner";
import { challengeInvites, rewards } from "@/data/gamification";
import { Avatar, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, useToast } from "@/components/ui/overlays";
import { Field, Input, Segmented, Switch } from "@/components/ui/fields";

export function RewardShop() {
  const [balance, setBalance] = useState(learner.quills);
  const [owned, setOwned] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<(typeof rewards)[number] | null>(null);
  const [filter, setFilter] = useState<"all" | "utility" | "cosmetic" | "challenge">("all");
  const { toast } = useToast();
  const list = filter === "all" ? rewards : rewards.filter((r) => r.kind === filter);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Filter rewards"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "utility", label: "Useful" },
            { value: "cosmetic", label: "Looks" },
            { value: "challenge", label: "Challenges" },
          ]}
        />
        <p className="flex items-center gap-2 font-display text-h3 font-[750] text-quill tabular" aria-live="polite">
          <Feather className="size-5" aria-hidden /> {balance} quills
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((r) => {
          const has = owned.includes(r.id);
          const short = balance < r.cost;
          return (
            <li key={r.id} className="flex flex-col rounded-lg border border-line bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-h3 font-[700]">{r.name}</h2>
                <Badge tone="quill" icon={<Feather aria-hidden />}>
                  {r.cost}
                </Badge>
              </div>
              <p className="mt-1 flex-1 text-small text-fg-2">{r.description}</p>
              <Button
                className="mt-4 self-start"
                size="sm"
                variant={has ? "ghost" : "secondary"}
                disabled={has || short}
                onClick={() => setConfirm(r)}
              >
                {has ? "Owned" : short ? `Need ${r.cost - balance} more` : "Get it"}
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-small text-fg-3">
        Quills are earned by learning, never sold for lessons. Every lesson, exercise and explanation is free to use without them.
      </p>
      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm ? `Get ${confirm.name}?` : ""}
        description={confirm ? `${confirm.cost} quills. You'll have ${balance - confirm.cost} left.` : ""}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!confirm) return;
                setBalance((b) => b - confirm.cost);
                setOwned((o) => [...o, confirm.id]);
                toast({ tone: "ok", title: `${confirm.name} added`, body: "Preview only: nothing is saved yet." });
                setConfirm(null);
              }}
            >
              Spend {confirm?.cost} quills
            </Button>
          </>
        }
      />
    </>
  );
}

export function FriendsPanel() {
  const [invites, setInvites] = useState(challengeInvites);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const { toast } = useToast();
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <Button icon={<UserPlus aria-hidden />} onClick={() => setOpen(true)}>
          Invite a friend
        </Button>
      </div>
      {invites.length ? (
        <section aria-labelledby="inv-h" className="mb-8">
          <h2 id="inv-h" className="mb-3 font-display text-h3 font-[700]">
            Challenge invitations
          </h2>
          <ul className="grid gap-3">
            {invites.map((i) => (
              <li key={i.title} className="flex flex-wrap items-center gap-4 rounded-lg border-2 border-hl-strong bg-surface p-4">
                <Avatar initials={i.initials} name={i.from} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{i.title}</p>
                  <p className="text-small text-fg-2">
                    From {i.from}. {i.expires}.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" icon={<X aria-hidden />} onClick={() => setInvites((x) => x.filter((y) => y !== i))}>
                    Decline
                  </Button>
                  <Button
                    size="sm"
                    icon={<Check aria-hidden />}
                    onClick={() => {
                      setInvites((x) => x.filter((y) => y !== i));
                      toast({ tone: "ok", title: "Challenge accepted", body: `You and ${i.from.split(" ")[0]} are in.` });
                    }}
                  >
                    Accept
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Invite a friend"
        description="They'll get a link to join and can study with you."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
              onClick={() => {
                setOpen(false);
                toast({ tone: "info", title: "Invitation ready", body: "Invitations are sent once accounts are connected in Phase 02." });
                setEmail("");
              }}
            >
              Send invitation
            </Button>
          </>
        }
      >
        <div className="grid gap-4 pb-2">
          <Field label="Friend's email">{(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
          <Switch defaultChecked label="Let them see my streak and level" />
        </div>
      </Dialog>
    </>
  );
}

export function LeagueRow({ rank, name, initials, xp, you, zone }: { rank: number; name: string; initials: string; xp: number; you?: boolean; zone: "up" | "down" | "stay" }) {
  return (
    <li
      className={cn(
        "flex items-center gap-4 px-4 py-3",
        you && "bg-hl-soft",
      )}
      aria-current={you ? "true" : undefined}
    >
      <span
        className={cn(
          "w-7 text-center font-display text-h3 font-[750] tabular",
          zone === "up" ? "text-ok" : zone === "down" ? "text-bad" : "text-fg-3",
        )}
      >
        {rank}
      </span>
      <Avatar initials={initials} name={name} size={40} ring={you} />
      <span className="min-w-0 flex-1 truncate font-bold">
        {name}
        {you ? <span className="font-normal text-fg-2"> (you)</span> : null}
      </span>
      <span className="font-display font-[700] tabular">{xp} XP</span>
    </li>
  );
}

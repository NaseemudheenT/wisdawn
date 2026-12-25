"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Crown } from "lucide-react";
import { AvatarEditor, PersonAvatar, type AvatarLook } from "@/components/art/avatar";
import { saveProfile, useLearner } from "@/lib/learner-store";
import { useMembership } from "@/components/one/plan-button";
import { useToast } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";

/** The avatar studio: a large live preview and the full editor; changes are saved when you press Save. */
export function AvatarStudio() {
  const s = useLearner();
  const member = useMembership();
  const { toast } = useToast();
  const [draft, setDraft] = useState<AvatarLook | null>(null);
  const p = s?.profile;
  if (!p) return null;
  const look = draft ?? p.look ?? {};
  const changed = draft !== null;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="grid content-start justify-items-center gap-4 lg:sticky lg:top-24">
        <motion.div
          key={JSON.stringify(look)}
          initial={{ scale: 0.96, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="rounded-full p-2 shadow-[0_30px_60px_-30px_rgb(10_16_60/0.6)]"
        >
          <PersonAvatar look={look} name={p.name} size={280} />
        </motion.div>
        <p className="font-display text-h3 font-[700]">{p.name}</p>
        <div className="flex gap-2">
          <Button
            disabled={!changed}
            onClick={() => {
              saveProfile({ ...p, look });
              setDraft(null);
              toast({ title: "Avatar saved", body: "It now shows on your card, in WisTalk and across Wisdawn.", tone: "ok" });
            }}
          >
            Save avatar
          </Button>
          {changed ? (
            <Button variant="secondary" onClick={() => setDraft(null)}>
              Undo changes
            </Button>
          ) : null}
        </div>
        {!member ? (
          <Link href="/one" className="flex w-full max-w-sm items-center gap-3 rounded-2xl bg-[linear-gradient(160deg,#1d2aa6,#0e1550)] p-4 text-left text-white">
            <Crown className="size-6 shrink-0 text-[#ffd25e]" aria-hidden />
            <span className="min-w-0">
              <span className="block font-bold">Wisdawn One</span>
              <span className="block text-caption font-semibold text-white/75">Members get every course, more friends and groups, and support Wisdawn.</span>
            </span>
          </Link>
        ) : null}
      </div>
      <div className="glass rounded-[28px] p-4 sm:p-6">
        <AvatarEditor name={p.name} value={look} gender={p.gender ?? ""} onChange={(l) => setDraft(l)} />
      </div>
    </div>
  );
}

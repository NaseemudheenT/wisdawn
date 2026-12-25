"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Crown, Sparkles } from "lucide-react";
import { AvatarEditor, type AvatarLook } from "@/components/art/avatar";
import { AvatarStudio3D } from "@/components/art/avatar-studio-3d";
import { saveProfile, useLearner } from "@/lib/learner-store";
import { useMembership } from "@/components/one/plan-button";
import { useToast } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";

/** Avatar Studio: a live, full-body 3D character preview and the existing complete appearance editor. */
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
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(320px,0.82fr)_minmax(0,1.18fr)]">
      <div className="grid content-start gap-4 xl:sticky xl:top-24">
        <motion.section
          key={JSON.stringify(look)}
          initial={{ opacity: 0, y: 10, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="relative overflow-hidden rounded-[30px] border border-white/15 bg-[#10152b] shadow-[0_30px_80px_-35px_rgba(10,16,60,.75)]"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(95,139,255,.28),transparent_55%),radial-gradient(ellipse_at_85%_80%,rgba(255,133,116,.14),transparent_40%)]" />
          <div className="relative z-10 flex items-center justify-between px-5 pt-5 text-white">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.22em] text-white/55">Wisdawn character</p>
              <h2 className="mt-1 font-display text-xl font-bold">Avatar Studio</h2>
            </div>
            <span className="grid size-10 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#b9ceff] shadow-inner">
              <Sparkles className="size-5" aria-hidden />
            </span>
          </div>
          <div className="relative">
            <AvatarStudio3D name={p.name} look={look} height={430} />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#10152b] to-transparent" />
          </div>
          <div className="relative z-10 flex items-center justify-between px-5 pb-5 text-white">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold">{p.name}</p>
              <p className="text-xs font-medium text-white/55">Your character, across Wisdawn</p>
            </div>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/75">3D preview</span>
          </div>
        </motion.section>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={!changed}
            onClick={() => {
              saveProfile({ ...p, look });
              setDraft(null);
              toast({ title: "Avatar saved", body: "Your character appearance has been saved to your Wisdawn profile.", tone: "ok" });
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
          <Link href="/one" className="flex w-full items-center gap-3 rounded-2xl bg-[linear-gradient(160deg,#1d2aa6,#0e1550)] p-4 text-left text-white">
            <Crown className="size-6 shrink-0 text-[#ffd25e]" aria-hidden />
            <span className="min-w-0">
              <span className="block font-bold">Wisdawn One</span>
              <span className="block text-caption font-semibold text-white/75">Members get every course, more friends and groups, and support Wisdawn.</span>
            </span>
          </Link>
        ) : null}
      </div>

      <section className="glass min-w-0 rounded-[28px] p-4 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-fg-3">Character workshop</p>
          <h2 className="mt-1 font-display text-h3 font-bold">Design every detail</h2>
          <p className="mt-1 text-sm text-fg-2">Change the face, skin, eyes, hairstyle, clothes, colours and accessories. Your 3D avatar updates as you customise it.</p>
        </div>
        <AvatarEditor name={p.name} value={look} gender={p.gender ?? ""} onChange={(l) => setDraft(l)} />
      </section>
    </div>
  );
}

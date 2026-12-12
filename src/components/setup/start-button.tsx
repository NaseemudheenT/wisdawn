"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { ButtonLink } from "@/components/ui/button";
import { anyPasskey, signInWithPasskey } from "@/lib/accounts";
import { FaceIdGlyph, type FaceState } from "@/components/account/face-id";

/**
 * New learners go to setup once (their account is made there); returning learners go
 * straight to their dashboard. Anyone with a passkey on this device can sign in with Face ID.
 */
export function StartButton() {
  const state = useLearner();
  const name = state?.profile?.name;
  const keys = useSyncExternalStore(
    () => () => {},
    anyPasskey,
    () => false,
  );
  const [face, setFace] = useState<FaceState>("idle");
  const [msg, setMsg] = useState("");
  const signIn = async () => {
    setFace("scanning");
    setMsg("");
    try {
      const ok = await signInWithPasskey();
      setFace(ok ? "success" : "idle");
    } catch (e) {
      setFace("error");
      setMsg(e instanceof Error && e.message.includes("another device") ? e.message : "Sign-in was cancelled. Try again, or press Start.");
    }
  };
  return (
    <>
      <ButtonLink
        href={name ? "/home" : "/setup"}
        size="lg"
        block
        iconRight={<ArrowRight aria-hidden />}
        className="h-16 text-h3 shadow-[0_18px_50px_-12px_rgb(53_82_240/0.95)] hover:-translate-y-0.5"
      >
        {name ? "Continue" : "Start"}
      </ButtonLink>
      {keys ? (
        <button type="button" onClick={() => void signIn()} className="glass mt-3 flex h-14 w-full items-center justify-center gap-3 rounded-2xl font-bold transition-transform hover:-translate-y-0.5">
          <FaceIdGlyph state={face} size={30} />
          Sign in with Face ID or passkey
        </button>
      ) : null}
      <p className="mt-4 min-h-5 text-small font-semibold text-fg-2" aria-live="polite">
        {msg || (name ? `Welcome back, ${name}` : "")}
      </p>
      {!name ? (
        <p className="mt-1 text-caption font-semibold text-fg-3">
          By starting you agree to the{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy policy
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}

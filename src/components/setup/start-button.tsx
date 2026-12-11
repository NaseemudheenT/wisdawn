"use client";

import { ArrowRight } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { ButtonLink } from "@/components/ui/button";

/** New learners go to setup once; returning learners go straight to their dashboard. */
export function StartButton() {
  const state = useLearner();
  const name = state?.profile?.name;
  return (
    <>
      <ButtonLink
        href={name ? "/home" : "/setup"}
        size="lg"
        block
        iconRight={<ArrowRight aria-hidden />}
        className="h-16 text-h3 shadow-[0_18px_50px_-12px_rgb(110_82_255/0.95)] hover:-translate-y-0.5"
      >
        {name ? "Continue" : "Start"}
      </ButtonLink>
      <p className="mt-4 h-5 text-small font-semibold text-fg-2">{name ? `Welcome back, ${name}` : ""}</p>
    </>
  );
}

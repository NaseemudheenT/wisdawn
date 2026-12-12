"use client";

import { useEffect } from "react";
import { audienceOf } from "@/lib/audience";
import { useLearner } from "@/lib/learner-store";
import { unlockAudio } from "@/lib/sfx";

/**
 * Tells the whole app who is learning: <html data-audience="child|teen|adult|senior">. Styles, motion, praise,
 * characters and the dashboard adapt to it. Also wakes the sound on the first tap.
 */
export function AudienceSync() {
  const s = useLearner();
  const audience = s?.profile ? audienceOf(s.profile) : null;
  useEffect(() => {
    const root = document.documentElement;
    if (audience) root.dataset.audience = audience;
    else delete root.dataset.audience;
  }, [audience]);
  useEffect(() => unlockAudio(), []);
  return null;
}

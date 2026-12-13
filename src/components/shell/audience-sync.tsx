"use client";

import { useEffect } from "react";
import { audienceOf } from "@/lib/audience";
import { useLearner } from "@/lib/learner-store";
import { refreshLiveWeather } from "@/lib/live-weather";
import { refreshSky } from "./preview";

/**
 * Tells the whole app who is learning: <html data-audience="child|teen|adult|senior">. Styles, motion, praise,
 * characters and the dashboard adapt to it.
 */
export function AudienceSync() {
  const s = useLearner();
  const audience = s?.profile ? audienceOf(s.profile) : null;
  useEffect(() => {
    const root = document.documentElement;
    if (audience) root.dataset.audience = audience;
    else delete root.dataset.audience;
  }, [audience]);
  // Real local weather (if turned on in the Control Center): refresh every 30 minutes.
  useEffect(() => {
    const run = async () => {
      if (await refreshLiveWeather()) refreshSky();
    };
    void run();
    const id = window.setInterval(run, 30 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);
  return null;
}

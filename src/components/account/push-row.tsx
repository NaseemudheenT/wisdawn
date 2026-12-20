"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { disablePush, enablePush, pushState } from "@/lib/push";
import { useToast } from "@/components/ui/overlays";
import { GlassIcon } from "@/components/ui/glyph";

/** Settings → Notifications: messages and calls while Wisdawn is closed. */
export function PushRow() {
  const { toast } = useToast();
  const [state, setState] = useState<Awaited<ReturnType<typeof pushState>> | "busy" | null>(null);
  useEffect(() => {
    void pushState().then(setState);
  }, []);
  const note =
    state === "on" ? "On for this device. Notifications never show message text." :
    state === "blocked" ? "Blocked in this browser's settings. Allow notifications for Wisdawn there, then try again." :
    state === "unsupported" ? "This browser can't show notifications while Wisdawn is closed. On iPhone and iPad, add Wisdawn to the Home Screen first." :
    state === "not-set-up" ? "Coming soon: the owner is switching this on for Wisdawn." :
    "New messages and calls reach you even when Wisdawn is closed.";
  return (
    <div className="ios-group overflow-hidden rounded-2xl">
      <div className="ios-cell flex min-h-[60px] items-center gap-3 px-4 py-3">
        <GlassIcon icon={BellRing} size={30} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">When Wisdawn is closed</span>
          <span className="block text-caption font-semibold text-fg-3">{note}</span>
        </span>
        {state === "on" || state === "off" || state === "busy" ? (
          <button
            type="button"
            disabled={state === "busy"}
            onClick={async () => {
              const was = state;
              setState("busy");
              try {
                if (was === "on") await disablePush();
                else await enablePush();
              } catch (e) {
                toast({ title: "Not changed", body: e instanceof Error ? e.message : "Try again.", tone: "warn" });
              }
              setState(await pushState());
            }}
            className="h-9 shrink-0 rounded-full bg-[#1f2fa8] px-4 text-small font-bold text-white disabled:opacity-50"
          >
            {state === "on" ? "Turn off" : "Turn on"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

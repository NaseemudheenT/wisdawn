"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/overlays";
import { MotionLayer } from "./motion";
import { SkyClock } from "./preview";
import { AudienceSync } from "./audience-sync";
import { AmbientEngine } from "@/components/studio/ambient";
import { Shortcuts } from "./shortcuts";
import { ReminderWatcher } from "./reminder-watcher";
import { LockScreen } from "@/components/account/lock-screen";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <MotionLayer />
      <SkyClock />
      <AudienceSync />
      <AmbientEngine />
      <Shortcuts />
      <ReminderWatcher />
      <LockScreen />
    </ToastProvider>
  );
}

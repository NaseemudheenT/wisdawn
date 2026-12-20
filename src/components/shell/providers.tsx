"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/ui/overlays";
import { MotionLayer } from "./motion";
import { SkyClock } from "./preview";
import { AudienceSync } from "./audience-sync";
import { AmbientEngine } from "@/components/studio/ambient";
import { Shortcuts } from "./shortcuts";
import { ReminderWatcher } from "./reminder-watcher";
import { LockScreen } from "@/components/account/lock-screen";
import { SpeechBar } from "./speech-bar";
import { PermissionSheet } from "./permission-sheet";
import { LanguageSync } from "@/lib/i18n";
import { CourseSwitch } from "./course-switch";
import { Transitions } from "./transitions";
import { AutoCredentials } from "@/components/account/auto-credentials";
import { UpdateNotice } from "./update-notice";
import { Wis } from "@/components/wis/wis";

export function Providers({ children }: { children: ReactNode }) {
  return (
    // Motion follows the system's Reduce motion: transitions become instant fades for people who ask for less movement.
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      {children}
      <MotionLayer />
      <SkyClock />
      <AudienceSync />
      <AmbientEngine />
      <Shortcuts />
      <ReminderWatcher />
      <SpeechBar />
      <PermissionSheet />
      <LanguageSync />
      <CourseSwitch />
      <Transitions />
      <AutoCredentials />
      <UpdateNotice />
      <Wis />
      <LockScreen />
    </ToastProvider>
    </MotionConfig>
  );
}

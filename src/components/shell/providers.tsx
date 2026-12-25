"use client";

import { ProgressSync } from "@/components/account/progress-sync";
import { OfflineReady } from "./offline-ready";
import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/ui/overlays";
import { SkyClock } from "./preview";
import { AudienceSync } from "./audience-sync";
import { AmbientEngine } from "@/components/studio/ambient";
import { Shortcuts } from "./shortcuts";
import { ReminderWatcher } from "./reminder-watcher";
import { CampusWatcher } from "@/components/campus/campus-watcher";
import { LockScreen } from "@/components/account/lock-screen";
import { SpeechBar } from "./speech-bar";
import { PermissionSheet } from "./permission-sheet";
import { LanguageSync } from "@/lib/i18n";
import { CourseSwitch } from "./course-switch";
import { AutoCredentials } from "@/components/account/auto-credentials";
import { UpdateNotice } from "./update-notice";
import { AnnouncementBanner } from "./announcement";
import { Wis } from "@/components/wis/wis";
import { DeviceNotice } from "./device-notice";

export function Providers({ children }: { children: ReactNode }) {
  return (
    // Motion follows the system's Reduce motion: transitions become instant fades for people who ask for less movement.
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      {children}
      <SkyClock />
      <AudienceSync />
      <AmbientEngine />
      <Shortcuts />
      <ReminderWatcher />
      <CampusWatcher />
      <ProgressSync />
      <OfflineReady />
      <SpeechBar />
      <PermissionSheet />
      <LanguageSync />
      <CourseSwitch />
      <AutoCredentials />
      <UpdateNotice />
      <AnnouncementBanner />
      <Wis />
      <LockScreen />
      <DeviceNotice />
    </ToastProvider>
    </MotionConfig>
  );
}

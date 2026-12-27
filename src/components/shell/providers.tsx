"use client";

import { ProgressSync } from "@/components/account/progress-sync";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { Later } from "./later";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/ui/overlays";
import { SkyClock } from "./preview";
import { AudienceSync } from "./audience-sync";
import { Shortcuts } from "./shortcuts";
import { LockScreen } from "@/components/account/lock-screen";
import { LanguageSync } from "@/lib/i18n";
import { CourseSwitch } from "./course-switch";

/* Helpers that aren't needed for the first screen load after the page is ready. */
const AmbientEngine = dynamic(() => import("@/components/studio/ambient").then((m) => m.AmbientEngine), { ssr: false });
const ReminderWatcher = dynamic(() => import("./reminder-watcher").then((m) => m.ReminderWatcher), { ssr: false });
const CampusWatcher = dynamic(() => import("@/components/campus/campus-watcher").then((m) => m.CampusWatcher), { ssr: false });
const SpeechBar = dynamic(() => import("./speech-bar").then((m) => m.SpeechBar), { ssr: false });
const PermissionSheet = dynamic(() => import("./permission-sheet").then((m) => m.PermissionSheet), { ssr: false });
const AutoCredentials = dynamic(() => import("@/components/account/auto-credentials").then((m) => m.AutoCredentials), { ssr: false });
const UpdateNotice = dynamic(() => import("./update-notice").then((m) => m.UpdateNotice), { ssr: false });
const IdSync = dynamic(() => import("@/components/account/id-sync").then((m) => m.IdSync), { ssr: false });
const ProfileSync = dynamic(() => import("@/components/account/profile-sync").then((m) => m.ProfileSync), { ssr: false });
const OwnerWatcher = dynamic(() => import("@/components/owner/owner-watcher").then((m) => m.OwnerWatcher), { ssr: false });
const FreshStart = dynamic(() => import("@/components/account/fresh-start").then((m) => m.FreshStart), { ssr: false });
const DeviceKeyOffer = dynamic(() => import("@/components/account/device-key-offer").then((m) => m.DeviceKeyOffer), { ssr: false });
const AnnouncementBanner = dynamic(() => import("./announcement").then((m) => m.AnnouncementBanner), { ssr: false });
const Wis = dynamic(() => import("@/components/wis/wis").then((m) => m.Wis), { ssr: false });
const DeviceNotice = dynamic(() => import("./device-notice").then((m) => m.DeviceNotice), { ssr: false });
const Presence = dynamic(() => import("@/components/account/presence").then((m) => m.Presence), { ssr: false });
const OfflineReady = dynamic(() => import("./offline-ready").then((m) => m.OfflineReady), { ssr: false });

export function Providers({ children }: { children: ReactNode }) {
  return (
    // Motion follows the system's Reduce motion: transitions become instant fades for people who ask for less movement.
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      {children}
      <SkyClock />
      <AudienceSync />
      <Shortcuts />
      <ProgressSync />
      <LanguageSync />
      <CourseSwitch />
      <LockScreen />
      <SpeechBar />
      <PermissionSheet />
      <Wis />
      <Later>
        <AmbientEngine />
        <ReminderWatcher />
        <CampusWatcher />
        <OfflineReady />
        <AutoCredentials />
        <UpdateNotice />
        <DeviceKeyOffer />
        <OwnerWatcher />
        <IdSync />
        <ProfileSync />
        <FreshStart />
        <AnnouncementBanner />
        <DeviceNotice />
        <Presence />
      </Later>
    </ToastProvider>
    </MotionConfig>
  );
}

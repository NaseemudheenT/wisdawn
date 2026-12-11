"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/overlays";
import { MotionLayer } from "./motion";
import { SkyClock } from "./preview";
import { AmbientEngine } from "@/components/studio/ambient";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <MotionLayer />
      <SkyClock />
      <AmbientEngine />
    </ToastProvider>
  );
}

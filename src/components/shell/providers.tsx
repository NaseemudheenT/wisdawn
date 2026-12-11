"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/overlays";
import { MotionLayer } from "./motion";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <MotionLayer />
    </ToastProvider>
  );
}

"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/overlays";
import { PreviewBar, PreviewProvider } from "./preview";
import { MotionLayer } from "./motion";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <PreviewProvider>
      <ToastProvider>
        {children}
        <PreviewBar />
        <MotionLayer />
      </ToastProvider>
    </PreviewProvider>
  );
}

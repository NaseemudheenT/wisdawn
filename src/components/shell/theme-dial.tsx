"use client";

import { useRef } from "react";
import { DaylightDial } from "@/components/ui/daylight-dial";
import { cn } from "@/lib/cn";
import { useTheme } from "./preview";

/**
 * Wisdawn's day and night switch: the Daylight Dial. Turn it (or click it) and the whole app
 * moves between day and night; the sky follows from the dial's centre. Choosing a side ends
 * Auto; the Auto chip beside it gives the clock back control.
 */
export function ThemeDial({
  size = 132,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const { dark, setTheme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={box}
      className={cn("shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <DaylightDial
        size={size}
        scene={false}
        value={dark ? "dark" : "light"}
        label="Day theme"
        nightColor="#a597ff"
        dayColor="#ffc43a"
        onChange={(v) => {
          const r = box.current?.getBoundingClientRect();
          setTheme(
            v === "light" ? "light" : "dark",
            r
              ? { x: r.left + r.width / 2, y: r.top + r.height / 2 }
              : undefined,
          );
        }}
      />
    </div>
  );
}

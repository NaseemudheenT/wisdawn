"use client";

import { Wismemoji3D } from "./wismemoji-3d";
import type { AvatarLook } from "./avatar";

/** Shared full-body 3D Wismemoji used throughout Wisdawn wherever a learner character appears. */
export function AvatarFigure({
  name,
  look,
  height = 260,
  className,
  halo = true,
}: {
  name: string;
  look?: AvatarLook;
  height?: number;
  className?: string;
  halo?: boolean;
}) {
  return (
    <div
      className={className}
      style={{ width: height * 0.5, height }}
      aria-label={`${name}’s Wismemoji`}
      role="img"
    >
      <Wismemoji3D
        name={name}
        look={look}
        variant="full"
        animate
        transparent
        height={height}
        className="size-full"
      />
    </div>
  );
}
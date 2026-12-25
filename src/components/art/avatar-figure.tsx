"use client";

import { AvatarFigure as ClassicFigure } from "./avatar-figure-classic";
import type { AvatarLook as ClassicLook } from "./avatar-classic";
import type { AvatarLook } from "./avatar";

/**
 * The full-body Avatar Studio character wherever a learner appears. It is drawn by the shared 3D renderer and
 * shown as a picture, so it costs nothing while it sits on the page (the Avatar Studio itself stays live 3D).
 */
export function AvatarFigure({ name, look, height = 260, className, halo }: { name: string; look?: AvatarLook; height?: number; className?: string; halo?: boolean }) {
  // The original Wisdawn full-body drawing (restored for launch).
  return <ClassicFigure name={name} look={look as ClassicLook} height={height} className={className} halo={halo} />;
}

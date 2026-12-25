"use client";

import { useAvatarPicture } from "./avatar-picture";
import type { AvatarLook } from "./avatar";

/**
 * The full-body Avatar Studio character wherever a learner appears. It is drawn by the shared 3D renderer and
 * shown as a picture, so it costs nothing while it sits on the page (the Avatar Studio itself stays live 3D).
 */
export function AvatarFigure({
  name,
  look,
  height = 260,
  className,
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
      aria-label={`${name}’s Avatar Studio`}
      role="img"
    >
      <FigurePicture name={name} look={look} />
    </div>
  );
}
function FigurePicture({ name, look }: { name: string; look?: AvatarLook }) {
  const url = useAvatarPicture(name, look, "full");
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt="" draggable={false} className="size-full object-contain" /> : <span className="block size-full animate-pulse rounded-[40%] bg-white/10" />;
}

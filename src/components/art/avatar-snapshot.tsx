"use client";

import { createRoot, extend, useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { loadAvatarManifest, Stage, type AvatarManifest } from "./avatar-studio-3d";
import type { AvatarLook } from "./avatar";

/**
 * One shared, hidden 3D renderer for every small avatar in Wisdawn. It draws the same Avatar Studio character
 * (the same Stage and lights) once per look and hands back a picture, so a page full of avatars uses one 3D
 * context instead of one each (browsers allow only about 16, and each one costs memory and battery).
 * Pictures are drawn one at a time, in order.
 */
type Variant = "portrait" | "full";
const SIZE: Record<Variant, { w: number; h: number }> = { portrait: { w: 256, h: 256 }, full: { w: 240, h: 480 } };
const CAMERA: Record<Variant, { position: [number, number, number]; fov: number }> = {
  portrait: { position: [0, 0.22, 3.25], fov: 42 },
  full: { position: [0, -0.18, 5.4], fov: 36 },
};

// Outside a <Canvas>, React Three Fiber needs the three.js building blocks registered once (a Canvas does this itself).
extend(THREE as unknown as Parameters<typeof extend>[0]);

let canvas: HTMLCanvasElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;
let queue: Promise<unknown> = Promise.resolve();

function Shot({ name, look, variant, manifest, done, fail }: { name: string; look?: AvatarLook; variant: Variant; manifest: AvatarManifest | null; done: (url: string) => void; fail: (e: unknown) => void }) {
  const { gl, scene, camera } = useThree();
  useLayoutEffect(() => {
    // Models load asynchronously: give them a moment when the studio models are in use.
    const wait = manifest ? 1200 : 0;
    let id = 0;
    const t = window.setTimeout(() => (id = requestAnimationFrame(() => {
      try {
        gl.render(scene, camera);
        done(gl.domElement.toDataURL("image/png"));
      } catch (e) {
        fail(e);
      }
    })), wait);
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(id);
    };
  }, [gl, scene, camera, done, fail, manifest]);
  return <Stage name={name} look={look} animate={false} transparent variant={variant} manifest={manifest} />;
}

/** A picture (PNG data URL) of this look, drawn by the shared renderer. */
export function snapshot(name: string, look: AvatarLook | undefined, variant: Variant = "portrait"): Promise<string> {
  const job = queue.then(
    () =>
      new Promise<string>((resolve, reject) => {
        const { w, h } = SIZE[variant];
        if (!canvas) canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        if (!root) root = createRoot(canvas);
        const r = root;
        const timer = window.setTimeout(() => reject(new Error("The avatar took too long to draw.")), 8000);
        let manifest: AvatarManifest | null = null;
        void loadAvatarManifest()
          .then((m) => {
            manifest = m;
          })
          .then(() =>
          r.configure({
            size: { width: w, height: h, top: 0, left: 0 },
            dpr: 1,
            frameloop: "never",
            camera: CAMERA[variant],
            gl: { antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" },
          }),
          )
          .then(() => {
            r.render(
              <Shot
                key={`${Date.now()}-${Math.random()}`}
                name={name}
                look={look}
                variant={variant}
                manifest={manifest}
                done={(url) => {
                  window.clearTimeout(timer);
                  resolve(url);
                }}
                fail={(e) => {
                  window.clearTimeout(timer);
                  reject(e);
                }}
              />,
            );
          })
          .catch((e) => {
            window.clearTimeout(timer);
            reject(e);
          });
      }),
  );
  queue = job.catch(() => undefined);
  return job;
}

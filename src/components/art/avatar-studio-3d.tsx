"use client";

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import type { AvatarLook } from "./avatar";
import { hairs, resolveLook, shirts, skins, eyeColors, LEGS } from "./avatar";

export type StudioView = "front" | "side" | "back";
type Props = { name: string; look?: AvatarLook; className?: string; height?: number; variant?: "full" | "portrait"; animate?: boolean; transparent?: boolean; view?: StudioView };

/* ---------- Studio models (GLB) -------------------------------------------------------------------------- */
/**
 * The founder's studio models, listed in /assets/avatars/manifest.json (see the README there). When the list
 * exists and has a base body, the studio builds the avatar from those models: the base for the chosen body,
 * then the hair, facial hair, top and glasses for the look, tinted with the look's colours and shaped with the
 * bases' morph targets. Until then (or if a model fails to load) the built-in 3D character is used.
 */
export type AvatarManifest = {
  base: { male?: string; female?: string };
  hair?: Record<string, string>;
  facial?: Record<string, string>;
  top?: Record<string, string>;
  glasses?: Record<string, string>;
};
let manifestPromise: Promise<AvatarManifest | null> | null = null;
export function loadAvatarManifest() {
  if (process.env.NEXT_PUBLIC_AVATAR_MODELS !== "1") return Promise.resolve(null);
  manifestPromise ??= fetch("/assets/avatars/manifest.json", { cache: "force-cache" })
    .then((r) => (r.ok ? (r.json() as Promise<AvatarManifest>) : null))
    .then((m) => (m && m.base && (m.base.male || m.base.female) ? m : null))
    .catch(() => null);
  return manifestPromise;
}
function useAvatarManifest() {
  const [m, setM] = useState<AvatarManifest | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    void loadAvatarManifest().then((x) => live && setM(x));
    return () => {
      live = false;
    };
  }, []);
  return m;
}
const LONG_STYLES = [1, 2, 8, 9, 11];
const bodyOf = (look?: AvatarLook) => (look?.body ?? (LONG_STYLES.includes(look?.style ?? 0) ? 1 : 0)) === 1 ? "female" : "male";
const url = (file: string) => `/assets/avatars/${file}`;
const extend = (loader: GLTFLoader) => {
  const draco = new DRACOLoader();
  draco.setDecoderPath("/draco/");
  loader.setDRACOLoader(draco);
};

/** Morph targets from the look: face shape, nose and eyes shape the base body's blend shapes. */
function morphsFor(L: ReturnType<typeof resolveLook>) {
  const face = [
    { jawWidth: 0.2, cheekboneHeight: 0.3 },
    { jawWidth: 0.45, cheekboneHeight: 0.15 },
    { jawWidth: 0.7, cheekboneHeight: 0.25 },
    { jawWidth: 0.1, cheekboneHeight: 0.55 },
    { jawWidth: 0.15, cheekboneHeight: 0.4 },
  ][L.face] ?? { jawWidth: 0.2, cheekboneHeight: 0.3 };
  const noseWidth = [0.1, 0, 0.05, 0.5, 0, 0.15][L.nose] ?? 0.1;
  const eyeSize = [0.4, 0.3, 0.55, 0.3, 0.4, 0.25, 0.2, 0.6, 0.1, 0.45][L.eyes] ?? 0.4;
  return { ...face, noseWidth, eyeSize, lipFullness: 0.2, shoulderWidth: 0.2, bodyWeight: 0.1 } as Record<string, number>;
}

function Part({ file, tint }: { file: string; tint: (o: THREE.Object3D) => void }) {
  const gltf = useLoader(GLTFLoader, url(file), extend);
  const scene = useMemo(() => {
    const c = gltf.scene.clone(true);
    tint(c);
    return c;
  }, [gltf.scene, tint]);
  return <primitive object={scene} />;
}

function GlbCharacter({ name, look, manifest }: { name: string; look?: AvatarLook; manifest: AvatarManifest }) {
  const L = resolveLook(name, look);
  const body = bodyOf(look);
  const base = manifest.base[body] ?? manifest.base.male ?? manifest.base.female!;
  const skin = skins[L.skin] ?? skins[0];
  const hair = hairs[L.hair] ?? hairs[0];
  const iris = eyeColors[L.eyeColor] ?? eyeColors[0];
  const top = shirts[L.shirt] ?? shirts[0];
  const morphs = useMemo(() => morphsFor(L), [L]);
  const tintBase = useMemo(
    () => (o: THREE.Object3D) =>
      o.traverse((n) => {
        const m = n as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = m.receiveShadow = true;
        if (m.morphTargetDictionary && m.morphTargetInfluences) for (const [k, v] of Object.entries(morphs)) {
          const i = m.morphTargetDictionary[k];
          if (i !== undefined) m.morphTargetInfluences[i] = v;
        }
        const nm = m.name.toLowerCase();
        const mat = Array.isArray(m.material) ? m.material[0] : m.material;
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        const own = mat.clone();
        if (nm.includes("skin") || nm.includes("body")) {
          own.color.set(skin);
          own.roughness = 0.58;
          own.metalness = 0;
          if (own instanceof THREE.MeshPhysicalMaterial) {
            own.sheen = 0.35;
            own.sheenColor = new THREE.Color("#ff9e80");
          }
        } else if (nm.includes("iris")) {
          own.color.set(iris);
          own.roughness = 0.08;
          if (own instanceof THREE.MeshPhysicalMaterial) own.clearcoat = 1;
        } else if (nm.includes("hair") || nm.includes("brow")) {
          own.color.set(hair);
          own.roughness = 0.45;
        } else return;
        m.material = own;
      }),
    [skin, iris, hair, morphs],
  );
  const tintHair = useMemo(
    () => (o: THREE.Object3D) =>
      o.traverse((n) => {
        const m = n as THREE.Mesh;
        if (!m.isMesh || !(m.material instanceof THREE.MeshStandardMaterial)) return;
        m.material = m.material.clone();
        (m.material as THREE.MeshStandardMaterial).color.set(hair);
        (m.material as THREE.MeshStandardMaterial).roughness = 0.45;
      }),
    [hair],
  );
  const tintTop = useMemo(
    () => (o: THREE.Object3D) =>
      o.traverse((n) => {
        const m = n as THREE.Mesh;
        if (!m.isMesh || !(m.material instanceof THREE.MeshStandardMaterial)) return;
        if (!m.name.toLowerCase().includes("main")) return; // only the part named "main" takes the chosen colour
        m.material = m.material.clone();
        (m.material as THREE.MeshStandardMaterial).color.set(top);
      }),
    [top],
  );
  const keep = useMemo(() => () => {}, []);
  const pick = (list: Record<string, string> | undefined, v: number) => list?.[String(v)];
  return (
    <group position={[0, -1.6, 0]}>
      <Part file={base} tint={tintBase} />
      {pick(manifest.hair, L.style) ? <Part file={pick(manifest.hair, L.style)!} tint={tintHair} /> : null}
      {pick(manifest.facial, L.facial) ? <Part file={pick(manifest.facial, L.facial)!} tint={tintHair} /> : null}
      {pick(manifest.top, L.top) ? <Part file={pick(manifest.top, L.top)!} tint={tintTop} /> : null}
      {pick(manifest.glasses, L.glasses) ? <Part file={pick(manifest.glasses, L.glasses)!} tint={keep} /> : null}
    </group>
  );
}

/** Turns the character to the chosen view (front, side or back), smoothly. */
function Turn({ view = "front", children }: { view?: StudioView; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const target = view === "side" ? Math.PI / 2 : view === "back" ? Math.PI : 0;
  useFrame((_, d) => {
    if (g.current) g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, target, 6, d);
  });
  return <group ref={g}>{children}</group>;
}

function Capsule({ position, rotation, scale, color, roughness = 0.72 }: {
  position: [number, number, number]; rotation?: [number, number, number]; scale: [number, number, number]; color: string; roughness?: number;
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[1, 32, 24]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Character({ name, look, animate = true }: { name: string; look?: AvatarLook; animate?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const L = resolveLook(name, look);
  const skin = skins[L.skin] ?? skins[0];
  const hair = hairs[L.hair] ?? hairs[0];
  const top = shirts[L.shirt] ?? shirts[0];
  const pants = LEGS[L.legs] ?? LEGS[0];
  const iris = eyeColors[L.eyeColor] ?? eyeColors[0];
  const child = L.age === 0;
  const headScale = child ? 1.08 : L.age === 3 ? 0.96 : 1;
  const faceScale = ([[1, 1], [1.04, 1.02], [1.05, 0.96], [0.98, 1.04], [0.95, 1.1]][L.face] ?? [1, 1]) as [number, number];
  const eyeScale = ([[1, 1], [1.02, 0.82], [1.08, 1.12], [1, 0.78], [1, 1], [0.96, 0.72], [1.12, 0.62], [0.9, 1.12], [1, 0.42], [1.08, 0.9]][L.eyes] ?? [1, 1]) as [number, number];
  const noseScale = ([[1, 1], [0.76, 0.78], [0.9, 1.15], [1.35, 0.95], [0.66, 0.75], [1.08, 1.22]][L.nose] ?? [1, 1]) as [number, number];
  const browScale = L.brows === 2 ? 1.3 : L.brows === 3 ? 0.72 : 1;
  const outfit = L.top;
  const hairStyle = L.style;

  const mouthGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, 0, 0),
      new THREE.Vector3(-0.06, -0.035, 0.018),
      new THREE.Vector3(0, -0.045, 0.025),
      new THREE.Vector3(0.06, -0.035, 0.018),
      new THREE.Vector3(0.12, 0, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.012, 8, false);
  }, []);

  useFrame((state, delta) => {
    if (animate && root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, Math.sin(state.clock.elapsedTime * 0.28) * 0.13, 2.2, delta);
      root.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.025;
    }
  });

  const jacket = outfit === 4;
  const hoodie = outfit === 1;
  const shirt = outfit === 2;
  const jumper = outfit === 3;
  const skirt = L.bottom === 2 || L.bottom === 3;
  const dress = L.bottom === 3;

  return (
    <group ref={root} position={[0, -0.78, 0]}>
      {/* The backdrop is the page's teal studio wash and halo (behind the canvas), not a panel in the scene. */}

      {/* Legs and shoes */}
      {L.bottom === 1 ? (
        <>
          <Capsule position={[-0.19, -0.42, 0]} scale={[0.115, 0.25, 0.13]} color={skin} />
          <Capsule position={[0.19, -0.42, 0]} scale={[0.115, 0.25, 0.13]} color={skin} />
          <Capsule position={[-0.19, -0.21, 0.015]} scale={[0.15, 0.12, 0.17]} color={pants} />
          <Capsule position={[0.19, -0.21, 0.015]} scale={[0.15, 0.12, 0.17]} color={pants} />
        </>
      ) : skirt || dress ? (
        <>
          <Capsule position={[-0.18, -0.46, 0]} scale={[0.105, 0.29, 0.12]} color={skin} />
          <Capsule position={[0.18, -0.46, 0]} scale={[0.105, 0.29, 0.12]} color={skin} />
          <Capsule position={[0, -0.18, 0]} scale={dress ? [0.38, 0.36, 0.2] : [0.34, 0.22, 0.2]} color={dress ? top : pants} />
        </>
      ) : (
        <>
          <Capsule position={[-0.18, -0.43, 0]} scale={[0.115, 0.34, 0.13]} color={pants} />
          <Capsule position={[0.18, -0.43, 0]} scale={[0.115, 0.34, 0.13]} color={pants} />
        </>
      )}
      <Capsule position={[-0.18, -0.76, 0.07]} scale={[0.17, 0.09, 0.27]} color="#f4f3f1" />
      <Capsule position={[0.18, -0.76, 0.07]} scale={[0.17, 0.09, 0.27]} color="#f4f3f1" />
      <Capsule position={[-0.18, -0.83, 0.09]} scale={[0.17, 0.025, 0.27]} color="#5268e8" />
      <Capsule position={[0.18, -0.83, 0.09]} scale={[0.17, 0.025, 0.27]} color="#5268e8" />

      {/* Torso, with rounded silhouette */}
      <Capsule position={[0, -0.02, 0]} scale={[0.39, 0.48, 0.23]} color={top} />
      {jacket ? (
        <>
          <Capsule position={[-0.18, -0.02, 0.19]} scale={[0.19, 0.48, 0.075]} color="#263553" />
          <Capsule position={[0.18, -0.02, 0.19]} scale={[0.19, 0.48, 0.075]} color="#263553" />
          <Capsule position={[0, 0.19, 0.235]} scale={[0.09, 0.19, 0.035]} color="#f5f2eb" />
          <Capsule position={[0, 0.07, 0.27]} scale={[0.025, 0.16, 0.018]} color="#d9b66f" />
        </>
      ) : null}
      {hoodie ? (
        <>
          <Capsule position={[0, 0.35, -0.08]} scale={[0.28, 0.19, 0.15]} color={new THREE.Color(top).multiplyScalar(0.78).getStyle()} />
          <Capsule position={[-0.075, -0.08, 0.22]} scale={[0.012, 0.19, 0.012]} color="#f5f1eb" />
          <Capsule position={[0.075, -0.08, 0.22]} scale={[0.012, 0.19, 0.012]} color="#f5f1eb" />
          <Capsule position={[0, -0.22, 0.22]} scale={[0.2, 0.085, 0.025]} color={new THREE.Color(top).multiplyScalar(0.78).getStyle()} />
        </>
      ) : null}
      {shirt ? (
        <>
          <Capsule position={[-0.09, 0.32, 0.2]} rotation={[0, 0, -0.38]} scale={[0.12, 0.12, 0.035]} color="#f4f1e9" />
          <Capsule position={[0.09, 0.32, 0.2]} rotation={[0, 0, 0.38]} scale={[0.12, 0.12, 0.035]} color="#f4f1e9" />
          {[0.16, 0.04, -0.08].map((y) => <Capsule key={y} position={[0, y, 0.236]} scale={[0.018, 0.018, 0.01]} color="#f4f1e9" />)}
        </>
      ) : null}
      {jumper ? <Capsule position={[0, 0.39, 0.12]} scale={[0.2, 0.075, 0.1]} color={new THREE.Color(top).multiplyScalar(0.78).getStyle()} /> : null}
      {dress ? <Capsule position={[0, -0.18, 0.02]} scale={[0.36, 0.31, 0.2]} color={top} /> : null}

      {/* Arms and hands */}
      <Capsule position={[-0.42, 0.03, 0]} rotation={[0, 0, -0.2]} scale={[0.13, 0.37, 0.14]} color={top} />
      <Capsule position={[0.42, 0.03, 0]} rotation={[0, 0, 0.2]} scale={[0.13, 0.37, 0.14]} color={top} />
      <Capsule position={[-0.45, -0.31, 0.015]} scale={[0.105, 0.11, 0.11]} color={skin} />
      <Capsule position={[0.45, -0.31, 0.015]} scale={[0.105, 0.11, 0.11]} color={skin} />
      <Capsule position={[0, 0.43, 0]} scale={[0.13, 0.18, 0.13]} color={skin} />

      {/* Head and ears */}
      <group position={[0, 0.91, 0]} scale={[headScale * faceScale[0], headScale * faceScale[1], headScale]}>
        <Capsule position={[-0.52, -0.05, 0]} scale={[0.13, 0.18, 0.11]} color={skin} />
        <Capsule position={[0.52, -0.05, 0]} scale={[0.13, 0.18, 0.11]} color={skin} />
        <Capsule position={[0, 0, 0]} scale={[0.57, 0.68, 0.48]} color={skin} roughness={0.48} />

        {/* Cheeks and nose */}
        <Capsule position={[-0.27, -0.2, 0.405]} scale={[0.15, 0.09, 0.035]} color="#e98b82" />
        <Capsule position={[0.27, -0.2, 0.405]} scale={[0.15, 0.09, 0.035]} color="#e98b82" />
        <Capsule position={[0, -0.11, 0.49]} scale={[0.085 * noseScale[0], 0.09 * noseScale[1], 0.09]} color={skin} roughness={0.42} />

        {/* Eyes: white sclera, coloured iris, dark pupil, catchlights */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.22, 0.09, 0.405]}>
            <Capsule position={[0, 0, 0]} scale={[0.14 * eyeScale[0], 0.105 * (L.eyes === 4 && side === 1 ? 0.12 : eyeScale[1]), 0.055]} color="#fffdf9" roughness={0.3} />
            <Capsule position={[0, -0.005, 0.05]} scale={[0.072 * eyeScale[0], 0.078 * (L.eyes === 4 && side === 1 ? 0.12 : eyeScale[1]), 0.026]} color={iris} roughness={0.25} />
            <Capsule position={[0, -0.005, 0.071]} scale={[0.037, 0.05 * (L.eyes === 4 && side === 1 ? 0.12 : eyeScale[1]), 0.014]} color="#211a20" roughness={0.2} />
            <Capsule position={[-0.025, 0.032, 0.085]} scale={[0.022, 0.022, 0.01]} color="#ffffff" roughness={0.15} />
            <Capsule position={[0.025, -0.025, 0.084]} scale={[0.009, 0.009, 0.006]} color="#ffffff" roughness={0.15} />
          </group>
        ))}

        {/* Eyebrows */}
        <Capsule position={[-0.22, 0.255, 0.42]} rotation={[0, 0, 0.1]} scale={[0.15 * browScale, 0.035 * (L.brows === 1 ? 1.35 : 1), 0.035]} color={hair} />
        <Capsule position={[0.22, 0.255, 0.42]} rotation={[0, 0, -0.1]} scale={[0.15 * browScale, 0.035 * (L.brows === 1 ? 1.35 : 1), 0.035]} color={hair} />

        {/* Smile */}
        <mesh position={[0, -0.32, 0.47]} geometry={mouthGeometry} scale={[L.mouth === 2 || L.mouth === 3 ? 1.18 : L.mouth === 4 ? 0.82 : 1, L.mouth === 0 || L.mouth === 3 ? 1.35 : L.mouth === 5 ? 0.55 : 1, 1]}>
          <meshStandardMaterial color="#9b4f55" roughness={0.7} />
        </mesh>
        {L.mouth === 3 ? <Capsule position={[0, -0.365, 0.49]} scale={[0.075, 0.035, 0.018]} color="#b4523f" /> : null}
        {L.freckles > 0 ? [-1, 1].map((side) => Array.from({ length: L.freckles === 2 ? 6 : 3 }, (_, i) => <Capsule key={`${side}-${i}`} position={[side * (0.25 + (i % 2) * 0.045), -0.18 - Math.floor(i / 2) * 0.045, 0.444]} scale={[0.012, 0.012, 0.006]} color={new THREE.Color(skin).multiplyScalar(0.68).getStyle()} />)) : null}

        {/* Hair cap and style-specific silhouette */}
        {hairStyle !== 4 ? <Capsule position={[0, 0.43, -0.01]} scale={[0.6, 0.32, 0.5]} color={hair} /> : null}
        {hairStyle === 0 || hairStyle === 5 ? <Capsule position={[0, 0.45, 0.22]} scale={[0.48, 0.17, 0.28]} color={hair} /> : null}
        {hairStyle === 1 || hairStyle === 8 || hairStyle === 9 ? (
          <>
            <Capsule position={[-0.48, 0.02, -0.03]} scale={[0.15, 0.53, 0.2]} color={hair} />
            <Capsule position={[0.48, 0.02, -0.03]} scale={[0.15, 0.53, 0.2]} color={hair} />
          </>
        ) : null}
        {hairStyle === 2 ? <Capsule position={[0, 0.7, -0.04]} scale={[0.2, 0.2, 0.19]} color={hair} /> : null}
        {hairStyle === 3 || hairStyle === 10 ? (
          [-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => <Capsule key={x} position={[x, 0.43 + (i % 2) * 0.06, 0.08]} scale={[0.17, 0.19, 0.18]} color={hair} />)
        ) : null}
        {hairStyle === 6 || hairStyle === 7 ? <Capsule position={[0.18, 0.55, 0.13]} scale={[0.35, 0.16, 0.22]} color={hair} /> : null}
        {hairStyle === 11 ? (
          <>
            <Capsule position={[0, 0.42, -0.04]} scale={[0.63, 0.48, 0.52]} color={hair} />
            <Capsule position={[-0.52, -0.03, -0.02]} scale={[0.16, 0.57, 0.19]} color={hair} />
            <Capsule position={[0.52, -0.03, -0.02]} scale={[0.16, 0.57, 0.19]} color={hair} />
          </>
        ) : null}
        {hairStyle !== 4 && hairStyle !== 11 ? <Capsule position={[-0.23, 0.29, 0.36]} rotation={[0, 0, -0.28]} scale={[0.24, 0.13, 0.12]} color={hair} /> : null}

        {/* Facial hair */}
        {L.facial === 1 ? <Capsule position={[0, -0.42, 0.405]} scale={[0.24, 0.08, 0.045]} color={hair} /> : null}
        {L.facial >= 2 ? <Capsule position={[0, -0.47, 0.35]} scale={[0.34, L.facial === 4 ? 0.2 : 0.14, 0.12]} color={hair} /> : null}
        {L.facial === 2 || L.facial === 3 ? <Capsule position={[0, -0.32, 0.48]} scale={[0.22, 0.055, 0.04]} color={hair} /> : null}

        {/* Glasses */}
        {L.glasses > 0 ? (
          <>
            <mesh position={[-0.22, 0.09, 0.49]}>
              <torusGeometry args={[0.15, 0.018, 8, 32]} />
              <meshStandardMaterial color={L.glasses === 3 ? "#262a35" : "#4a5261"} metalness={0.55} roughness={0.28} />
            </mesh>
            <mesh position={[0.22, 0.09, 0.49]}>
              <torusGeometry args={[0.15, 0.018, 8, 32]} />
              <meshStandardMaterial color={L.glasses === 3 ? "#262a35" : "#4a5261"} metalness={0.55} roughness={0.28} />
            </mesh>
            <Capsule position={[0, 0.1, 0.49]} scale={[0.08, 0.015, 0.015]} color="#68758b" />
          </>
        ) : null}

        {/* Headwear */}
        {L.hat === 1 ? <Capsule position={[0, 0.68, 0]} scale={[0.56, 0.18, 0.47]} color={top} /> : null}
        {L.hat === 2 ? <><Capsule position={[0, 0.67, 0.08]} scale={[0.56, 0.12, 0.42]} color={top} /><Capsule position={[0, 0.61, 0.31]} scale={[0.48, 0.045, 0.24]} color={new THREE.Color(top).multiplyScalar(0.78).getStyle()} /></> : null}
        {L.hat === 3 ? <><Capsule position={[-0.62, 0.02, -0.02]} scale={[0.09, 0.22, 0.09]} color="#303746" /><Capsule position={[0.62, 0.02, -0.02]} scale={[0.09, 0.22, 0.09]} color="#303746" /><Capsule position={[0, 0.58, -0.02]} scale={[0.58, 0.055, 0.07]} color="#303746" /></> : null}
        {L.hat === 4 ? <><Capsule position={[-0.56, -0.08, 0.02]} scale={[0.045, 0.07, 0.045]} color="#d9b66f" /><Capsule position={[0.56, -0.08, 0.02]} scale={[0.045, 0.07, 0.045]} color="#d9b66f" /></> : null}
      </group>
    </group>
  );
}

export function Stage({ name, look, animate = true, transparent = false, variant = "full", view = "front", manifest }: { name: string; look?: AvatarLook; animate?: boolean; transparent?: boolean; variant?: "full" | "portrait"; view?: StudioView; manifest?: AvatarManifest | null }) {
  return (
    <>
      {!transparent ? <color attach="background" args={["#10152b"]} /> : null}
      <ambientLight intensity={1.15} />
      {/* Studio lighting after the reference: a warm key light, a soft cool fill and an aqua rim from behind. */}
      <directionalLight position={[-3, 5, 5]} intensity={3.1} color="#fff5e8" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[3, 1, 3]} intensity={18} color="#d8f3ff" />
      <pointLight position={[-3, 0, 1]} intensity={10} color="#ffd9c4" />
      <directionalLight position={[0, 3, -4]} intensity={1.8} color="#b4f0f0" />
      <Turn view={view}>
        {manifest ? (
          <Suspense fallback={<Character name={name} look={look} animate={animate} />}>
            <GlbCharacter name={name} look={look} manifest={manifest} />
          </Suspense>
        ) : (
          <Character name={name} look={look} animate={animate} />
        )}
      </Turn>
      {!transparent && variant === "full" ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.66, 0]} receiveShadow>
          <circleGeometry args={[1.45, 64]} />
          <meshStandardMaterial color="#1b2340" roughness={0.82} />
        </mesh>
      ) : null}
    </>
  );
}

/** Full-body Wisdawn Avatar Studio character renderer. The same saved AvatarLook drives the 3D model in real time. */
export function AvatarStudio3D({ name, look, className, height = 430, variant = "full", animate = true, transparent = false, view = "front" }: Props) {
  const portrait = variant === "portrait";
  const manifest = useAvatarManifest();
  return (
    <div className={className} style={{ height, width: "100%" }} aria-hidden="true">
      <Canvas
        shadows={!portrait}
        dpr={portrait ? [1, 1] : [1, 1.5]}
        frameloop={animate ? "always" : "demand"}
        camera={portrait ? { position: [0, 0.22, 3.25], fov: 42 } : { position: [0, -0.18, 5.4], fov: 36 }}
        gl={{ antialias: true, alpha: transparent, powerPreference: "high-performance" }}
        fallback={<div className="grid h-full place-items-center text-sm text-fg-2">3D avatar preview is unavailable on this device.</div>}
      >
        <Suspense fallback={null}>
          <Stage name={name} look={look} animate={animate} transparent={transparent} variant={variant} view={view} manifest={manifest} />
        </Suspense>
      </Canvas>
    </div>
  );
}

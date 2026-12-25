"use client";

/**
 * The 3D ocean dive (Three.js through React Three Fiber). Everything is built in code: a rock wall with shelves,
 * kelp, corals and schooling fish in the sunlight zone; lanternfish, a vampire squid, Atolla jellyfish and an
 * anglerfish in the dark; a black-smoker vent with tube worms, sea pigs and a tripod fish on the abyssal plain;
 * snailfish and the floor of the Challenger Deep. Light, colour and visibility follow the depth model in
 * src/data/ocean.ts; below about 250 m only the explorer's lights and bioluminescence show anything.
 */
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { depthToY, lightPercent } from "@/data/ocean";
import { AdaptiveResolution } from "../adaptive";
import { PRESETS, type Preset, type Quality } from "@/lib/quality";
import { displace, fbm, rng, timeUniform, tint, withCaustics, withSway, withTailWag } from "../three-utils";

export type DiveControl = { target: number; current: number; yaw: number; pitch: number; lights: "auto" | "on" | "off"; lit: boolean; reduced: boolean; paused: boolean };
type Ctl = { current: DiveControl };
type PickFns = { onPick: (id: string) => void; onHover: (id: string | null) => void };

export default function OceanScene({ ctl, quality, ...fns }: { ctl: Ctl; quality: Quality } & PickFns) {
  const p = PRESETS[quality];
  return (
    <Canvas
      dpr={p.dpr}
      gl={{ antialias: p.antialias, powerPreference: "high-performance" }}
      camera={{ fov: 62, near: 0.1, far: 240, position: [0, -1.5, 4] }}
      onPointerMissed={() => fns.onHover(null)}
      frameloop="always"
    >
      <World ctl={ctl} p={p} {...fns} />
      <AdaptiveResolution max={p.dpr[1]} min={Math.min(0.5, p.dpr[0])} />
    </Canvas>
  );
}

/** Deep shelves sit a little below their depth so the explorer looks down onto them. */
const FLOOR = 2.6;

const WATER: [number, string][] = [
  [0, "#3ab2d6"],
  [40, "#1a86b2"],
  [200, "#0a4775"],
  [500, "#04223f"],
  [1000, "#020c1c"],
  [3000, "#01060f"],
  [11000, "#000306"],
];
const tmpA = new THREE.Color();
const tmpB = new THREE.Color();
function waterColor(d: number, out: THREE.Color) {
  for (let i = 1; i < WATER.length; i++)
    if (d <= WATER[i][0]) {
      const t = (d - WATER[i - 1][0]) / (WATER[i][0] - WATER[i - 1][0]);
      return out.copy(tmpA.set(WATER[i - 1][1])).lerp(tmpB.set(WATER[i][1]), t);
    }
  return out.set(WATER[WATER.length - 1][1]);
}

function useDispose(...things: { dispose: () => void }[]) {
  useEffect(() => () => things.forEach((t) => t.dispose()), [things]);
}

function World({ ctl, p, onPick, onHover }: { ctl: Ctl; p: Preset } & PickFns) {
  const { scene, camera } = useThree();
  const fog = useMemo(() => new THREE.FogExp2("#1b86b0", 0.02), []);
  const bg = useMemo(() => new THREE.Color("#1b86b0"), []);
  const caustic = useMemo(() => ({ value: 1 }), []);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const spot = useMemo(() => {
    const s = new THREE.SpotLight("#f4efe2", 0, 36, 0.5, 0.75, 1.6);
    s.position.set(0.25, -0.2, 0);
    s.target.position.set(0, -0.25, -1);
    return s;
  }, []);
  useEffect(() => {
    scene.fog = fog;
    scene.background = bg;
    camera.add(spot);
    camera.add(spot.target);
    scene.add(camera);
    return () => {
      camera.remove(spot);
      camera.remove(spot.target);
      scene.remove(camera);
      scene.fog = null;
      spot.dispose();
    };
  }, [scene, camera, fog, bg, spot]);

  useFrame((_, rawDt) => {
    const c = ctl.current;
    const dt = Math.min(rawDt, 0.1);
    if (!c.paused) timeUniform.value += dt * (c.reduced ? 0.35 : 1);
    c.current += (c.target - c.current) * Math.min(1, dt * 2.4);
    const d = c.current;
    camera.position.set(0, depthToY(d) + (c.reduced ? 0 : Math.sin(timeUniform.value * 0.6) * 0.06), 4);
    camera.rotation.set(c.pitch, c.yaw, 0, "YXZ");
    waterColor(d, bg);
    fog.color.copy(bg);
    fog.density = 0.026 + Math.min(1, d / 1200) * 0.012;
    const lp = Math.pow(lightPercent(d) / 100, 0.25);
    if (sun.current) sun.current.intensity = 2.2 * lp;
    if (hemi.current) hemi.current.intensity = 0.9 * lp + 0.02;
    c.lit = c.lights === "on" || (c.lights === "auto" && d > 240);
    spot.intensity = c.lit ? 140 : 0;
    caustic.value = p.shafts ? 1 : 0.6;
  });

  const fns = { onPick, onHover };
  return (
    <>
      <hemisphereLight ref={hemi} args={["#9fdcf2", "#0b2440", 0.9]} />
      <directionalLight ref={sun} position={[6, 40, 12]} intensity={3} color="#e9fbff" />
      <Surface />
      {p.shafts ? <Shafts ctl={ctl} /> : null}
      <Snow count={p.particles} ctl={ctl} />
      <Wall caustic={caustic} p={p} />
      <Shelf y={depthToY(28)} seed={1} caustic={caustic} p={p} color="#b9a98a" />
      <Shelf y={depthToY(2500) - FLOOR} seed={2} caustic={caustic} p={p} color="#3d3833" />
      <Shelf y={depthToY(4500) - FLOOR} seed={3} caustic={caustic} p={p} color="#6a655b" />
      <Pick id="kelp" {...fns}>
        <Kelp p={p} />
      </Pick>
      <Pick id="coral" {...fns}>
        <Reef p={p} caustic={caustic} />
      </Pick>
      <Pick id="reef-fish" {...fns}>
        <School count={p.school} center={[2, -6.2, -6]} kind="reef" />
      </Pick>
      <Pick id="lanternfish" {...fns}>
        <School count={Math.round(p.school * 1.1)} center={[0, depthToY(420), -4]} kind="lantern" />
      </Pick>
      <Pick id="vampire-squid" {...fns}>
        <VampireSquid position={[2.4, depthToY(780), -5]} />
      </Pick>
      <Pick id="atolla" {...fns}>
        <Jelly position={[-1.8, depthToY(1300), -5.5]} phase={0} lights={p.lights} />
        <Jelly position={[2.6, depthToY(1380), -7]} phase={2.1} lights={false} />
        <Jelly position={[0.4, depthToY(1460), -9]} phase={4.2} lights={false} />
      </Pick>
      <Pick id="anglerfish" {...fns}>
        <Angler position={[1.2, depthToY(1900), -4.6]} lights={p.lights} />
      </Pick>
      <Pick id="vent" {...fns}>
        <Vent position={[-2.5, depthToY(2500) - FLOOR, -11]} p={p} ctl={ctl} />
      </Pick>
      <Pick id="sea-pig" {...fns}>
        <SeaPigs y={depthToY(4500) - FLOOR} />
      </Pick>
      <Pick id="tripod-fish" {...fns}>
        <Tripod position={[3.5, depthToY(4500) - FLOOR, -8]} />
      </Pick>
      <Pick id="snailfish" {...fns}>
        <Snailfish center={[0.5, depthToY(8100), -5]} />
      </Pick>
      <Pick id="challenger" {...fns}>
        <TrenchFloor />
      </Pick>
    </>
  );
}

function Pick({ id, onPick, onHover, children }: { id: string; children: ReactNode } & PickFns) {
  return (
    <group
      name={id}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onPick(id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(id);
      }}
      onPointerOut={() => onHover(null)}
    >
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ water, light, particles */

function Surface() {
  const { camera } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: timeUniform, uCam: { value: new THREE.Vector3() } }]),
        fog: true,
        side: THREE.DoubleSide,
        vertexShader: `#include <fog_pars_vertex>
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
        fragmentShader: `#include <fog_pars_fragment>
uniform float uTime; uniform vec3 uCam; varying vec3 vW;
void main() {
  vec3 dir = normalize(vW - uCam);
  float win = smoothstep(0.6, 0.7, dir.y);
  vec2 p = vW.xz * 0.22;
  float w = sin(p.x * 3.1 + uTime * 1.1) * 0.5 + sin(p.y * 2.7 - uTime * 0.9) * 0.5 + sin((p.x + p.y) * 4.3 + uTime * 1.7) * 0.35;
  float spark = pow(max(0.0, w), 6.0);
  vec3 sky = vec3(0.8, 0.95, 1.0) * (0.85 + 0.15 * w) + spark * 0.7;
  vec3 refl = vec3(0.04, 0.3, 0.42) + spark * 0.1;
  gl_FragColor = vec4(mix(refl, sky, win), 1.0);
  #include <fog_fragment>
}`,
      }),
    [],
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(420, 420, 1, 1).rotateX(Math.PI / 2), []);
  useDispose(mat, geo);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    (mat.uniforms.uCam.value as THREE.Vector3).copy(camera.position);
    if (mesh.current) mesh.current.visible = camera.position.y > -70;
  });
  return <mesh ref={mesh} geometry={geo} material={mat} position={[0, 0, 0]} />;
}

function Shafts({ ctl }: { ctl: Ctl }) {
  const items = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 9 }, () => ({ x: -12 + r() * 22, z: -16 + r() * 20, tilt: (r() - 0.5) * 0.18, seed: r(), w: 0.6 + r() * 0.9 }));
  }, []);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.45, 3.4, 64, 20, 1, true), []);
  const mats = useMemo(
    () =>
      items.map(
        (it) =>
          new THREE.ShaderMaterial({
            uniforms: { uTime: timeUniform, uOpacity: { value: 0.3 }, uSeed: { value: it.seed } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            vertexShader: `varying float vH; varying vec3 vN; varying vec3 vV;
void main() { vH = uv.y; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
            fragmentShader: `uniform float uTime; uniform float uOpacity; uniform float uSeed; varying float vH; varying vec3 vN; varying vec3 vV;
void main() { float edge = pow(abs(dot(vN, vV)), 2.2); float flick = 0.7 + 0.3 * sin(uTime * 0.7 + uSeed * 6.28 + vH * 2.5); float a = pow(vH, 1.7) * edge * flick * uOpacity; gl_FragColor = vec4(vec3(0.7, 0.94, 1.0) * a, a); }`,
          }),
      ),
    [items],
  );
  useDispose(geo, ...mats);
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const d = ctl.current.current;
    const o = Math.max(0, 1 - d / 140) * 0.32;
    mats.forEach((m, i) => {
      m.uniforms.uOpacity.value = o;
      if (group.current?.children[i]) group.current.children[i].rotation.z = items[i].tilt + Math.sin(timeUniform.value * 0.25 + i) * 0.04;
    });
    if (group.current) group.current.visible = o > 0.005;
  });
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <mesh key={i} geometry={geo} material={mats[i]} position={[it.x, -32, it.z]} scale={[it.w, 1, it.w]} rotation={[0, 0, it.tilt]} />
      ))}
    </group>
  );
}

function Snow({ count, ctl }: { count: number; ctl: Ctl }) {
  const { camera, gl } = useThree();
  const geo = useMemo(() => {
    const r = rng(11);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(r() - 0.5) * 40, (r() - 0.5) * 40, (r() - 0.5) * 40], i * 3);
      seed[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: timeUniform, uCam: { value: new THREE.Vector3() }, uSize: { value: 70 }, uColor: { value: new THREE.Color("#d8f0f6") }, uAlpha: { value: 0.6 } },
        transparent: true,
        depthWrite: false,
        vertexShader: `uniform float uTime; uniform vec3 uCam; uniform float uSize; attribute float aSeed; varying float vA;
void main() {
  vec3 box = vec3(40.0);
  vec3 p = position + vec3(sin(uTime * 0.2 + aSeed * 6.0) * 0.6, -uTime * 0.3 * (0.4 + aSeed), cos(uTime * 0.15 + aSeed * 4.0) * 0.6);
  p = mod(p - uCam + box * 0.5, box) - box * 0.5 + uCam;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.5 + aSeed) / max(0.5, -mv.z);
  vA = smoothstep(24.0, 3.0, -mv.z) * smoothstep(0.3, 1.2, -mv.z);
  gl_Position = projectionMatrix * mv;
}`,
        fragmentShader: `uniform vec3 uColor; uniform float uAlpha; varying float vA;
void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d) * vA * uAlpha; gl_FragColor = vec4(uColor, a); }`,
      }),
    [],
  );
  useDispose(geo, mat);
  useFrame(() => {
    (mat.uniforms.uCam.value as THREE.Vector3).copy(camera.position);
    mat.uniforms.uSize.value = 70 * gl.getPixelRatio();
    const deep = ctl.current.current > 240;
    (mat.uniforms.uColor.value as THREE.Color).set(deep ? (ctl.current.lit ? "#cfc9b8" : "#3a4a5a") : "#d8f0f6");
    mat.uniforms.uAlpha.value = deep ? (ctl.current.lit ? 0.75 : 0.25) : 0.55;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ rock */

function Wall({ caustic, p }: { caustic: { value: number }; p: Preset }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(150, 400, Math.round(90 * p.detail), Math.round(240 * p.detail));
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const n = fbm(x * 0.06, y * 0.06, 0.5, 5);
      pos.setZ(i, n * 4.5 + fbm(x * 0.4, y * 0.4, 2.1, 2) * 0.6);
      c.set("#4c4842").multiplyScalar(0.75 + n * 0.5);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [p.detail]);
  const mat = useMemo(() => withCaustics(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 }), caustic), [caustic]);
  useDispose(geo, mat);
  return <mesh geometry={geo} material={mat} position={[0, -195, -19]} />;
}

function Shelf({ y, seed, caustic, p, color }: { y: number; seed: number; caustic: { value: number }; p: Preset; color: string }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(34, 18, Math.round(60 * p.detail), Math.round(36 * p.detail)).rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i); // -9 (wall) .. 9 (front edge)
      const front = Math.max(0, (z - 4) / 5);
      const side = Math.max(0, (Math.abs(x) - 12) / 5);
      pos.setY(i, fbm(x * 0.18 + seed * 10, z * 0.18, seed, 4) * 0.9 - front * front * 6 - side * side * 6);
    }
    g.computeVertexNormals();
    return g;
  }, [seed, p.detail]);
  const mat = useMemo(() => withCaustics(new THREE.MeshStandardMaterial({ color, roughness: 1 }), caustic), [caustic, color]);
  useDispose(geo, mat);
  return <mesh geometry={geo} material={mat} position={[-2, y, -11]} />;
}

function TrenchFloor() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(160, 160, 80, 80).rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, fbm(pos.getX(i) * 0.08, pos.getZ(i) * 0.08, 9, 4) * 1.4);
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5e5850", roughness: 1 }), []);
  useDispose(geo, mat);
  return <mesh geometry={geo} material={mat} position={[0, depthToY(10935) - 1.6, -10]} />;
}

/* ------------------------------------------------------------------ sunlight zone */

function Kelp({ p }: { p: Preset }) {
  const H = 9.5;
  const geo = useMemo(() => {
    const blade = new THREE.PlaneGeometry(0.55, H, 2, Math.round(28 * p.detail)).translate(0, H / 2, 0);
    const pos = blade.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      pos.setX(i, pos.getX(i) * (0.6 + 0.4 * Math.sin(y * 1.7) ** 2) + Math.sin(y * 0.8) * 0.08);
    }
    const b2 = blade.clone().rotateY(Math.PI / 2.6);
    const stem = new THREE.CylinderGeometry(0.03, 0.05, H, 5).translate(0, H / 2, 0);
    const merged = mergeGeometries([blade, b2, stem].map((g) => g.toNonIndexed()));
    [blade, b2, stem].forEach((g) => g.dispose());
    return merged;
  }, [p.detail]);
  const mat = useMemo(() => withSway(new THREE.MeshStandardMaterial({ color: "#8a7428", roughness: 0.6, side: THREE.DoubleSide, emissive: "#211b05", transparent: true, opacity: 0.94 }), H), []);
  useDispose(geo, mat);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const r = rng(21);
    const o = new THREE.Object3D();
    for (let i = 0; i < 14; i++) {
      o.position.set(-13 + r() * 22, depthToY(28) + 0.2, -18 + r() * 9);
      o.rotation.set(0, r() * Math.PI, 0);
      const s = 0.75 + r() * 0.45;
      o.scale.set(s, s * (0.85 + r() * 0.3), s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[geo, mat, 14]} frustumCulled={false} />;
}

function branch(parts: THREE.BufferGeometry[], from: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number, r: () => number, color: string) {
  const to = from.clone().addScaledVector(dir, len);
  const g = new THREE.CylinderGeometry(rad * 0.7, rad, len, 6).translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
  g.translate(from.x, from.y, from.z);
  parts.push(tint(g.toNonIndexed(), color));
  if (depth <= 0) {
    parts.push(tint(new THREE.SphereGeometry(rad * 0.9, 6, 5).translate(to.x, to.y, to.z).toNonIndexed(), color));
    return;
  }
  const n = 2 + (r() > 0.6 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const nd = dir.clone().add(new THREE.Vector3((r() - 0.5) * 1.2, r() * 0.4, (r() - 0.5) * 1.2)).normalize();
    branch(parts, to, nd, len * (0.65 + r() * 0.2), rad * 0.72, depth - 1, r, color);
  }
}

function Reef({ p, caustic }: { p: Preset; caustic: { value: number } }) {
  const { geo, fanGeo } = useMemo(() => {
    const r = rng(33);
    const parts: THREE.BufferGeometry[] = [];
    const fans: THREE.BufferGeometry[] = [];
    const y0 = depthToY(28);
    const colours = ["#e8735a", "#e8743a", "#f0a64a", "#9a6ad6", "#e6d2b0", "#53b7a8"];
    for (let k = 0; k < 16; k++) {
      const x = -14 + r() * 24;
      const z = -18 + r() * 11;
      const base = new THREE.Vector3(x, y0 + 0.1, z);
      const kind = k % 4;
      const c = colours[k % colours.length];
      if (kind === 0 || kind === 1) branch(parts, base, new THREE.Vector3(0, 1, 0), 0.55 + r() * 0.3, 0.09, p.detail > 0.6 ? 3 : 2, r, c);
      else if (kind === 2) {
        const brain = displace(new THREE.SphereGeometry(0.6 + r() * 0.5, Math.round(28 * p.detail), Math.round(18 * p.detail)), 0.08, 3.5, k).scale(1, 0.62, 1).translate(x, y0 + 0.1, z);
        parts.push(tint(brain.toNonIndexed(), k % 8 === 2 ? "#c9a76b" : "#8fb56a"));
      } else {
        // Sea fans: a gently bent card carrying a branching sea-fan cut-out (worlds-src/generated/sea-fan.png).
        const fan = new THREE.PlaneGeometry(1.8, 1.8, 8, 8);
        const pos = fan.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 2.1) * 0.12);
        fan.rotateY(r() * Math.PI).translate(x, y0 + 0.9, z);
        fans.push(fan);
      }
    }
    const merged = mergeGeometries(parts);
    const fanMerged = mergeGeometries(fans);
    parts.forEach((g) => g.dispose());
    fans.forEach((g) => g.dispose());
    merged.computeVertexNormals();
    return { geo: merged, fanGeo: fanMerged };
  }, [p.detail]);
  const mat = useMemo(() => withCaustics(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), caustic), [caustic]);
  const fanMat = useMemo(() => {
    const m = withCaustics(new THREE.MeshStandardMaterial({ alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85 }), caustic);
    m.visible = false; // shown once its texture arrives, never as a solid card
    return m;
  }, [caustic]);
  useEffect(() => {
    let alive = true;
    let tex: THREE.Texture | null = null;
    new THREE.TextureLoader().load("/worlds/ocean/sea-fan.webp", (t) => {
      if (!alive) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      tex = t;
      fanMat.map = t;
      fanMat.visible = true;
      fanMat.needsUpdate = true;
    });
    return () => {
      alive = false;
      tex?.dispose();
    };
  }, [fanMat]);
  useDispose(geo, mat, fanGeo, fanMat);
  return (
    <>
      <mesh geometry={geo} material={mat} />
      <mesh geometry={fanGeo} material={fanMat} />
    </>
  );
}

function fishGeometry(len = 1) {
  const body = new THREE.SphereGeometry(0.5, 14, 10).scale(0.14 * len, 0.32 * len, 0.55 * len);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(-0.26, 0.2);
  tailShape.lineTo(-0.22, 0);
  tailShape.lineTo(-0.26, -0.2);
  tailShape.lineTo(0, 0);
  const tail = new THREE.ShapeGeometry(tailShape).scale(len, len, len).rotateY(Math.PI / 2).translate(0, 0, -0.25 * len);
  const fin = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.18, 0.1), new THREE.Vector2(0.1, 0)])).scale(len, len, len).rotateY(Math.PI / 2).translate(0, 0.14 * len, 0.02 * len);
  const merged = mergeGeometries([body.toNonIndexed(), tail.toNonIndexed(), fin.toNonIndexed()]);
  [body, tail, fin].forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}

function School({ count, center, kind }: { count: number; center: [number, number, number]; kind: "reef" | "lantern" }) {
  const lantern = kind === "lantern";
  const geo = useMemo(() => fishGeometry(lantern ? 0.5 : 0.55), [lantern]);
  const mat = useMemo(
    () => withTailWag(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: lantern ? 0.5 : 0.35, metalness: lantern ? 0.6 : 0.25, side: THREE.DoubleSide }), lantern ? 12 : 9, lantern ? 0.07 : 0.12),
    [lantern],
  );
  const glowGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const glowMat = useMemo(() => new THREE.PointsMaterial({ color: "#8fdcff", size: 0.16, sizeAttenuation: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  useDispose(geo, mat, glowGeo, glowMat);
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const r = rng(lantern ? 44 : 55);
    return Array.from({ length: count }, (_, i) => ({ ph: i * 2.399, rad: (lantern ? 5 : 3) + r() * (lantern ? 6 : 1.8), h: (r() - 0.5) * (lantern ? 7 : 2.2), sp: (lantern ? 0.07 : 0.32) + r() * 0.08 }));
  }, [count, lantern]);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const palette = lantern ? ["#2b3642", "#334150", "#26303a"] : ["#c9d2d8", "#b8c4cc", "#d9c45a", "#7fa9c8", "#c9d2d8"];
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) m.setColorAt(i, c.set(palette[i % palette.length]));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count, lantern]);
  const o = useMemo(() => new THREE.Object3D(), []);
  const nxt = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const t = timeUniform.value;
    const glow = glowGeo.attributes.position as THREE.BufferAttribute;
    const at = (f: (typeof data)[number], tt: number, out: THREE.Vector3) =>
      out.set(center[0] + Math.cos(tt * f.sp + f.ph) * f.rad, center[1] + f.h + Math.sin(tt * 0.5 + f.ph * 1.3) * (lantern ? 1.4 : 0.7), center[2] + Math.sin(tt * f.sp + f.ph) * f.rad * 0.6);
    for (let i = 0; i < count; i++) {
      const f = data[i];
      at(f, t, o.position);
      at(f, t + 0.08, nxt);
      o.lookAt(nxt);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (lantern) glow.setXYZ(i, o.position.x, o.position.y - 0.05, o.position.z);
    }
    m.instanceMatrix.needsUpdate = true;
    if (lantern) glow.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />
      {lantern ? <points geometry={glowGeo} material={glowMat} frustumCulled={false} /> : null}
      <mesh position={center}>
        <sphereGeometry args={[lantern ? 9 : 4.5, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ twilight and midnight */

function glowSprite(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, color);
  grad.addColorStop(0.25, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
}

function VampireSquid({ position }: { position: [number, number, number] }) {
  const parts = useMemo(() => {
    const mantle = new THREE.SphereGeometry(0.45, 24, 18).scale(0.8, 1.25, 0.8).translate(0, 0.55, 0);
    const cape = new THREE.CylinderGeometry(0.34, 1.05, 0.95, 32, 6, true);
    const pos = cape.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = pos.getY(i);
      const a = Math.atan2(z, x);
      const lower = Math.max(0, -y / 0.475);
      pos.setY(i, y + Math.sin(a * 8) * 0.08 * lower);
    }
    cape.computeVertexNormals();
    const fin = new THREE.CircleGeometry(0.22, 16).scale(1, 0.6, 1);
    return { mantle, cape, fin };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a0f1c", roughness: 0.45, side: THREE.DoubleSide }), []);
  const eye = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a2e5a", emissive: "#2a6aff", emissiveIntensity: 0.6, roughness: 0.1 }), []);
  const glow = useMemo(() => glowSprite("rgba(120,200,255,1)"), []);
  useDispose(parts.mantle, parts.cape, parts.fin, mat, eye, glow, glow.map!);
  const g = useRef<THREE.Group>(null);
  const cape = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const t = timeUniform.value;
    if (g.current) {
      g.current.position.y = position[1] + Math.sin(t * 0.4) * 0.3;
      g.current.rotation.y = t * 0.12;
    }
    if (cape.current) cape.current.scale.set(1 + Math.sin(t * 1.2) * 0.12, 1, 1 + Math.sin(t * 1.2) * 0.12);
  });
  return (
    <group ref={g} position={position} rotation={[0.35, 0, 0.2]}>
      <mesh geometry={parts.mantle} material={mat} />
      <mesh ref={cape} geometry={parts.cape} material={mat} position={[0, -0.25, 0]} />
      <mesh geometry={parts.fin} material={mat} position={[0.35, 1.05, 0]} rotation={[0, Math.PI / 2, 0.4]} />
      <mesh geometry={parts.fin} material={mat} position={[-0.35, 1.05, 0]} rotation={[0, -Math.PI / 2, -0.4]} />
      <mesh material={eye} position={[0.22, 0.32, 0.26]}>
        <sphereGeometry args={[0.09, 14, 10]} />
      </mesh>
      <mesh material={eye} position={[-0.22, 0.32, 0.26]}>
        <sphereGeometry args={[0.09, 14, 10]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <sprite key={i} material={glow} scale={0.22} position={[Math.cos((i / 8) * Math.PI * 2) * 0.98, -0.72, Math.sin((i / 8) * Math.PI * 2) * 0.98]} />
      ))}
      <mesh>
        <sphereGeometry args={[1.6, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Jelly({ position, phase, lights }: { position: [number, number, number]; phase: number; lights: boolean }) {
  const bell = useMemo(() => {
    const pts = [
      [0, 0.62],
      [0.22, 0.6],
      [0.42, 0.52],
      [0.55, 0.4],
      [0.6, 0.3],
      [0.56, 0.24],
      [0.66, 0.14],
      [0.74, 0.02],
      [0.7, -0.04],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: timeUniform, uPhase: { value: phase } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY; varying float vA;
void main() { vY = position.y; vA = atan(position.z, position.x); vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uTime; uniform float uPhase; varying vec3 vN; varying vec3 vV; varying float vY; varying float vA;
void main() {
  float rim = pow(1.0 - abs(dot(vN, vV)), 2.0);
  vec3 base = vec3(0.45, 0.03, 0.07) * (0.35 + rim);
  float cyc = mod(uTime + uPhase, 7.0);
  float burst = smoothstep(0.0, 0.3, cyc) * smoothstep(3.2, 1.8, cyc);
  float chase = 0.5 + 0.5 * sin(vA * 3.0 - uTime * 9.0);
  float ring = smoothstep(0.08, 0.2, vY) * smoothstep(0.34, 0.2, vY);
  vec3 glow = vec3(0.25, 0.65, 1.0) * ring * burst * (0.4 + 0.9 * chase) * 2.2;
  float a = 0.35 + rim * 0.5 + ring * burst * 0.4;
  gl_FragColor = vec4(base + glow, a);
}`,
      }),
    [phase],
  );
  const tent = useMemo(() => {
    const n = 22;
    const seg = 12;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * seg * 2 * 3), 3));
    return { g, n, seg };
  }, []);
  const tmat = useMemo(() => new THREE.LineBasicMaterial({ color: "#6a1420", transparent: true, opacity: 0.8 }), []);
  useDispose(bell, mat, tent.g, tmat);
  const g = useRef<THREE.Group>(null);
  const b = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const t = timeUniform.value + phase;
    const pulse = Math.sin(t * 1.5);
    if (b.current) b.current.scale.set(1 + pulse * 0.07, 1 - pulse * 0.1, 1 + pulse * 0.07);
    if (g.current) g.current.position.set(position[0] + Math.sin(t * 0.13) * 0.8, position[1] + Math.sin(t * 0.3) * 0.6, position[2]);
    const pos = tent.g.attributes.position as THREE.BufferAttribute;
    let k = 0;
    for (let i = 0; i < tent.n; i++) {
      const a = (i / tent.n) * Math.PI * 2;
      const long = i === 0;
      const len = long ? 3.4 : 0.9;
      let px = Math.cos(a) * 0.66;
      let pz = Math.sin(a) * 0.66;
      let py = 0;
      for (let s = 0; s < tent.seg; s++) {
        const f = (s + 1) / tent.seg;
        const nx = Math.cos(a) * (0.66 + f * 0.1) + Math.sin(t * 1.2 + f * 4 + i) * 0.12 * f;
        const nz = Math.sin(a) * (0.66 + f * 0.1) + Math.cos(t * 1.1 + f * 3 + i) * 0.12 * f;
        const ny = -f * len;
        pos.setXYZ(k++, px, py, pz);
        pos.setXYZ(k++, nx, ny, nz);
        px = nx;
        py = ny;
        pz = nz;
      }
    }
    pos.needsUpdate = true;
  });
  return (
    <group ref={g} position={position}>
      <mesh ref={b} geometry={bell} material={mat} />
      <lineSegments geometry={tent.g} material={tmat} frustumCulled={false} />
      {lights ? <pointLight color="#4aa8ff" intensity={1.2} distance={5} decay={2} position={[0, 0.2, 0]} /> : null}
      <mesh>
        <sphereGeometry args={[1.1, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Angler({ position, lights }: { position: [number, number, number]; lights: boolean }) {
  const parts = useMemo(() => {
    const body = new THREE.SphereGeometry(0.5, 32, 24);
    const pos = body.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const head = z > 0 ? 1 : 1 - Math.abs(z) * 0.7;
      pos.setXYZ(i, x * 0.9 * head, y * (y > 0 ? 0.85 : 0.75) * head, z * 1.1);
    }
    body.computeVertexNormals();
    const mouth = new THREE.SphereGeometry(0.36, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5).scale(1, 0.55, 0.6).rotateX(-0.25).translate(0, -0.06, 0.32);
    const teeth: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) {
      const a = -1.2 + (i / 13) * 2.4;
      const top = i % 2 === 0;
      const tooth = new THREE.ConeGeometry(0.018, 0.12 + (i % 3) * 0.03, 5)
        .rotateX(top ? Math.PI : 0)
        .translate(Math.sin(a) * 0.3, top ? 0.02 : -0.17, 0.34 + Math.cos(a) * 0.18);
      teeth.push(tooth.toNonIndexed());
    }
    const teethG = mergeGeometries(teeth);
    teeth.forEach((t) => t.dispose());
    const rodCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.32, 0.2), new THREE.Vector3(0, 0.75, 0.35), new THREE.Vector3(0, 0.82, 0.75), new THREE.Vector3(0, 0.62, 1.0)]);
    const rod = new THREE.TubeGeometry(rodCurve, 24, 0.014, 6, false);
    const tail = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.35, 0.28), new THREE.Vector2(-0.3, -0.28)])).rotateY(Math.PI / 2).translate(0, 0, -0.55);
    return { body, mouth, teethG, rod, tail };
  }, []);
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0b0807", roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide }), []);
  const inside = useMemo(() => new THREE.MeshStandardMaterial({ color: "#050303", roughness: 1, side: THREE.BackSide }), []);
  const toothMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d1c2", roughness: 0.3, transparent: true, opacity: 0.85 }), []);
  const lure = useMemo(() => new THREE.MeshBasicMaterial({ color: "#d8fbff" }), []);
  const glow = useMemo(() => glowSprite("rgba(170,240,255,1)"), []);
  useDispose(parts.body, parts.mouth, parts.teethG, parts.rod, parts.tail, skin, inside, toothMat, lure, glow, glow.map!);
  const g = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Sprite>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const t = timeUniform.value;
    const f = 0.75 + 0.25 * Math.sin(t * 2.3) * Math.sin(t * 0.7 + 1);
    if (halo.current) halo.current.scale.setScalar(0.55 * f);
    if (light.current) light.current.intensity = 2.2 * f;
    if (g.current) {
      g.current.position.y = position[1] + Math.sin(t * 0.5) * 0.15;
      g.current.rotation.y = -0.6 + Math.sin(t * 0.2) * 0.25;
    }
  });
  return (
    <group ref={g} position={position}>
      <mesh geometry={parts.body} material={skin} />
      <mesh geometry={parts.mouth} material={inside} />
      <mesh geometry={parts.teethG} material={toothMat} />
      <mesh geometry={parts.rod} material={skin} />
      <mesh geometry={parts.tail} material={skin} />
      <mesh material={lure} position={[0, 0.62, 1.0]}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      <sprite ref={halo} material={glow} position={[0, 0.62, 1.0]} />
      {lights ? <pointLight ref={light} color="#9fefff" intensity={2} distance={5} decay={2} position={[0, 0.62, 1.05]} /> : null}
      <mesh>
        <sphereGeometry args={[1.2, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ the deep sea floor */

function Vent({ position, p, ctl }: { position: [number, number, number]; p: Preset; ctl: Ctl }) {
  const chimney = useMemo(() => {
    const r = rng(77);
    const parts: THREE.BufferGeometry[] = [];
    let y = 0;
    for (let i = 0; i < 7; i++) {
      const h = 0.7 + r() * 0.4;
      const rad = 0.9 - i * 0.1;
      const seg = displace(new THREE.CylinderGeometry(rad * 0.85, rad, h, 16, 4), 0.12, 2.2, i).translate((r() - 0.5) * 0.2, y + h / 2, (r() - 0.5) * 0.2);
      parts.push(tint(seg.toNonIndexed(), i % 3 === 1 ? "#6b4a2c" : "#2f2925"));
      y += h * 0.92;
    }
    const merged = mergeGeometries(parts);
    parts.forEach((g) => g.dispose());
    return { geo: merged, top: y };
  }, []);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), []);
  const smokeN = Math.round(p.particles * 0.18);
  const smoke = useMemo(() => {
    const r = rng(78);
    const seed = new Float32Array(smokeN);
    for (let i = 0; i < smokeN; i++) seed[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(smokeN * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [smokeN]);
  const smokeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: timeUniform, uTop: { value: chimney.top }, uLit: { value: 0 } },
        transparent: true,
        depthWrite: false,
        vertexShader: `uniform float uTime; uniform float uTop; attribute float aSeed; varying float vLife;
void main() {
  float life = fract(uTime * 0.12 + aSeed);
  vLife = life;
  float h = life * 9.0;
  float spread = 0.15 + life * 1.6;
  vec3 p = vec3(sin(aSeed * 91.0 + uTime * 0.3) * spread, uTop + h, cos(aSeed * 47.0 + uTime * 0.25) * spread);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (80.0 + life * 260.0) / max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}`,
        fragmentShader: `uniform float uLit; varying float vLife;
void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * (1.0 - vLife) * 0.55; vec3 c = mix(vec3(0.03), vec3(0.32, 0.3, 0.28), uLit); gl_FragColor = vec4(c, a); }`,
      }),
    [chimney.top],
  );
  const worms = useMemo(() => {
    const tube = new THREE.CylinderGeometry(0.035, 0.045, 1, 6).translate(0, 0.5, 0);
    const plume = new THREE.SphereGeometry(0.075, 8, 6).scale(1, 1.6, 1).translate(0, 1.04, 0);
    return { tube, plume };
  }, []);
  const tubeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9e3d6", roughness: 0.6 }), []);
  const plumeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c8102e", roughness: 0.4, emissive: "#3a0008" }), []);
  useDispose(chimney.geo, rockMat, smoke, smokeMat, worms.tube, worms.plume, tubeMat, plumeMat);
  const tubes = useRef<THREE.InstancedMesh>(null);
  const plumes = useRef<THREE.InstancedMesh>(null);
  const N = 46;
  useEffect(() => {
    const r = rng(79);
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2;
      const d = 1.0 + r() * 1.6;
      o.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      o.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
      o.scale.set(1, 0.6 + r() * 1.1, 1);
      o.updateMatrix();
      tubes.current?.setMatrixAt(i, o.matrix);
      plumes.current?.setMatrixAt(i, o.matrix);
    }
    if (tubes.current) tubes.current.instanceMatrix.needsUpdate = true;
    if (plumes.current) plumes.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(() => {
    smokeMat.uniforms.uLit.value = ctl.current.lit ? 1 : 0;
  });
  return (
    <group position={position}>
      <mesh geometry={chimney.geo} material={rockMat} />
      <points geometry={smoke} material={smokeMat} frustumCulled={false} />
      <instancedMesh ref={tubes} args={[worms.tube, tubeMat, N]} />
      <instancedMesh ref={plumes} args={[worms.plume, plumeMat, N]} />
    </group>
  );
}

function SeaPigs({ y }: { y: number }) {
  const parts = useMemo(() => {
    const body = new THREE.CapsuleGeometry(0.16, 0.42, 8, 16).rotateX(Math.PI / 2);
    const legs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -0.25 + Math.floor(i / 2) * 0.12;
      legs.push(new THREE.CylinderGeometry(0.022, 0.016, 0.2, 5).translate(side * 0.11, -0.16, z).toNonIndexed());
    }
    for (let i = 0; i < 4; i++) legs.push(new THREE.CylinderGeometry(0.014, 0.008, 0.24, 5).rotateX(0.4).translate((i % 2 ? 1 : -1) * 0.06, 0.2, 0.18 - Math.floor(i / 2) * 0.1).toNonIndexed());
    const legsG = mergeGeometries(legs);
    legs.forEach((l) => l.dispose());
    return { body, legsG };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9b8b2", roughness: 0.35, transparent: true, opacity: 0.88 }), []);
  useDispose(parts.body, parts.legsG, mat);
  const g = useRef<THREE.Group>(null);
  const spots = useMemo(() => [-4.5, -2.2, -0.6, 1.4, 3.6].map((x, i) => ({ x, z: -13 + (i % 3) * 1.4, r: i * 0.7 })), []);
  useFrame(() => {
    const t = timeUniform.value;
    g.current?.children.forEach((c, i) => {
      if (i < spots.length) c.position.x = spots[i].x + Math.sin(t * 0.05 + i) * 0.6;
    });
  });
  return (
    <group ref={g}>
      {spots.map((s, i) => (
        <group key={i} position={[s.x, y + 0.42, s.z]} rotation={[0, s.r, 0]}>
          <mesh geometry={parts.body} material={mat} />
          <mesh geometry={parts.legsG} material={mat} />
        </group>
      ))}
      <mesh position={[-0.5, y + 0.5, -12]}>
        <boxGeometry args={[10, 1.4, 4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Tripod({ position }: { position: [number, number, number] }) {
  const parts = useMemo(() => {
    const body = fishGeometry(1.3);
    const rays: THREE.BufferGeometry[] = [];
    rays.push(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 4).rotateX(0.35).translate(0.06, -0.45, 0.15).toNonIndexed());
    rays.push(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 4).rotateX(0.35).translate(-0.06, -0.45, 0.15).toNonIndexed());
    rays.push(new THREE.CylinderGeometry(0.008, 0.008, 0.95, 4).rotateX(-0.3).translate(0, -0.45, -0.42).toNonIndexed());
    rays.push(new THREE.CylinderGeometry(0.005, 0.005, 0.8, 4).rotateZ(0.9).rotateX(-0.6).translate(0.35, 0.25, 0.3).toNonIndexed());
    rays.push(new THREE.CylinderGeometry(0.005, 0.005, 0.8, 4).rotateZ(-0.9).rotateX(-0.6).translate(-0.35, 0.25, 0.3).toNonIndexed());
    const raysG = mergeGeometries(rays);
    rays.forEach((r) => r.dispose());
    return { body, raysG };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#58606a", roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }), []);
  const rayMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9c4b8", roughness: 0.6 }), []);
  useDispose(parts.body, parts.raysG, mat, rayMat);
  return (
    <group position={[position[0], position[1] + 0.85, position[2]]} rotation={[0, -0.9, 0]}>
      <mesh geometry={parts.body} material={mat} />
      <mesh geometry={parts.raysG} material={rayMat} />
      <mesh>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Snailfish({ center }: { center: [number, number, number] }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const r = t < 0.3 ? Math.sin((t / 0.3) * Math.PI * 0.5) * 0.17 : 0.17 * (1 - (t - 0.3) / 0.7) ** 1.4 + 0.01;
      pts.push(new THREE.Vector2(r, -t * 0.9));
    }
    return new THREE.LatheGeometry(pts, 20).rotateX(-Math.PI / 2).translate(0, 0, 0.3);
  }, []);
  const mat = useMemo(() => withTailWag(new THREE.MeshStandardMaterial({ color: "#efd3cc", roughness: 0.3, transparent: true, opacity: 0.8 }), 3.5, 0.09), []);
  useDispose(geo, mat);
  const ref = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const nxt = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const t = timeUniform.value;
    for (let i = 0; i < 6; i++) {
      const at = (tt: number, out: THREE.Vector3) => out.set(center[0] + Math.cos(tt * 0.12 + i * 1.05) * (1.4 + i * 0.25), center[1] + Math.sin(tt * 0.3 + i) * 0.35, center[2] + Math.sin(tt * 0.12 + i * 1.05) * (1.0 + i * 0.2));
      at(t, o.position);
      at(t + 0.1, nxt);
      o.lookAt(nxt);
      o.updateMatrix();
      ref.current?.setMatrixAt(i, o.matrix);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={ref} args={[geo, mat, 6]} frustumCulled={false} />
      <mesh position={center}>
        <sphereGeometry args={[3, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}

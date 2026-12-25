"use client";

/**
 * The 3D Solar System (Three.js through React Three Fiber). The planets sit where they really are on the date
 * shown, from JPL's orbital elements (src/data/space.ts), and move as time runs. Every surface is painted in code:
 * cratered Mercury, cloudy Venus, Earth with oceans, continents, ice caps and its own cloud layer and Moon,
 * rusty Mars with polar caps, banded Jupiter with its Great Red Spot, ringed Saturn, and the ice giants.
 * The asteroid belt is thousands of rocks, each on its own orbit, moved on the graphics chip.
 * Distances and sizes are compressed so everything fits; the explorer says so.
 */
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { BELT, PLANETS, periodDays, position, sceneRadius, sceneSize, centuries, type Planet } from "@/data/space";
import { AdaptiveResolution } from "../adaptive";
import { PRESETS, type Preset, type Quality } from "@/lib/quality";
import { displace, fbm, noise3, rng } from "../three-utils";

export type SpaceControl = {
  ms: number;
  /** simulated days per real second */
  speed: number;
  focus: string | null;
  paused: boolean;
  reduced: boolean;
  /** label elements the scene moves every frame, keyed by body id */
  labels: Record<string, HTMLElement | null>;
};
type Ctl = { current: SpaceControl };
type Fns = { onPick: (id: string) => void };

export default function SpaceScene({ ctl, quality, onPick }: { ctl: Ctl; quality: Quality } & Fns) {
  const p = PRESETS[quality];
  return (
    <Canvas dpr={p.dpr} gl={{ antialias: p.antialias, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 3000, position: [0, 62, 108] }} frameloop="always">
      <World ctl={ctl} p={p} onPick={onPick} />
      <AdaptiveResolution max={p.dpr[1]} min={Math.min(0.5, p.dpr[0])} />
    </Canvas>
  );
}

const SUN_R = 3.2;
const DEG = Math.PI / 180;
/** Scene position of a planet (ecliptic x → x, ecliptic y → −z, so orbits run anticlockwise seen from above). */
function scenePos(pl: Planet, ms: number, out: THREE.Vector3) {
  const s = position(pl, ms);
  const R = sceneRadius(s.r);
  return out.set(R * Math.cos(s.lon * DEG), 0, -R * Math.sin(s.lon * DEG));
}

function World({ ctl, p, onPick }: { ctl: Ctl; p: Preset } & Fns) {
  const { camera, gl, scene, size } = useThree();
  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.minDistance = 1.2;
    c.maxDistance = 420;
    c.zoomSpeed = 0.9;
    return c;
  }, [camera, gl]);
  useEffect(() => {
    scene.background = new THREE.Color("#02030a");
    return () => controls.dispose();
  }, [controls, scene]);

  const bodies = useRef<Record<string, THREE.Object3D | null>>({});
  const lastFocus = useRef<string | null>(null);
  const fly = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const prevTarget = useMemo(() => new THREE.Vector3(), []);
  const days = useMemo(() => ({ value: 0 }), []);

  useFrame((_, rawDt) => {
    const c = ctl.current;
    const dt = Math.min(rawDt, 0.1);
    if (!c.paused) c.ms += dt * c.speed * 86400000;
    days.value = centuries(c.ms) * 36525;
    // follow the focused body
    if (c.focus !== lastFocus.current) {
      lastFocus.current = c.focus;
      fly.current = 1;
    }
    const target = c.focus ? bodies.current[c.focus] : null;
    prevTarget.copy(controls.target);
    if (target) target.getWorldPosition(tmp);
    else tmp.set(0, 0, 0);
    const k = fly.current > 0 ? Math.min(1, dt * 3) : 1;
    controls.target.lerp(tmp, k);
    // keep the camera's offset while following a moving planet
    camera.position.add(tmp.set(controls.target.x - prevTarget.x, controls.target.y - prevTarget.y, controls.target.z - prevTarget.z));
    if (fly.current > 0) {
      const pl = PLANETS.find((x) => x.id === c.focus);
      const want = c.focus === "sun" ? SUN_R * 5 : pl ? sceneSize(pl.radiusKm) * (pl.ring ? 9 : 6.5) : 115;
      const off = camera.position.clone().sub(controls.target);
      const d = off.length();
      off.setLength(d + (want - d) * Math.min(1, dt * 2.5));
      if (!c.focus) off.y = Math.max(off.y, off.length() * 0.35);
      camera.position.copy(controls.target).add(off);
      fly.current -= dt * 0.7;
      if (Math.abs(d - want) < want * 0.03) fly.current = 0;
    }
    controls.update();
    // move the labels
    for (const [id, el] of Object.entries(c.labels)) {
      if (!el) continue;
      const o = id === "belt" ? null : bodies.current[id];
      if (o) o.getWorldPosition(tmp);
      else if (id === "belt") tmp.set(sceneRadius(2.7) * 0.7071, 0, sceneRadius(2.7) * 0.7071);
      else continue;
      const r = id === "sun" ? SUN_R : id === "belt" ? 0 : sceneSize(PLANETS.find((x) => x.id === id)?.radiusKm ?? 6371);
      tmp.y += r * 1.25;
      tmp.project(camera);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      el.style.opacity = vis ? "1" : "0";
      el.style.pointerEvents = vis ? "auto" : "none";
      el.style.transform = `translate(${((tmp.x + 1) / 2) * size.width}px, ${((1 - tmp.y) / 2) * size.height}px) translate(-50%, -100%)`;
    }
  });

  const pick = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onPick(id);
  };
  return (
    <>
      <ambientLight intensity={0.06} />
      <pointLight position={[0, 0, 0]} intensity={3.2} decay={0} distance={0} color="#fff4e0" />
      <Stars count={Math.round(p.particles * 1.6)} />
      <Sun onClick={pick("sun")} reg={(o) => (bodies.current.sun = o)} />
      {PLANETS.map((pl) => (
        <PlanetBody key={pl.id} pl={pl} ctl={ctl} p={p} onClick={pick(pl.id)} reg={(o) => (bodies.current[pl.id] = o)} />
      ))}
      {PLANETS.map((pl) => (
        <Orbit key={pl.id} pl={pl} />
      ))}
      <Belt count={p.particles} days={days} />
    </>
  );
}

// ------------------------------------------------------------------ stars and the Milky Way

function Stars({ count }: { count: number }) {
  const geo = useMemo(() => {
    const r = rng(7);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c = new THREE.Color();
    // the galactic plane, tilted about 60° to the ecliptic
    const tilt = new THREE.Matrix4().makeRotationX(60 * DEG);
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const inBand = i % 3 !== 0;
      const th = r() * Math.PI * 2;
      const y = inBand ? (r() + r() + r() - 1.5) * 0.22 : r() * 2 - 1;
      const s = Math.sqrt(1 - y * y);
      v.set(Math.cos(th) * s, y, Math.sin(th) * s).multiplyScalar(900 + r() * 400);
      if (inBand) v.applyMatrix4(tilt);
      pos.set([v.x, v.y, v.z], i * 3);
      const t = r();
      c.set(t < 0.15 ? "#9db8ff" : t < 0.7 ? "#fff6ea" : t < 0.9 ? "#ffd9a8" : "#ffb38a").multiplyScalar(0.45 + r() * 0.75);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [count]);
  const mat = useMemo(() => new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  return <points geometry={geo} material={mat} />;
}

// ------------------------------------------------------------------ the Sun

const NOISE_GLSL = `
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm3(vec3 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++){ v += a * n3(p); p *= 2.07; a *= 0.5; } return v; }
`;

function glowTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.25, inner);
  grad.addColorStop(0.5, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Sun({ onClick, reg }: { onClick: (e: ThreeEvent<MouseEvent>) => void; reg: (o: THREE.Object3D | null) => void }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV;
          void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uTime; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE_GLSL}
          void main(){
            vec3 p = normalize(vP) * 3.0;
            float g = fbm3(p * 2.2 + vec3(0.0, uTime * 0.05, uTime * 0.03));
            float cells = fbm3(p * 7.0 - vec3(uTime * 0.08));
            float t = clamp(g * 0.8 + cells * 0.5, 0.0, 1.0);
            vec3 col = mix(vec3(1.0, 0.45, 0.08), vec3(1.0, 0.86, 0.5), t);
            col = mix(col, vec3(1.0, 0.97, 0.85), smoothstep(0.62, 0.9, t));
            float limb = pow(max(dot(vN, vV), 0.0), 0.45);
            gl_FragColor = vec4(col * (0.55 + 0.75 * limb), 1.0);
          }`,
      }),
    [],
  );
  const glow = useMemo(() => new THREE.SpriteMaterial({ map: glowTexture("rgba(255,236,190,0.95)", "rgba(255,140,40,0.22)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }), []);
  useEffect(() => () => (mat.dispose(), glow.map?.dispose(), glow.dispose()), [mat, glow]);
  useFrame((_, dt) => (mat.uniforms.uTime.value += Math.min(dt, 0.1)));
  return (
    <group ref={reg}>
      <mesh material={mat} onClick={onClick}>
        <sphereGeometry args={[SUN_R, 64, 48]} />
      </mesh>
      <sprite material={glow} scale={[SUN_R * 6.5, SUN_R * 6.5, 1]} />
    </group>
  );
}

// ------------------------------------------------------------------ planet surfaces, painted in code

function sphereDir(u: number, v: number) {
  const lon = u * Math.PI * 2;
  const lat = (0.5 - v) * Math.PI;
  return [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), lat] as const;
}
const hex = (s: string) => new THREE.Color(s);

function paint(pl: Planet, w: number, h: number, clouds = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const img = g.createImageData(w, h);
  const cols = pl.colors.map(hex);
  const out = new THREE.Color();
  const seed = pl.id.length * 13.7;
  const r = rng(pl.id.length * 977);
  const craters = pl.id === "mercury" ? Array.from({ length: 140 }, () => ({ d: sphereDir(r(), 0.08 + r() * 0.84), s: 0.02 + r() * r() * 0.12 })) : [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [dx, dy, dz, lat] = sphereDir(x / w, y / h);
      let a = 1;
      if (clouds) {
        const n = fbm(dx * 3 + 40, dy * 6, dz * 3, 5) + fbm(dx * 9, dy * 9, dz * 9, 3) * 0.3;
        a = Math.max(0, Math.min(1, (n - 0.02) * 2.6));
        out.setRGB(1, 1, 1);
      } else if (pl.kind === "gas" || pl.kind === "ice") {
        const turb = fbm(dx * 4 + seed, dy * 4, dz * 4, 4);
        const bands = pl.kind === "gas" ? 14 : 5;
        const fine = fbm(dx * 3 + seed, dy * 26, dz * 3, 3);
        const t = Math.sin(lat * bands + turb * (pl.kind === "gas" ? 0.9 : 0.5) + fine * (pl.kind === "gas" ? 0.55 : 0.2)) * 0.5 + 0.5;
        const i = t * (cols.length - 1);
        out.copy(cols[Math.floor(i)]).lerp(cols[Math.min(cols.length - 1, Math.floor(i) + 1)], i % 1);
        if (pl.id === "jupiter") {
          const sx = (x / w - 0.62) / 0.055;
          const sy = (lat / DEG + 22) / 4.2;
          const d = sx * sx + sy * sy;
          if (d < 1) out.lerp(hex(d < 0.55 ? "#b5452a" : "#cf7a52"), (1 - d) * 0.9);
        }
        if (pl.id === "neptune") {
          const sx = (x / w - 0.3) / 0.05;
          const sy = (lat / DEG + 20) / 5;
          const d = sx * sx + sy * sy;
          if (d < 1) out.lerp(hex("#1a2f74"), (1 - d) * 0.8);
        }
        out.multiplyScalar(0.92 + noise3(dx * 30, dy * 30, dz * 30) * 0.12);
      } else if (pl.id === "earth") {
        const n = fbm(dx * 2.1 + 11, dy * 2.1, dz * 2.1, 6);
        const ice = Math.abs(lat) > 68 * DEG + fbm(dx * 6, dy * 6, dz * 6, 2) * 0.12;
        if (ice) out.set("#eef3f7");
        else if (n > 0.06) {
          const dry = Math.abs(Math.abs(lat) - 24 * DEG) < 10 * DEG ? 0.75 : 0.15;
          out.set("#3f7a3a").lerp(hex("#b99a62"), Math.min(1, dry + fbm(dx * 8, dy * 8, dz * 8, 3) * 0.6)).lerp(hex("#5d5246"), Math.max(0, (n - 0.3) * 2));
        } else out.set("#0d3f86").lerp(hex("#1f6fb5"), Math.max(0, Math.min(1, (n + 0.12) * 5)));
      } else {
        const n = fbm(dx * 3 + seed, dy * 3, dz * 3, 5) * 0.5 + 0.5;
        const i = Math.max(0, Math.min(0.999, n)) * (cols.length - 1);
        out.copy(cols[Math.floor(i)]).lerp(cols[Math.min(cols.length - 1, Math.floor(i) + 1)], i % 1);
        if (pl.id === "venus") out.lerp(hex("#f2dfb0"), Math.max(0, fbm(dx * 2 + 5, dy * 7, dz * 2, 4)) * 0.8);
        if (pl.id === "mars" && Math.abs(lat) > 80 * DEG) out.lerp(hex("#f3efe8"), 0.85);
        for (const k of craters) {
          const d = Math.hypot(dx - k.d[0], dy - k.d[1], dz - k.d[2]) / k.s;
          if (d < 1.15) out.multiplyScalar(d < 0.85 ? 0.82 : 1.15);
        }
      }
      const o = (y * w + x) * 4;
      img.data[o] = out.r * 255;
      img.data[o + 1] = out.g * 255;
      img.data[o + 2] = out.b * 255;
      img.data[o + 3] = a * 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function ringTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 8;
  const g = c.getContext("2d")!;
  const r = rng(42);
  for (let x = 0; x < 512; x++) {
    const t = x / 511;
    const cassini = t > 0.62 && t < 0.68;
    const a = cassini ? 0.05 : (0.35 + r() * 0.35) * (t < 0.1 ? t * 10 : 1) * (t > 0.95 ? (1 - t) * 20 : 1);
    const l = 200 + r() * 40;
    g.fillStyle = `rgba(${l},${l * 0.92},${l * 0.78},${a})`;
    g.fillRect(x, 0, 1, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function atmosphere(color: string, power: number, strength: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPow: { value: power }, uK: { value: strength } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uPow; uniform float uK; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(vN, vV)), uPow); gl_FragColor = vec4(uColor, f * uK); }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}
/** NASA surface maps (NASA 3D Resources and NASA Visible Earth), published in public/worlds/space/maps. */
const NASA_MAP: Partial<Record<string, string>> = {
  earth: "/worlds/space/maps/earth.webp",
  mars: "/worlds/space/maps/mars.webp",
  jupiter: "/worlds/space/maps/jupiter.webp",
  saturn: "/worlds/space/maps/saturn.webp",
  neptune: "/worlds/space/maps/neptune.webp",
};
const AIR: Record<string, [string, number, number]> = { earth: ["#6fb4ff", 2.6, 1.1], venus: ["#ffe3a8", 2.2, 0.8], uranus: ["#bff3ff", 3, 0.6], neptune: ["#7fa6ff", 3, 0.6], mars: ["#ffb08a", 4, 0.35] };

function PlanetBody({ pl, ctl, p, onClick, reg }: { pl: Planet; ctl: Ctl; p: Preset; onClick: (e: ThreeEvent<MouseEvent>) => void; reg: (o: THREE.Object3D | null) => void }) {
  const R = sceneSize(pl.radiusKm);
  const holder = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Mesh>(null);
  const cloud = useRef<THREE.Mesh>(null);
  const moon = useRef<THREE.Group>(null);
  const tw = Math.round(512 * p.detail);
  // Planets NASA has mapped use the real NASA surface map; the painted map is only the stand-in until it loads
  // (and the whole surface for Mercury, Venus's cloud tops and Uranus, which have no map in NASA's 3D kit here).
  const nasa = NASA_MAP[pl.id];
  const map = useMemo(() => paint(pl, nasa ? 64 : tw, nasa ? 32 : tw / 2), [pl, tw, nasa]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map, roughness: pl.kind === "rocky" ? 0.95 : 0.7, metalness: 0 }), [map, pl.kind]);
  useEffect(() => {
    if (!nasa) return;
    let alive = true;
    let real: THREE.Texture | null = null;
    new THREE.TextureLoader().load(nasa, (t) => {
      if (!alive) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      real = t;
      mat.map = t;
      mat.needsUpdate = true;
    });
    return () => {
      alive = false;
      real?.dispose();
    };
  }, [nasa, mat]);
  const cloudMap = useMemo(() => (pl.id === "earth" ? paint(pl, tw, tw / 2, true) : null), [pl, tw]);
  const cloudMat = useMemo(() => (cloudMap ? new THREE.MeshStandardMaterial({ map: cloudMap, transparent: true, depthWrite: false, roughness: 1 }) : null), [cloudMap]);
  const air = useMemo(() => (AIR[pl.id] ? atmosphere(...AIR[pl.id]) : null), [pl.id]);
  const ring = useMemo(() => {
    if (!pl.ring) return null;
    const g = new THREE.RingGeometry(R * 1.25, R * 2.3, 128, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - R * 1.25) / (R * 1.05), 0.5);
    }
    const m = new THREE.MeshStandardMaterial({ map: ringTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1 });
    return { g, m };
  }, [pl.ring, R]);
  const moonMat = useMemo(() => (pl.id === "earth" ? new THREE.MeshStandardMaterial({ map: paint({ ...pl, id: "moon", kind: "rocky", colors: ["#77746f", "#a7a39c", "#5a5752"] }, 256, 128), roughness: 1 }) : null), [pl]);
  useEffect(
    () => () => {
      map.dispose();
      mat.dispose();
      cloudMap?.dispose();
      cloudMat?.dispose();
      air?.dispose();
      ring?.g.dispose();
      ring?.m.map?.dispose();
      ring?.m.dispose();
      moonMat?.map?.dispose();
      moonMat?.dispose();
    },
    [map, mat, cloudMap, cloudMat, air, ring, moonMat],
  );
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, rawDt) => {
    const c = ctl.current;
    if (holder.current) holder.current.position.copy(scenePos(pl, c.ms, v));
    // Spin at the real rate, capped so fast time stays smooth instead of a blur.
    const hours = c.paused ? 0 : Math.min(rawDt, 0.1) * c.speed * 24;
    const cap = (x: number, m: number) => Math.max(-m, Math.min(m, x));
    if (spin.current) spin.current.rotation.y += cap((hours / pl.dayHours) * Math.PI * 2, 0.05);
    if (cloud.current) cloud.current.rotation.y += cap((hours / 30) * Math.PI * 2, 0.055);
    if (moon.current) moon.current.rotation.y += cap((hours / (27.32 * 24)) * Math.PI * 2, 0.06);
  });
  const seg = Math.max(24, Math.round(64 * p.detail));
  return (
    <group ref={holder}>
      <group ref={reg}>
        <group rotation={[0, 0, pl.tilt * DEG]}>
          <mesh ref={spin} material={mat} onClick={onClick}>
            <sphereGeometry args={[R, seg, seg / 2]} />
          </mesh>
          {cloudMat ? (
            <mesh ref={cloud} material={cloudMat}>
              <sphereGeometry args={[R * 1.012, seg, seg / 2]} />
            </mesh>
          ) : null}
          {ring ? <mesh geometry={ring.g} material={ring.m} rotation={[-Math.PI / 2, 0, 0]} /> : null}
        </group>
        {air ? (
          <mesh material={air}>
            <sphereGeometry args={[R * 1.06, seg, seg / 2]} />
          </mesh>
        ) : null}
        {moonMat ? (
          <group ref={moon}>
            <mesh material={moonMat} position={[R * 2.6, 0, 0]}>
              <sphereGeometry args={[R * 0.27, 32, 16]} />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
}

// ------------------------------------------------------------------ orbits

function Orbit({ pl }: { pl: Planet }) {
  const line = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const per = periodDays(pl) * 86400000;
    for (let i = 0; i <= 256; i++) pts.push(scenePos(pl, (i / 256) * per, new THREE.Vector3()));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({ color: "#7fa3d8", transparent: true, opacity: 0.22 });
    return new THREE.Line(g, m);
  }, [pl]);
  useEffect(() => () => (line.geometry.dispose(), (line.material as THREE.Material).dispose()), [line]);
  return <primitive object={line} />;
}

// ------------------------------------------------------------------ the asteroid belt

function Belt({ count, days }: { count: number; days: { value: number } }) {
  const { mesh } = useMemo(() => {
    const geo = displace(new THREE.IcosahedronGeometry(1, 1), 0.35, 1.6, 3);
    const mat = new THREE.MeshStandardMaterial({ color: "#8a8178", roughness: 1, flatShading: true });
    const orbit = new Float32Array(count * 4);
    const r = rng(1234);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    for (let i = 0; i < count; i++) {
      // Kirkwood gaps: fewer asteroids at 2.5 and 2.82 AU, where Jupiter's pull clears them
      let a = BELT.inner + r() * (BELT.outer - BELT.inner);
      if (Math.abs(a - 2.5) < 0.03 || Math.abs(a - 2.82) < 0.025) a += 0.06;
      const w = (2 * Math.PI) / (365.25 * Math.pow(a, 1.5));
      orbit.set([sceneRadius(a) + (r() - 0.5) * 0.6, r() * Math.PI * 2, w, (r() + r() - 1) * 1.1], i * 4);
      const s = 0.04 + Math.pow(r(), 3) * 0.22;
      q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6));
      mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(), q, new THREE.Vector3(s, s * (0.6 + r() * 0.5), s * (0.7 + r() * 0.4))));
      if (i === 0) orbit.set([sceneRadius(2.77), 1.2, (2 * Math.PI) / 1681.6, 0], 0); // Ceres, the largest
    }
    mesh.setMatrixAt(0, m4.compose(new THREE.Vector3(), q, new THREE.Vector3(0.42, 0.42, 0.42)));
    geo.setAttribute("orbit", new THREE.InstancedBufferAttribute(orbit, 4));
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uDays = days;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 orbit;\nuniform float uDays;")
        .replace(
          "#include <project_vertex>",
          `vec4 mvPosition = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            mvPosition = instanceMatrix * mvPosition;
          #endif
          float ang = orbit.y + orbit.z * uDays;
          mvPosition.xyz += vec3(cos(ang) * orbit.x, orbit.w, -sin(ang) * orbit.x);
          mvPosition = modelViewMatrix * mvPosition;
          gl_Position = projectionMatrix * mvPosition;`,
        );
    };
    mesh.frustumCulled = false;
    return { mesh };
  }, [count, days]);
  useEffect(() => () => (mesh.geometry.dispose(), (mesh.material as THREE.Material).dispose()), [mesh]);
  return <primitive object={mesh} />;
}

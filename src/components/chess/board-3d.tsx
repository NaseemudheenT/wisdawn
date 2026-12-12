"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Chess, type Square } from "chess.js";
import type { BoardTheme, PieceSet } from "./board-3d-themes";

/**
 * The 3D board, in the spirit of a fine real chess set: Staunton pieces turned in wood,
 * marble, metal, glass or royal pearl, on a wood, marble, metal or royal board, lit like a
 * studio. It renders only when something changes (a move, a turn of the camera), so it
 * stays light on the device. At night a soft glow is added.
 */
type Props = {
  fen: string;
  flip: boolean;
  selected: Square | null;
  targets: Set<string>;
  last: { from: string; to: string } | null;
  hint: { from: string; to: string } | null;
  onSquare: (sq: Square) => void;
  board?: BoardTheme;
  pieces?: PieceSet;
  night?: boolean;
};

const FILES = "abcdefgh";
const pos = (sq: string) =>
  new THREE.Vector3(FILES.indexOf(sq[0]) - 3.5, 0, 3.5 - (Number(sq[1]) - 1));

/* Procedural textures: wood grain, marble veins and brushed metal ------------------------- */

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function canvasTexture(
  size: number,
  draw: (x: CanvasRenderingContext2D) => void,
) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const woodTexture = (base: string, line: string, seed: number) =>
  canvasTexture(512, (x) => {
    const r = seeded(seed);
    x.fillStyle = base;
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) {
      const y0 = r() * 512;
      const f = 40 + r() * 30;
      const a = 3 + r() * 5;
      x.strokeStyle = line;
      x.globalAlpha = 0.05 + r() * 0.14;
      x.lineWidth = 0.6 + r() * 2.4;
      x.beginPath();
      for (let px = 0; px <= 512; px += 16)
        x.lineTo(px, y0 + Math.sin(px / f + i) * a);
      x.stroke();
    }
  });

const marbleTexture = (base: string, vein: string, seed: number) =>
  canvasTexture(512, (x) => {
    const r = seeded(seed);
    x.fillStyle = base;
    x.fillRect(0, 0, 512, 512);
    x.filter = "blur(1.2px)";
    for (let i = 0; i < 22; i++) {
      let px = r() * 512;
      let py = r() * 512;
      x.strokeStyle = vein;
      x.globalAlpha = 0.08 + r() * 0.3;
      x.lineWidth = 0.5 + r() * 2.2;
      x.beginPath();
      x.moveTo(px, py);
      for (let k = 0; k < 40; k++) {
        px += (r() - 0.35) * 26;
        py += (r() - 0.5) * 22;
        x.lineTo(px, py);
      }
      x.stroke();
    }
  });

const brushedTexture = (base: string, seed: number) =>
  canvasTexture(1024, (x) => {
    const r = seeded(seed);
    x.fillStyle = base;
    x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 1600; i++) {
      x.globalAlpha = 0.015 + r() * 0.035;
      x.fillStyle = r() > 0.5 ? "#ffffff" : "#000000";
      x.fillRect(0, r() * 1024, 1024, 0.5 + r() * 0.8);
    }
  });

/* Staunton pieces ------------------------------------------------------------------------- */

const lathe = (points: [number, number][]) =>
  new THREE.LatheGeometry(
    points.map(([px, py]) => new THREE.Vector2(px, py)),
    64,
  );

/** The foot every piece shares: a wide, stepped Staunton base. */
const BASE: [number, number][] = [
  [0, 0],
  [0.35, 0],
  [0.36, 0.012],
  [0.36, 0.045],
  [0.345, 0.06],
  [0.32, 0.068],
  [0.32, 0.088],
  [0.3, 0.1],
  [0.27, 0.112],
  [0.25, 0.125],
  [0.255, 0.14],
  [0.235, 0.155],
  [0.205, 0.17],
];

type Mats = {
  body: THREE.Material;
  trim: THREE.Material;
  felt: THREE.Material;
  cut: THREE.Material;
};

/**
 * Tall, slender tournament Staunton proportions: king about 1.6 squares high, queen 1.45,
 * bishop 1.3, knight 1.15, rook 0.95 and pawn 0.82, each on a broad weighted base.
 */
function buildPiece(type: string, white: boolean, m: Mats, royal: boolean) {
  const g = new THREE.Group();
  const add = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material = m.body,
    y = 0,
  ) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  const accent = royal ? m.trim : m.body;
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.01, 48), m.felt, 0.005);
  const collar = (y: number, r: number) => {
    if (royal)
      add(new THREE.TorusGeometry(r, 0.013, 10, 56), m.trim, y).rotation.x =
        Math.PI / 2;
  };
  if (type === "p") {
    add(
      lathe([
        ...BASE,
        [0.17, 0.2],
        [0.135, 0.26],
        [0.115, 0.34],
        [0.105, 0.42],
        [0.1, 0.47],
        [0.165, 0.49],
        [0.175, 0.505],
        [0.17, 0.52],
        [0.105, 0.535],
        [0.08, 0.56],
        [0, 0.56],
      ]),
    );
    add(new THREE.SphereGeometry(0.14, 40, 28), m.body, 0.68);
    collar(0.505, 0.175);
  } else if (type === "r") {
    add(
      lathe([
        ...BASE,
        [0.2, 0.2],
        [0.19, 0.3],
        [0.175, 0.5],
        [0.17, 0.62],
        [0.2, 0.66],
        [0.25, 0.7],
        [0.255, 0.72],
        [0.24, 0.735],
        [0.245, 0.86],
        [0.19, 0.86],
        [0.19, 0.82],
        [0, 0.82],
      ]),
    );
    // Battlements round the top, like a castle tower.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const merlon = add(
        new THREE.BoxGeometry(0.11, 0.09, 0.055),
        m.body,
        0.905,
      );
      merlon.position.x = Math.cos(a) * 0.217;
      merlon.position.z = Math.sin(a) * 0.217;
      merlon.rotation.y = -a + Math.PI / 2;
    }
    collar(0.72, 0.255);
  } else if (type === "b") {
    add(
      lathe([
        ...BASE,
        [0.19, 0.2],
        [0.15, 0.3],
        [0.125, 0.45],
        [0.11, 0.6],
        [0.105, 0.7],
        [0.175, 0.725],
        [0.185, 0.745],
        [0.175, 0.765],
        [0.12, 0.78],
        [0.13, 0.8],
        [0.11, 0.82],
        [0.09, 0.835],
        [0, 0.835],
      ]),
    );
    add(
      lathe([
        [0, 0.83],
        [0.09, 0.835],
        [0.13, 0.87],
        [0.155, 0.93],
        [0.16, 0.99],
        [0.15, 1.05],
        [0.125, 1.11],
        [0.09, 1.16],
        [0.05, 1.19],
        [0.02, 1.205],
        [0, 1.21],
      ]),
    );
    add(new THREE.SphereGeometry(0.042, 20, 14), accent, 1.245);
    const cut = add(new THREE.BoxGeometry(0.016, 0.16, 0.34), m.cut, 1.04);
    cut.rotation.z = 0.6;
    cut.castShadow = false;
    collar(0.745, 0.185);
  } else if (type === "n") {
    add(lathe([...BASE, [0.24, 0.19], [0.25, 0.23], [0, 0.23]]));
    // A horse's head in profile: chest, throat, muzzle, forehead, ears and mane.
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0);
    s.lineTo(0.2, 0);
    s.quadraticCurveTo(0.27, 0.1, 0.17, 0.21);
    s.quadraticCurveTo(0.15, 0.27, 0.22, 0.3);
    s.quadraticCurveTo(0.3, 0.3, 0.38, 0.34);
    s.quadraticCurveTo(0.45, 0.38, 0.41, 0.45);
    s.quadraticCurveTo(0.34, 0.51, 0.24, 0.55);
    s.quadraticCurveTo(0.19, 0.58, 0.17, 0.64);
    s.lineTo(0.15, 0.75);
    s.lineTo(0.1, 0.79);
    s.quadraticCurveTo(0.06, 0.72, 0.06, 0.66);
    s.quadraticCurveTo(0.0, 0.67, -0.06, 0.62);
    s.quadraticCurveTo(-0.17, 0.57, -0.21, 0.42);
    s.quadraticCurveTo(-0.27, 0.27, -0.26, 0.14);
    s.quadraticCurveTo(-0.25, 0.05, -0.22, 0);
    const head = new THREE.ExtrudeGeometry(s, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.045,
      bevelSegments: 8,
      curveSegments: 28,
    });
    head.translate(0, 0, -0.09);
    // The mane: a ridged crest along the back of the neck.
    const crest = new THREE.Shape();
    const along = (t: number) => {
      const a = new THREE.Vector2(0.04, 0.67);
      const c = new THREE.Vector2(-0.2, 0.6);
      const b = new THREE.Vector2(-0.27, 0.22);
      const u = 1 - t;
      const p = a
        .clone()
        .multiplyScalar(u * u)
        .add(c.clone().multiplyScalar(2 * u * t))
        .add(b.clone().multiplyScalar(t * t));
      const d = c
        .clone()
        .sub(a)
        .multiplyScalar(2 * u)
        .add(
          b
            .clone()
            .sub(c)
            .multiplyScalar(2 * t),
        )
        .normalize();
      return { p, n: new THREE.Vector2(d.y, -d.x) };
    };
    const outer: THREE.Vector2[] = [];
    const inner: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) {
      const { p, n } = along(i / 12);
      outer.push(
        p.clone().add(n.clone().multiplyScalar(i % 2 ? 0.035 : 0.065)),
      );
      inner.push(p.clone().add(n.clone().multiplyScalar(-0.04)));
    }
    crest.moveTo(outer[0].x, outer[0].y);
    outer.slice(1).forEach((v) => crest.lineTo(v.x, v.y));
    inner.reverse().forEach((v) => crest.lineTo(v.x, v.y));
    const mane = new THREE.ExtrudeGeometry(crest, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    mane.translate(0, 0, -0.04);
    const knight = new THREE.Group();
    knight.add(
      new THREE.Mesh(head, m.body),
      new THREE.Mesh(mane, royal ? m.trim : m.body),
    );
    for (const z of [-0.155, 0.155]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 14, 10),
        m.cut,
      );
      eye.position.set(0.2, 0.53, z);
      knight.add(eye);
    }
    knight.traverse((o) => {
      o.castShadow = true;
      o.receiveShadow = true;
    });
    knight.position.y = 0.23;
    // A slimmer, taller head, as on a tournament set.
    knight.scale.set(0.82, 1.18, 0.9);
    // Knights stand in profile to the players, turned a little toward the other side.
    knight.rotation.y = white ? 0.5 : Math.PI + 0.5;
    g.add(knight);
    collar(0.23, 0.25);
  } else if (type === "q") {
    add(
      lathe([
        ...BASE,
        [0.2, 0.2],
        [0.155, 0.3],
        [0.125, 0.48],
        [0.11, 0.68],
        [0.105, 0.86],
        [0.18, 0.89],
        [0.19, 0.91],
        [0.18, 0.93],
        [0.12, 0.945],
        [0.13, 0.965],
        [0.11, 0.985],
        [0.12, 1.02],
        [0.15, 1.1],
        [0.18, 1.18],
        [0.2, 1.23],
        [0.195, 1.25],
        [0.16, 1.25],
        [0, 1.25],
      ]),
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const ball = add(new THREE.SphereGeometry(0.03, 16, 12), accent, 1.275);
      ball.position.x = Math.cos(a) * 0.175;
      ball.position.z = Math.sin(a) * 0.175;
    }
    add(
      lathe([
        [0, 1.25],
        [0.13, 1.252],
        [0.12, 1.3],
        [0.08, 1.34],
        [0, 1.355],
      ]),
    );
    add(new THREE.SphereGeometry(0.055, 24, 18), accent, 1.4);
    collar(0.91, 0.19);
  } else {
    add(
      lathe([
        ...BASE,
        [0.2, 0.2],
        [0.16, 0.3],
        [0.13, 0.5],
        [0.115, 0.72],
        [0.11, 0.92],
        [0.185, 0.95],
        [0.195, 0.97],
        [0.185, 0.99],
        [0.125, 1.005],
        [0.135, 1.025],
        [0.115, 1.045],
        [0.125, 1.08],
        [0.155, 1.16],
        [0.185, 1.25],
        [0.2, 1.3],
        [0.19, 1.32],
        [0, 1.32],
      ]),
    );
    add(
      lathe([
        [0, 1.32],
        [0.15, 1.322],
        [0.14, 1.37],
        [0.1, 1.41],
        [0.04, 1.43],
        [0, 1.435],
      ]),
    );
    add(new THREE.BoxGeometry(0.05, 0.22, 0.05), accent, 1.53);
    add(new THREE.BoxGeometry(0.16, 0.05, 0.05), accent, 1.565);
    collar(0.97, 0.195);
  }
  return g;
}

/* Styles ------------------------------------------------------------------------------------- */

type P = THREE.MeshPhysicalMaterialParameters;
type BoardLook = {
  light: () => P;
  dark: () => P;
  frame: () => P;
  /** An outer band round the frame (gold on Metal Premium), or none. */
  band?: () => P;
  letters: string;
  rim: number;
  /** How strongly the thin rim round the squares shows by day (it always glows at night). */
  rimDay: number;
  /** Glowing grid lines between the squares (Futuristic Neon). */
  grid?: number;
};

const GLASS = {
  transmission: 1,
  thickness: 0.16,
  ior: 1.5,
  metalness: 0,
} as const;

function boardLook(theme: BoardTheme): BoardLook {
  switch (theme) {
    case "wood":
      return {
        light: () => ({
          color: 0xffffff,
          map: woodTexture("#ead2a6", "#b48448", 1),
          roughness: 0.46,
          clearcoat: 0.4,
        }),
        dark: () => ({
          color: 0xffffff,
          map: woodTexture("#4e2c1a", "#1e0d06", 2),
          roughness: 0.42,
          clearcoat: 0.4,
        }),
        frame: () => ({
          color: 0xffffff,
          map: woodTexture("#43261a", "#1a0b05", 3),
          roughness: 0.4,
          clearcoat: 0.6,
        }),
        band: () => ({
          color: 0xffffff,
          map: woodTexture("#4a2712", "#1a0a03", 12),
          roughness: 0.42,
          clearcoat: 0.6,
        }),
        letters: "#f3dfb6",
        rim: 0xffb45c,
        rimDay: 0,
      };
    case "glass":
      // Squares are polished glass tiles (opaque, so the clear pieces show them through);
      // the slab underneath is real see-through glass.
      return {
        light: () => ({
          color: 0xaebcc4,
          roughness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
        }),
        dark: () => ({
          color: 0x1b2127,
          roughness: 0.1,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
        }),
        frame: () => ({
          ...GLASS,
          color: 0xe6fbff,
          roughness: 0.03,
          thickness: 0.3,
          attenuationColor: new THREE.Color(0x7fe3f2),
          attenuationDistance: 1.2,
        }),
        letters: "#ffffff",
        rim: 0x8ff0ff,
        rimDay: 0.55,
      };
    case "marble":
      return {
        light: () => ({
          color: 0xffffff,
          map: marbleTexture("#f3f1ec", "#8b9196", 4),
          roughness: 0.24,
          clearcoat: 0.5,
        }),
        dark: () => ({
          color: 0xffffff,
          map: marbleTexture("#1c1f23", "#c9ced1", 5),
          roughness: 0.22,
          clearcoat: 0.6,
        }),
        frame: () => ({
          color: 0xffffff,
          map: marbleTexture("#eeece6", "#7c8287", 6),
          roughness: 0.26,
          clearcoat: 0.5,
        }),
        band: () => ({
          color: 0xffffff,
          map: marbleTexture("#e2dfd8", "#7c8287", 13),
          roughness: 0.28,
          clearcoat: 0.5,
        }),
        letters: "#2b2e33",
        rim: 0xe9c060,
        rimDay: 0,
      };
    case "minimal":
      return {
        light: () => ({ color: 0x8d9097, roughness: 0.62 }),
        dark: () => ({ color: 0x2c2e33, roughness: 0.6 }),
        frame: () => ({ color: 0x141518, roughness: 0.7 }),
        band: () => ({ color: 0x0c0d0f, roughness: 0.6 }),
        letters: "#c9cbd0",
        rim: 0xbfc6d4,
        rimDay: 0,
      };
    case "metal":
      return {
        light: () => ({
          color: 0xffffff,
          map: brushedTexture("#d9aa45", 7),
          metalness: 1,
          roughness: 0.3,
        }),
        dark: () => ({ color: 0x0b0b0d, roughness: 0.18, clearcoat: 1 }),
        frame: () => ({ color: 0x0e0e10, roughness: 0.3, clearcoat: 0.8 }),
        band: () => ({ color: 0xd9aa45, metalness: 1, roughness: 0.26 }),
        letters: "#e2b54a",
        rim: 0xffc43a,
        rimDay: 0.9,
      };
    case "neon":
      return {
        light: () => ({ color: 0x07101f, roughness: 0.55, clearcoat: 0.15 }),
        dark: () => ({ color: 0x050b16, roughness: 0.55, clearcoat: 0.15 }),
        frame: () => ({ color: 0x02050b, roughness: 0.75 }),
        letters: "#4fc3ff",
        rim: 0x33bbff,
        rimDay: 1,
        grid: 0x33bbff,
      };
    default:
      return {
        light: () => ({
          color: 0xffffff,
          map: marbleTexture("#f1e8d6", "#c9b98f", 9),
          roughness: 0.3,
          clearcoat: 0.7,
        }),
        dark: () => ({
          color: 0xffffff,
          map: marbleTexture("#23306e", "#6f86d8", 10),
          roughness: 0.28,
          clearcoat: 0.8,
        }),
        frame: () => ({
          color: 0xffffff,
          map: woodTexture("#2a1a12", "#120804", 11),
          roughness: 0.5,
          clearcoat: 0.5,
        }),
        letters: "#e9c060",
        rim: 0xffc43a,
        rimDay: 0,
      };
  }
}

function pieceLook(set: PieceSet, white: boolean): P {
  switch (set) {
    case "classic":
      return white
        ? {
            color: 0xd8c7a2,
            roughness: 0.32,
            clearcoat: 0.7,
            clearcoatRoughness: 0.2,
          }
        : {
            color: 0x0d0d0f,
            roughness: 0.24,
            clearcoat: 1,
            clearcoatRoughness: 0.1,
          };
    case "glass":
      return white
        ? {
            color: 0xffffff,
            transmission: 1,
            thickness: 0.6,
            ior: 1.5,
            roughness: 0.03,
            clearcoat: 1,
            specularIntensity: 1,
            attenuationColor: new THREE.Color(0xeaf6ff),
            attenuationDistance: 3,
          }
        : {
            color: 0x3a4048,
            transmission: 0.85,
            thickness: 0.9,
            ior: 1.52,
            roughness: 0.05,
            clearcoat: 1,
            attenuationColor: new THREE.Color(0x0a0c10),
            attenuationDistance: 0.35,
          };
    case "gold":
      return white
        ? { color: 0xe3b04b, metalness: 1, roughness: 0.22 }
        : {
            color: 0x0c0c0e,
            roughness: 0.2,
            clearcoat: 1,
            clearcoatRoughness: 0.08,
          };
    case "matte":
      return white
        ? { color: 0xcfcfca, roughness: 0.5 }
        : { color: 0x1b1b1e, roughness: 0.5 };
    case "neon":
      return white
        ? {
            color: 0x9fd8ff,
            transmission: 0.6,
            thickness: 0.8,
            ior: 1.45,
            roughness: 0.18,
            emissive: new THREE.Color(0x2a9ee8),
            emissiveIntensity: 0.3,
          }
        : {
            color: 0x0e2342,
            roughness: 0.2,
            clearcoat: 1,
            emissive: new THREE.Color(0x0b3a7a),
            emissiveIntensity: 0.3,
          };
    case "wood":
      return white
        ? {
            color: 0xffffff,
            map: woodTexture("#dcb379", "#a7743c", 21),
            roughness: 0.4,
            clearcoat: 0.6,
            clearcoatRoughness: 0.25,
          }
        : {
            color: 0xffffff,
            map: woodTexture("#3b2014", "#140803", 22),
            roughness: 0.38,
            clearcoat: 0.7,
            clearcoatRoughness: 0.2,
          };
    case "marble":
      return white
        ? {
            color: 0xffffff,
            map: marbleTexture("#e6e3dc", "#8d979b", 23),
            roughness: 0.15,
            clearcoat: 1,
          }
        : {
            color: 0xffffff,
            map: marbleTexture("#22272b", "#8c9a9c", 24),
            roughness: 0.14,
            clearcoat: 1,
          };
    default:
      return white
        ? {
            color: 0xf7f2e8,
            roughness: 0.28,
            clearcoat: 0.8,
            clearcoatRoughness: 0.15,
          }
        : {
            color: 0x15151d,
            roughness: 0.22,
            clearcoat: 1,
            clearcoatRoughness: 0.08,
          };
  }
}

/** A studio backdrop: charcoal by day like a photo studio, deep night blue after dark. */
function backdrop(night: boolean) {
  return canvasTexture(512, (x) => {
    const grd = x.createRadialGradient(256, 200, 20, 256, 256, 420);
    grd.addColorStop(0, night ? "#1b2150" : "#4a4d55");
    grd.addColorStop(1, night ? "#03040c" : "#0e0f12");
    x.fillStyle = grd;
    x.fillRect(0, 0, 512, 512);
  });
}

/** Engraved square names on the frame, as on a real board: A–H along the bottom, 1–8 on the left. */
function lettersTexture(color: string, glow: boolean) {
  return canvasTexture(1024, (x) => {
    x.fillStyle = color;
    x.font = "600 34px Georgia, 'Times New Roman', serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (glow) {
      x.shadowColor = color;
      x.shadowBlur = 14;
    }
    const cell = 1024 / 9.4;
    for (let i = 0; i < 8; i++) {
      const at = (i - 3.5) * cell + 512;
      x.fillText(FILES[i].toUpperCase(), at, 1024 - cell * 0.34);
      x.fillText(String(8 - i), cell * 0.34, at);
    }
  });
}

export function Board3D({
  fen,
  flip,
  selected,
  targets,
  last,
  hint,
  onSquare,
  board = "wood",
  pieces: pieceSet = "classic",
  night = false,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ update: (p: Omit<Props, "onSquare">) => void } | null>(
    null,
  );
  const click = useRef(onSquare);
  useEffect(() => {
    click.current = onSquare;
  }, [onSquare]);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 15;
    controls.maxDistance = 26;
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = 1.2;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(512, 512), 0.4, 0.35, 0.97),
    );
    composer.addPass(new OutputPass());
    let glowing = false;

    const hemi = new THREE.HemisphereLight(0xfff4e2, 0x141a3a, 0.5);
    scene.add(hemi);
    const key = new THREE.SpotLight(0xfff1dc, 260, 40, 0.62, 0.55, 1.6);
    key.position.set(3, 13, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    key.shadow.bias = -0.0004;
    scene.add(key);
    const rimLight = new THREE.DirectionalLight(0x9db7ff, 0.8);
    rimLight.position.set(-5, 6, -8);
    scene.add(rimLight);
    const glowA = new THREE.PointLight(0xffc04a, 0, 14, 1.6);
    glowA.position.set(-6.5, 1.4, 6.5);
    const glowB = new THREE.PointLight(0x5b8cff, 0, 14, 1.6);
    glowB.position.set(6.5, 1.4, -6.5);
    scene.add(glowA, glowB);

    // Board: 64 squares, a frame with engraved names, and its shadow on the table.
    const lightMat = new THREE.MeshPhysicalMaterial();
    const darkMat = new THREE.MeshPhysicalMaterial();
    const frameMat = new THREE.MeshPhysicalMaterial();
    const squares: THREE.Mesh[] = [];
    const rnd = seeded(42);
    for (let f = 0; f < 8; f++)
      for (let r = 0; r < 8; r++) {
        const geo = new THREE.BoxGeometry(1, 0.14, 1);
        // Each square shows its own part of the grain or the veins.
        const uv = geo.attributes.uv as THREE.BufferAttribute;
        const ox = rnd() * 0.75;
        const oy = rnd() * 0.75;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, ox + uv.getX(i) * 0.25, oy + uv.getY(i) * 0.25);
        const m = new THREE.Mesh(geo, (f + r) % 2 === 0 ? darkMat : lightMat);
        m.position.set(f - 3.5, -0.07, 3.5 - r);
        m.receiveShadow = true;
        m.userData.sq = `${FILES[f]}${r + 1}`;
        scene.add(m);
        squares.push(m);
      }
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.3, 9.4),
      frameMat,
    );
    frame.position.y = -0.2;
    frame.receiveShadow = true;
    frame.castShadow = true;
    scene.add(frame);
    // An outer band, shown only on boards that have one (gold on Metal Premium).
    const bandMat = new THREE.MeshPhysicalMaterial();
    const band = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.26, 9.7), bandMat);
    band.position.y = -0.225;
    band.visible = false;
    scene.add(band);
    // Glowing grid lines between the squares (Futuristic Neon).
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x33bbff,
      transparent: true,
      opacity: 0.95,
    });
    const grid = new THREE.Group();
    for (let i = 1; i < 8; i++) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(8, 0.012, 0.028), gridMat);
      a.position.set(0, 0.004, i - 4);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 8), gridMat);
      b.position.set(i - 4, 0.004, 0);
      grid.add(a, b);
    }
    grid.visible = false;
    scene.add(grid);
    const lettersMat = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
    });
    const letters = new THREE.Mesh(
      new THREE.PlaneGeometry(9.4, 9.4),
      lettersMat,
    );
    letters.rotation.x = -Math.PI / 2;
    letters.position.y = -0.045;
    scene.add(letters);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0xffc43a,
      transparent: true,
      opacity: 0,
    });
    for (const [x, z, w, d] of [
      [0, 4.06, 8.2, 0.05],
      [0, -4.06, 8.2, 0.05],
      [4.06, 0, 0.05, 8.2],
      [-4.06, 0, 0.05, 8.2],
    ] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), rimMat);
      bar.position.set(x, 0, z);
      scene.add(bar);
    }
    const table = new THREE.Mesh(
      new THREE.CircleGeometry(14, 64),
      new THREE.ShadowMaterial({ opacity: 0.35 }),
    );
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.36;
    table.receiveShadow = true;
    scene.add(table);

    // Highlights
    const mark = (color: number, opacity: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.96, 0.96),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      scene.add(m);
      return m;
    };
    const selMark = mark(0xffc43a, 0.5);
    const lastFrom = mark(0x7fb2ff, 0.28);
    const lastTo = mark(0x7fb2ff, 0.38);
    const hintFrom = mark(0x2fd08e, 0.4);
    const hintTo = mark(0x2fd08e, 0.5);
    const checkMark = mark(0xff3b30, 0.5);
    const dotGeo = new THREE.CircleGeometry(0.13, 32);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xffc43a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    let dots: THREE.Mesh[] = [];

    const felt = new THREE.MeshStandardMaterial({
      color: 0x1d3a2a,
      roughness: 1,
    });
    const trim = new THREE.MeshStandardMaterial({
      color: 0xd9a42c,
      metalness: 1,
      roughness: 0.28,
    });
    const cut = new THREE.MeshStandardMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.35,
    });
    let whiteBody = new THREE.MeshPhysicalMaterial();
    let blackBody = new THREE.MeshPhysicalMaterial();
    let pieces = new Map<string, THREE.Group>();

    const render = () =>
      glowing ? composer.render() : renderer.render(scene, camera);
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    controls.addEventListener("change", render);

    let styled = ["", "", ""];
    let rimDay = 0;
    let neonBoard = false;
    const style = (b: BoardTheme, ps: PieceSet, n: boolean) => {
      const next = [b, ps, String(n)];
      if (next.join("|") === styled.join("|")) return;
      if (styled[0] !== b || styled[2] !== String(n)) {
        const look = boardLook(b);
        for (const [mat, params] of [
          [lightMat, look.light()],
          [darkMat, look.dark()],
          [frameMat, look.frame()],
          [bandMat, look.band?.() ?? {}],
        ] as const) {
          mat.map?.dispose();
          mat.setValues({
            map: null,
            metalness: 0,
            roughness: 0.4,
            clearcoat: 0,
            transmission: 0,
            thickness: 0,
            ior: 1.5,
            attenuationColor: new THREE.Color(0xffffff),
            attenuationDistance: Infinity,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
            ...params,
          });
          // At night the light squares are dimmed, so the glow, not the glare, stands out.
          if (n && (mat === lightMat || mat === frameMat))
            mat.color.multiplyScalar(mat === lightMat ? 0.62 : 0.8);
          mat.needsUpdate = true;
        }
        lettersMat.map?.dispose();
        lettersMat.map = lettersTexture(look.letters, Boolean(look.grid));
        lettersMat.needsUpdate = true;
        rimMat.color.setHex(look.rim);
        band.visible = Boolean(look.band);
        grid.visible = Boolean(look.grid);
        if (look.grid) gridMat.color.setHex(look.grid);
        rimDay = look.rimDay;
        neonBoard = Boolean(look.grid);
      }
      if (styled[1] !== ps || styled[2] !== String(n)) {
        whiteBody.map?.dispose();
        blackBody.map?.dispose();
        whiteBody.dispose();
        blackBody.dispose();
        whiteBody = new THREE.MeshPhysicalMaterial(pieceLook(ps, true));
        // Glass and neon pieces stand on the board itself: no felt showing through.
        felt.visible = ps !== "glass" && ps !== "neon";
        blackBody = new THREE.MeshPhysicalMaterial(pieceLook(ps, false));
        if (n && ps !== "glass" && ps !== "gold" && ps !== "neon")
          whiteBody.color.multiplyScalar(0.68);
        if (n && ps === "glass") {
          whiteBody.emissive.setHex(0x3a6cff);
          whiteBody.emissiveIntensity = 0.25;
          blackBody.emissive.setHex(0x5a3cd8);
          blackBody.emissiveIntensity = 0.12;
        }
      }
      styled = next;
      rimMat.opacity = n ? Math.max(0.75, rimDay) : rimDay;
      trim.emissive.setHex(n ? 0x8a5a00 : 0x000000);
      trim.emissiveIntensity = n ? 0.7 : 0;
      hemi.intensity = n ? 0.22 : 0.32;
      key.intensity = n ? 150 : 185;
      glowA.intensity = n ? 2.5 : 0;
      glowB.intensity = n ? 2.5 : 0;
      renderer.toneMappingExposure = n ? 0.85 : 1;
      scene.environmentIntensity = n ? 0.35 : 0.55;
      (scene.background as THREE.Texture | null)?.dispose();
      scene.background = backdrop(n);
      glowing = n || neonBoard || ps === "neon";
    };

    let flipped: boolean | null = null;
    let anim = 0;
    const update = (p: Omit<Props, "onSquare">) => {
      style(p.board ?? "wood", p.pieces ?? "classic", Boolean(p.night));
      if (flipped !== p.flip) {
        flipped = p.flip;
        // A high, three-quarter view, like a photograph of a set on a table.
        camera.position.set(0, 13.1, p.flip ? -12.6 : 12.6);
        controls.target.set(0, 0.1, p.flip ? -0.35 : 0.35);
        controls.update();
      }
      pieces.forEach((g) => scene.remove(g));
      pieces = new Map();
      const game = new Chess(p.fen);
      const royal = (p.pieces ?? "classic") === "royal";
      let king: string | null = null;
      game.board().forEach((row) =>
        row.forEach((c) => {
          if (!c) return;
          const g = buildPiece(
            c.type,
            c.color === "w",
            { body: c.color === "w" ? whiteBody : blackBody, trim, felt, cut },
            royal,
          );
          g.position.copy(pos(c.square));
          g.traverse((o) => (o.userData.sq = c.square));
          scene.add(g);
          pieces.set(c.square, g);
          if (c.type === "k" && c.color === game.turn() && game.inCheck())
            king = c.square;
        }),
      );
      const put = (m: THREE.Mesh, sq: string | null | undefined) => {
        m.visible = Boolean(sq);
        if (sq) m.position.set(pos(sq).x, 0.006, pos(sq).z);
      };
      put(selMark, p.selected);
      put(lastFrom, p.last?.from);
      put(lastTo, p.last?.to);
      put(hintFrom, p.hint?.from);
      put(hintTo, p.hint?.to);
      put(checkMark, king);
      dots.forEach((d) => scene.remove(d));
      dots = [...p.targets].map((sq) => {
        const d = new THREE.Mesh(dotGeo, dotMat);
        d.rotation.x = -Math.PI / 2;
        d.position.set(pos(sq).x, 0.01, pos(sq).z);
        scene.add(d);
        return d;
      });
      const moved = p.last ? pieces.get(p.last.to) : undefined;
      cancelAnimationFrame(anim);
      if (
        moved &&
        p.last &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        const from = pos(p.last.from);
        const to = pos(p.last.to);
        const t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / 420);
          const e = 1 - (1 - k) ** 3;
          moved.position.lerpVectors(from, to, e);
          moved.position.y = Math.sin(k * Math.PI) * 0.5;
          render();
          if (k < 1) anim = requestAnimationFrame(step);
        };
        moved.position.copy(from);
        anim = requestAnimationFrame(step);
      } else render();
    };
    api.current = { update };

    const ray = new THREE.Raycaster();
    const down = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => {
      down.x = e.clientX;
      down.y = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -((e.clientY - r.top) / r.height) * 2 + 1,
        ),
        camera,
      );
      const hit = ray
        .intersectObjects([...pieces.values(), ...squares], true)
        .find((i) => i.object.userData.sq);
      if (hit) click.current(hit.object.userData.sq as Square);
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);
    resize();

    return () => {
      cancelAnimationFrame(anim);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.update({
      fen,
      flip,
      selected,
      targets,
      last,
      hint,
      board,
      pieces: pieceSet,
      night,
    });
  }, [fen, flip, selected, targets, last, hint, board, pieceSet, night]);

  return (
    <div
      ref={host}
      className="chess-3d aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-3xl shadow-[0_30px_70px_-30px_rgb(10_14_50/0.7)] ring-1 ring-white/10"
      role="img"
      aria-label="3D chess board. Use the classic 2D board for keyboard play."
    />
  );
}

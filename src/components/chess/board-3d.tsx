"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Chess, type Square } from "chess.js";

/**
 * The royal 3D board: ivory and deep-blue marble, a gold frame, and turned pieces in pearl
 * and royal blue with gold crowns. Drawn with three.js; it renders only when something
 * changes (a move, a turn of the camera), so it stays light on the device.
 */
type Props = {
  fen: string;
  flip: boolean;
  selected: Square | null;
  targets: Set<string>;
  last: { from: string; to: string } | null;
  hint: { from: string; to: string } | null;
  onSquare: (sq: Square) => void;
};

const FILES = "abcdefgh";
const pos = (sq: string) =>
  new THREE.Vector3(FILES.indexOf(sq[0]) - 3.5, 0, 3.5 - (Number(sq[1]) - 1));

function lathe(points: [number, number][], segments = 40) {
  return new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
}

const BASE: [number, number][] = [
  [0, 0],
  [0.36, 0],
  [0.37, 0.04],
  [0.35, 0.08],
  [0.29, 0.1],
  [0.3, 0.13],
  [0.24, 0.16],
];

function pieceGroup(
  type: string,
  white: boolean,
  mats: { body: THREE.Material; gold: THREE.Material },
) {
  const g = new THREE.Group();
  const add = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material = mats.body,
    y = 0,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  if (type === "p") {
    add(
      lathe([
        ...BASE,
        [0.17, 0.22],
        [0.12, 0.36],
        [0.16, 0.4],
        [0.17, 0.42],
        [0.1, 0.44],
        [0, 0.44],
      ]),
    );
    add(new THREE.SphereGeometry(0.15, 32, 20), mats.body, 0.55);
  } else if (type === "r") {
    add(
      lathe([
        ...BASE,
        [0.22, 0.22],
        [0.2, 0.5],
        [0.26, 0.55],
        [0.27, 0.68],
        [0, 0.68],
      ]),
    );
    for (let i = 0; i < 6; i++) {
      const b = add(new THREE.BoxGeometry(0.11, 0.1, 0.09), mats.body, 0.72);
      const a = (i / 6) * Math.PI * 2;
      b.position.x = Math.cos(a) * 0.21;
      b.position.z = Math.sin(a) * 0.21;
      b.rotation.y = -a;
    }
    add(
      new THREE.TorusGeometry(0.235, 0.018, 10, 40),
      mats.gold,
      0.55,
    ).rotation.x = Math.PI / 2;
  } else if (type === "b") {
    add(
      lathe([
        ...BASE,
        [0.19, 0.24],
        [0.13, 0.46],
        [0.17, 0.5],
        [0.17, 0.53],
        [0.1, 0.55],
        [0, 0.55],
      ]),
    );
    const mitre = add(new THREE.SphereGeometry(0.15, 32, 24), mats.body, 0.7);
    mitre.scale.set(1, 1.45, 1);
    add(new THREE.SphereGeometry(0.045, 16, 12), mats.gold, 0.95);
    add(
      new THREE.TorusGeometry(0.15, 0.016, 10, 40),
      mats.gold,
      0.52,
    ).rotation.x = Math.PI / 2;
  } else if (type === "n") {
    add(lathe([...BASE, [0.24, 0.22], [0.26, 0.26], [0, 0.26]]));
    const s = new THREE.Shape();
    const P: [number, number][] = [
      [-0.2, 0],
      [0.2, 0],
      [0.18, 0.16],
      [0.12, 0.28],
      [0.24, 0.36],
      [0.32, 0.48],
      [0.28, 0.56],
      [0.13, 0.53],
      [0.03, 0.64],
      [-0.05, 0.69],
      [-0.12, 0.62],
      [-0.2, 0.47],
      [-0.23, 0.3],
      [-0.21, 0.13],
    ];
    s.moveTo(...P[0]);
    P.slice(1).forEach((p) => s.lineTo(...p));
    s.closePath();
    const head = new THREE.ExtrudeGeometry(s, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 12,
    });
    head.translate(0, 0, -0.09);
    const h = add(head, mats.body, 0.24);
    // Knights show their profile to the players, facing the centre of the board.
    h.rotation.y = white ? 0 : Math.PI;
    // a gold mane ring where the head meets the base
    add(
      new THREE.TorusGeometry(0.2, 0.02, 10, 40),
      mats.gold,
      0.26,
    ).rotation.x = Math.PI / 2;
  } else if (type === "q" || type === "k") {
    const tall = type === "k" ? 0.08 : 0;
    add(
      lathe([
        ...BASE,
        [0.2, 0.26],
        [0.13, 0.62 + tall],
        [0.18, 0.67 + tall],
        [0.18, 0.7 + tall],
        [0.12, 0.72 + tall],
        [0.2, 0.86 + tall],
        [0, 0.86 + tall],
      ]),
    );
    add(
      new THREE.TorusGeometry(0.19, 0.022, 12, 48),
      mats.gold,
      0.86 + tall,
    ).rotation.x = Math.PI / 2;
    if (type === "q") {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ball = add(
          new THREE.SphereGeometry(0.04, 14, 10),
          mats.gold,
          0.92,
        );
        ball.position.x = Math.cos(a) * 0.17;
        ball.position.z = Math.sin(a) * 0.17;
      }
      add(new THREE.SphereGeometry(0.075, 20, 16), mats.gold, 0.98);
    } else {
      add(new THREE.CylinderGeometry(0.13, 0.17, 0.08, 32), mats.gold, 0.98);
      add(new THREE.BoxGeometry(0.06, 0.24, 0.06), mats.gold, 1.15);
      add(new THREE.BoxGeometry(0.18, 0.06, 0.06), mats.gold, 1.18);
    }
  }
  return g;
}

export function Board3D({
  fen,
  flip,
  selected,
  targets,
  last,
  hint,
  onSquare,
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
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 13;
    controls.maxDistance = 20;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = 1.15;
    controls.enableDamping = false;

    scene.add(new THREE.HemisphereLight(0xfff6e0, 0x1b2250, 0.65));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(4, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -6;
    sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 6;
    sun.shadow.camera.bottom = -6;
    sun.shadow.radius = 4;
    scene.add(sun);

    // Board: marble squares in a gold-trimmed frame
    const ivory = new THREE.MeshPhysicalMaterial({
      color: 0xf1e8d6,
      roughness: 0.32,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    });
    const blue = new THREE.MeshPhysicalMaterial({
      color: 0x23306e,
      roughness: 0.3,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9a42c,
      metalness: 1,
      roughness: 0.28,
    });
    const wood = new THREE.MeshStandardMaterial({
      color: 0x2a1a12,
      roughness: 0.55,
    });
    const squares: THREE.Mesh[] = [];
    for (let f = 0; f < 8; f++)
      for (let r = 0; r < 8; r++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(1, 0.14, 1),
          (f + r) % 2 === 0 ? blue : ivory,
        );
        m.position.set(f - 3.5, -0.07, 3.5 - r);
        m.receiveShadow = true;
        m.userData.sq = `${FILES[f]}${r + 1}`;
        scene.add(m);
        squares.push(m);
      }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.22, 9.3), wood);
    frame.position.y = -0.16;
    frame.receiveShadow = true;
    scene.add(frame);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(8.24, 0.16, 8.24),
      goldMat,
    );
    trim.position.y = -0.1;
    scene.add(trim);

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
      m.position.y = 0.005;
      m.visible = false;
      scene.add(m);
      return m;
    };
    const selMark = mark(0xffc43a, 0.55);
    const lastFrom = mark(0x7fb2ff, 0.32);
    const lastTo = mark(0x7fb2ff, 0.42);
    const hintFrom = mark(0x2fd08e, 0.4);
    const hintTo = mark(0x2fd08e, 0.5);
    const checkMark = mark(0xff3b30, 0.5);
    const dotGeo = new THREE.CircleGeometry(0.14, 32);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xffc43a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    let dots: THREE.Mesh[] = [];

    const white = {
      body: new THREE.MeshPhysicalMaterial({
        color: 0xf7f2e8,
        roughness: 0.28,
        clearcoat: 0.8,
        clearcoatRoughness: 0.15,
        sheen: 0.3,
      }),
      gold: goldMat,
    };
    const black = {
      body: new THREE.MeshPhysicalMaterial({
        color: 0x1b2357,
        roughness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        metalness: 0.1,
      }),
      gold: goldMat,
    };
    let pieces = new Map<string, THREE.Group>();

    let w = 1;
    let h = 1;
    const render = () => renderer.render(scene, camera);
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    controls.addEventListener("change", render);

    let flipped: boolean | null = null;
    let anim = 0;
    const update = (p: Omit<Props, "onSquare">) => {
      if (flipped !== p.flip) {
        flipped = p.flip;
        camera.position.set(0, 12.6, p.flip ? -10.2 : 10.2);
        controls.target.set(0, 0, 0);
        controls.update();
      }
      // Pieces: rebuilt from the position; the piece that just moved glides from its old square.
      pieces.forEach((g) => scene.remove(g));
      pieces = new Map();
      const board = new Chess(p.fen).board();
      let king: string | null = null;
      const game = new Chess(p.fen);
      board.forEach((row) =>
        row.forEach((c) => {
          if (!c) return;
          const g = pieceGroup(
            c.type,
            c.color === "w",
            c.color === "w" ? white : black,
          );
          g.position.copy(pos(c.square));
          g.userData.sq = c.square;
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
          const k = Math.min(1, (t - t0) / 380);
          const e = 1 - (1 - k) ** 3;
          moved.position.lerpVectors(from, to, e);
          moved.position.y = Math.sin(k * Math.PI) * 0.45;
          render();
          if (k < 1) anim = requestAnimationFrame(step);
        };
        moved.position.copy(from);
        anim = requestAnimationFrame(step);
      } else render();
    };
    api.current = { update };

    // Picking: a tap on a square or a piece chooses that square.
    const ray = new THREE.Raycaster();
    const down = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => {
      down.x = e.clientX;
      down.y = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return; // that was a camera turn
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
      renderer.dispose();
      el.removeChild(renderer.domElement);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.update({ fen, flip, selected, targets, last, hint });
  }, [fen, flip, selected, targets, last, hint]);

  return (
    <div
      ref={host}
      className="chess-3d aspect-square w-full cursor-pointer overflow-hidden rounded-2xl"
      role="img"
      aria-label="3D chess board. Use the 2D board for keyboard play."
    />
  );
}

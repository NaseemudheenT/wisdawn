/**
 * The cosmic part of Wisdawn's opening film, drawn live with three.js and shot like a space documentary: slow,
 * steady camera moves (as on a motion-control rig), a soft dissolve from one shot to the next, and time-lapse
 * motion in the worlds themselves (planets turning, clouds drifting, the black hole's disk swirling), lit by the Sun.
 * 1. A supermassive black hole (a shader: lensed stars and nebula in Wisdawn's purple and blue, a glowing accretion
 *    disk brighter on its approaching side, the disk's far side bent over the shadow, a thin photon ring).
 * 2. Mercury to Pluto, one slow shot each, under NASA's real all-sky star map (NASA maps for Earth, Mars, Jupiter,
 *    Saturn, Neptune and Pluto; Mercury, Venus and Uranus painted here from their real colours; Earth's clouds drawn).
 * 3. Home: Earth in silhouette as the Sun rises over its edge and the light fills the lens, then the big bang in slow
 *    motion.
 * Two canvases take turns, so one shot can dissolve into the next. Times are in ms on the film's clock.
 */
import type * as ThreeNS from "three";

type Three = typeof ThreeNS;
export const PLANETS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] as const;
export type Planet = (typeof PLANETS)[number];
/** The dissolve between two shots. */
export const XF = 1000;
/** Each shot, and how long until the next one starts. */
const PLAN: [string, number][] = [
  ["blackhole", 4800],
  ["Mercury", 1800],
  ["Venus", 1800],
  ["Earth", 2400],
  ["Mars", 1800],
  ["Jupiter", 2200],
  ["Saturn", 2800],
  ["Uranus", 1800],
  ["Neptune", 1800],
  ["Pluto", 1800],
  ["home", 3200],
];
export const SHOTS: { name: string; start: number; next: number }[] = [];
let acc = 0;
for (const [name, dur] of PLAN) {
  SHOTS.push({ name, start: acc, next: acc + dur });
  acc += dur;
}
export const CT = { planets: SHOTS[1].start, home: SHOTS[SHOTS.length - 1].start, bang: acc, gone: acc + 2600 };

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const lerp = (r: [number, number], u: number) => r[0] + (r[1] - r[0]) * u;

/** One slow camera move per planet: distance (in planet radii), orbit angles, framing, roll and the Sun's angle. */
type Move = { d: [number, number]; az: [number, number]; el: [number, number]; x: [number, number]; y: [number, number]; roll: [number, number]; light: [number, number]; face: number; spin: number };
const MOVES: Record<Planet, Move> = {
  Mercury: { d: [5.2, 4.5], az: [0.45, 0.62], el: [0.08, 0.12], x: [-0.32, -0.3], y: [0, 0], roll: [0.05, 0.03], light: [1.25, 0.25], face: 0.3, spin: 0.08 },
  Venus: { d: [4.6, 4.0], az: [-0.32, -0.05], el: [0.12, 0.06], x: [0.3, 0.26], y: [0, 0], roll: [-0.03, -0.06], light: [-1.35, 0.15], face: 0.5, spin: 0.05 },
  Earth: { d: [3.9, 3.25], az: [0.2, 0.52], el: [0.2, 0.14], x: [-0.24, -0.2], y: [0.02, 0], roll: [0.06, 0.03], light: [1.05, 0.3], face: 0.717, spin: 0.16 },
  Mars: { d: [4.7, 4.5], az: [-0.2, 0.12], el: [0.04, 0.08], x: [0.36, 0.18], y: [0, 0], roll: [0, -0.03], light: [0.95, 0.2], face: 0.62, spin: 0.12 },
  Jupiter: { d: [2.75, 2.45], az: [0.05, 0.22], el: [-0.06, 0.02], x: [0.2, 0.16], y: [-0.04, -0.04], roll: [-0.05, -0.09], light: [1.3, 0.12], face: 0.2, spin: 0.2 },
  Saturn: { d: [5.6, 4.6], az: [-0.45, 0.25], el: [-0.07, 0.3], x: [0, 0], y: [0, 0], roll: [0.18, 0.12], light: [1.1, 0.4], face: 0.5, spin: 0.15 },
  Uranus: { d: [5.6, 4.9], az: [0, 0.18], el: [0.08, 0.12], x: [-0.2, -0.18], y: [0, 0], roll: [0.02, 0.04], light: [0.55, 0.35], face: 0.5, spin: 0.1 },
  Neptune: { d: [3.6, 4.2], az: [0.3, 0.12], el: [0.05, 0.1], x: [0.24, 0.24], y: [0, 0], roll: [-0.02, -0.05], light: [-1.45, 0.2], face: 0.5, spin: 0.12 },
  Pluto: { d: [4.6, 3.7], az: [0.1, 0.3], el: [0.1, 0.06], x: [-0.2, -0.18], y: [0, 0], roll: [0.03, 0.05], light: [1.0, 0.3], face: 0.28, spin: 0.06 },
};

const BH_FRAG = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform float uZoom; uniform float uFade; uniform float uRoll;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
vec3 sky(vec2 uv){
  vec2 g = uv*70.; vec2 id = floor(g); vec2 f = fract(g)-.5;
  float h = hash(id);
  vec2 o = (vec2(hash(id+3.1), hash(id+7.7))-.5)*.6;
  float s = step(.982, h) * smoothstep(.10, .0, length(f-o));
  vec3 sc = mix(vec3(.72,.82,1.), vec3(1.,.88,.74), hash(id+11.));
  float n1 = fbm(uv*1.8 + vec2(0., uTime*.006));
  float n2 = fbm(uv*3.6 - 2.3);
  vec3 neb = vec3(.035,.015,.09) + vec3(.16,.05,.30)*pow(n1,2.2) + vec3(.03,.09,.26)*pow(n2,2.6);
  return sc*s*1.6 + neb;
}
vec3 diskColor(float t){ return mix(vec3(1.,.38,.06), vec3(1.,.93,.78), t); }
void main(){
  vec2 p = (vUv - .5) * vec2(uRes.x/uRes.y, 1.);
  float c = cos(uRoll), s = sin(uRoll);
  p = mat2(c,-s,s,c) * p / uZoom;
  float rs = .15;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);
  // Light from the stars behind is bent round the hole.
  vec2 q = p - dir * rs*rs*1.7 / max(r, rs*.6);
  vec3 col = sky(q*.9 + vec2(uTime*.0015, 0.));
  // The disk seen nearly edge-on (flattened ellipse), turning faster near the hole.
  float inc = .2;
  vec2 d = vec2(p.x, p.y/inc);
  float dr = length(d);
  float rin = rs*1.5, rout = rs*3.9;
  vec3 disk = vec3(0.); float da = 0.;
  if (dr > rin && dr < rout) {
    float ang = atan(d.y, d.x);
    float t = (dr-rin)/(rout-rin);
    float om = 1./pow(dr/rin, 1.5);
    float n = fbm(vec2(ang*4. - uTime*om*.9, dr*22.)) * .7 + fbm(vec2(ang*9. - uTime*om*1.4, dr*60.)) * .5;
    float bands = .82 + .18*sin(dr*90. + n*9.);
    float temp = pow(1.-t, 1.7);
    float dop = 1. + .8*cos(ang + 3.14159);
    disk = diskColor(temp) * (.3 + 1.9*temp) * (.35 + n) * bands * dop;
    da = smoothstep(0., .06, t) * smoothstep(1., .55, t);
  }
  // The far side of the disk, bent up over the shadow (and faintly under it).
  vec3 lens = vec3(0.); float la = 0.;
  if (r > rs*1.02 && r < rs*2.7) {
    float ang = atan(p.y, p.x);
    float t = clamp((r - rs*1.06)/(rs*1.55), 0., 1.);
    float n = fbm(vec2(ang*3. + uTime*.45, r*28.));
    float temp = pow(1.-t, 2.);
    float top = smoothstep(-.1, .45, p.y/r);
    float bot = smoothstep(-.2, -.7, p.y/r) * .45;
    lens = diskColor(temp) * (.45 + 2.2*temp) * (.35 + n) * (1. + .6*cos(ang + 3.14159));
    la = smoothstep(0., .12, t) * smoothstep(1., .45, t) * (top + bot);
  }
  col += lens * la;
  float shadow = smoothstep(rs*1.0, rs*.965, r);
  col += vec3(1., .86, .72) * exp(-pow((r - rs*1.035)/(rs*.016), 2.)) * 1.3;
  col *= 1. - shadow;
  col += p.y > 0. ? disk*da*(1.-shadow) : disk*da;
  col *= smoothstep(1.5, .25, length((vUv-.5)*vec2(uRes.x/uRes.y,1.)));
  col = col / (1. + col);
  col = pow(col, vec3(.92));
  gl_FragColor = vec4(col * uFade, 1.);
}`;

const FULL_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// Atmosphere: real scattering, not an outline. The glow follows the air's depth along each line of sight and only
// shines where sunlight reaches it, so the sunlit edge glows softly and the night side stays dark.
const ATMO_VERT = /* glsl */ `varying vec3 vWorld; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const ATMO_FRAG = /* glsl */ `uniform vec3 uColor; uniform vec3 uSun; uniform float uR; uniform float uH; uniform float uStrength; varying vec3 vWorld;
void main(){
  vec3 ro = cameraPosition; vec3 rd = normalize(vWorld - ro);
  float tca = dot(-ro, rd); vec3 pc = ro + rd * tca; float b = length(pc);
  float glow; vec3 n;
  if (b >= uR) { glow = exp(-(b - uR) / (uH * uR)); n = pc / b; }
  else { float thc = sqrt(uR * uR - b * b); n = normalize(ro + rd * (tca - thc)); glow = min(1., uH * 2.2 / max(dot(n, -rd), .02)); }
  float lit = smoothstep(-.3, .5, dot(n, uSun));
  float forward = 1. + 2.5 * pow(max(dot(rd, uSun), 0.), 6.);
  gl_FragColor = vec4(uColor * glow * lit * forward * uStrength, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Rings lit by the Sun, dimmer seen from their unlit side, with the planet's shadow falling across them.
const RING_VERT = /* glsl */ `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const RING_FRAG = /* glsl */ `uniform sampler2D uMap; uniform vec3 uSun; uniform vec3 uN; uniform float uR; varying vec2 vUv; varying vec3 vWorld;
void main(){
  vec4 c = texture2D(uMap, vUv);
  float t = -dot(vWorld, uSun);
  float sh = t > 0. ? smoothstep(uR * .97, uR * 1.03, length(vWorld + uSun * t)) : 1.;
  float face = dot(uN, uSun); float view = dot(uN, normalize(cameraPosition - vWorld));
  float lit = face * view > 0. ? .3 + .7 * abs(face) : .18 + .35 * abs(face);
  gl_FragColor = vec4(c.rgb * lit * (.12 + .88 * sh) * 1.15, c.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Nebulae in Wisdawn's blues and violets, baked once into a sky map (an equirectangular image).
const NEB_FRAG = /* glsl */ `varying vec2 vUv;
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float v = 0., a = .5; for (int i = 0; i < 6; i++){ v += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= .5; } return v; }
void main(){
  float phi = vUv.x * 6.2831853; float th = (1. - vUv.y) * 3.1415926;
  vec3 d = vec3(-cos(phi) * sin(th), cos(th), sin(phi) * sin(th));
  float warp = fbm(d * 2.4 + 3.);
  float cloud = smoothstep(.42, .82, fbm(d * 1.8 + warp * 1.6));
  float fil = smoothstep(.55, .72, fbm(d * 4.5 + warp * 2.));
  float dust = smoothstep(.5, .78, fbm(d * 7. + 11.));
  vec3 col = mix(vec3(.07, .12, .42), vec3(.30, .20, .72), smoothstep(.35, .75, fbm(d * 1.2 + 5.)));
  col = mix(col, vec3(.04, .36, .52), smoothstep(.55, .85, fbm(d * 2.6 + 8.)) * .55);
  vec3 c = col * (cloud * .8 + fil * .35) * (1. - dust * .65) + vec3(.55, .65, 1.) * pow(cloud, 4.) * .12;
  gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;

const BANG_VERT = /* glsl */ `attribute vec3 aDir; attribute float aSpeed; attribute vec3 aColor; uniform float uT; uniform float uFade; varying vec3 vC; varying float vA;
void main(){ float d = uT * aSpeed; vec3 p = aDir * d; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = min((1. + 2.4*(1.-uT)) * (260. / -mv.z), 7.); vC = aColor; vA = uFade; }`;
const BANG_FRAG = /* glsl */ `varying vec3 vC; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = smoothstep(.5, .0, length(c)); gl_FragColor = vec4(vC * a * vA * 1.4, a * vA); }`;

/** Seeded value noise that wraps round a globe horizontally (period `cx` cells). */
const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const vnoise = (fx: number, fy: number, cx: number, s: number) => {
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const x0 = ((ix % cx) + cx) % cx;
  const x1 = (x0 + 1) % cx;
  const a = hash(x0, iy, s) + (hash(x1, iy, s) - hash(x0, iy, s)) * sx;
  const b = hash(x0, iy + 1, s) + (hash(x1, iy + 1, s) - hash(x0, iy + 1, s)) * sx;
  return a + (b - a) * sy;
};
const fbm = (u: number, v: number, base: number, octaves: number, seed: number) => {
  let sum = 0;
  let amp = 0.5;
  let cx = base;
  for (let o = 0; o < octaves; o++) {
    sum += amp * vnoise(u * cx, v * cx * 0.5, cx, seed + o);
    amp *= 0.5;
    cx *= 2;
  }
  return sum / (1 - 0.5 ** octaves);
};

/** Mercury: grey, cratered rock. A colour map and a height map, so sunlight catches every crater rim. */
function mercury(): { color: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const W = 1024;
  const H = 512;
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = bump.width = W;
  color.height = bump.height = H;
  const cg = color.getContext("2d")!;
  const bg = bump.getContext("2d")!;
  const ci = cg.createImageData(W, H);
  const bi = bg.createImageData(W, H);
  const height = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) height[y * W + x] = fbm(x / W, y / H, 8, 6, 11) * 0.35;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Craters: a bowl with a raised rim; big ones rare, small ones everywhere.
  for (let n = 0; n < 900; n++) {
    const r = 3 + rnd() ** 3 * 46;
    const cx = rnd() * W;
    const cy = H * 0.08 + rnd() * H * 0.84;
    const rx = r / Math.max(0.25, Math.sin((cy / H) * Math.PI));
    for (let y = Math.max(0, Math.floor(cy - r * 1.4)); y < Math.min(H, cy + r * 1.4); y++)
      for (let xx = Math.floor(cx - rx * 1.4); xx < cx + rx * 1.4; xx++) {
        const dx = (xx - cx) / rx;
        const dy = (y - cy) / r;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1.4) continue;
        const x = ((xx % W) + W) % W;
        const h = d < 1 ? -0.5 * (1 - d * d) + 0.3 * d ** 6 : 0.3 * Math.exp(-((d - 1) ** 2) / 0.03);
        height[y * W + x] += h * Math.min(1, r / 20) * 0.6;
      }
  }
  for (let i = 0; i < W * H; i++) {
    const h = height[i];
    const v = Math.max(0, Math.min(255, 128 + h * 160));
    bi.data[i * 4] = bi.data[i * 4 + 1] = bi.data[i * 4 + 2] = v;
    bi.data[i * 4 + 3] = 255;
    const tone = 118 + fbm((i % W) / W, Math.floor(i / W) / H, 4, 4, 31) * 60 + h * 30;
    ci.data[i * 4] = tone * 1.04;
    ci.data[i * 4 + 1] = tone;
    ci.data[i * 4 + 2] = tone * 0.93;
    ci.data[i * 4 + 3] = 255;
  }
  cg.putImageData(ci, 0, 0);
  bg.putImageData(bi, 0, 0);
  return { color, bump };
}

/** Venus and Uranus, which have no NASA map in the app, painted from their real colours. */
function paint(kind: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  let seed = kind.length * 977;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (kind === "venus") {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#d9b77a");
    gr.addColorStop(0.5, "#f0d9a6");
    gr.addColorStop(1, "#c99a5b");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = `rgba(${200 + rnd() * 55},${170 + rnd() * 50},${110 + rnd() * 50},${0.08 + rnd() * 0.12})`;
      g.lineWidth = 6 + rnd() * 26;
      const y = rnd() * 512;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 18 + (rnd() - 0.5) * 10);
      g.stroke();
    }
  } else {
    // Uranus: pale cyan, almost featureless, with a bright haze over the pole.
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#bdf1f4");
    gr.addColorStop(0.5, "#9fe3ea");
    gr.addColorStop(1, "#86d0db");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.04})`;
      g.fillRect(0, rnd() * 512, 1024, 4 + rnd() * 18);
    }
    const cap = g.createLinearGradient(0, 0, 0, 150);
    cap.addColorStop(0, "rgba(245,255,255,0.95)");
    cap.addColorStop(1, "rgba(245,255,255,0)");
    g.fillStyle = cap;
    g.fillRect(0, 0, 1024, 150);
  }
  return c;
}

/** Earth's clouds: soft swirled wisps from layered noise that wraps round the globe. */
function clouds(): HTMLCanvasElement {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // Warp the noise by more noise, so clouds swirl like weather systems.
      const wu = u + (fbm(u, v, 4, 3, 91) - 0.5) * 0.06;
      const wv = v + (fbm(u, v, 4, 3, 57) - 0.5) * 0.08;
      const n = fbm(((wu % 1) + 1) % 1, wv, 10, 6, 3);
      const a = Math.min(1, Math.max(0, (n - 0.5) / 0.17)) * (1 - lat ** 8);
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * a * (3 - 2 * a) * 240);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** A soft round glow (`rgb` like "255,240,220"), for the Sun and the light of the big bang. */
function glowTexture(T: Three, rgb: string, core = "255,252,240") {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, `rgba(${core},1)`);
  r.addColorStop(0.12, `rgba(${rgb},0.55)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function ringTexture(T: Three, kind: "saturn" | "uranus") {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 4;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 2048; x++) {
    const t = x / 2048;
    let a: number;
    let col: [number, number, number];
    if (kind === "saturn") {
      // Inner to outer: the faint C ring, the bright B ring, the Cassini Division, the A ring with the Encke Gap.
      const fine = 0.62 + 0.38 * (0.5 * vnoise(t * 90, 0, 1e6, 1) + 0.3 * vnoise(t * 340, 0, 1e6, 2) + 0.2 * vnoise(t * 1100, 0, 1e6, 3));
      if (t < 0.2) {
        a = (0.1 + 0.18 * (t / 0.2)) * fine;
        col = [170, 160, 150];
      } else if (t < 0.6) {
        a = (0.7 + 0.25 * Math.sin(((t - 0.2) / 0.4) * Math.PI)) * fine;
        col = [232, 212, 178];
      } else if (t < 0.665) {
        a = 0.05;
        col = [150, 140, 130];
      } else if (t < 0.97) {
        const encke = Math.abs(t - 0.9) < 0.004 ? 0.12 : 1;
        a = 0.55 * fine * encke * (t > 0.94 ? 1 - (t - 0.94) / 0.03 : 1);
        col = [214, 198, 170];
      } else {
        a = 0;
        col = [214, 198, 170];
      }
    } else {
      // Faint, soft rings, as in the James Webb Space Telescope's view of Uranus.
      a = (Math.exp(-((t - 0.6) ** 2) / 0.004) * 0.12 + Math.exp(-((t - 0.88) ** 2) / 0.0025) * 0.22) * (0.8 + 0.2 * vnoise(t * 200, 0, 1e6, 5));
      col = [190, 230, 240];
    }
    g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${Math.max(0, Math.min(1, a))})`;
    g.fillRect(x, 0, 1, 4);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}


export async function makeCosmos(canvases: [HTMLCanvasElement, HTMLCanvasElement]) {
  const T = await import("three");
  const renderers = canvases.map((canvas) => {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    return r;
  });
  const size = () => {
    for (const [i, r] of renderers.entries()) {
      const c = canvases[i];
      const w = Math.max(1, c.clientWidth);
      const h = Math.max(1, c.clientHeight);
      // Sharp up to 4K, without asking a phone for more pixels than it can draw smoothly.
      r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1, Math.sqrt(8.3e6 / (w * h))));
      r.setSize(w, h, false);
    }
  };
  size();

  // 1. The black hole.
  const bhScene = new T.Scene();
  const bhCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bhMat = new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: BH_FRAG, uniforms: { uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uZoom: { value: 0.75 }, uFade: { value: 0 }, uRoll: { value: 0.1 } }, depthTest: false });
  bhScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), bhMat));

  // 2. The planets, each filmed on its own, centred in the scene.
  const scene = new T.Scene();
  scene.background = new T.Color("#02020c");
  const cam = new T.PerspectiveCamera(35, 1, 0.05, 1000);
  scene.add(new T.AmbientLight("#8090ff", 0.1));
  const sun = new T.DirectionalLight("#fff4e6", 3.3);
  scene.add(sun);
  const sunDir = new T.Vector3(0, 0, 1);

  const loader = new T.TextureLoader();
  const skyTex = loader.load("/worlds/space/maps/stars.webp");
  skyTex.colorSpace = T.SRGBColorSpace;
  const skyDome = new T.Mesh(new T.SphereGeometry(300, 64, 32), new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, color: new T.Color("#c9c2ff"), depthWrite: false }));
  scene.add(skyDome);
  // The Sun, with a soft glare and an anamorphic streak, like a camera lens catching it.
  const sunGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(T, "255,226,180"), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  const streak = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(T, "150,190,255", "220,235,255"), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
  scene.add(sunGlow, streak);

  const nasa = (name: string) => {
    const t = loader.load(`/worlds/space/maps/${name}.webp`);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const painted = (name: string) => {
    const t = new T.CanvasTexture(paint(name));
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // Earth: oceans smoother than land, so the Sun glints off the sea.
  const earthMat = { current: null as ThreeNS.MeshStandardMaterial | null };
  const earthMap = loader.load("/worlds/space/maps/earth.webp", (tex) => {
    const img = tex.image as CanvasImageSource & { width: number; height: number };
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const g = c.getContext("2d");
    if (!g || !earthMat.current) return;
    g.drawImage(img, 0, 0, 1024, 512);
    const d = g.getImageData(0, 0, 1024, 512);
    for (let i = 0; i < d.data.length; i += 4) {
      const sea = d.data[i + 2] > d.data[i] * 1.15 && d.data[i + 2] >= d.data[i + 1];
      d.data[i] = d.data[i + 1] = d.data[i + 2] = sea ? 92 : 235;
    }
    g.putImageData(d, 0, 0);
    earthMat.current.roughnessMap = new T.CanvasTexture(c);
    earthMat.current.roughness = 1;
    earthMat.current.needsUpdate = true;
  });
  earthMap.colorSpace = T.SRGBColorSpace;
  earthMap.anisotropy = 8;
  const mercuryMaps = mercury();
  const canvasTex = (c: HTMLCanvasElement, srgb = true) => {
    const t = new T.CanvasTexture(c);
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const mercuryTex = { color: canvasTex(mercuryMaps.color), bump: canvasTex(mercuryMaps.bump, false) };
  const AIR: Partial<Record<Planet, [number, number]>> = { Venus: [0.05, 0.55], Earth: [0.028, 0.8], Mars: [0.018, 0.35], Uranus: [0.03, 0.45], Neptune: [0.03, 0.5] };
  const SPECS: Record<Planet, { r: number; tilt: [number, number]; map: () => ThreeNS.Texture; bump?: () => ThreeNS.Texture; atmo?: string; ring?: "saturn" | "uranus" }> = {
    Mercury: { r: 0.9, tilt: [0, 0.02], map: () => mercuryTex.color, bump: () => mercuryTex.bump },
    Venus: { r: 1.35, tilt: [0, 0.05], map: () => painted("venus"), atmo: "#ffd9a0" },
    Earth: { r: 1.45, tilt: [0, 0.41], map: () => earthMap, atmo: "#6fb4ff" },
    Mars: { r: 1.05, tilt: [0, 0.44], map: () => nasa("mars"), atmo: "#ff9a6a" },
    Jupiter: { r: 2.6, tilt: [0, 0.05], map: () => nasa("jupiter") },
    Saturn: { r: 2.2, tilt: [0, 0], map: () => nasa("saturn"), ring: "saturn" },
    Uranus: { r: 1.7, tilt: [1.0, 0.3], map: () => painted("uranus"), atmo: "#9ff0ff", ring: "uranus" },
    Neptune: { r: 1.65, tilt: [0, 0.49], map: () => nasa("neptune"), atmo: "#5a7cff" },
    Pluto: { r: 0.75, tilt: [0, 0.2], map: () => nasa("pluto") },
  };
  const sphere = new T.SphereGeometry(1, 128, 96);
  const worlds = {} as Record<Planet, { group: ThreeNS.Group; body: ThreeNS.Mesh; atmo?: ThreeNS.Mesh; clouds?: ThreeNS.Mesh; ringN?: ThreeNS.Vector3; R: number }>;
  for (const name of PLANETS) {
    const spec = SPECS[name];
    const R = spec.r * 1.5;
    const group = new T.Group();
    group.rotation.set(spec.tilt[0], 0, spec.tilt[1]);
    const body = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: spec.map(), roughness: 0.92, metalness: 0, ...(spec.bump ? { bumpMap: spec.bump(), bumpScale: 2.5 } : {}) }));
    body.scale.setScalar(R);
    group.add(body);
    if (name === "Earth") earthMat.current = body.material as ThreeNS.MeshStandardMaterial;
    const world: (typeof worlds)[Planet] = { group, body, R };
    if (name === "Earth") {
      const t = canvasTex(clouds());
      world.clouds = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1 }));
      world.clouds.scale.setScalar(R * 1.012);
      world.clouds.renderOrder = 1;
      group.add(world.clouds);
    }
    const air = AIR[name];
    if (spec.atmo && air) {
      world.atmo = new T.Mesh(sphere, new T.ShaderMaterial({ vertexShader: ATMO_VERT, fragmentShader: ATMO_FRAG, uniforms: { uColor: { value: new T.Color(spec.atmo) }, uSun: { value: sunDir }, uR: { value: R }, uH: { value: air[0] }, uStrength: { value: air[1] } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, side: T.BackSide }));
      world.atmo.scale.setScalar(R * (1 + air[0] * 10));
      world.atmo.renderOrder = 2;
      group.add(world.atmo);
    }
    if (spec.ring) {
      // Rings in the planet's equator, so the camera can cross their plane.
      const inner = R * (spec.ring === "saturn" ? 1.25 : 1.5);
      const outer = R * (spec.ring === "saturn" ? 2.35 : 2.0);
      const geo = new T.RingGeometry(inner, outer, 256, 1);
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let k = 0; k < pos.count; k++) uv.setXY(k, (Math.hypot(pos.getX(k), pos.getY(k)) - inner) / (outer - inner), 0.5);
      const ring = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, uniforms: { uMap: { value: ringTexture(T, spec.ring) }, uSun: { value: sunDir }, uN: { value: new T.Vector3(0, 1, 0) }, uR: { value: R } }, transparent: true, side: T.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.renderOrder = 3;
      group.add(ring);
      world.ringN = ring.material.uniforms.uN.value;
    }
    group.visible = false;
    scene.add(group);
    worlds[name] = world;
  }

  // Moons, for depth and scale: our Moon behind Earth, Io beside Jupiter, Titan far beyond Saturn.
  const MOONS: Partial<Record<Planet, { r: number; at: [number, number, number]; color: string; rock: boolean }[]>> = {
    Earth: [{ r: 0.27, at: [0.62, 0.34, 14], color: "#e4e1dc", rock: true }],
    Jupiter: [{ r: 0.07, at: [-0.68, 0.3, 1.9], color: "#f0cf6e", rock: true }],
    Saturn: [{ r: 0.08, at: [0.78, 0.5, 10], color: "#d9a052", rock: false }],
  };
  const moonMeshes = {} as Partial<Record<Planet, { mesh: ThreeNS.Mesh; at: [number, number, number] }[]>>;
  const allMoons: ThreeNS.Mesh[] = [];
  for (const [planet, list] of Object.entries(MOONS) as [Planet, NonNullable<(typeof MOONS)[Planet]>][]) {
    moonMeshes[planet] = list.map((m) => {
      const mesh = new T.Mesh(sphere, new T.MeshStandardMaterial({ color: m.color, roughness: 1, ...(m.rock ? { map: mercuryTex.color, bumpMap: mercuryTex.bump, bumpScale: 2 } : {}) }));
      mesh.scale.setScalar(m.r * worlds[planet].R);
      mesh.visible = false;
      scene.add(mesh);
      allMoons.push(mesh);
      return { mesh, at: m.at };
    });
  }

  // The nebulae: drawn once on the GPU into a sky map, then laid over the stars.
  const nebula = (() => {
    const W = 2048;
    const H = 1024;
    const rt = new T.WebGLRenderTarget(W, H);
    const q = new T.Scene();
    q.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: NEB_FRAG, depthTest: false })));
    const r = renderers[0];
    r.setRenderTarget(rt);
    r.render(q, bhCam);
    const px = new Uint8Array(W * H * 4);
    r.readRenderTargetPixels(rt, 0, 0, W, H, px);
    r.setRenderTarget(null);
    rt.dispose();
    const tex = new T.DataTexture(px, W, H, T.RGBAFormat);
    tex.colorSpace = T.SRGBColorSpace;
    tex.magFilter = T.LinearFilter;
    tex.minFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  })();
  const nebulaDome = new T.Mesh(new T.SphereGeometry(290, 64, 32), new T.MeshBasicMaterial({ map: nebula, side: T.BackSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: new T.Color(0.82, 0.82, 0.82) }));
  skyDome.add(nebulaDome);

  // A lens flare: soft ghosts along the line from the Sun through the middle of the frame.
  const flareScene = new T.Scene();
  const flareCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  flareCam.position.z = 1;
  const ghosts = [
    [0.45, 0.16, "190,210,255"],
    [-0.2, 0.07, "160,190,255"],
    [-0.55, 0.24, "120,150,255"],
    [-0.95, 0.11, "200,190,255"],
  ].map(([f, size, rgb]) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(T, rgb as string, rgb as string), blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
    flareScene.add(sp);
    return { sp, f: f as number, size: size as number };
  });

  // 3. The big bang, in slow motion: light and particles opening out of a point.
  const B = 7000;
  const bDir = new Float32Array(B * 3);
  const bSpeed = new Float32Array(B);
  const bCol = new Float32Array(B * 3);
  const palette = [new T.Color("#ffffff"), new T.Color("#9fd8ff"), new T.Color("#7a6bff"), new T.Color("#b48cff"), new T.Color("#4f7dff")];
  for (let i = 0; i < B; i++) {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const sq = Math.sqrt(1 - u * u);
    bDir.set([sq * Math.cos(th), sq * Math.sin(th), u], i * 3);
    bSpeed[i] = 2 + Math.random() ** 2 * 13;
    const c = palette[i % palette.length];
    bCol.set([c.r, c.g, c.b], i * 3);
  }
  const bg = new T.BufferGeometry();
  bg.setAttribute("position", new T.BufferAttribute(new Float32Array(B * 3), 3));
  bg.setAttribute("aDir", new T.BufferAttribute(bDir, 3));
  bg.setAttribute("aSpeed", new T.BufferAttribute(bSpeed, 1));
  bg.setAttribute("aColor", new T.BufferAttribute(bCol, 3));
  const bangMat = new T.ShaderMaterial({ vertexShader: BANG_VERT, fragmentShader: BANG_FRAG, uniforms: { uT: { value: 0 }, uFade: { value: 1 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  const bang = new T.Points(bg, bangMat);
  bang.frustumCulled = false;
  const bangScene = new T.Scene();
  bangScene.background = new T.Color("#000000");
  const bangCam = new T.PerspectiveCamera(55, 1, 0.1, 500);
  const nebulae = [
    ["150,120,255", 0],
    ["90,150,255", 1.9],
    ["200,170,255", 3.6],
  ].map(([rgb, a]) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(T, rgb as string, rgb as string), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
    sp.position.set(Math.cos(a as number) * 3, Math.sin(a as number) * 2, -4);
    bangScene.add(sp);
    return sp;
  });
  bangScene.add(bang);

  const camFrame = (aspect: number, d: number, az: number, el: number, x: number, y: number, roll: number) => {
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    // Frame the planet off-centre (rule of thirds) by turning the camera, as a camera operator would.
    const tanV = Math.tan((cam.fov * Math.PI) / 360);
    cam.rotateY(Math.atan(x * Math.min(1, aspect) * tanV * aspect));
    cam.rotateX(-Math.atan(y * tanV));
    cam.rotateZ(roll);
  };
  const light = (az: number, el: number) => {
    sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    sun.position.copy(sunDir).multiplyScalar(10);
    sunGlow.position.copy(sun.position).multiplyScalar(20);
    streak.position.copy(sunGlow.position);
  };

  const renderShot = (i: number, t: number, r: ThreeNS.WebGLRenderer) => {
    const c = r.domElement;
    const w = c.clientWidth || 1;
    const h = c.clientHeight || 1;
    const aspect = w / h;
    const shot = SHOTS[i];
    const end = i === SHOTS.length - 1 ? CT.bang : SHOTS[i + 1].start + XF;
    const u = clamp01((t - shot.start) / (end - shot.start));
    r.toneMappingExposure = 1.15;
    if (shot.name === "blackhole") {
      // A slow push in, the disk swirling as in a time-lapse.
      bhMat.uniforms.uTime.value = t / 1000;
      bhMat.uniforms.uRes.value.set(w, h);
      bhMat.uniforms.uZoom.value = 0.72 + smooth(u) * 0.38;
      bhMat.uniforms.uRoll.value = 0.08 + u * 0.08;
      bhMat.uniforms.uFade.value = smooth(t / 1800);
      r.render(bhScene, bhCam);
      return;
    }
    const home = shot.name === "home";
    const name = (home ? "Earth" : shot.name) as Planet;
    for (const p of PLANETS) worlds[p].group.visible = p === name;
    for (const m of allMoons) m.visible = false;
    const world = worlds[name];
    if (world.ringN) world.ringN.set(0, 1, 0).applyQuaternion(world.group.quaternion);
    const mid = (shot.start + end) / 2;
    skyDome.rotation.set(i * 0.31, i * 0.9 + t * 0.000004, 0);
    if (!home) {
      const m = MOVES[name];
      const fit = aspect >= 1 ? 1 : 1 + (1 / aspect - 1) * 0.6;
      // Moons are placed from the mid-shot camera, so the moving camera gives real parallax between them and the planet.
      const moons = moonMeshes[name];
      if (moons) {
        camFrame(aspect, lerp(m.d, 0.5) * world.R * fit, lerp(m.az, 0.5), lerp(m.el, 0.5), lerp(m.x, 0.5), lerp(m.y, 0.5), lerp(m.roll, 0.5));
        cam.updateMatrixWorld();
        const tanV = Math.tan((cam.fov * Math.PI) / 360);
        const right = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
        const up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
        const fwd = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
        for (const { mesh, at } of moons) {
          const depth = at[2] * world.R;
          mesh.position.copy(cam.position).addScaledVector(fwd, depth).addScaledVector(right, at[0] * tanV * aspect * depth).addScaledVector(up, at[1] * tanV * depth);
          mesh.rotation.y = (t - mid) * 0.00003;
          mesh.visible = true;
        }
      }
      const az = lerp(m.az, u);
      camFrame(aspect, lerp(m.d, u) * world.R * fit, az, lerp(m.el, u), lerp(m.x, u), lerp(m.y, u), lerp(m.roll, u));
      light(az + m.light[0], m.light[1]);
      // Turn the side we want to see toward the camera mid-shot; the planet keeps turning, faster than life.
      const azMid = (m.az[0] + m.az[1]) / 2;
      world.body.rotation.y = azMid - Math.PI * 2 * m.face + Math.PI / 2 + (m.spin * (t - mid)) / 1000;
      if (world.clouds) world.clouds.rotation.y = world.body.rotation.y + ((t - mid) / 1000) * 0.05;
      if (world.atmo) world.atmo.visible = true;
      sunGlow.scale.set(30, 30, 1);
      streak.scale.set(120, 1.8, 1);
      skyDome.visible = true;
    } else {
      // Home: Earth in silhouette, its air glowing, as the Sun rises over its edge and the light fills the lens.
      const k = smooth(u);
      const fit = aspect >= 1 ? 1 : 1 + (1 / aspect - 1) * 0.5;
      const dR = 3.6 - k * 1.35;
      const limb = Math.asin(1 / (dR * fit));
      // Tilt up so Earth's edge, where the Sun rises, stays in the upper part of the frame as we draw closer.
      const tanV = Math.tan((cam.fov * Math.PI) / 360);
      const pitch = limb - Math.atan(0.4 * tanV);
      camFrame(aspect, dR * world.R * fit, 0.9, 0.02 - k * 0.02, 0, -Math.tan(pitch) / tanV, -k * 0.04);
      light(0.9 + Math.PI - 0.14, limb * (0.84 + 0.3 * u));
      world.body.rotation.y = -2.2 + ((t - mid) / 1000) * 0.06;
      if (world.clouds) world.clouds.rotation.y = world.body.rotation.y + ((t - mid) / 1000) * 0.03;
      const flood = smooth((t - (CT.bang - 900)) / 900);
      sunGlow.scale.setScalar(34 * (1 + flood * flood * 7));
      streak.scale.set(150 * (1 + flood * 2), 2.4 * (1 + flood * 4), 1);
      r.toneMappingExposure = 1.15 + flood * flood * 9;
      // How much of the Sun has cleared Earth's edge, for the lens flare.
      const toSun = sunGlow.position.clone().sub(cam.position).normalize();
      const toEarth = cam.position.clone().negate().normalize();
      const clear = smooth((Math.acos(Math.min(1, toSun.dot(toEarth))) - Math.asin(Math.min(1, world.R / cam.position.length()))) / 0.07);
      r.render(scene, cam);
      const ndc = sunGlow.position.clone().project(cam);
      if (clear > 0 && ndc.z < 1) {
        flareCam.left = -aspect;
        flareCam.right = aspect;
        flareCam.updateProjectionMatrix();
        for (const g of ghosts) {
          g.sp.position.set(ndc.x * aspect * g.f, ndc.y * g.f, 0);
          g.sp.scale.setScalar(g.size * (1 + flood));
          g.sp.material.opacity = 0.35 * clear * (1 - flood * 0.5);
        }
        r.autoClear = false;
        r.render(flareScene, flareCam);
        r.autoClear = true;
      }
      return;
    }
    r.render(scene, cam);
  };

  const shown: [string, string][] = [
    ["", ""],
    ["", ""],
  ];
  const show = (i: 0 | 1, opacity: number, z: number) => {
    const o = opacity.toFixed(3);
    const zs = String(z);
    if (shown[i][0] !== o) canvases[i].style.opacity = o;
    if (shown[i][1] !== zs) canvases[i].style.zIndex = zs;
    shown[i] = [o, zs];
  };

  const draw = (t: number) => {
    const c0 = canvases[0];
    const pr = renderers[0].getPixelRatio();
    if (c0.width !== Math.round(c0.clientWidth * pr) || c0.height !== Math.round(c0.clientHeight * pr)) size();
    const homeSide = ((SHOTS.length - 1) % 2) as 0 | 1;
    if (t >= CT.bang) {
      // The big bang: opening out fast, then ever slower, as in slow motion.
      const k = clamp01((t - CT.bang) / (CT.gone - CT.bang));
      const r = renderers[homeSide];
      const w = r.domElement.clientWidth || 1;
      const h = r.domElement.clientHeight || 1;
      bangCam.aspect = w / h;
      bangCam.updateProjectionMatrix();
      bangCam.position.set(0, 0, 18 - k * 5);
      bangCam.rotation.z = k * 0.25;
      bangMat.uniforms.uT.value = 1 - (1 - k) ** 2.4;
      bangMat.uniforms.uFade.value = 1 - smooth((k - 0.55) / 0.45);
      nebulae.forEach((sp, n) => {
        sp.scale.setScalar(6 + k * (40 + n * 12));
        sp.material.opacity = 0.55 * (1 - smooth((k - 0.4) / 0.6));
      });
      r.toneMappingExposure = 1.15;
      r.render(bangScene, bangCam);
      show(homeSide, 1, 2);
      show((1 - homeSide) as 0 | 1, 0, 1);
      return;
    }
    let idx = 0;
    for (let i = 0; i < SHOTS.length; i++) if (SHOTS[i].start <= t) idx = i;
    const side = (idx % 2) as 0 | 1;
    const k = idx > 0 ? smooth((t - SHOTS[idx].start) / XF) : 1;
    renderShot(idx, t, renderers[side]);
    show(side, k, 2);
    if (k < 1) {
      renderShot(idx - 1, t, renderers[1 - side]);
      show((1 - side) as 0 | 1, 1, 1);
    } else show((1 - side) as 0 | 1, 0, 1);
  };
  const dispose = () => {
    for (const r of renderers) r.dispose();
    sphere.dispose();
  };
  return { draw, dispose, resize: size };
}

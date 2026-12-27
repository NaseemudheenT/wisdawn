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
/** A film's shots laid out in time, and its key moments (the big bang starts where the last shot ends). */
function timeline(plan: [string, number][]) {
  const shots: { name: string; start: number; next: number }[] = [];
  let acc = 0;
  for (const [name, dur] of plan) {
    shots.push({ name, start: acc, next: acc + dur });
    acc += dur;
  }
  return { shots, ct: { planets: shots[1]?.start ?? 0, home: shots[shots.length - 1].start, bang: acc, gone: acc + 2600 } };
}
const OPENING = timeline(PLAN);
/** The opening film's shots and key moments. */
export const SHOTS = OPENING.shots;
export const CT = OPENING.ct;

/**
 * Another film for the same engine (Wis Films, src/lib/wis-films.ts): its shots, how it ends, and a seed that gives each
 * shot its own camera angle, so no two films (and no two shots of the same world) look the same.
 */
export type FilmPlan = { shots: { name: string; ms: number }[]; ending: "bang" | "fade"; seed: number };
/**
 * The finale after space: darkness with smoke, dust and beams of light; the W falls, breaks the floor and stands in the
 * glow of the cracks.
 */

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const lerp = (r: [number, number], u: number) => r[0] + (r[1] - r[0]) * u;

/** The story, a line at a time: how Wisdawn came to be, ending with the person watching. [text, from, to] in film ms. */
export const STORY: [string, number, number][] = [
  ["In the beginning, there was only darkness.", 1300, 4400],
  ["Then light found worlds to shine on.", 5500, 8200],
  ["On one of them, someone looked up and asked why.", 9100, 11600],
  ["Every answer opened the door to a new question.", 12900, 15700],
  ["Curiosity carried us to the very edge of the solar system.", 17900, 20900],
  ["Knowledge became wisdom. And wisdom, a new dawn.", 23300, 25800],
  ["Now it begins with you.", 27600, 30400],
];
/** The story line showing at film time `t`, and how visible it is. */
export function storyAt(t: number): { text: string; a: number; since: number } | null {
  for (const [text, from, to] of STORY) if (t >= from && t < to) return { text, a: 1 - smooth((t - to + 700) / 700), since: t - from };
  return null;
}

/** One slow camera move per planet (each travels 60% of the way written below, for an even slower, calmer glide): distance (in planet radii), orbit angles, framing, roll and the Sun's angle. */
type Move = { d: [number, number]; az: [number, number]; el: [number, number]; x: [number, number]; y: [number, number]; roll: [number, number]; light: [number, number]; face: number; spin: number };
const MOVES_FULL: Record<Planet, Move> = {
  Mercury: { d: [5.2, 4.5], az: [0.45, 0.62], el: [0.08, 0.12], x: [-0.32, -0.3], y: [0, 0], roll: [0.05, 0.03], light: [1.25, 0.25], face: 0.3, spin: 0.08 },
  Venus: { d: [4.6, 4.0], az: [-0.32, -0.05], el: [0.12, 0.06], x: [0.3, 0.26], y: [0, 0], roll: [-0.03, -0.06], light: [-1.35, 0.15], face: 0.5, spin: 0.05 },
  Earth: { d: [3.9, 3.25], az: [0.2, 0.52], el: [0.2, 0.14], x: [-0.24, -0.2], y: [0.02, 0], roll: [0.06, 0.03], light: [1.05, 0.3], face: 0.717, spin: 0.16 },
  Mars: { d: [4.7, 4.5], az: [-0.2, 0.12], el: [0.04, 0.08], x: [0.36, 0.18], y: [0, 0], roll: [0, -0.03], light: [0.95, 0.2], face: 0.62, spin: 0.12 },
  Jupiter: { d: [2.75, 2.45], az: [0.05, 0.22], el: [-0.06, 0.02], x: [0.2, 0.16], y: [-0.04, -0.04], roll: [-0.05, -0.09], light: [1.3, 0.12], face: 0.4, spin: 0.2 },
  Saturn: { d: [5.6, 4.6], az: [-0.45, 0.25], el: [-0.07, 0.3], x: [0, 0], y: [0, 0], roll: [0.18, 0.12], light: [1.1, 0.4], face: 0.5, spin: 0.15 },
  Uranus: { d: [5.6, 4.9], az: [0, 0.18], el: [0.08, 0.12], x: [-0.2, -0.18], y: [0, 0], roll: [0.02, 0.04], light: [0.55, 0.35], face: 0.5, spin: 0.1 },
  Neptune: { d: [3.6, 4.2], az: [0.3, 0.12], el: [0.05, 0.1], x: [0.24, 0.24], y: [0, 0], roll: [-0.02, -0.05], light: [-1.45, 0.2], face: 0.5, spin: 0.12 },
  Pluto: { d: [4.6, 3.7], az: [0.1, 0.3], el: [0.1, 0.06], x: [-0.2, -0.18], y: [0, 0], roll: [0.03, 0.05], light: [1.0, 0.3], face: 0.28, spin: 0.06 },
};
const slow = (r: [number, number]): [number, number] => [r[0], r[0] + (r[1] - r[0]) * 0.6];
const MOVES = Object.fromEntries(
  Object.entries(MOVES_FULL).map(([k, m]) => [k, { ...m, d: slow(m.d), az: slow(m.az), el: slow(m.el), x: slow(m.x), roll: slow(m.roll), spin: m.spin * 0.7 }]),
) as Record<Planet, Move>;

// The black hole, ray traced: every pixel's light ray is followed backwards through the curved space around a
// Schwarzschild black hole (radius 1), as in NASA's and Interstellar's visualizations. Rays that fall in are the
// shadow; rays that cross the disk pick up its light (Doppler-brightened on the side turning toward us, redder deep
// in the hole's gravity); rays that escape show NASA's real star map and the nebulae, bent into an Einstein ring.
const BH_FRAG = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform float uFade; uniform vec3 uCamPos; uniform mat3 uCamRot; uniform float uTan;
uniform sampler2D uStars; uniform sampler2D uNeb;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
vec2 eq(vec3 d){ return vec2(fract(atan(d.z, -d.x) / 6.2831853), 1. - acos(clamp(d.y, -1., 1.)) / 3.1415926); }
vec4 disk(vec3 x, float rr, vec3 vel){
  float ang = atan(x.z, x.x);
  float om = pow(rr, -1.5);
  float a2 = ang + uTime * om * 5.;
  float n = fbm(vec2(a2 * 3., rr * 1.4)) * .6 + fbm(vec2(a2 * 10., rr * 5.)) * .4;
  float tt = (rr - 3.) / 11.;
  float temp = pow(clamp(1. - tt, 0., 1.), 2.);
  float dens = smoothstep(0., .05, tt) * smoothstep(1., .45, tt) * (.25 + n);
  vec3 orb = normalize(vec3(-x.z, 0., x.x));
  float beta = sqrt(.5 / rr);
  float dop = sqrt(1. - beta * beta) / (1. - beta * dot(orb, -normalize(vel)));
  float g = dop * sqrt(1. - 1. / rr);
  vec3 cool = vec3(1., .32, .06), warm = vec3(1., .72, .38), hot = vec3(1., .95, .86), blue = vec3(.82, .9, 1.);
  float k = clamp(temp * g, 0., 1.6);
  vec3 c = k < .5 ? mix(cool, warm, k * 2.) : k < 1. ? mix(warm, hot, (k - .5) * 2.) : mix(hot, blue, (k - 1.) * 1.6);
  return vec4(c * pow(min(g, 1.45), 3.) * (.25 + 2.8 * temp) * dens, clamp(dens * 1.1, 0., 1.));
}
void main(){
  vec2 p = (vUv - .5) * 2. * vec2(uRes.x / uRes.y, 1.) * uTan;
  vec3 pos = uCamPos;
  vec3 vel = normalize(uCamRot * vec3(p, -1.));
  float h2 = dot(cross(pos, vel), cross(pos, vel));
  vec3 col = vec3(0.); float al = 0.; float fell = 0.; float glow = 0.;
  for (int i = 0; i < 140; i++) {
    float r2 = dot(pos, pos); float r = sqrt(r2);
    if (r < 1.) { fell = 1.; break; }
    if (r > 45. && dot(pos, vel) > 0.) break;
    float dt = clamp(.085 * (r - .6), .018, 1.6);
    vel += -1.5 * h2 * pos / (r2 * r2 * r) * dt;
    vec3 np = pos + vel * dt;
    if (pos.y * np.y < 0.) {
      vec3 x = mix(pos, np, pos.y / (pos.y - np.y));
      float rr = length(x.xz);
      if (rr > 3. && rr < 14.) {
        vec4 d = disk(x, rr, vel);
        col += d.rgb * (1. - al);
        al += d.a * (1. - al);
        if (al > .985) break;
      }
    }
    glow += exp(-abs(r - 1.5) * 6.) * dt * .02;
    pos = np;
  }
  vec3 dir = normalize(vel);
  vec2 uv = eq(dir);
  vec2 gx = dFdx(uv), gy = dFdy(uv);
  gx.x -= floor(gx.x + .5); gy.x -= floor(gy.x + .5);
  vec3 sky = textureGrad(uStars, uv, gx, gy).rgb * vec3(.85, .88, 1.) * 1.3 + textureGrad(uNeb, uv, gx, gy).rgb * .7;
  vec3 c = col + sky * (1. - al) * (1. - fell) + vec3(1., .78, .5) * glow * (1. - al);
  float vig = smoothstep(1.6, .35, length((vUv - .5) * vec2(uRes.x / uRes.y, 1.)));
  gl_FragColor = vec4(c * vig * uFade, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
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

// The finale's floor: dark polished stone, a pool of light from the beams above, and cracks that glow from within as
// they spread out from where the W lands.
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


export async function makeCosmos(canvases: [HTMLCanvasElement, HTMLCanvasElement], onProgress?: (share: number) => void, plan?: FilmPlan) {
  const T = await import("three");
  // The opening film, or another film's plan.
  const film = plan ? timeline(plan.shots.map((s) => [s.name, s.ms] as [string, number])) : OPENING;
  const SH = film.shots;
  const C = film.ct;
  const ending = plan?.ending ?? "bang";
  /** A steady pseudo-random number in [0, 1) for shot `i` (the same every time the film plays). */
  const vary = (i: number, k: number) => {
    if (!plan) return 0.5;
    const x = Math.sin(plan.seed * 12.9898 + i * 78.233 + k * 37.719) * 43758.5453;
    return x - Math.floor(x);
  };
  const renderers = canvases.map((canvas) => {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    return r;
  });
  /** Sharp up to 4K (about 8.3 million pixels), without asking a screen for more pixels than it can draw smoothly. */
  const fit = (r: ThreeNS.WebGLRenderer, cap = 8.3e6) => {
    const c = r.domElement;
    const w = Math.max(1, c.clientWidth);
    const h = Math.max(1, c.clientHeight);
    const ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(cap / (w * h)));
    if (Math.abs(r.getPixelRatio() - ratio) > 0.001 || c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) {
      r.setPixelRatio(ratio);
      r.setSize(w, h, false);
    }
  };
  const size = () => {
    for (const r of renderers) fit(r);
  };
  size();

  // 1. The black hole.
  const bhScene = new T.Scene();
  const bhCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bhView = new T.PerspectiveCamera();
  const bhMat = new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: BH_FRAG, uniforms: { uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uFade: { value: 0 }, uCamPos: { value: new T.Vector3() }, uCamRot: { value: new T.Matrix3() }, uTan: { value: Math.tan((38 * Math.PI) / 360) }, uStars: { value: null }, uNeb: { value: null } }, depthTest: false });
  bhScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), bhMat));

  // 2. The planets, each filmed on its own, centred in the scene.
  const scene = new T.Scene();
  scene.background = new T.Color("#02020c");
  const cam = new T.PerspectiveCamera(35, 1, 0.05, 1000);
  scene.add(new T.AmbientLight("#8090ff", 0.1));
  const sun = new T.DirectionalLight("#fff4e6", 3.3);
  scene.add(sun);
  const sunDir = new T.Vector3(0, 0, 1);

  // Every image goes through one loading manager, so the film can wait until all of them have arrived.
  const manager = new T.LoadingManager();
  const arrived = new Promise<void>((res) => {
    manager.onLoad = () => res();
  });
  manager.onProgress = (_url, loaded, total) => onProgress?.(total ? loaded / total : 1);
  const loader = new T.TextureLoader(manager);
  // The opening shots need only the star map and Mercury; the film starts once those are in and loads the rest
  // while the black hole plays (the next map is needed about 8 s in).
  let firstIn = 0;
  let openingReady: () => void = () => {};
  const opening = new Promise<void>((res) => (openingReady = res));
  const firstShot = () => ++firstIn === 2 && openingReady();
  const skyTex = loader.load("/worlds/space/maps/stars.webp", (t) => {
    for (const r of renderers) r.initTexture(t);
    firstShot();
  }, undefined, firstShot);
  skyTex.colorSpace = T.SRGBColorSpace;
  bhMat.uniforms.uStars.value = skyTex;
  const skyDome = new T.Mesh(new T.SphereGeometry(300, 64, 32), new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, color: new T.Color("#c9c2ff"), depthWrite: false }));
  scene.add(skyDome);
  // The Sun, with a soft glare and an anamorphic streak, like a camera lens catching it.
  const sunGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(T, "255,226,180"), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  const streak = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(T, "150,190,255", "220,235,255"), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
  scene.add(sunGlow, streak);

  // 4K maps on big, sharp screens; 2K on the rest. Each map is sent to the graphics card as soon as it arrives, so
  // nothing has to load in the middle of a shot.
  const tier = Math.max(window.screen.width, window.screen.height) * (window.devicePixelRatio || 1) >= 2200 ? "4k" : "2k";
  const aniso = renderers[0].capabilities.getMaxAnisotropy();
  // Each canvas only ever draws certain shots, so each map is sent only to the canvas (or both) that will show it.
  const sidesFor = (planet: string) => [...new Set(SH.flatMap((sh, i) => ((sh.name === "home" ? "Earth" : sh.name) === planet ? [i % 2] : [])))];
  const warm = (t: ThreeNS.Texture, sides: number[] = [0, 1]) => {
    for (const i of sides) renderers[i].initTexture(t);
  };
  const map = (path: string, sides?: number[]) => {
    const t: ThreeNS.Texture = loader.load(path, () => warm(t, sides));
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const hd = (name: string, planet?: string) => map(`/worlds/space/maps/${tier}/${name}.webp`, planet ? sidesFor(planet) : undefined);
  const nasa = (name: string, planet?: string) => map(`/worlds/space/maps/${name}.webp`, planet ? sidesFor(planet) : undefined);
  const painted = (name: string) => {
    const t = new T.CanvasTexture(paint(name));
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // Earth: oceans smoother than land, so the Sun glints off the sea.
  const earthMat = { current: null as ThreeNS.MeshStandardMaterial | null };
  const earthMap = loader.load(`/worlds/space/maps/${tier}/earth.webp`, (tex) => {
    warm(tex, sidesFor("Earth"));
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
    const rough = new T.CanvasTexture(c);
    earthMat.current.roughnessMap = rough;
    earthMat.current.roughness = 1;
    earthMat.current.needsUpdate = true;
    warm(rough, sidesFor("Earth"));
  });
  earthMap.colorSpace = T.SRGBColorSpace;
  earthMap.anisotropy = aniso;
  const canvasTex = (c: HTMLCanvasElement) => {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const mercuryMap: ThreeNS.Texture = loader.load(`/worlds/space/maps/${tier}/mercury.webp`, () => {
    warm(mercuryMap, sidesFor("Mercury"));
    firstShot();
  }, undefined, firstShot);
  mercuryMap.colorSpace = T.SRGBColorSpace;
  mercuryMap.anisotropy = aniso;
  const moonMap = hd("moon", "Earth");
  const AIR: Partial<Record<Planet, [number, number]>> = { Venus: [0.05, 0.55], Earth: [0.028, 0.8], Mars: [0.018, 0.35], Uranus: [0.03, 0.45], Neptune: [0.03, 0.5] };
  const SPECS: Record<Planet, { r: number; tilt: [number, number]; map: () => ThreeNS.Texture; bump?: () => ThreeNS.Texture; atmo?: string; ring?: "saturn" | "uranus" }> = {
    Mercury: { r: 0.9, tilt: [0, 0.02], map: () => mercuryMap, bump: () => mercuryMap },
    Venus: { r: 1.35, tilt: [0, 0.05], map: () => painted("venus"), atmo: "#ffd9a0" },
    Earth: { r: 1.45, tilt: [0, 0.41], map: () => earthMap, atmo: "#6fb4ff" },
    Mars: { r: 1.05, tilt: [0, 0.44], map: () => hd("mars", "Mars"), atmo: "#ff9a6a" },
    Jupiter: { r: 2.6, tilt: [0, 0.05], map: () => hd("jupiter", "Jupiter") },
    Saturn: { r: 2.2, tilt: [0, 0], map: () => hd("saturn", "Saturn"), ring: "saturn" },
    Uranus: { r: 1.7, tilt: [1.0, 0.3], map: () => painted("uranus"), atmo: "#9ff0ff", ring: "uranus" },
    Neptune: { r: 1.65, tilt: [0, 0.49], map: () => hd("neptune", "Neptune"), atmo: "#5a7cff" },
    Pluto: { r: 0.75, tilt: [0, 0.2], map: () => nasa("pluto", "Pluto") },
  };
  const sphere = new T.SphereGeometry(1, 128, 96);
  const worlds = {} as Record<Planet, { group: ThreeNS.Group; body: ThreeNS.Mesh; atmo?: ThreeNS.Mesh; clouds?: ThreeNS.Mesh; ringN?: ThreeNS.Vector3; R: number }>;
  for (const name of PLANETS) {
    const spec = SPECS[name];
    const R = spec.r * 1.5;
    const group = new T.Group();
    group.rotation.set(spec.tilt[0], 0, spec.tilt[1]);
    const body = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: spec.map(), roughness: 0.92, metalness: 0, ...(spec.bump ? { bumpMap: spec.bump(), bumpScale: 1.4 } : {}) }));
    body.scale.setScalar(R);
    group.add(body);
    if (name === "Earth") earthMat.current = body.material as ThreeNS.MeshStandardMaterial;
    const world: (typeof worlds)[Planet] = { group, body, R };
    if (name === "Earth") {
      const t = canvasTex(clouds());
      warm(t);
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
      const ring = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, uniforms: { uMap: { value: spec.ring === "saturn" ? hd("saturn-ring", "Saturn") : ringTexture(T, spec.ring) }, uSun: { value: sunDir }, uN: { value: new T.Vector3(0, 1, 0) }, uR: { value: R } }, transparent: true, side: T.DoubleSide, depthWrite: false }));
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
  const MOONS: Partial<Record<Planet, { r: number; at: [number, number, number]; map: () => ThreeNS.Texture; bump?: boolean }[]>> = {
    Earth: [{ r: 0.27, at: [0.62, 0.34, 14], map: () => moonMap, bump: true }],
    Jupiter: [{ r: 0.07, at: [-0.68, 0.3, 1.9], map: () => hd("io", "Jupiter") }],
    Saturn: [{ r: 0.08, at: [0.78, 0.5, 10], map: () => hd("titan", "Saturn") }],
  };
  const moonMeshes = {} as Partial<Record<Planet, { mesh: ThreeNS.Mesh; at: [number, number, number] }[]>>;
  const allMoons: ThreeNS.Mesh[] = [];
  for (const [planet, list] of Object.entries(MOONS) as [Planet, NonNullable<(typeof MOONS)[Planet]>][]) {
    moonMeshes[planet] = list.map((m) => {
      const tex = m.map();
      const mesh = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: tex, roughness: 1, ...(m.bump ? { bumpMap: tex, bumpScale: 1.2 } : {}) }));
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
  bhMat.uniforms.uNeb.value = nebula;
  warm(nebula);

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

  // The big bang and its fade are drawn on the canvas that showed the last planet shot.
  const homeSide = ((SH.length - 1) % 2) as 0 | 1;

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
    const shot = SH[i];
    const end = i === SH.length - 1 ? C.bang : SH[i + 1].start + XF;
    const u = clamp01((t - shot.start) / (end - shot.start));
    r.toneMappingExposure = 1.15;
    if (shot.name === "blackhole") {
      // A slow push in, the disk swirling as in a time-lapse.
      bhMat.uniforms.uTime.value = t / 1000;
      bhMat.uniforms.uRes.value.set(w, h);
      // A slow push in and a slight orbit, the horizon tilted, just above the plane of the disk.
      const k = smooth(u * 0.85 + 0.15 * u * u);
      const dist = 27 + (vary(i, 1) - 0.5) * 6 - k * 6;
      const az = 0.15 + (vary(i, 2) - 0.5) * 1.4 + u * 0.13;
      const el = 0.13 + (vary(i, 3) - 0.5) * 0.12 - u * 0.03;
      bhView.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
      bhView.up.set(0, 1, 0);
      bhView.lookAt(0, 0, 0);
      bhView.rotateZ(0.14 - u * 0.06);
      bhView.updateMatrixWorld();
      bhMat.uniforms.uCamPos.value.copy(bhView.position);
      bhMat.uniforms.uCamRot.value.setFromMatrix4(bhView.matrixWorld);
      bhMat.uniforms.uFade.value = smooth(t / 1800);
      fit(r, 4.5e6);
      r.render(bhScene, bhCam);
      return;
    }
    fit(r);
    const home = shot.name === "home";
    const name = (home ? "Earth" : shot.name) as Planet;
    for (const p of PLANETS) worlds[p].group.visible = p === name;
    for (const m of allMoons) m.visible = false;
    const world = worlds[name];
    if (world.ringN) world.ringN.set(0, 1, 0).applyQuaternion(world.group.quaternion);
    const mid = (shot.start + end) / 2;
    skyDome.rotation.set(i * 0.31 + (plan ? plan.seed * 0.7 : 0), i * 0.9 + t * 0.000004, 0);
    if (!home) {
      const base = MOVES[name];
      // Each film shot gets its own angle on the world (the opening film keeps its own exactly).
      const off = (vary(i, 4) - 0.5) * 1.1;
      const flip = plan ? vary(i, 5) < 0.5 : false;
      const dn = plan ? 0.9 + vary(i, 6) * 0.24 : 1;
      const turn = (r: [number, number]): [number, number] => (flip ? [r[1], r[0]] : r);
      const m = {
        ...base,
        d: [base.d[0] * dn, base.d[1] * dn] as [number, number],
        az: turn([base.az[0] + off, base.az[1] + off]),
        el: [base.el[0] + (vary(i, 7) - 0.5) * 0.08, base.el[1] + (vary(i, 7) - 0.5) * 0.08] as [number, number],
        roll: (flip ? [-base.roll[0], -base.roll[1]] : base.roll) as [number, number],
      };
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
      // Far-off moons would sweep across the frame as the camera glides (they sit many planet-widths behind), so most
      // of their place is held to the frame and only a little parallax is kept: they drift slowly, like the planets.
      if (moons) {
        cam.updateMatrixWorld();
        const tanV = Math.tan((cam.fov * Math.PI) / 360);
        const right = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
        const up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
        const fwd = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
        const held = new T.Vector3();
        for (const { mesh, at } of moons) {
          const depth = at[2] * world.R;
          held.copy(cam.position).addScaledVector(fwd, depth).addScaledVector(right, at[0] * tanV * aspect * depth).addScaledVector(up, at[1] * tanV * depth);
          mesh.position.lerp(held, 0.75);
        }
      }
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
      const dR = 3.6 - k * 1.0;
      const limb = Math.asin(1 / (dR * fit));
      // Tilt up so Earth's edge, where the Sun rises, stays in the upper part of the frame as we draw closer.
      const tanV = Math.tan((cam.fov * Math.PI) / 360);
      const pitch = limb - Math.atan(0.4 * tanV);
      camFrame(aspect, dR * world.R * fit, 0.9, 0.02 - k * 0.02, 0, -Math.tan(pitch) / tanV, -k * 0.04);
      light(0.9 + Math.PI - 0.14, limb * (0.84 + 0.3 * u));
      world.body.rotation.y = -2.2 + ((t - mid) / 1000) * 0.06;
      if (world.clouds) world.clouds.rotation.y = world.body.rotation.y + ((t - mid) / 1000) * 0.03;
      const flood = smooth((t - (C.bang - 900)) / 900);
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
    // A film that ends on a slow fade: the last shot holds and fades to black.
    if (ending === "fade" && t >= C.bang) {
      if (t >= C.bang + 2500) return;
      const last = SH.length - 1;
      const side = (last % 2) as 0 | 1;
      renderShot(last, t, renderers[side]);
      show(side, 1 - smooth((t - C.bang) / 2500), 2);
      show((1 - side) as 0 | 1, 0, 1);
      return;
    }
    // The space film is over: the last (dark) frame stays on screen while the page fades it out into the start screen.
    if (t >= C.gone) return;
    if (t >= C.bang) {
      // The big bang: opening out fast, then ever slower, as in slow motion.
      const k = clamp01((t - C.bang) / (C.gone - C.bang));
      const r = renderers[homeSide];
      fit(r);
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
    for (let i = 0; i < SH.length; i++) if (SH[i].start <= t) idx = i;
    const side = (idx % 2) as 0 | 1;
    const k = idx > 0 ? smooth((t - SH[idx].start) / XF) : 1;
    renderShot(idx, t, renderers[side]);
    show(side, k, 2);
    if (k < 1) {
      renderShot(idx - 1, t, renderers[1 - side]);
      show((1 - side) as 0 | 1, 1, 1);
    } else show((1 - side) as 0 | 1, 0, 1);
  };
  // Build every shader now, before the film starts, so no shot ever has to wait for one.
  for (const p of PLANETS) worlds[p].group.visible = true;
  for (const m of allMoons) m.visible = true;
  cam.aspect = 1;
  cam.position.set(0, 0, 40);
  cam.lookAt(0, 0, 0);
  cam.updateProjectionMatrix();
  for (const r of renderers) {
    r.compile(scene, cam);
    r.compile(bhScene, bhCam);
    r.compile(bangScene, bangCam);
    r.compile(flareScene, flareCam);
  }
  for (const p of PLANETS) worlds[p].group.visible = false;
  for (const m of allMoons) m.visible = false;

  /**
   * Resolves when the opening shots' images have arrived and been sent to the graphics card, giving the rest up to
   * 1.5 s more (or after 6 s, whatever arrived); later maps keep loading while the film plays.
   */
  const wait = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));
  const ready = Promise.race([arrived, opening.then(() => Promise.race([arrived, wait(1500)])), wait(6000)]).then(
    () => new Promise<void>((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))),
  );

  const dispose = () => {
    for (const r of renderers) {
      r.dispose();
      r.forceContextLoss();
    }
    sphere.dispose();
  };
  return { draw, dispose, resize: size, ready };
}

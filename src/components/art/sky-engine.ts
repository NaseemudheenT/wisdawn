/**
 * The Wisdawn sky engine: draws the whole sky and the river with WebGL (shaders in sky-shaders.ts).
 *
 * It knows nothing about React or the page; the SkyCanvas component (sky-canvas.tsx) reads the time of day,
 * the weather and where the sun, moon and horizon sit on screen, and passes them in with `set`.
 *
 * Per time of day the sun has two positions: where it is drawn (fixed on screen, as the learner is used to) and
 * how high it "really" is, which decides the colour of the light and the air: a low sun in the morning and evening
 * paints the sky gold and rose, a high one at noon leaves it deep blue. At night the full moon lights the sky.
 */

import { ATMOSPHERE_FS, FINAL_FS, QUAD_VS, SCENE_FS } from "./sky-shaders";

export type SkyPhase = "morning" | "day" | "evening" | "night";
export type SkyWeather = "clear" | "cloudy" | "rain" | "snow" | "fog" | "storm";

export type SkyInput = {
  phase: SkyPhase;
  weather: SkyWeather;
  clouds: "few" | "some" | "many";
  wind: number;
  /** CSS pixels from the top left of the canvas. */
  sun: { x: number; y: number };
  moon: { x: number; y: number };
  /** CSS pixels from the top: where the far bank of the river meets the sky. */
  horizon: number;
};

type V3 = [number, number, number];

type PhaseLook = {
  elev: number; // real height of the light above the horizon, degrees
  intensity: number;
  exposure: number;
  tint: V3;
  mie: number;
  mieK: number;
  sat: number;
  light: V3; // direct light on the clouds (linear)
  ambTop: V3;
  ambBot: V3;
  city: V3; // city light under the clouds and on the haze at night
  water: V3;
  sunR: number;
  sunC: V3;
  rayC: V3;
  rays: number;
  flare: number;
  stars: number;
  shine: number;
};

const LOOK: Record<SkyPhase, PhaseLook> = {
  morning: {
    elev: 5,
    intensity: 22,
    exposure: 2.5,
    tint: [1, 1, 1],
    mie: 0.86,
    mieK: 0.006,
    sat: 1.3,
    light: [1.75, 1.22, 0.8],
    ambTop: [0.42, 0.47, 0.66],
    ambBot: [0.28, 0.28, 0.4],
    city: [0, 0, 0],
    water: [0.14, 0.2, 0.26],
    sunR: 30,
    sunC: [1, 0.82, 0.55],
    rayC: [1, 0.86, 0.66],
    rays: 0.55,
    flare: 0.8,
    stars: 0,
    shine: 0.06,
  },
  day: {
    elev: 50,
    intensity: 22,
    exposure: 1.25,
    tint: [1, 1, 1],
    mie: 0.8,
    mieK: 0.003,
    sat: 1.25,
    light: [1.85, 1.76, 1.62],
    ambTop: [0.5, 0.6, 0.84],
    ambBot: [0.34, 0.39, 0.53],
    city: [0, 0, 0],
    water: [0.12, 0.2, 0.28],
    sunR: 26,
    sunC: [1, 0.97, 0.9],
    rayC: [1, 0.97, 0.9],
    rays: 0.4,
    flare: 0.7,
    stars: 0,
    shine: 0.12,
  },
  evening: {
    elev: 1.6,
    intensity: 22,
    exposure: 3.1,
    tint: [1, 1, 1],
    mie: 0.86,
    mieK: 0.008,
    sat: 1.32,
    light: [1.8, 0.86, 0.4],
    ambTop: [0.27, 0.26, 0.44],
    ambBot: [0.19, 0.14, 0.24],
    city: [0, 0, 0],
    water: [0.1, 0.1, 0.16],
    sunR: 36,
    sunC: [1, 0.6, 0.28],
    rayC: [1, 0.66, 0.36],
    rays: 0.7,
    flare: 0.9,
    stars: 0.12,
    shine: 0.05,
  },
  night: {
    elev: 38,
    intensity: 22,
    exposure: 1.3,
    tint: [0.055, 0.075, 0.2],
    mie: 0.84,
    mieK: 0.008,
    sat: 1.1,
    light: [0.13, 0.155, 0.25],
    ambTop: [0.035, 0.048, 0.12],
    ambBot: [0.022, 0.03, 0.075],
    city: [0.085, 0.055, 0.035],
    water: [0.03, 0.05, 0.1],
    sunR: 0,
    sunC: [0, 0, 0],
    rayC: [0.7, 0.78, 1],
    rays: 0,
    flare: 0,
    stars: 1,
    shine: 0.08,
  },
};

type WeatherLook = {
  cover: number;
  ext: number;
  extL: number;
  base: number;
  top: number;
  haze: number;
  cirrus: number;
  dark: number;
  overcast: number;
  sun: number;
  stars: number;
  glint: number;
  waves: number;
  wind: number;
};

const WEATHER: Record<SkyWeather, WeatherLook> = {
  clear: { cover: 0.34, ext: 34, extL: 9, base: 1.25, top: 3.1, haze: 70, cirrus: 0.42, dark: 0, overcast: 0, sun: 1, stars: 1, glint: 1, waves: 1, wind: 1 },
  cloudy: { cover: 0.64, ext: 30, extL: 8, base: 1.0, top: 2.8, haze: 48, cirrus: 0.15, dark: 0.18, overcast: 0.3, sun: 0.75, stars: 0.4, glint: 0.45, waves: 1.1, wind: 1.1 },
  rain: { cover: 0.8, ext: 30, extL: 7, base: 0.75, top: 3.2, haze: 22, cirrus: 0, dark: 0.45, overcast: 0.7, sun: 0.2, stars: 0.06, glint: 0.1, waves: 1.35, wind: 1.3 },
  storm: { cover: 0.86, ext: 38, extL: 9, base: 0.65, top: 5.2, haze: 18, cirrus: 0, dark: 0.68, overcast: 0.85, sun: 0.1, stars: 0, glint: 0.05, waves: 1.8, wind: 1.7 },
  snow: { cover: 0.76, ext: 24, extL: 6, base: 0.85, top: 2.6, haze: 18, cirrus: 0, dark: 0.2, overcast: 0.65, sun: 0.3, stars: 0.1, glint: 0.12, waves: 0.8, wind: 0.8 },
  fog: { cover: 0.6, ext: 18, extL: 6, base: 0.8, top: 2.2, haze: 5, cirrus: 0, dark: 0.08, overcast: 0.6, sun: 0.45, stars: 0.15, glint: 0.2, waves: 0.6, wind: 0.6 },
};

const COVER_BY_AMOUNT = { few: 0, some: 0.09, many: 0.2 };

/** Field of view across the full height of the screen, as a tangent. */
const K = 1.02;
const CAM_H = 14; // metres above the water

function makeNoise() {
  // R: value noise; G: R shifted by (37, 239) so one texture read gives two layers of 3D noise. B, A: spare.
  let seed = 1234567;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const N = 256;
  const r = new Uint8Array(N * N);
  for (let i = 0; i < r.length; i++) r[i] = Math.floor(rand() * 256);
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      data[i] = r[y * N + x];
      data[i + 1] = r[((y - 239) & 255) * N + ((x - 37) & 255)];
      data[i + 2] = Math.floor(rand() * 256);
      data[i + 3] = Math.floor(rand() * 256);
    }
  return data;
}

const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];

export type SkyEngine = {
  set: (input: SkyInput) => void;
  resize: (cssW: number, cssH: number) => void;
  draw: (seconds: number) => void;
  dispose: () => void;
};

export function createSkyEngine(canvas: HTMLCanvasElement, opts: { quality: "high" | "low"; onLost?: () => void; force?: boolean }): SkyEngine | null {
  // Without a real graphics chip (software rendering) the light CSS sky is kinder to the device.
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "default", failIfMajorPerformanceCaveat: !opts.force });
  if (!gl) return null;
  if (!opts.force) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return null;
  }
  const hi = opts.quality === "high";
  const defs = hi ? "#define STEPS 32\n#define LSTEPS 4\n#define RSTEPS 9\n" : "#define STEPS 16\n#define LSTEPS 3\n#define RSTEPS 6\n";

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[sky]", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, QUAD_VS);
  const program = (fs: string) => {
    const f = compile(gl.FRAGMENT_SHADER, defs + fs);
    if (!vs || !f) return null;
    const p = gl.createProgram();
    if (!p) return null;
    gl.attachShader(p, vs);
    gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn("[sky]", gl.getProgramInfoLog(p));
      return null;
    }
    const cache = new Map<string, WebGLUniformLocation | null>();
    const u = (n: string) => {
      if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n));
      return cache.get(n) ?? null;
    };
    return { p, u };
  };
  const atmo = program(ATMOSPHERE_FS);
  const scene = program(SCENE_FS);
  const final = program(FINAL_FS);
  if (!atmo || !scene || !final) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (w: number, h: number, data: Uint8Array | null, repeat: boolean) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const noise = texture(256, 256, makeNoise(), true);

  type Target = { tex: WebGLTexture | null; fb: WebGLFramebuffer | null; w: number; h: number };
  const target = (old: Target | null, w: number, h: number): Target => {
    if (old && old.w === w && old.h === h) return old;
    if (old) {
      gl.deleteTexture(old.tex);
      gl.deleteFramebuffer(old.fb);
    }
    const tex = texture(w, h, null, false);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, w, h };
  };
  let skyT: Target | null = null;
  let sceneT: Target | null = null;
  let prevT: Target | null = null;
  let fresh = true;

  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let input: SkyInput | null = null;
  let skyDirty = true;
  let lost = false;

  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    opts.onLost?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const resize = (w: number, h: number) => {
    cssW = Math.max(2, w);
    cssH = Math.max(2, h);
    dpr = Math.min(window.devicePixelRatio || 1, hi ? 1.5 : 1.25);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const k = hi ? 0.5 : 0.36;
    sceneT = target(sceneT, Math.max(2, Math.round(cssW * k)), Math.max(2, Math.round(cssH * k)));
    prevT = target(prevT, sceneT.w, sceneT.h);
    fresh = true;
    const sw = 256;
    skyT = target(skyT, sw, Math.min(360, Math.max(96, Math.round((sw * cssH) / cssW))));
    skyDirty = true;
  };

  /** The direction of a point on screen (CSS px from top left), as the camera sees it. */
  const dirOf = (x: number, y: number): V3 => {
    const hz = 1 - (input?.horizon ?? cssH * 0.75) / cssH;
    const v: V3 = [(x / cssW - 0.5) * (cssW / cssH) * K, (1 - y / cssH - hz) * K, 1];
    const l = Math.hypot(...v);
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  /** Same azimuth as the screen direction, but raised to the light's real height. */
  const realDir = (screen: V3, elevDeg: number): V3 => {
    const h = Math.hypot(screen[0], screen[2]) || 1;
    const e = (elevDeg * Math.PI) / 180;
    return [(screen[0] / h) * Math.cos(e), Math.sin(e), (screen[2] / h) * Math.cos(e)];
  };

  const set = (next: SkyInput) => {
    const prev = input;
    input = next;
    if (
      !prev ||
      prev.phase !== next.phase ||
      prev.weather !== next.weather ||
      prev.clouds !== next.clouds ||
      Math.abs(prev.horizon - next.horizon) > 1 ||
      Math.abs(prev.sun.x - next.sun.x) > 1 ||
      Math.abs(prev.sun.y - next.sun.y) > 1 ||
      Math.abs(prev.moon.x - next.moon.x) > 1
    )
      skyDirty = true;
  };

  const look = () => {
    const i = input!;
    const p = LOOK[i.phase];
    const w = WEATHER[i.weather];
    const night = i.phase === "night";
    const glowAt = night ? i.moon : i.sun;
    const glow = dirOf(glowAt.x, glowAt.y);
    const light = realDir(glow, p.elev);
    const grey: V3 = night ? [0.1, 0.11, 0.16] : [0.78, 0.8, 0.86];
    const lightC = scale(mix(p.light, grey, w.overcast * 0.6), 1 - w.dark * 0.75);
    return { p, w, night, glow, light, lightC, hz: 1 - i.horizon / cssH };
  };

  const drawSky = () => {
    if (!skyT || !input) return;
    const { p, w, glow, light, hz } = look();
    gl.useProgram(atmo.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, skyT.fb);
    gl.viewport(0, 0, skyT.w, skyT.h);
    const u = atmo.u;
    gl.uniform2f(u("uTex"), skyT.w, skyT.h);
    gl.uniform1f(u("uAsp"), cssW / cssH);
    gl.uniform1f(u("uHz"), hz);
    gl.uniform1f(u("uK"), K);
    gl.uniform3fv(u("uLight"), light);
    gl.uniform3fv(u("uGlow"), glow);
    gl.uniform1f(u("uI"), p.intensity);
    gl.uniform1f(u("uE"), p.exposure);
    gl.uniform1f(u("uMieG"), p.mie);
    gl.uniform1f(u("uMieK"), p.mieK);
    gl.uniform1f(u("uSat"), p.sat);
    gl.uniform1f(u("uOvercast"), w.overcast);
    gl.uniform3fv(u("uTint"), p.tint);
    gl.uniform3fv(u("uCity"), scale(p.city, 0.6 + w.overcast * 0.8));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    skyDirty = false;
  };

  const draw = (t: number) => {
    if (lost || !input || !sceneT || !skyT || !prevT) return;
    if (skyDirty) {
      drawSky();
      fresh = true;
    }
    // The river mirrors the last frame's sky. On a fresh start draw twice, so the first frame already has it.
    const passes = fresh ? 2 : 1;
    fresh = false;
    for (let n = 0; n < passes; n++) drawScene(t);
    drawFinal(t);
  };

  const drawScene = (t: number) => {
    if (!input || !sceneT || !skyT || !prevT) return;
    [sceneT, prevT] = [prevT, sceneT];
    const { p, w, night, glow, light, lightC, hz } = look();
    const i = input;
    const cover = Math.min(0.98, w.cover + (i.weather === "clear" ? COVER_BY_AMOUNT[i.clouds] : 0));
    // Wind carries the clouds east to west at a few metres a second; wrap so the numbers stay small.
    const speed = 0.011 * i.wind * w.wind;
    const wx = (t * speed) % 700;

    gl.useProgram(scene.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneT.fb);
    gl.viewport(0, 0, sceneT.w, sceneT.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, skyT.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, prevT.tex);
    const u = scene.u;
    gl.uniform1i(u("uSky"), 0);
    gl.uniform1i(u("uNoise"), 1);
    gl.uniform1i(u("uPrev"), 2);
    gl.uniform2f(u("uRes"), sceneT.w, sceneT.h);
    gl.uniform1f(u("uAsp"), cssW / cssH);
    gl.uniform1f(u("uHz"), hz);
    gl.uniform1f(u("uK"), K);
    gl.uniform1f(u("uTime"), t % 3600);
    gl.uniform1f(u("uE"), p.exposure);
    gl.uniform3fv(u("uL"), light);
    gl.uniform3fv(u("uG"), glow);
    gl.uniform3fv(u("uLC"), lightC);
    const ambK = 1 - w.dark * 0.55;
    gl.uniform3fv(u("uAT"), scale(mix(p.ambTop, scale([0.62, 0.64, 0.7], night ? 0.12 : 1), w.overcast * 0.5), ambK));
    gl.uniform3fv(u("uAB"), scale(mix(p.ambBot, scale([0.42, 0.43, 0.48], night ? 0.12 : 1), w.overcast * 0.5), ambK));
    gl.uniform3fv(u("uCity"), scale(p.city, 1 + w.overcast));
    gl.uniform1f(u("uCover"), cover);
    gl.uniform1f(u("uExt"), w.ext);
    gl.uniform1f(u("uExtL"), w.extL);
    gl.uniform1f(u("uBase"), w.base);
    gl.uniform1f(u("uTop"), w.top);
    gl.uniform1f(u("uHaze"), w.haze);
    gl.uniform1f(u("uCirrus"), night ? w.cirrus * 0.35 : w.cirrus);
    gl.uniform2f(u("uWind"), wx, wx * 0.18);
    gl.uniform3fv(u("uWater"), p.water);
    gl.uniform1f(u("uGlint"), w.glint * (night ? 0.7 : 1));
    gl.uniform1f(u("uWaves"), w.waves * Math.min(1.3, Math.max(0.75, i.wind)));
    gl.uniform1f(u("uCamH"), CAM_H);
    gl.uniform1f(u("uShine"), p.shine);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const drawFinal = (t: number) => {
    if (!input || !sceneT) return;
    const { p, w, night, hz } = look();
    const i = input;
    const cover = Math.min(0.98, w.cover + (i.weather === "clear" ? COVER_BY_AMOUNT[i.clouds] : 0));
    gl.useProgram(final.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneT.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    const u = final.u;
    const H = canvas.height;
    gl.uniform1i(u("uScene"), 0);
    gl.uniform1i(u("uNoise"), 1);
    gl.uniform2f(u("uRes"), canvas.width, H);
    gl.uniform1f(u("uHz"), hz);
    gl.uniform1f(u("uTime"), t % 3600);
    gl.uniform1f(u("uPx"), dpr);
    gl.uniform1f(u("uAspect"), cssW / cssH);
    gl.uniform2f(u("uSceneRes"), sceneT.w, sceneT.h);
    gl.uniform2f(u("uSun"), i.sun.x * dpr, H - i.sun.y * dpr);
    gl.uniform1f(u("uSunR"), p.sunR);
    gl.uniform1f(u("uSunOn"), night ? 0 : w.sun);
    gl.uniform3fv(u("uSunC"), p.sunC);
    gl.uniform2f(u("uMoon"), i.moon.x * dpr, H - i.moon.y * dpr);
    gl.uniform1f(u("uMoonR"), cssH < 700 ? 40 : 50);
    gl.uniform1f(u("uMoonOn"), night ? Math.max(0.25, w.sun) : 0);
    gl.uniform1f(u("uStars"), p.stars * w.stars);
    gl.uniform1f(u("uMilky"), night && i.weather === "clear" ? 1 : 0);
    gl.uniform1f(u("uRays"), night ? 0 : p.rays * Math.min(1, w.sun * 1.3) * (cover > 0.2 ? 1 : 0.4));
    gl.uniform1f(u("uFlare"), night ? 0 : p.flare * w.sun);
    gl.uniform3fv(u("uRayC"), p.rayC);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const dispose = () => {
    canvas.removeEventListener("webglcontextlost", onLost);
    if (lost) return;
    for (const t of [skyT, sceneT, prevT]) {
      if (t) {
        gl.deleteTexture(t.tex);
        gl.deleteFramebuffer(t.fb);
      }
    }
    gl.deleteTexture(noise);
    gl.deleteBuffer(buf);
    for (const x of [atmo, scene, final]) gl.deleteProgram(x.p);
  };

  return { set, resize, draw, dispose };
}

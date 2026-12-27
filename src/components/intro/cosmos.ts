/**
 * The cosmic part of Wisdawn's opening film, drawn with three.js on one canvas:
 * 1. a supermassive black hole (a shader: lensed stars and nebula in Wisdawn's purple and blue, a glowing accretion
 *    disk brighter on its approaching side, the disk's far side bent over the shadow, a thin photon ring);
 * 2. the planets racing past one by one, Mercury to Pluto (NASA maps for Earth, Mars, Jupiter, Saturn, Neptune and
 *    Pluto; Mercury, Venus and Uranus painted here from their real colours), under NASA's real star map, with
 *    sunlight, atmospheres, Saturn's and Uranus's rings and stars streaking with speed;
 * 3. a dive into Earth that ends in the big bang: a burst of light and particles.
 * Times are in milliseconds on the film's clock (see grand-intro.tsx).
 */
import type * as ThreeNS from "three";

type Three = typeof ThreeNS;
export const CT = { planets: 4000, gap: 800, dive: 11200, bang: 12100, gone: 13600 };
export const PLANETS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] as const;

const BH_FRAG = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform float uZoom; uniform float uFade;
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
  float c = cos(.12), s = sin(.12);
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

const ATMO_VERT = /* glsl */ `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const ATMO_FRAG = /* glsl */ `uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - max(dot(vN, vV), 0.), uPower); gl_FragColor = vec4(uColor * f * 1.6, f); }`;

const STREAK_VERT = /* glsl */ `attribute float aEnd; uniform float uStretch; void main(){ vec3 p = position; p.z += aEnd * uStretch; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const STREAK_FRAG = /* glsl */ `uniform float uAlpha; void main(){ gl_FragColor = vec4(.8,.88,1., uAlpha); }`;

const BANG_VERT = /* glsl */ `attribute vec3 aDir; attribute float aSpeed; attribute vec3 aColor; uniform float uT; varying vec3 vC; varying float vA;
void main(){ float d = uT * aSpeed; vec3 p = aDir * d; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = (2.5 + 6.*(1.-uT)) * (300. / -mv.z); vC = aColor; vA = 1. - uT; }`;
const BANG_FRAG = /* glsl */ `varying vec3 vC; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float a = smoothstep(.5, .0, length(c)); gl_FragColor = vec4(vC * a * vA * 1.4, a * vA); }`;

/** Planet surfaces with no NASA map in the app, painted from their real colours. */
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
  } else if (kind === "uranus") {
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
  } else {
    // Mercury (grey-brown, cratered) and Pluto (cream and rust, with its bright heart).
    const pluto = kind === "pluto";
    g.fillStyle = pluto ? "#c7a98a" : "#8f8a84";
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = pluto ? `rgba(${120 + rnd() * 80},${70 + rnd() * 50},${40 + rnd() * 40},${0.05 + rnd() * 0.08})` : `rgba(${90 + rnd() * 70},${88 + rnd() * 60},${82 + rnd() * 55},${0.06 + rnd() * 0.1})`;
      g.beginPath();
      g.arc(rnd() * 1024, rnd() * 512, 2 + rnd() * 26, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < (pluto ? 60 : 420); i++) {
      const x = rnd() * 1024;
      const y = rnd() * 512;
      const r = 2 + rnd() * (pluto ? 10 : 16);
      g.strokeStyle = "rgba(255,255,255,0.18)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "rgba(0,0,0,0.16)";
      g.beginPath();
      g.arc(x + r * 0.15, y + r * 0.15, r * 0.85, 0, Math.PI * 2);
      g.fill();
    }
    if (pluto) {
      g.fillStyle = "rgba(250,240,225,0.85)";
      g.beginPath();
      g.ellipse(560, 300, 120, 95, 0.3, 0, Math.PI * 2);
      g.ellipse(660, 320, 90, 80, -0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(90,40,25,0.45)";
      g.fillRect(0, 380, 1024, 60);
    }
  }
  return c;
}

function ringTexture(T: Three, kind: "saturn" | "uranus") {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 8;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 1024; x++) {
    const t = x / 1024;
    let a: number;
    let col: string;
    if (kind === "saturn") {
      const gap = t > 0.62 && t < 0.67 ? 0.05 : 1; // the Cassini Division
      a = (0.35 + 0.55 * Math.abs(Math.sin(t * 60 + Math.sin(t * 9) * 2))) * gap * (t < 0.08 ? t / 0.08 : 1);
      col = `rgba(${215 + t * 25},${190 + t * 20},${150 + t * 10},${a})`;
    } else {
      a = Math.exp(-((t - 0.6) ** 2) / 0.0008) * 0.6 + Math.exp(-((t - 0.85) ** 2) / 0.0004) * 0.4;
      col = `rgba(190,230,240,${a})`;
    }
    g.fillStyle = col;
    g.fillRect(x, 0, 1, 8);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export async function makeCosmos(canvas: HTMLCanvasElement) {
  const T = await import("three");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const size = () => renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  size();

  // 1. The black hole.
  const bhScene = new T.Scene();
  const bhCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bhMat = new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: BH_FRAG, uniforms: { uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uZoom: { value: 0.8 }, uFade: { value: 0 } }, depthTest: false });
  bhScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), bhMat));

  // 2. The planets.
  const scene = new T.Scene();
  const spaceColor = new T.Color("#030312");
  scene.background = spaceColor;
  scene.fog = new T.FogExp2(spaceColor, 0.045);
  const cam = new T.PerspectiveCamera(52, 1, 0.05, 400);
  scene.add(new T.AmbientLight("#8090ff", 0.12));
  const sun = new T.DirectionalLight("#fff6e8", 3.2);
  sun.position.set(-6, 3, 4);
  scene.add(sun);

  const loader = new T.TextureLoader();
  const skyTex = loader.load("/worlds/space/maps/stars.webp");
  skyTex.colorSpace = T.SRGBColorSpace;
  const skyDome = new T.Mesh(new T.SphereGeometry(300, 64, 32), new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, fog: false, color: new T.Color("#c9c2ff"), depthWrite: false }));
  scene.add(skyDome);
  // A distant sun with a soft glare and an anamorphic streak, like a camera lens catching it.
  const glare = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(255,250,235,1)");
    r.addColorStop(0.12, "rgba(255,230,190,0.55)");
    r.addColorStop(1, "rgba(120,140,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  })();
  const sunGlow = new T.Sprite(new T.SpriteMaterial({ map: glare, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  sunGlow.scale.set(26, 26, 1);
  const streak = new T.Sprite(new T.SpriteMaterial({ map: glare, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.55, color: new T.Color("#9fc4ff") }));
  streak.scale.set(110, 1.6, 1);
  scene.add(sunGlow, streak);
  const nasa = (name: string) => {
    const t = loader.load(`/worlds/space/maps/${name}.webp`);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const painted = (name: string) => {
    const t = new T.CanvasTexture(paint(name));
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const SPECS: Record<string, { r: number; map: () => ThreeNS.Texture; atmo?: string; ring?: "saturn" | "uranus" }> = {
    Mercury: { r: 0.9, map: () => painted("mercury") },
    Venus: { r: 1.35, map: () => painted("venus"), atmo: "#ffd9a0" },
    Earth: { r: 1.45, map: () => nasa("earth"), atmo: "#5fb0ff" },
    Mars: { r: 1.05, map: () => nasa("mars"), atmo: "#ff9a6a" },
    Jupiter: { r: 2.6, map: () => nasa("jupiter") },
    Saturn: { r: 2.2, map: () => nasa("saturn"), ring: "saturn" },
    Uranus: { r: 1.7, map: () => painted("uranus"), atmo: "#9ff0ff", ring: "uranus" },
    Neptune: { r: 1.65, map: () => nasa("neptune"), atmo: "#5a7cff" },
    Pluto: { r: 0.75, map: () => nasa("pluto") },
  };
  const sphere = new T.SphereGeometry(1, 96, 64);
  const D = 16; // distance between planets along the path
  const group = new T.Group();
  scene.add(group);
  const spinners: ThreeNS.Mesh[] = [];
  PLANETS.forEach((name, i) => {
    const spec = SPECS[name];
    const g = new T.Group();
    const m = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: spec.map(), roughness: 0.92, metalness: 0 }));
    m.scale.setScalar(spec.r * 1.5);
    m.rotation.z = name === "Uranus" ? 1.7 : 0.4;
    g.add(m);
    spinners.push(m);
    if (spec.atmo) {
      const a = new T.Mesh(sphere, new T.ShaderMaterial({ vertexShader: ATMO_VERT, fragmentShader: ATMO_FRAG, uniforms: { uColor: { value: new T.Color(spec.atmo) }, uPower: { value: 3.2 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      a.scale.setScalar(spec.r * 1.5 * 1.06);
      g.add(a);
    }
    if (spec.ring) {
      const inner = spec.r * 1.5 * (spec.ring === "saturn" ? 1.25 : 1.5);
      const outer = spec.r * 1.5 * (spec.ring === "saturn" ? 2.35 : 2.0);
      const geo = new T.RingGeometry(inner, outer, 160, 1);
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let k = 0; k < pos.count; k++) {
        const len = Math.hypot(pos.getX(k), pos.getY(k));
        uv.setXY(k, (len - inner) / (outer - inner), 0.5);
      }
      const ring = new T.Mesh(geo, new T.MeshBasicMaterial({ map: ringTexture(T, spec.ring), transparent: true, side: T.DoubleSide, depthWrite: false }));
      ring.rotation.x = spec.ring === "saturn" ? -1.2 : -0.2;
      ring.rotation.y = spec.ring === "saturn" ? 0.3 : 1.4;
      g.add(ring);
    }
    g.position.set((i % 2 ? 1 : -1) * (1.6 + spec.r * 1.6), (i % 3 - 1) * 0.5, -(i + 1) * D);
    group.add(g);
  });
  // The Earth we dive into at the end.
  const bigEarth = new T.Group();
  const be = new T.Mesh(sphere, new T.MeshStandardMaterial({ map: nasa("earth"), roughness: 0.9, fog: false }));
  be.scale.setScalar(5);
  bigEarth.add(be);
  const beA = new T.Mesh(sphere, new T.ShaderMaterial({ vertexShader: ATMO_VERT, fragmentShader: ATMO_FRAG, uniforms: { uColor: { value: new T.Color("#5fb0ff") }, uPower: { value: 2.6 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  beA.scale.setScalar(5.35);
  bigEarth.add(beA);
  scene.add(bigEarth);
  const pathEnd = -(PLANETS.length + 1) * D;
  bigEarth.position.set(0, 0, pathEnd - 30);

  // Stars, and the same stars stretched into streaks when the camera races.
  const N = 2600;
  const starPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = 6 + Math.random() * 60;
    starPos.set([Math.cos(a) * rr, Math.sin(a) * rr, 20 - Math.random() * 260], i * 3);
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute("position", new T.BufferAttribute(starPos, 3));
  scene.add(new T.Points(sg, new T.PointsMaterial({ color: "#dfe8ff", size: 0.12, sizeAttenuation: true, transparent: true, opacity: 0.9, fog: false })));
  const lp = new Float32Array(N * 6);
  const le = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    lp.set([starPos[i * 3], starPos[i * 3 + 1], starPos[i * 3 + 2], starPos[i * 3], starPos[i * 3 + 1], starPos[i * 3 + 2]], i * 6);
    le[i * 2 + 1] = 1;
  }
  const lg = new T.BufferGeometry();
  lg.setAttribute("position", new T.BufferAttribute(lp, 3));
  lg.setAttribute("aEnd", new T.BufferAttribute(le, 1));
  const streakMat = new T.ShaderMaterial({ vertexShader: STREAK_VERT, fragmentShader: STREAK_FRAG, uniforms: { uStretch: { value: 0 }, uAlpha: { value: 0 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  scene.add(new T.LineSegments(lg, streakMat));

  // 3. The big bang: light and particles bursting out of the point where Earth was.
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
    bSpeed[i] = 4 + Math.random() ** 2 * 40;
    const c = palette[i % palette.length];
    bCol.set([c.r, c.g, c.b], i * 3);
  }
  const bg = new T.BufferGeometry();
  bg.setAttribute("position", new T.BufferAttribute(new Float32Array(B * 3), 3));
  bg.setAttribute("aDir", new T.BufferAttribute(bDir, 3));
  bg.setAttribute("aSpeed", new T.BufferAttribute(bSpeed, 1));
  bg.setAttribute("aColor", new T.BufferAttribute(bCol, 3));
  const bangMat = new T.ShaderMaterial({ vertexShader: BANG_VERT, fragmentShader: BANG_FRAG, uniforms: { uT: { value: 0 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  const bang = new T.Points(bg, bangMat);
  bang.frustumCulled = false;
  const bangScene = new T.Scene();
  const bangCam = new T.PerspectiveCamera(60, 1, 0.1, 500);
  bangCam.position.set(0, 0, 18);
  bangScene.add(bang);

  const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  const draw = (t: number) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) size();
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    bangCam.aspect = w / h;
    bangCam.updateProjectionMatrix();
    if (t < CT.planets + 600) {
      bhMat.uniforms.uTime.value = t / 1000;
      bhMat.uniforms.uRes.value.set(w, h);
      bhMat.uniforms.uZoom.value = 0.75 + ease(t / CT.planets) * 1.1;
      bhMat.uniforms.uFade.value = Math.min(1, t / 900) * (1 - ease((t - CT.planets + 200) / 800));
      renderer.autoClear = true;
      renderer.render(bhScene, bhCam);
      if (t < CT.planets) return;
    }
    if (t < CT.bang) {
      // Racing past the planets, then accelerating into Earth.
      const fly = (t - CT.planets) / 1000;
      const speed = D / (CT.gap / 1000);
      const zd = -4 - ((CT.dive - CT.planets) / 1000) * speed;
      let z = -4 - fly * speed;
      if (t > CT.dive) {
        const k = (t - CT.dive) / (CT.bang - CT.dive);
        z = zd + (bigEarth.position.z + 5.6 - zd) * k * k * k;
      }
      cam.position.set(Math.sin(t * 0.0006) * 0.5, Math.cos(t * 0.0005) * 0.3, z);
      // Track the planet we are passing: the camera eases toward it, then on to the next.
      const idx = Math.min(PLANETS.length - 1, Math.max(0, Math.floor((t - CT.planets + 200) / CT.gap)));
      const target = group.children[idx].position;
      const near = t < CT.dive ? Math.max(0, 1 - Math.abs(target.z - z) / 22) : 0;
      cam.lookAt(cam.position.x * 0.5 + target.x * 0.45 * near, cam.position.y * 0.5 + target.y * 0.3 * near, z - 10);
      cam.rotateZ(Math.sin(t * 0.0004) * 0.05 + (target.x > 0 ? -1 : 1) * 0.05 * near);
      skyDome.position.copy(cam.position);
      sunGlow.position.set(cam.position.x - 70, cam.position.y + 26, z - 160);
      streak.position.copy(sunGlow.position);
      for (const m of spinners) m.rotation.y = t * 0.00025;
      be.rotation.y = t * 0.0002;
      const v = t > CT.dive ? 2.4 : 1;
      streakMat.uniforms.uStretch.value = 1.2 * v + 0.6;
      streakMat.uniforms.uAlpha.value = 0.35 * Math.min(1, (t - CT.planets) / 600);
      // While the black hole fades, the planets' sky is drawn over it (no background), so the two cross-fade.
      const blend = t < CT.planets + 600;
      scene.background = blend ? null : spaceColor;
      renderer.autoClear = !blend;
      if (blend) renderer.clearDepth();
      renderer.render(scene, cam);
      return;
    }
    // The big bang.
    const k = Math.min(1, (t - CT.bang) / (CT.gone - CT.bang));
    bangMat.uniforms.uT.value = k;
    bang.rotation.z = k * 0.6;
    renderer.autoClear = true;
    renderer.setClearColor("#000000");
    renderer.render(bangScene, bangCam);
  };
  /** The planet whose name to show now, or null. */
  const current = (t: number) => {
    if (t < CT.planets || t > CT.dive) return null;
    const i = Math.floor((t - CT.planets) / CT.gap);
    return PLANETS[Math.min(PLANETS.length - 1, Math.max(0, i))];
  };
  const dispose = () => {
    renderer.dispose();
    sphere.dispose();
  };
  return { draw, current, dispose, resize: size };
}

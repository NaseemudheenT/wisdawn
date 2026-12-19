import * as THREE from "three";

/** Seeded random numbers, so a scene looks the same on every visit (and render stays pure). */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Smooth 3D value noise and fractal noise for terrain, coral and rock shapes. */
function hash(x: number, y: number, z: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = (t: number) => t * t * (3 - 2 * t);
export function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = fade(x - xi);
  const yf = fade(y - yi);
  const zf = fade(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}
export function fbm(x: number, y: number, z: number, octaves = 4) {
  let a = 0.5;
  let f = 1;
  let v = 0;
  for (let i = 0; i < octaves; i++) {
    v += a * (noise3(x * f, y * f, z * f) * 2 - 1);
    f *= 2.03;
    a *= 0.5;
  }
  return v;
}

/** Displace every vertex of a geometry along its normal by a noise field. */
export function displace(geo: THREE.BufferGeometry, amount: number, scale: number, seed = 0) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  geo.computeVertexNormals();
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const d = fbm(x * scale + seed, y * scale, z * scale) * amount;
    pos.setXYZ(i, x + nor.getX(i) * d, y + nor.getY(i) * d, z + nor.getZ(i) * d);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Paint a whole geometry one colour (for merging parts that each keep their colour). */
export function tint(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation) {
  const c = new THREE.Color(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return geo;
}

/** A shared clock uniform for shaders. */
export const timeUniform = { value: 0 };

/**
 * Light patterns of sunlight focused by waves (caustics), added to a standard material near the surface.
 * Strength fades with depth; `strength` is a shared uniform so quality modes can turn it down.
 */
export function withCaustics(mat: THREE.MeshStandardMaterial, strength: { value: number }) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = timeUniform;
    sh.uniforms.uCaustic = strength;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vWPos;
uniform float uTime;
uniform float uCaustic;
float wisCaustic(vec2 p, float t) {
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 1.0);
}`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
float wisFade = smoothstep(-34.0, -1.0, vWPos.y);
totalEmissiveRadiance += vec3(0.55, 0.85, 1.0) * wisCaustic(mod(vWPos.xz * 0.45, 6.2831853) , uTime * 0.6) * uCaustic * wisFade * 0.22;`,
      );
  };
  mat.needsUpdate = true;
  return mat;
}

/**
 * Make an instanced fish material wag its tail (the tail is towards -z), each fish with its own rhythm.
 */
export function withTailWag(mat: THREE.Material, speed = 9, amount = 0.12) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = timeUniform;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
#ifdef USE_INSTANCING
float wisPh = instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 1.7;
#else
float wisPh = 0.0;
#endif
float wisTail = smoothstep(0.15, -0.7, position.z);
transformed.x += sin(uTime * ${speed.toFixed(1)} + wisPh + position.z * 3.0) * ${amount.toFixed(3)} * wisTail;`,
    );
  };
  mat.needsUpdate = true;
  return mat;
}

/** Make an instanced seaweed material sway, more at the top. */
export function withSway(mat: THREE.Material, height: number) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = timeUniform;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
#ifdef USE_INSTANCING
float wisPh = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 1.3;
#else
float wisPh = 0.0;
#endif
float wisK = clamp(position.y / ${height.toFixed(1)}, 0.0, 1.0);
transformed.x += sin(uTime * 0.9 + wisPh + position.y * 0.35) * 0.55 * wisK * wisK;
transformed.z += cos(uTime * 0.7 + wisPh * 1.3 + position.y * 0.25) * 0.35 * wisK * wisK;`,
    );
  };
  mat.needsUpdate = true;
  return mat;
}

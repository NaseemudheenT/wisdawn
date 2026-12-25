"use client";

import { useEffect, useRef } from "react";

/**
 * The river as real water: a small WebGL shader draws the surface in perspective with long swells,
 * crossing waves and fine wind ripples that get finer towards the far bank. Wave faces that tilt
 * towards you mirror the bright sky, their backs mirror the darker bank, and a glitter path shines
 * under the sun or the full moon. It renders at low resolution, about 30 frames a second, and stops
 * when the tab is hidden or when Calm motion is on (then it draws one still frame). Without WebGL
 * the CSS river underneath stays visible.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform vec3 uFar;uniform vec3 uNear;uniform vec3 uSky;uniform vec3 uGlint;
uniform float uLightX;uniform float uGlintK;uniform float uWind;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
// The river surface: long swells running across, smaller crossing waves and fine wind ripples.
float hgt(vec2 p,float t,float detail){
 float v=sin(dot(p,vec2(.85,.3))*1.1+t*.8)*.3;
 v+=sin(dot(p,vec2(-.6,.55))*1.6+t*1.05)*.18;
 v+=sin(dot(p,vec2(.25,.97))*2.6+t*1.4)*.1;
 v+=(noise(p*vec2(1.9,1.)+vec2(t*.28,t*.1))-.5)*.42;
 v+=detail*(noise(p*vec2(4.2,2.1)-vec2(t*.45,0.))-.5)*.24;
 v+=detail*detail*(noise(p*vec2(9.,4.5)+vec2(t*.7,t*.25))-.5)*.12;
 return v*uWind;}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;
 float y=1.-uv.y;
 // Perspective: far water near the bank (top), close water at the bottom.
 float z=1./(y*1.5+.12);
 float detail=1.-smoothstep(2.,7.,z)*.8;
 vec2 p=vec2((uv.x-.5)*(uRes.x/uRes.y)*.22*z,z*2.2);
 float t=uTime;float e=.035;
 float h0=hgt(p,t,detail);
 vec2 g=vec2(hgt(p+vec2(e,0.),t,detail)-h0,hgt(p+vec2(0.,e),t,detail)-h0)/e;
 // Faces that tilt towards us mirror the bright sky above; backs of waves mirror the darker bank.
 float tilt=clamp(.5-g.y*.42+g.x*.08,0.,1.);
 vec3 refl=mix(mix(uNear,uFar,.35)*.88,uSky*1.08,smoothstep(.18,.82,tilt));
 float fres=mix(.9,.42,smoothstep(0.,1.,y));
 vec3 body=mix(uFar,uNear,smoothstep(0.,1.,y));
 vec3 col=mix(body,refl,fres);
 // Fine dark ripple lines and light caps make the surface read as moving water.
 col*=.9+.16*clamp(h0*1.4,-1.,1.);
 // The glitter path under the sun or moon.
 vec2 n=normalize(vec2(-g.x*.3,1.));
 float dx=uv.x+g.x*.04*(.3+y)-uLightX;
 float w=mix(.02,.14,y);
 float path=exp(-dx*dx/(w*w));
 float spark=pow(clamp(.55+g.x*.3-g.y*.24,0.,1.),8.);
 col+=uGlint*path*(spark*2.2+.07)*uGlintK;
 // Haze where the river meets the far bank.
 col=mix(col,uSky,(1.-smoothstep(0.,.08,y))*.35);
 gl_FragColor=vec4(col,1.);}
`;

const SKY: Record<string, string> = { morning: "#f4cfae", day: "#b9d8ff", evening: "#ff9f6e", night: "#1d2b70" };
const GLINT: Record<string, number> = { morning: 0.85, day: 0.9, evening: 1.15, night: 0.7 };

function rgbOf(value: string, probe: HTMLElement): [number, number, number] {
  probe.style.color = value;
  const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "0", "0"];
  return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
}

export function WaterCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = { res: u("uRes"), time: u("uTime"), far: u("uFar"), near: u("uNear"), sky: u("uSky"), glint: u("uGlint"), lx: u("uLightX"), gk: u("uGlintK"), wind: u("uWind") };
    canvas.parentElement?.setAttribute("data-gl", "");

    const root = document.documentElement;
    const probe = document.createElement("span");
    probe.style.display = "none";
    document.body.appendChild(probe);
    let still = false;
    const readColours = () => {
      const cs = getComputedStyle(root);
      const phase = root.dataset.phase ?? "day";
      const wx = root.dataset.weather ?? "clear";
      gl.uniform3fv(U.far, rgbOf(cs.getPropertyValue("--w-water-1").trim() || "#a9c6ee", probe));
      gl.uniform3fv(U.near, rgbOf(cs.getPropertyValue("--w-water-2").trim() || "#5f82c0", probe));
      gl.uniform3fv(U.sky, rgbOf(SKY[phase] ?? SKY.day, probe));
      gl.uniform3fv(U.glint, phase === "night" ? [0.86, 0.9, 1] : phase === "evening" ? [1, 0.74, 0.45] : [1, 0.97, 0.88]);
      const lx = parseFloat(cs.getPropertyValue(phase === "night" ? "--moon-x" : "--sun-x")) || 70;
      gl.uniform1f(U.lx, lx / 100);
      const dull = wx === "rain" || wx === "storm" || wx === "fog" || wx === "cloudy" || wx === "snow";
      gl.uniform1f(U.gk, (GLINT[phase] ?? 0.9) * (dull ? 0.18 : 1));
      gl.uniform1f(U.wind, wx === "storm" ? 1.5 : wx === "rain" ? 1.2 : Math.min(1.25, Math.max(0.75, parseFloat(cs.getPropertyValue("--wind")) || 1)));
      still = root.classList.contains("calm-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    };
    const size = () => {
      const scale = Math.min(1, window.devicePixelRatio || 1) * 0.6;
      const w = Math.max(2, Math.round(canvas.clientWidth * scale));
      const h = Math.max(2, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(U.res, w, h);
    };
    let frame = 0;
    let last = 0;
    const start = performance.now();
    const draw = (now: number) => {
      gl.uniform1f(U.time, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || still) return;
      if (now - last < (root.classList.contains("smooth") ? 50 : 33)) return;
      last = now;
      draw(now);
    };
    readColours();
    size();
    draw(performance.now() + 4000);
    frame = requestAnimationFrame(loop);
    const mo = new MutationObserver(() => {
      readColours();
      draw(performance.now());
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-phase", "data-weather", "class", "style"] });
    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      ro.disconnect();
      probe.remove();
      canvas.parentElement?.removeAttribute("data-gl");
      // Keep the context (not force-lost), so a remount of the same canvas can draw again.
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, []);
  return <canvas ref={ref} className="water-gl absolute inset-0 size-full" aria-hidden />;
}

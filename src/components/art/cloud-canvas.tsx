"use client";

import { useEffect, useRef } from "react";

/**
 * Clouds as they look in a photograph of a real sky, drawn by a small WebGL shader.
 *
 * - Shape: billowy masses from domain-warped fractal noise that slowly change as they drift
 *   with the wind; smaller, flatter and paler towards the horizon (perspective and haze).
 * - Light: each point looks a little way towards the sun (or the moon at night). Cloud in
 *   that direction shades it (Beer's law), so faces towards the light are bright, the far
 *   sides and bases are blue-grey, and thin edges near the sun glow silver.
 * - Colour follows the time of day (white by day, gold and rose at sunrise and sunset,
 *   moonlit blue-grey at night) and the weather (more, greyer cloud on cloudy, rainy and
 *   stormy days). A faint layer of high, thin cirrus streaks sits above.
 *
 * It sits behind the city and in front of the sun, moon and stars, so clouds pass over them.
 * It renders at reduced resolution, about 25 frames a second, stops when the tab is hidden and
 * draws one still frame with Calm motion. Without WebGL the CSS clouds underneath stay.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uTime;uniform vec2 uLight;uniform float uHorizon;
uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;
uniform float uCut;uniform float uSoft;uniform float uAlpha;uniform float uWind;uniform float uCirrus;uniform float uGlow;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
const mat2 R=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p=R*p+vec2(1.7,9.2);a*=.5;}return v;}
float fbm4(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=R*p+vec2(1.7,9.2);a*=.5;}return v;}
float fbm3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*noise(p);p=R*p+vec2(8.3,2.8);a*=.5;}return v;}
// Billows: folded noise gives the cauliflower texture of cumulus tops.
float billow(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*abs(noise(p)*2.-1.);p=R*p+vec2(3.1,7.7);a*=.5;}return v;}
vec2 warp(vec2 p,float t){return vec2(fbm3(p*.55+vec2(0.,t*.012)),fbm3(p*.55+vec2(5.2,1.3)-vec2(t*.009,0.)));}
float dens(vec2 p,vec2 w){
 float n=fbm(p+w*1.35);
 n-=(1.-billow(p*2.6+w))*.13;
 return smoothstep(uCut,uCut+uSoft,n);
}
// A cheaper look-up for the light samples, with the same warp.
float densL(vec2 p,vec2 w){return smoothstep(uCut,uCut+uSoft,fbm4(p+w*1.35)-.03);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;
 float asp=uRes.x/uRes.y;
 float h=uv.y-uHorizon;
 if(h<=0.){gl_FragColor=vec4(0.);return;}
 float t=uTime;
 // A sky plane seen in perspective: far away near the horizon, overhead at the top.
 float z=1./(h*1.9+.16);
 vec2 p=vec2((uv.x-.5)*asp*z*.85,z*1.7);
 p+=vec2(t*.011*uWind,0.);
 vec2 w=warp(p,t);
 float d=dens(p,w);
 // Light from the sun or moon: look a little way towards it through the cloud.
 vec2 ls=(uLight-uv)*vec2(asp,1.);
 float ld=length(ls);
 vec2 L=ls/max(ld,1e-3);
 vec2 Lp=vec2(L.x,-L.y)*z*.12;
 float a1=densL(p+Lp*.5,w);
 float a2=densL(p+Lp*1.4,w);
 float lit=exp(-(a1*1.3+a2*1.)*1.55);
 // Bases are darker than tops: the lower edge of each mass faces away from the sky.
 float base=densL(p+vec2(0.,z*.05),w);
 lit*=1.-base*.18;
 vec3 col=mix(uShade,uLit,lit);
 // Thin edges near the light glow silver (forward scattering).
 float near=exp(-ld*2.6)*uGlow;
 col+=uLit*near*d*(1.-d)*3.2;
 // Haze: far cloud takes on the colour of the sky at the horizon and softens.
 float far=1.-smoothstep(0.,.32,h);
 col=mix(col,uHaze,far*.6);
 float alpha=d*uAlpha*smoothstep(0.,.07,h)*(1.-far*.35);
 // High, thin cirrus streaks.
 if(uCirrus>0.){
  vec2 q=vec2(uv.x*asp*1.4+t*.004*uWind,uv.y*7.);
  float c=fbm3(q*vec2(1.,.9)+vec2(fbm3(q*.5)*1.4,0.));
  c=smoothstep(.55,.85,c)*smoothstep(.35,.75,uv.y)*uCirrus;
  vec3 cc=mix(uHaze,uLit,.7);
  float ca=c*(1.-alpha);
  col=(col*alpha+cc*ca)/max(alpha+ca,1e-3);
  alpha+=ca;
 }
 gl_FragColor=vec4(col*alpha,alpha);
}`;

type Look = {
  lit: number[];
  shade: number[];
  haze: number[];
  alpha: number;
  glow: number;
};

/** Cloud colours through the day: [lit side, shaded side, horizon haze]. */
const LOOK: Record<string, Look> = {
  morning: {
    lit: [1, 0.93, 0.86],
    shade: [0.62, 0.62, 0.74],
    haze: [0.96, 0.86, 0.82],
    alpha: 0.92,
    glow: 1,
  },
  day: {
    lit: [1, 1, 1],
    shade: [0.68, 0.74, 0.85],
    haze: [0.82, 0.88, 0.96],
    alpha: 0.95,
    glow: 0.8,
  },
  evening: {
    lit: [1, 0.76, 0.55],
    shade: [0.43, 0.33, 0.47],
    haze: [0.96, 0.64, 0.55],
    alpha: 0.92,
    glow: 1.2,
  },
  night: {
    lit: [0.6, 0.66, 0.84],
    shade: [0.09, 0.11, 0.22],
    haze: [0.17, 0.2, 0.36],
    alpha: 0.72,
    glow: 0.9,
  },
};

/** How much cloud the weather brings, and how grey it is. */
const WEATHER: Record<
  string,
  { cut: number; soft: number; grey: number; dark: number; cirrus: number }
> = {
  clear: { cut: 0.58, soft: 0.15, grey: 0, dark: 0, cirrus: 0.45 },
  cloudy: { cut: 0.44, soft: 0.2, grey: 0.35, dark: 0.12, cirrus: 0.15 },
  rain: { cut: 0.38, soft: 0.28, grey: 0.6, dark: 0.32, cirrus: 0 },
  snow: { cut: 0.4, soft: 0.3, grey: 0.45, dark: 0.08, cirrus: 0 },
  fog: { cut: 0.36, soft: 0.42, grey: 0.5, dark: 0.1, cirrus: 0 },
  storm: { cut: 0.32, soft: 0.24, grey: 0.75, dark: 0.55, cirrus: 0 },
};

const mix3 = (a: number[], b: number[], k: number) =>
  a.map((v, i) => v + (b[i] - v) * k);

export function CloudCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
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
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = {
      res: u("uRes"),
      time: u("uTime"),
      light: u("uLight"),
      horizon: u("uHorizon"),
      lit: u("uLit"),
      shade: u("uShade"),
      haze: u("uHaze"),
      cut: u("uCut"),
      soft: u("uSoft"),
      alpha: u("uAlpha"),
      wind: u("uWind"),
      cirrus: u("uCirrus"),
      glow: u("uGlow"),
    };
    const sky = canvas.closest(".sky");
    sky?.setAttribute("data-gl-clouds", "");

    const root = document.documentElement;
    let still = false;
    const read = () => {
      const cs = getComputedStyle(root);
      const phase = root.dataset.phase ?? "day";
      const wx = WEATHER[root.dataset.weather ?? "clear"] ?? WEATHER.clear;
      const look = LOOK[phase] ?? LOOK.day;
      const grey = [0.78, 0.8, 0.84].map(
        (v) => v * (phase === "night" ? 0.35 : 1),
      );
      const lit = mix3(look.lit, grey, wx.grey);
      const shade = mix3(
        look.shade,
        look.shade.map((v) => v * 0.55),
        wx.dark,
      );
      gl.uniform3fv(U.lit, lit);
      gl.uniform3fv(U.shade, shade);
      gl.uniform3fv(U.haze, mix3(look.haze, grey, wx.grey * 0.6));
      gl.uniform1f(U.cut, wx.cut);
      gl.uniform1f(U.soft, wx.soft);
      gl.uniform1f(U.alpha, look.alpha);
      gl.uniform1f(U.cirrus, phase === "night" ? wx.cirrus * 0.4 : wx.cirrus);
      gl.uniform1f(U.glow, look.glow * (1 - wx.grey));
      const night = phase === "night";
      const x =
        parseFloat(cs.getPropertyValue(night ? "--moon-x" : "--sun-x")) || 70;
      const y =
        parseFloat(cs.getPropertyValue(night ? "--moon-y" : "--sun-y")) || 18;
      gl.uniform2f(U.light, x / 100, 1 - y / 100);
      gl.uniform1f(
        U.wind,
        Math.min(
          1.8,
          Math.max(0.6, parseFloat(cs.getPropertyValue("--wind")) || 1),
        ),
      );
      still =
        root.classList.contains("calm-motion") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    };
    const size = () => {
      const small = window.innerWidth < 700;
      const scale =
        Math.min(1, window.devicePixelRatio || 1) * (small ? 0.42 : 0.5);
      const w = Math.max(2, Math.round(canvas.clientWidth * scale));
      const h = Math.max(2, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(U.res, w, h);
      // The horizon sits where the city meets the sky.
      const city = document
        .querySelector(".world-city")
        ?.getBoundingClientRect();
      const top = city
        ? city.top + city.height * 0.55
        : window.innerHeight * 0.7;
      gl.uniform1f(
        U.horizon,
        Math.min(0.5, Math.max(0.12, 1 - top / window.innerHeight)),
      );
    };
    let frame = 0;
    let last = 0;
    // A day-long clock, so the sky is a little different each time but never jumps.
    const offset = (Date.now() / 1000) % 86400;
    const draw = (now: number) => {
      gl.uniform1f(U.time, offset + now / 1000);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || still) return;
      if (now - last < 40) return;
      last = now;
      draw(now);
    };
    read();
    size();
    draw(performance.now());
    frame = requestAnimationFrame(loop);
    const mo = new MutationObserver(() => {
      read();
      draw(performance.now());
    });
    mo.observe(root, {
      attributes: true,
      attributeFilter: ["data-phase", "data-weather", "class", "style"],
    });
    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      ro.disconnect();
      sky?.removeAttribute("data-gl-clouds");
      // The context is kept (not force-lost), so a remount of the same canvas can draw again.
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      className="cloud-gl absolute inset-0 size-full"
      aria-hidden
    />
  );
}

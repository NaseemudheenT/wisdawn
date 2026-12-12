"use client";

import { useEffect, useRef } from "react";

/**
 * Clouds as they look in a photograph of a fair-weather sky, drawn by a small WebGL shader.
 *
 * - Shape: decks of cumulus seen from the side, from small hazy heaps on the horizon to large ones
 *   higher up. Each cloud has a flat base and a heaped top built from round billows on billows, with
 *   soft, fluffy edges that slowly change as it drifts with the wind.
 * - Light: tops are bright and bases shaded; the side facing the sun (or moon) is brighter, each
 *   billow catches the light, and thin edges near the light glow silver.
 * - Colour follows the time of day (white by day, gold and rose at sunrise and sunset, moonlit
 *   blue-grey at night) and the weather (more, greyer cloud on cloudy, rainy and stormy days).
 *   A faint layer of high, thin cirrus sits behind.
 *
 * It sits behind the city and in front of the sun, moon and stars, so clouds pass over them.
 * Clouds move slowly, so it draws about 10 frames a second at reduced resolution, stops when the
 * tab is hidden and draws one still frame with Calm motion. Without WebGL the CSS clouds stay.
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
float fbm3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*noise(p);p=R*p+vec2(8.3,2.8);a*=.5;}return v;}
float fbm4(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=R*p+vec2(1.7,9.2);a*=.5;}return v;}
// Round puffs along a line: the domes that make the outline of a cumulus.
float puffs(float x,float k,float s){
 float xi=x*k;float i=floor(xi);float best=0.;
 for(int j=-1;j<=1;j++){
  float c=i+float(j);
  float cx=c+.5+(hash(vec2(c,s))-.5)*.5;
  float r=.5+.5*hash(vec2(c,s+1.7));
  float dx=xi-cx;
  best=max(best,sqrt(max(0.,r*r-dx*dx)));
 }
 return best/k;
}
// The outline of one deck of cloud: how high the heap stands at x (0 where there is no cloud).
float heap(float x,float s,float cover){
 float m=fbm3(vec2(x*.22,s*3.1));
 float mass=smoothstep(cover,cover+.2,m);
 if(mass<=0.)return 0.;
 // Rounded ends, a gently heaped body, then billows on billows.
 float env=sqrt(mass);
 float dome=fbm3(vec2(x*.5,s+7.));
 float body=.12+.4*smoothstep(.3,.8,dome);
 return env*(body+puffs(x,.7,s)*.95+puffs(x,1.7,s+4.)*.5+puffs(x,3.9,s+8.)*.24);
}
// One deck of cumulus seen from the side: flat, shaded bases and rounded, sunlit tops.
// Returns colour (rgb) and coverage (a), premultiplied.
vec4 deck(vec2 uv,float asp,float base,float size,float speed,float s,float cover,float haze){
 float x=uv.x*asp/size+uTime*speed*uWind*.012+s*17.;
 float lift=(noise(vec2(x*.045,s+9.))-.5)*1.6;
 float y=(uv.y-base)/size-lift;
 if(y<-.5||y>5.2)return vec4(0.);
 float hp=heap(x,s,cover);
 float top=hp/(1.+hp*.22);
 if(top<.01)return vec4(0.);
 float bot=(noise(vec2(x*.7,s+2.))-.5)*.1;
 float f=min(top-y,(y-bot)*1.6);
 // Soft, fluffy edges, strongest on the heaped tops.
 vec2 q=vec2(x*2.4,y*2.6)+vec2(uTime*.006,s);
 float fl=fbm4(q+fbm3(q*.6)*.8)-.5;
 f+=fl*.2*smoothstep(-.1,.4,y);
 float d=smoothstep(0.,.05+uSoft*.2,f)*smoothstep(-.1,.22,y-bot)*smoothstep(.04,.4,top);
 if(d<.003)return vec4(0.);
 // Light: tops bright, bases in shadow; the side facing the sun is brighter.
 float h=clamp(y/max(top,.08),0.,1.);
 float e=.12;
 float dt=(heap(x+e,s,cover)-heap(x-e,s,cover))/(2.*e);
 vec2 n=normalize(vec2(-dt*.6,1.));
 vec2 toL=(uLight-uv)*vec2(asp,1.);
 float dist=length(toL);
 vec2 L=toL/max(dist,1e-3);
 float diff=dot(n,L)*.5+.5;
 // Lobes: each billow catches the light on top and shades underneath.
 vec2 q2=vec2(x*3.1,y*3.4)+vec2(uTime*.004,s*2.);
 float lobe=fbm3(q2)-fbm3(q2-vec2(L.x,-L.y)*.35);
 float amt=mix(.42,1.,smoothstep(.0,.75,h));
 amt*=.84+.3*diff;
 amt+=lobe*.9*smoothstep(.1,.6,h);
 amt+=fl*.2*h;
 // Thin edges near the light glow silver.
 float rim=(1.-smoothstep(0.,.3,f))*exp(-dist*2.2)*uGlow;
 vec3 col=mix(uShade,uLit,clamp(amt,0.,1.));
 col+=uLit*rim*.55;
 col=mix(col,uHaze,haze);
 float a=d*uAlpha*(1.-haze*.35);
 return vec4(col*a,a);
}
vec4 over(vec4 front,vec4 back){return front+back*(1.-front.a);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;
 float asp=uRes.x/uRes.y;
 if(uv.y<uHorizon-.01){gl_FragColor=vec4(0.);return;}
 float cover=uCut*.92-.03;
 vec4 acc=vec4(0.);
 // High, thin cirrus streaks behind everything.
 if(uCirrus>0.){
  vec2 q=vec2(uv.x*asp*1.4+uTime*.004*uWind,uv.y*7.);
  float c=fbm3(q*vec2(1.,.9)+vec2(fbm3(q*.5)*1.4,0.));
  c=smoothstep(.55,.85,c)*smoothstep(.45,.8,uv.y)*uCirrus*.7;
  vec3 cc=mix(uHaze,uLit,.7);
  acc=vec4(cc*c,c);
 }
 // Far to near: small hazy heaps on the horizon, larger ones higher up.
 acc=over(deck(uv,asp,uHorizon+.01,.045,.35,1.,cover,.5),acc);
 acc=over(deck(uv,asp,uHorizon+.08,.075,.55,2.,cover+.02,.3),acc);
 acc=over(deck(uv,asp,uHorizon+.2,.11,.8,3.,cover+.04,.12),acc);
 acc=over(deck(uv,asp,uHorizon+.38,.15,1.1,4.,cover+.07,.0),acc);
 // Fade into the city haze just above the horizon.
 acc*=smoothstep(uHorizon-.01,uHorizon+.03,uv.y);
 gl_FragColor=acc;
}
`;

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
    alpha: 0.6,
    glow: 0.9,
  },
};

/** How much cloud the weather brings, and how grey it is. */
const WEATHER: Record<
  string,
  { cut: number; soft: number; grey: number; dark: number; cirrus: number }
> = {
  clear: { cut: 0.58, soft: 0.15, grey: 0, dark: 0, cirrus: 0.45 },
  cloudy: { cut: 0.47, soft: 0.18, grey: 0.18, dark: 0.08, cirrus: 0.15 },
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
      if (now - last < 100) return;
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

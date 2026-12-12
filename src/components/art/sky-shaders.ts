/**
 * Shaders for the Wisdawn sky (see sky-engine.ts). Written for WebGL 1 so they run almost everywhere.
 *
 * Three passes:
 *  1. ATMOSPHERE: the colour of the air itself, from real single scattering of sunlight (Rayleigh for the blue,
 *     Mie for the haze and the glow around the sun). Drawn small, and only when the time of day or weather changes.
 *  2. SCENE: volumetric clouds (ray-marched through a cloud layer that curves with the Earth, lit by the sun or
 *     moon with self-shadowing and soft multiple scattering), high cirrus, and the river: wind waves that mirror the
 *     sky and clouds with a real Fresnel term and a glitter path under the light. Drawn at reduced resolution.
 *  3. FINAL: at full resolution, the sharp things: stars and the Milky Way, the moon, the sun's disc and bloom,
 *     light shafts through gaps in the cloud, a faint lens flare, and dithering so gradients never band.
 *
 * Nothing here is copied from anywhere: the scattering and cloud lighting follow the standard published physics.
 */

export const QUAD_VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define PI 3.14159265
`;

/* The camera: looks level at the horizon (a shifted lens, so the horizon stays straight). uK is the tangent of the
   field of view across the full height, uHz the height of the horizon on screen (0 at the bottom). */
const CAMERA = `uniform float uAsp,uHz,uK;
vec3 dirAt(vec2 uv){return normalize(vec3((uv.x-.5)*uAsp*uK,(uv.y-uHz)*uK,1.));}
vec2 uvOf(vec3 d){return vec2(.5+d.x/d.z/(uAsp*uK),uHz+d.y/d.z/uK);}
`;

export const ATMOSPHERE_FS = `${HEAD}${CAMERA}
uniform vec2 uTex;
uniform vec3 uLight;   // where the light really is (sets its colour through the air)
uniform vec3 uGlow;    // where it is drawn on screen (sets where the glow sits)
uniform float uI,uE,uOvercast,uMieG,uMieK,uSat;
uniform vec3 uTint,uCity;
vec2 rsi(vec3 o,vec3 d,float r){float b=dot(o,d);float c=dot(o,o)-r*r;float q=b*b-c;if(q<0.)return vec2(1e5,-1e5);q=sqrt(q);return vec2(-b-q,-b+q);}
vec3 air(vec3 r){
  const float RP=6371.,RA=6471.;
  vec3 kR=vec3(5.8e-3,13.5e-3,33.1e-3);float kM=uMieK;
  vec3 o=vec3(0.,RP+.02,0.);
  float L=rsi(o,r,RA).y;
  float mu=dot(r,uGlow),g=uMieG,gg=g*g;
  float pR=3./(16.*PI)*(1.+mu*mu);
  float pM=3./(8.*PI)*((1.-gg)*(mu*mu+1.))/(pow(1.+gg-2.*mu*g,1.5)*(2.+gg));
  vec3 kO=vec3(.65e-3,1.881e-3,.085e-3);
  vec3 tR=vec3(0.),tM=vec3(0.);float oR=0.,oM=0.,oO=0.;
  for(int i=0;i<14;i++){
    float s=(float(i)+.5)/14.;
    float t=L*s*s,ds=L*2.*s/14.;
    vec3 p=o+r*t;float h=max(length(p)-RP,0.);
    float dR=exp(-h/8.)*ds,dM=exp(-h/1.2)*ds;
    oR+=dR;oM+=dM;oO+=max(1.-abs(h-25.)/15.,0.)*ds;
    float jl=rsi(p,uLight,RA).y,jR=0.,jM=0.,jO=0.;
    for(int j=0;j<6;j++){
      float u=(float(j)+.5)/6.;
      float jt=jl*u*u,jd=jl*2.*u/6.;
      float jh=length(p+uLight*jt)-RP;
      jR+=exp(-jh/8.)*jd;jM+=exp(-jh/1.2)*jd;jO+=max(1.-abs(jh-25.)/15.,0.)*jd;
    }
    vec3 at=exp(-(kM*(oM+jM)*1.1+kR*(oR+jR)+kO*(oO+jO)*1.6));
    tR+=dR*at;tM+=dM*at;
  }
  return uI*(pR*kR*tR+pM*kM*tM);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uTex;
  float e=max(uv.y-uHz,0.);
  vec3 r=normalize(vec3((uv.x-.5)*uAsp*uK,e*uK+.004,1.));
  vec3 c=air(r)*uTint;
  // City light on the haze near the horizon at night.
  c+=uCity*exp(-e*uK*14.);
  c=1.-exp(-c*uE);
  float l=dot(c,vec3(.3,.59,.11));
  c=max(mix(vec3(l),c,uSat),0.);
  l=dot(c,vec3(.3,.59,.11));
  c=mix(c,vec3(l)*vec3(.93,.96,1.04),uOvercast);
  gl_FragColor=vec4(c,1.);
}`;

export const SCENE_FS = `${HEAD}${CAMERA}
uniform sampler2D uSky,uNoise,uPrev;
uniform vec2 uRes;
uniform float uTime,uE;
uniform vec3 uL,uG;          // light direction (physical) and its direction on screen
uniform vec3 uLC,uAT,uAB,uCity;
uniform float uCover,uExt,uExtL,uBase,uTop,uHaze,uCirrus;
uniform vec2 uWind;
uniform vec3 uWater;
uniform float uGlint,uWaves,uCamH,uShine;
const float RP=6371.;
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).x;}
float n3(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 uv=(p.xy+vec2(37.,239.)*p.z)+f.xy;vec2 rg=texture2D(uNoise,(uv+.5)/256.).yx;return mix(rg.x,rg.y,f.z);}
const mat2 RM=mat2(1.6,1.2,-1.2,1.6);
float fbm5(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=RM*p;a*=.5;}return v/.97;}
float fbm3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n2(p);p=RM*p;a*=.5;}return v/.875;}
float hg(float mu,float g){float gg=g*g;return (1.-gg)/pow(max(1.+gg-2.*g*mu,1e-4),1.5);}
vec2 sph(vec3 o,vec3 d,float r){float b=dot(o,d);float c=dot(o,o)-r*r;float q=b*b-c;if(q<0.)return vec2(-1.);q=sqrt(q);return vec2(-b-q,-b+q);}
vec3 lin(vec3 c){return -log(1.-min(c,vec3(.996)))/uE;}
vec3 tm(vec3 x){return 1.-exp(-max(x,0.)*uE);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}

float shape(vec2 xz){return fbm5((xz+uWind)*.36);}
// Cumulus: columns where the 2D noise beats the coverage, rounded bases, domed tops, edges eaten by 3D detail.
float dens(vec3 p,float hf,float s,bool fine){
  float c=(s-(1.-uCover))/max(uCover,.05);
  if(c<=0.||hf<0.||hf>1.)return 0.;
  float tall=.45+.55*n2((p.xz+uWind)*.09+5.);
  float top=(.12+.8*sqrt(clamp(c*1.4,0.,1.)))*tall;
  float d=smoothstep(0.,.06,hf)*(1.-smoothstep(top*.5,top,hf))*smoothstep(.04,.4,c);
  if(fine&&d>0.){
    vec3 q=vec3(p.x+uWind.x,p.y-RP,p.z+uWind.y)*2.4+vec3(0.,-uTime*.01,0.);
    float b=1.-abs(n3(q)*2.-1.);
    float e=b*.55+(1.-abs(n3(q*2.6+3.1)*2.-1.))*.3+n3(q*6.+7.7)*.15;
    d-=(1.-e)*.5*(1.-d*.55)*(.5+hf*.8);
  }
  return clamp(d*1.25,0.,1.);
}
vec4 clouds(vec3 rd,vec3 skyL,float jit,float ns,float lq){
  if(rd.y<-.005)return vec4(0.,0.,0.,1.);
  vec3 o=vec3(0.,RP+uCamH*.001,0.);
  float t0=sph(o,rd,RP+uBase).y,t1=sph(o,rd,RP+uTop).y;
  if(t0>150.)return vec4(0.,0.,0.,1.);
  float len=min(t1-t0,6.5+t0*.35);
  float ds=len/ns,t=t0+ds*jit;
  float T=1.,tw=0.,ww=0.;vec3 L=vec3(0.);
  float mu=dot(rd,uG);
  float p1=mix(hg(mu,.62),hg(mu,-.3),.3)*1.15,p2=mix(hg(mu,.3),hg(mu,-.15),.3)*1.15;
  for(int i=0;i<STEPS;i++){
    if(float(i)>=ns)break;
    vec3 p=o+rd*t;
    float hf=(length(p)-RP-uBase)/(uTop-uBase);
    float s=shape(p.xz);
    if(s>1.-uCover){
      float d=dens(p,hf,s,true);
      if(d>.003){
        float od=0.,lt=0.,sl=.07;
        for(int j=0;j<LSTEPS;j++){
          if(float(j)>=lq)break;
          lt+=sl;vec3 q=p+uL*lt;
          float hq=(length(q)-RP-uBase)/(uTop-uBase);
          od+=dens(q,hq,shape(q.xz),false)*sl;sl*=2.3;
        }
        vec3 direct=uLC*(exp(-od*uExtL)*p1+exp(-od*uExtL*.25)*p2*.5+exp(-od*uExtL*.06)*.22);
        float powder=1.-exp(-d*5.);
        float h=clamp(hf,0.,1.);
        float thick=clamp((s-(1.-uCover))/max(uCover,.05)*1.6,0.,1.);
        vec3 amb=mix(uAB,uAT,clamp(h*1.4,0.,1.))*(1.-.6*thick*(1.-h))+uCity*(1.-h)*(1.-h);
        vec3 S=direct*mix(.55,1.,powder)+amb;
        float tr=exp(-d*uExt*ds);
        L+=T*(1.-tr)*S;
        tw+=T*(1.-tr)*t;ww+=T*(1.-tr);
        T*=tr;
        if(T<.02)break;
      }
    }
    t+=ds;
  }
  float f=exp(-(ww>0.?tw/ww:t0)/uHaze);
  L=mix(skyL*(1.-T),L,f);
  float far=smoothstep(45.,140.,t0)*.75;
  L=mix(L,skyL*(1.-T),far);
  return vec4(L,mix(T,1.,far*.5));
}
// Thin, high ice cloud: streaks combed out by the wind.
vec4 cirrus(vec3 rd){
  if(uCirrus<=0.||rd.y<.0)return vec4(0.,0.,0.,1.);
  vec3 o=vec3(0.,RP,0.);
  float t=sph(o,rd,RP+8.5).y;
  vec3 p=o+rd*t;
  vec2 q=(p.xz+uWind*1.7)*vec2(.045,.15);
  q.x+=fbm3(q*.6+3.)*1.8;
  float c=smoothstep(.55,.9,fbm5(q))*uCirrus*exp(-t/190.);
  float mu=dot(rd,uG);
  vec3 col=uLC*(.5+.18*hg(mu,.75))+uAT*.55;
  return vec4(col*c,1.-c);
}
// Wind waves on the river, in metres. A wave too small to see at this distance stops being drawn and makes the
// surface rougher instead, which widens the glitter (as real water looks from far away).
void wave(vec2 p,float t,vec2 dir,float lam,float st,float px,inout vec2 g,inout float lost){
  float k=6.2832/lam,w=sqrt(9.81*k);
  float vis=1.-smoothstep(lam*.12,lam*.35,px);
  g+=dir*cos(dot(dir,p)*k-w*t)*st*vis;
  lost+=st*st*(1.-vis);
}
vec3 waterN(vec2 p,float t,float px,out float rough){
  vec2 g=vec2(0.);float lost=0.;
  float a=uWaves;
  wave(p,t,vec2(.287,.958),13.,.05*a,px,g,lost);
  wave(p,t,vec2(-.447,.894),7.1,.065*a,px,g,lost);
  wave(p,t,vec2(.894,.447),4.3,.075*a,px,g,lost);
  wave(p,t,vec2(-.196,.981),2.6,.085*a,px,g,lost);
  wave(p,t,vec2(.625,-.781),1.55,.09*a,px,g,lost);
  wave(p,t,vec2(-.857,.514),.95,.1*a,px,g,lost);
  vec2 q=p*1.1+vec2(t*.31,t*.13);
  float n0=n2(q),nx=n2(q+vec2(.3,0.)),nz=n2(q+vec2(0.,.3));
  float vis=1.-smoothstep(.12,.5,px);
  g+=vec2(nx-n0,nz-n0)/.3*.16*a*vis;
  lost+=.01*a*a*(1.-vis);
  rough=sqrt(lost)+.025;
  return normalize(vec3(-g.x,1.,-g.y));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float jit=fract(texture2D(uNoise,gl_FragCoord.xy/256.).z+uTime*0.);
  if(uv.y>=uHz){
    vec3 rd=dirAt(uv);
    vec3 sky=lin(texture2D(uSky,uv).rgb);
    vec4 ci=cirrus(rd);
    sky=sky*ci.a+ci.rgb;
    vec4 c=clouds(rd,sky,jit,float(STEPS),float(LSTEPS));
    gl_FragColor=vec4(tm(sky*c.a+c.rgb),c.a*ci.a);
    return;
  }
  vec3 rd=dirAt(uv);
  float dy=max(-rd.y,2e-4);
  float D=uCamH/dy;
  vec2 P=vec2(rd.x,rd.z)*D;
  float px=D*(uK/uRes.y)/dy;
  float rough;
  vec3 n=waterN(P,uTime,px,rough);
  vec3 rr=reflect(rd,n);rr.y=abs(rr.y)+.002;rr=normalize(rr);
  vec2 ru=uvOf(rr);
  ru.y=max(ru.y,uHz+1.5/uRes.y);
  vec2 sp=vec2(0.,rough*.06+.004);
  vec3 refl=(lin(texture2D(uPrev,clamp(ru,vec2(.001),vec2(.999))).rgb)*2.
    +lin(texture2D(uPrev,clamp(ru+sp,vec2(.001),vec2(.999))).rgb)
    +lin(texture2D(uPrev,clamp(ru+sp*2.2+vec2(sp.y*.5,0.),vec2(.001),vec2(.999))).rgb))*.25;
  float ci=clamp(dot(-rd,n),0.,1.);
  float F=.02+.98*pow(1.-ci,5.);
  vec3 body=uWater*(uAT*.9+uLC*.12);
  vec3 col=mix(body,refl,F);
  // Glitter under the sun or moon: a microfacet highlight that sparkles where the small waves catch the light.
  vec3 h=normalize(-rd+uL);
  float nh=clamp(dot(n,h),.001,1.);
  float m=uShine+rough;
  float ta=(1.-nh*nh)/(nh*nh);
  float spec=exp(-ta/(m*m))/(PI*m*m*nh*nh*nh*nh);
  float sparkle=.35+1.9*pow(n2(P*vec2(2.2,5.)+vec2(uTime*.9,-uTime*.6)),5.);
  col+=uLC*spec*sparkle*uGlint*.06;
  // Haze over the far water.
  vec3 hz=lin(texture2D(uSky,vec2(uv.x,uHz+.02)).rgb);
  col=mix(col,hz,1.-exp(-D/(uHaze*28.)));
  gl_FragColor=vec4(tm(col),0.);
}`;

export const FINAL_FS = `${HEAD}
uniform sampler2D uScene,uNoise;
uniform vec2 uRes;
uniform float uHz,uTime,uPx,uAspect;
uniform vec2 uSceneRes;
uniform vec2 uSun;uniform float uSunR,uSunOn;uniform vec3 uSunC;
uniform vec2 uMoon;uniform float uMoonR,uMoonOn;
uniform float uStars,uMilky,uRays,uFlare;
uniform vec3 uRayC;
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).x;}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v/.97;}
// Stars: a jittered grid, a few bright and many faint, each with its own colour and twinkle.
vec3 stars(vec2 px){
  float cs=11.*uPx;
  vec2 cell=floor(px/cs);
  vec3 acc=vec3(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 c=cell+vec2(float(i),float(j));
    float h=h21(c);
    if(h>.36)continue;
    vec2 sp=(c+vec2(h21(c+3.1),h21(c+7.7)))*cs;
    float mag=pow(h21(c+11.3),10.);
    vec2 d=(px-sp)/uPx;
    float r2=dot(d,d);
    float tw=.62+.38*sin(uTime*(1.3+h*6.)+h*90.);
    float core=exp(-r2/(.32+mag*2.2));
    float spike=mag>.25?(exp(-abs(d.x)*1.2)*exp(-d.y*d.y*.9)+exp(-abs(d.y)*1.2)*exp(-d.x*d.x*.9))*mag*.35:0.;
    vec3 tint=mix(vec3(.72,.83,1.),vec3(1.,.86,.7),h21(c+5.5));
    acc+=tint*(core*(.22+mag*3.)+spike)*tw;
  }
  return acc;
}
// The Milky Way: a soft band of starlight with dark dust lanes along its middle.
vec3 milky(vec2 uv,vec2 px){
  vec2 q=vec2(uv.x*uAspect,uv.y);
  vec2 dir=normalize(vec2(1.,.62));
  float along=dot(q,dir),across=dot(q,vec2(-dir.y,dir.x))-.12;
  float w=.13+.04*sin(along*3.);
  float band=exp(-across*across/(w*w));
  float clouds=fbm(vec2(along*5.,across*9.)+2.)*.7+fbm(vec2(along*14.,across*20.))*.3;
  float dust=smoothstep(.45,.75,fbm(vec2(along*7.,across*16.)+9.))*exp(-across*across/(w*w*.18));
  float grain=pow(n2(px*.55/uPx),14.)*3.;
  float v=band*(clouds*.9+grain)*(1.-dust*.85);
  vec3 col=mix(vec3(.55,.62,1.),vec3(1.,.86,.72),exp(-across*across/(w*w*.25)));
  return col*v*.16;
}
float ell(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.35,1.3,length((p-c)/r));}
// The full moon: the real seas of the near side, bright young craters with rays, soft regolith texture.
vec4 moon(vec2 px){
  vec2 q=(px-uMoon)/(uMoonR*uPx);
  float r=length(q);
  float edge=1.-smoothstep(1.-1.6/(uMoonR*uPx),1.,r);
  if(edge<=0.)return vec4(0.);
  vec2 m=vec2(q.x,-q.y)*50.;
  float mare=0.;
  mare=max(mare,ell(m,vec2(-14.,-18.),vec2(16.,13.)));
  mare=max(mare,ell(m,vec2(8.,-21.),vec2(9.,8.)));
  mare=max(mare,ell(m,vec2(17.,-5.),vec2(11.,9.)));
  mare=max(mare,ell(m,vec2(35.,-13.),vec2(6.,5.)));
  mare=max(mare,ell(m,vec2(-31.,4.),vec2(13.,24.)));
  mare=max(mare,ell(m,vec2(-10.,19.),vec2(10.,7.)));
  mare=max(mare,ell(m,vec2(31.,9.),vec2(7.,9.)));
  mare=max(mare,ell(m,vec2(21.,15.),vec2(5.,5.)));
  mare=max(mare,ell(m,vec2(-28.,24.),vec2(5.,5.)));
  mare=max(mare,ell(m,vec2(2.,-2.),vec2(5.,4.)));
  float tex=fbm(q*7.+4.)*.6+fbm(q*23.)*.4;
  mare*=smoothstep(.25,.6,tex+mare*.35);
  float alb=mix(.98,.7,mare)*(.9+.14*tex);
  vec2 ty=vec2(-6.,37.);
  vec2 tv=m-ty;
  float ray=pow(max(cos(atan(tv.y,tv.x)*9.+1.),0.),6.)*exp(-length(tv)/26.)*.22;
  alb+=ray+exp(-dot(tv,tv)/5.)*.5+exp(-dot(m-vec2(-19.,-1.),m-vec2(-19.,-1.))/3.)*.35;
  float z=sqrt(max(1.-r*r,0.));
  vec3 c=vec3(1.,.985,.955)*alb*(.8+.2*pow(z,.5));
  return vec4(c*1.05,edge);
}
void main(){
  vec2 px=gl_FragCoord.xy;
  vec2 uv=px/uRes;
  vec2 st=.5/uSceneRes;
  vec4 s=(texture2D(uScene,uv+vec2(st.x,st.y))+texture2D(uScene,uv+vec2(-st.x,st.y))+texture2D(uScene,uv+vec2(st.x,-st.y))+texture2D(uScene,uv-st))*.25;
  vec3 col=s.rgb;float T=s.a;
  // How clear the line to the sun or moon is (a little blurred, so the glow fades softly behind cloud).
  float Ts=0.,Tm=0.;
  for(int i=0;i<5;i++){
    vec2 o=vec2(cos(float(i)*1.26),sin(float(i)*1.26))*(i==0?0.:.6);
    Ts+=texture2D(uScene,(uSun+o*uSunR*uPx)/uRes).a;
    Tm+=texture2D(uScene,(uMoon+o*uMoonR*uPx)/uRes).a;
  }
  Ts/=5.;Tm/=5.;
  if(uv.y>=uHz){
    if(uStars>0.){
      float fade=smoothstep(uHz,uHz+.16,uv.y);
      col+=(stars(px)+milky(uv,px)*uMilky)*uStars*T*fade*(1.-col*.8);
    }
    if(uMoonOn>0.){
      vec4 mo=moon(px);
      col=mix(col,mo.rgb,mo.a*T*uMoonOn);
    }
    if(uSunOn>0.){
      float rs=length(px-uSun)/(uSunR*uPx);
      float disc=1.-smoothstep(.96,1.04,rs);
      float limb=sqrt(max(1.-rs*rs,0.));
      vec3 sd=mix(uSunC,vec3(1.),.55+.45*limb);
      col=mix(col,sd,disc*T*uSunOn);
    }
  }
  // Bloom: light spilling around the sun and moon, as in a camera.
  if(uSunOn>0.){
    float rb=length(px-uSun)/(uRes.y);
    col+=uSunC*(exp(-rb*30.)*.45+exp(-rb*8.)*.1)*Ts*uSunOn;
  }
  if(uMoonOn>0.){
    float rm=length(px-uMoon)/(uRes.y);
    col+=vec3(.62,.7,1.)*(exp(-rm*26.)*.3+exp(-rm*6.)*.08)*Tm*uMoonOn;
  }
  // Light shafts through the gaps in the cloud.
  if(uRays>0.&&uv.y>=uHz){
    vec2 d=(uSun-px)/24.;
    vec2 p=px+d*h21(px+fract(uTime));
    float acc=0.,clr=0.,w=1.;
    for(int i=0;i<24;i++){
      p+=d;
      float a=texture2D(uScene,p/uRes).a;
      float f=exp(-length(p-uSun)/uRes.y*3.2)*w;
      acc+=a*f;clr+=f;w*=.965;
    }
    acc/=24.;clr/=24.;
    col+=uRayC*acc*uRays*.55;
    col*=1.-(clr-acc)*uRays*.9;
  }
  // A faint lens flare when the sun is in the clear.
  if(uFlare>0.){
    vec2 c=uRes*.5,v=c-uSun;
    float k=uFlare*Ts*Ts;
    float g;
    g=length(px-(uSun+v*.42))/(uRes.y*.035);col+=vec3(.55,.8,1.)*exp(-g*g)*.06*k;
    g=length(px-(uSun+v*.78))/(uRes.y*.08);col+=vec3(1.,.82,.5)*smoothstep(1.,.86,g)*smoothstep(.62,.86,g)*.05*k;
    g=length(px-(uSun+v*1.15))/(uRes.y*.02);col+=vec3(.6,1.,.85)*exp(-g*g)*.08*k;
    g=length(px-(uSun+v*1.6))/(uRes.y*.06);col+=vec3(.6,.7,1.)*exp(-g*g*2.)*.05*k;
  }
  col+=(h21(px+fract(uTime*7.))-.5)/180.;
  gl_FragColor=vec4(col,1.);
}`;

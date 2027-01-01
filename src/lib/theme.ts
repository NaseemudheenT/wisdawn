import { climateTable, climateWeather } from "./climate";
/**
 * The living world behind Wisdawn: theme, time of day, weather, place and season.
 *
 * Auto (the default) follows the learner's own clock and time zone: morning and day
 * use the light interface, evening and night the dark one. The sun and the moon move
 * along real arcs through the hours; the moon shows its real phase.
 * Auto weather follows the climate of the place behind the page in three-hour spells (lib/climate.ts); the amount of cloud changes
 * through the day; the wind changes every day. Every day the view moves to another
 * British city on a river: London, Edinburgh, Oxford and Cambridge.
 */

export type Phase = "morning" | "day" | "evening" | "night";
/** auto follows the clock; light and dark pick day and night; or a time of day chosen outright. */
export type ThemeChoice = "auto" | "light" | "dark" | Phase;
export const PHASES: Phase[] = ["morning", "day", "evening", "night"];
export type Weather = "clear" | "cloudy" | "rain" | "snow" | "fog" | "storm";
export type WeatherChoice = "auto" | Weather;
export type Place = "london";
export type PlaceChoice = "auto" | Place;
export type Season = "winter" | "spring" | "summer" | "autumn";
export type Clouds = "few" | "some" | "many";

export const THEME_KEY = "wisdawn-theme";
export const WEATHER_KEY = "wisdawn-weather";
export const PLACE_KEY = "wisdawn-place";
export const THEME_VERSION_KEY = "wisdawn-theme-v";
export const THEME_VERSION = "2";

/** Every two days the sky moves to the next weather in this pattern. */
export const WEATHER_PATTERN: Weather[] = ["clear", "clear", "cloudy", "clear", "rain", "clear", "fog", "clear", "cloudy", "clear", "snow", "clear"];
export const PLACE_ORDER: Place[] = ["london"];

export const weatherNames: Record<Weather, string> = { clear: "Clear skies", cloudy: "Cloudy", rain: "Rain", snow: "Snow", fog: "Fog", storm: "Thunderstorm" };
export const phaseNames: Record<Phase, string> = { morning: "Morning", day: "Day", evening: "Evening", night: "Night" };
export const placeNames: Record<Place, { city: string; water: string; landmarks: string }> = {
  london: { city: "London", water: "the River Thames", landmarks: "the Elizabeth Tower, the London Eye, St Paul's, the Tower of London, the Shard and Tower Bridge" },
};

export function phaseAt(hour: number): Phase {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "evening";
  return "night";
}

/** Days since 1 Jan 1970 in the learner's own time zone. */
export function localDayNumber(d: Date) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}
const mod = (n: number, m: number) => ((n % m) + m) % m;

export function weatherOn(d: Date): Weather {
  const w = WEATHER_PATTERN[mod(Math.floor(localDayNumber(d) / 2), WEATHER_PATTERN.length)];
  return w === "snow" && seasonOn(d) !== "winter" ? "clear" : w;
}
export function placeOn(d: Date): Place {
  return PLACE_ORDER[mod(localDayNumber(d), PLACE_ORDER.length)];
}
export function seasonOn(d: Date): Season {
  const m = d.getMonth();
  return m === 11 || m <= 1 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn";
}

/** How much cloud: changes every three hours, heavier with worse weather. */
export function cloudsAt(d: Date, weather: Weather): Clouds {
  if (weather === "rain" || weather === "storm" || weather === "cloudy") return "many";
  const block = localDayNumber(d) * 8 + Math.floor(d.getHours() / 3);
  const r = mod(block * 2654435761, 97) / 97;
  if (weather === "snow" || weather === "fog") return r < 0.5 ? "few" : "some";
  return r < 0.6 ? "few" : "some";
}

/** Wind strength for the day: 0.7 (calm) to 1.6 (breezy). Clouds and rain move with it. */
export function windOn(d: Date) {
  return 0.7 + mod(localDayNumber(d) * 40503, 10) / 10;
}

/** The date the current two-day weather ends, for "until …" labels. */
export function weatherChangesOn(d: Date) {
  const day = localDayNumber(d);
  const next = (Math.floor(day / 2) + 1) * 2;
  return new Date((next - day) * 86_400_000 + new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime());
}

/** Where the sun and moon stand: x in % of the width, y in vh. Rises left (east), sets right (west). */
/**
 * Where the sun and the moon sit. They stay still while you study: the sun low on the
 * left in the morning, high on the right by day, low on the right at sunset, and the
 * full moon high on the right at night. Only the clouds drift.
 */
export const SKY_POS: Record<Phase, { x: number; y: number }> = {
  morning: { x: 20, y: 30 },
  day: { x: 74, y: 13 },
  evening: { x: 82, y: 36 },
  night: { x: 76, y: 15 },
};
export function celestial(p: Phase) {
  const sun = SKY_POS[p === "night" ? "day" : p];
  return { sunX: sun.x, sunY: sun.y, moonX: SKY_POS.night.x, moonY: SKY_POS.night.y };
}

export type SkyState = {
  choice: ThemeChoice;
  dark: boolean;
  phase: Phase;
  weatherChoice: WeatherChoice;
  weather: Weather;
  placeChoice: PlaceChoice;
  place: Place;
  season: Season;
  clouds: Clouds;
  wind: number;
  festive: boolean;
  rainbow: boolean;
  pos: ReturnType<typeof celestial>;
};

/** The place behind the page (set by the background), for its climate. */
export const SCENE_SEEN_KEY = "wisdawn-last-scene";
function currentScene(): string {
  if (typeof document === "undefined") return "london";
  const d = document.documentElement.dataset.scene;
  if (d) return d;
  try {
    return localStorage.getItem(SCENE_SEEN_KEY) || "london";
  } catch {
    return "london";
  }
}

/** The real local weather, if the learner turned it on and it is less than three hours old. */
function liveWeatherNow(): Weather | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const v = JSON.parse(localStorage.getItem("wisdawn-live-weather") ?? "null") as { at: number; weather: Weather } | null;
    return v && Date.now() - v.at < 3 * 60 * 60 * 1000 ? v.weather : null;
  } catch {
    return null;
  }
}

export function resolveSky(choice: ThemeChoice, weatherChoice: WeatherChoice, placeChoice: PlaceChoice, now: Date): SkyState {
  const timePhase = phaseAt(now.getHours());
  let phase: Phase = timePhase;
  if (choice === "light") phase = "day";
  else if (choice === "dark") phase = "night";
  else if (choice !== "auto") phase = choice;
  const dark = phase === "evening" || phase === "night";
  const weather = weatherChoice === "auto" ? (liveWeatherNow() ?? climateWeather(currentScene(), seasonOn(now), localDayNumber(now), now.getHours())) : weatherChoice;
  const place = placeChoice === "auto" ? placeOn(now) : placeChoice;
  const pos = celestial(phase);
  return {
    choice,
    dark,
    phase,
    weatherChoice,
    weather,
    placeChoice,
    place,
    season: seasonOn(now),
    clouds: cloudsAt(now, weather),
    wind: windOn(now),
    festive: now.getMonth() === 11,
    rainbow: weather === "rain" && (phase === "morning" || phase === "day") && mod(localDayNumber(now), 3) !== 0,
    pos,
  };
}

export function readChoices(): { choice: ThemeChoice; weatherChoice: WeatherChoice; placeChoice: PlaceChoice } {
  try {
    if (localStorage.getItem(THEME_VERSION_KEY) !== THEME_VERSION) {
      localStorage.setItem(THEME_KEY, "auto");
      localStorage.setItem(THEME_VERSION_KEY, THEME_VERSION);
    }
    const t = localStorage.getItem(THEME_KEY);
    const w = localStorage.getItem(WEATHER_KEY);
    const p = localStorage.getItem(PLACE_KEY);
    const choice: ThemeChoice = t === "light" || t === "dark" || (PHASES as string[]).includes(t ?? "") ? (t as ThemeChoice) : "auto";
    const weatherChoice = (w && (w === "auto" || w in weatherNames) ? w : "auto") as WeatherChoice;
    const placeChoice = (p && (p === "auto" || p in placeNames) ? p : "auto") as PlaceChoice;
    return { choice, weatherChoice, placeChoice };
  } catch {
    return { choice: "auto", weatherChoice: "auto", placeChoice: "auto" };
  }
}

function paintSky(s: SkyState) {
  const root = document.documentElement;
  // Cards, text and icons switch between light and dark in the same frame (only the scenery blends).
  if (root.classList.contains("dark") !== s.dark) {
    root.classList.add("ui-instant");
    root.classList.toggle("dark", s.dark);
    void root.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("ui-instant")));
  }
  const d = root.dataset;
  d.phase = s.phase;
  d.weather = s.weather;
  d.place = s.place;
  d.season = s.season;
  d.clouds = s.clouds;
  d.festive = s.festive ? "1" : "0";
  d.rainbow = s.rainbow ? "1" : "0";
  root.style.setProperty("--sun-x", `${s.pos.sunX.toFixed(2)}%`);
  root.style.setProperty("--sun-y", `${s.pos.sunY.toFixed(2)}vh`);
  root.style.setProperty("--moon-x", `${s.pos.moonX.toFixed(2)}%`);
  root.style.setProperty("--moon-y", `${s.pos.moonY.toFixed(2)}vh`);
  root.style.setProperty("--wind", s.wind.toFixed(2));
  root.style.setProperty("--flare-dir", s.pos.sunX < 50 ? "1" : "-1");
}

const PHASE_ORDER: Phase[] = ["morning", "day", "evening", "night"];
/** Fired on window at every step of a time-lapse. */
export const SKY_STEP = "wisdawn-sky-step";
/** Each phase of a time-lapse holds this long (ms): slow enough to enjoy, never sluggish. Night arrives slowest. */
const LAPSE_STEP = 2600;
const LAPSE_NIGHT = 3400;
let lapseTimer = 0;
/** Where a running time-lapse is heading (the clock, the weather or the scene may refresh the sky meanwhile). */
let lapseTo: SkyState | null = null;

/**
 * Applies the sky. When the time of day changes (by the clock or by the learner's choice), the change plays as a
 * time-lapse: the sky passes through every phase in between (morning, day, evening, night), the sun glides along
 * its arc and the city, river and clouds blend their colours. Reduced motion jumps straight to the new sky.
 */
export function applySky(s: SkyState) {
  const root = document.documentElement;
  const from = root.dataset.phase as Phase | undefined;
  // A refresh that arrives while a time-lapse is already heading to this time of day doesn't cut it short: the
  // newest sky (weather, place) is simply what the last step shows.
  if (lapseTo && lapseTo.phase === s.phase && root.classList.contains("timelapse")) {
    lapseTo = s;
    return;
  }
  window.clearTimeout(lapseTimer);
  lapseTo = null;
  delete root.dataset.phaseTo;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!from || from === s.phase || !PHASE_ORDER.includes(from) || reduce) {
    root.classList.remove("timelapse");
    paintSky(s);
    return;
  }
  const steps: Phase[] = [];
  let i = PHASE_ORDER.indexOf(from);
  while (PHASE_ORDER[i] !== s.phase && steps.length < 4) {
    i = (i + 1) % PHASE_ORDER.length;
    steps.push(PHASE_ORDER[i]);
  }
  root.classList.add("timelapse");
  lapseTo = s;
  // Controls (the Sky Dial) show where the sky is going, not the phase it is passing through.
  root.dataset.phaseTo = s.phase;
  const run = (k: number) => {
    const ph = steps[k];
    const last = k === steps.length - 1;
    // The app turns dark (or light) with the sky, at evening, not all at once at the start.
    paintSky(last ? (lapseTo ?? s) : { ...s, phase: ph, pos: celestial(ph), rainbow: false, dark: ph === "evening" || ph === "night" });
    // The dial and anything else showing the time of day follow each step.
    window.dispatchEvent(new Event(SKY_STEP));
    const end = () => {
      root.classList.remove("timelapse");
      delete root.dataset.phaseTo;
      const latest = lapseTo;
      lapseTo = null;
      // Anything that changed while the last step was blending (the weather, say) is shown now.
      if (latest && latest !== s) paintSky(latest);
    };
    lapseTimer = window.setTimeout(last ? end : () => run(k + 1), ph === "night" ? LAPSE_NIGHT : LAPSE_STEP);
  };
  run(0);
}

/** Runs before paint so the page never flashes the wrong sky. A compact copy of resolveSky above. */
export const themeScript = `(function(){try{
var L=localStorage,V='${THEME_VERSION}';if(L.getItem('${THEME_VERSION_KEY}')!==V){L.setItem('${THEME_KEY}','auto');L.setItem('${THEME_VERSION_KEY}',V);}
var t=L.getItem('${THEME_KEY}');if(['light','dark','morning','day','evening','night'].indexOf(t)<0)t='auto';
var w=L.getItem('${WEATHER_KEY}')||'auto',pl=L.getItem('${PLACE_KEY}')||'auto';
var n=new Date(),h=n.getHours(),hf=h+n.getMinutes()/60;
var p=h>=5&&h<11?'morning':h>=11&&h<17?'day':h>=17&&h<20?'evening':'night',tp=p;
if(t==='light')p='day';else if(t==='dark')p='night';else if(t!=='auto')p=t;
var M=function(a,b){return((a%b)+b)%b};
var day=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
var P=${JSON.stringify(WEATHER_PATTERN)},Q=${JSON.stringify(PLACE_ORDER)};
var mo=n.getMonth(),win=mo===11||mo<=1;if(w==='auto'||P.indexOf(w)<0){var C=${JSON.stringify(climateTable())},K=['clear','cloudy','rain','snow','fog','storm'],sc=L.getItem('wisdawn-last-scene')||'london';if(!C.w[sc])sc='london';var ss=win?'winter':mo<=4?'spring':mo<=7?'summer':'autumn';if(C.south.indexOf(sc)>=0)ss={winter:'summer',spring:'autumn',summer:'winter',autumn:'spring'}[ss];var ww=C.w[sc][ss],tt=0,ac=0,rr=M((day*8+Math.floor(h/3))*2654435761+C.order.indexOf(sc)*40503,1000)/1000;for(var k=0;k<6;k++)tt+=ww[k];w='clear';for(k=0;k<6;k++){ac+=ww[k]/tt;if(rr<ac){w=K[k];break;}}try{var lw=JSON.parse(L.getItem('wisdawn-live-weather')||'null');if(lw&&Date.now()-lw.at<108e5&&['clear','cloudy','rain','snow','fog','storm'].indexOf(lw.weather)>=0)w=lw.weather;}catch(e){}}
if(pl==='auto'||Q.indexOf(pl)<0)pl=Q[M(day,Q.length)];
if(p!==tp)hf=p==='morning'?8:p==='day'?13:p==='evening'?18.5:23.5;

var r=document.documentElement,d=r.dataset,m=n.getMonth();
var cl='many',q=M((day*8+Math.floor(h/3))*2654435761,97)/97;if(w==='clear'){cl=q<.6?'few':'some'}else if(w==='snow'||w==='fog'){cl=q<.5?'few':'some'}
r.classList.toggle('dark',p==='evening'||p==='night');d.phase=p;d.weather=w;d.place=pl;d.clouds=cl;
d.season=m===11||m<=1?'winter':m<=4?'spring':m<=7?'summer':'autumn';d.festive=m===11?'1':'0';
d.rainbow=w==='rain'&&(p==='morning'||p==='day')&&M(day,3)!==0?'1':'0';
var SP={morning:[20,30],day:[74,13],evening:[82,36],night:[74,13]};var sp=SP[p];
r.style.setProperty('--sun-x',sp[0]+'%');r.style.setProperty('--sun-y',sp[1]+'vh');
r.style.setProperty('--moon-x','76%');r.style.setProperty('--moon-y','15vh');r.style.setProperty('--flare-dir',sp[0]<50?'1':'-1');
r.classList.toggle('calm-motion',L.getItem('wisdawn-motion')==='1');r.classList.toggle('menu-mini',L.getItem('wisdawn-menu-open')!=='1');r.classList.toggle('text-large',L.getItem('wisdawn-text')==='1');r.classList.toggle('no-life',L.getItem('wisdawn-life')==='0');r.classList.toggle('smooth',L.getItem('wisdawn-smooth')!=='0');
r.style.setProperty('--wind',(.7+M(day*40503,10)/10).toFixed(2));
}catch(e){}})();`;

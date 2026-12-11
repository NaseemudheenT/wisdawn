/**
 * The living world behind Wisdawn: theme, time of day, weather, place and season.
 *
 * Auto (the default) follows the learner's own clock and time zone: morning and day
 * use the light interface, evening and night the dark one. The sun and the moon move
 * along real arcs through the hours; the moon shows its real phase.
 * Weather changes every two days in a fixed, fun pattern; the amount of cloud changes
 * through the day; the wind changes every day. Every day the view moves to another
 * British city on a river: London, Edinburgh, Oxford and Cambridge.
 */

export type ThemeChoice = "auto" | "light" | "dark";
export type Phase = "morning" | "day" | "evening" | "night";
export type Weather = "clear" | "cloudy" | "rain" | "snow" | "fog" | "storm";
export type WeatherChoice = "auto" | Weather;
export type Place = "london" | "edinburgh" | "oxford" | "cambridge";
export type PlaceChoice = "auto" | Place;
export type Season = "winter" | "spring" | "summer" | "autumn";
export type Clouds = "few" | "some" | "many";

export const THEME_KEY = "wisdawn-theme";
export const WEATHER_KEY = "wisdawn-weather";
export const PLACE_KEY = "wisdawn-place";
export const THEME_VERSION_KEY = "wisdawn-theme-v";
export const THEME_VERSION = "2";

/** Every two days the sky moves to the next weather in this pattern. */
export const WEATHER_PATTERN: Weather[] = ["clear", "cloudy", "rain", "clear", "snow", "fog", "clear", "storm", "cloudy", "clear", "rain", "snow"];
export const PLACE_ORDER: Place[] = ["london", "edinburgh", "oxford", "cambridge"];

export const weatherNames: Record<Weather, string> = { clear: "Clear skies", cloudy: "Cloudy", rain: "Rain", snow: "Snow", fog: "Fog", storm: "Thunderstorm" };
export const phaseNames: Record<Phase, string> = { morning: "Morning", day: "Day", evening: "Evening", night: "Night" };
export const placeNames: Record<Place, { city: string; water: string; landmarks: string }> = {
  london: { city: "London", water: "the River Thames", landmarks: "the Elizabeth Tower, the London Eye, St Paul's, the Shard and Tower Bridge" },
  edinburgh: { city: "Edinburgh", water: "the Nor' Loch gardens", landmarks: "the Castle on its rock, the Scott Monument, the Balmoral clock and Arthur's Seat" },
  oxford: { city: "Oxford", water: "the River Cherwell", landmarks: "the Radcliffe Camera, Tom Tower, St Mary's spire and Magdalen Tower" },
  cambridge: { city: "Cambridge", water: "the River Cam", landmarks: "King's College Chapel, the Wren Library and punts on the river" },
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
  return WEATHER_PATTERN[mod(Math.floor(localDayNumber(d) / 2), WEATHER_PATTERN.length)];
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
  if (weather === "snow" || weather === "fog") return r < 0.5 ? "some" : "many";
  return r < 0.4 ? "few" : r < 0.8 ? "some" : "many";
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
export function celestial(d: Date) {
  const h = d.getHours() + d.getMinutes() / 60;
  const sunT = Math.min(1, Math.max(0, (h - 5.5) / 14.5));
  const moonT = mod(h - 19, 24) / 11;
  const arc = (t: number, low: number, high: number) => low - Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * (low - high);
  return {
    sunX: 6 + sunT * 88,
    sunY: arc(sunT, 64, 9),
    moonX: 10 + Math.min(1, moonT) * 80,
    moonY: arc(moonT, 52, 10),
  };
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

export function resolveSky(choice: ThemeChoice, weatherChoice: WeatherChoice, placeChoice: PlaceChoice, now: Date): SkyState {
  const timePhase = phaseAt(now.getHours());
  let phase: Phase = timePhase;
  if (choice === "light") phase = timePhase === "morning" ? "morning" : "day";
  if (choice === "dark") phase = timePhase === "evening" ? "evening" : "night";
  const dark = phase === "evening" || phase === "night";
  const weather = weatherChoice === "auto" ? weatherOn(now) : weatherChoice;
  const place = placeChoice === "auto" ? placeOn(now) : placeChoice;
  // With a fixed theme, keep the sun or moon where it looks right for that theme.
  let pos = celestial(now);
  if (choice === "light" && (timePhase === "evening" || timePhase === "night")) pos = celestial(new Date(2000, 0, 1, 13, 0));
  if (choice === "dark" && (timePhase === "morning" || timePhase === "day")) pos = celestial(new Date(2000, 0, 1, 23, 30));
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
    const choice: ThemeChoice = t === "light" || t === "dark" ? t : "auto";
    const weatherChoice = (w && (w === "auto" || w in weatherNames) ? w : "auto") as WeatherChoice;
    const placeChoice = (p && (p === "auto" || p in placeNames) ? p : "auto") as PlaceChoice;
    return { choice, weatherChoice, placeChoice };
  } catch {
    return { choice: "auto", weatherChoice: "auto", placeChoice: "auto" };
  }
}

export function applySky(s: SkyState) {
  const root = document.documentElement;
  root.classList.toggle("dark", s.dark);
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

/** Runs before paint so the page never flashes the wrong sky. A compact copy of resolveSky above. */
export const themeScript = `(function(){try{
var L=localStorage,V='${THEME_VERSION}';if(L.getItem('${THEME_VERSION_KEY}')!==V){L.setItem('${THEME_KEY}','auto');L.setItem('${THEME_VERSION_KEY}',V);}
var t=L.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark')t='auto';
var w=L.getItem('${WEATHER_KEY}')||'auto',pl=L.getItem('${PLACE_KEY}')||'auto';
var n=new Date(),h=n.getHours(),hf=h+n.getMinutes()/60;
var p=h>=5&&h<11?'morning':h>=11&&h<17?'day':h>=17&&h<20?'evening':'night',tp=p;
if(t==='light')p=p==='morning'?'morning':'day';
if(t==='dark')p=p==='evening'?'evening':'night';
var M=function(a,b){return((a%b)+b)%b};
var day=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
var P=${JSON.stringify(WEATHER_PATTERN)},Q=${JSON.stringify(PLACE_ORDER)};
if(w==='auto'||P.indexOf(w)<0)w=P[M(Math.floor(day/2),P.length)];
if(pl==='auto'||Q.indexOf(pl)<0)pl=Q[M(day,Q.length)];
if(t==='light'&&(tp==='evening'||tp==='night'))hf=13;
if(t==='dark'&&(tp==='morning'||tp==='day'))hf=23.5;
var st=Math.min(1,Math.max(0,(hf-5.5)/14.5)),mt=M(hf-19,24)/11,A=function(x,lo,hi){return lo-Math.sin(Math.PI*Math.min(1,Math.max(0,x)))*(lo-hi)};
var r=document.documentElement,d=r.dataset,m=n.getMonth();
var cl='many';if(w==='clear'){var q=M((day*8+Math.floor(h/3))*2654435761,97)/97;cl=q<.4?'few':q<.8?'some':'many'}else if(w==='snow'||w==='fog'){cl=M((day*8+Math.floor(h/3))*2654435761,97)/97<.5?'some':'many'}
r.classList.toggle('dark',p==='evening'||p==='night');d.phase=p;d.weather=w;d.place=pl;d.clouds=cl;
d.season=m===11||m<=1?'winter':m<=4?'spring':m<=7?'summer':'autumn';d.festive=m===11?'1':'0';
d.rainbow=w==='rain'&&(p==='morning'||p==='day')&&M(day,3)!==0?'1':'0';
r.style.setProperty('--sun-x',(6+st*88)+'%');r.style.setProperty('--sun-y',A(st,64,9)+'vh');
r.style.setProperty('--moon-x',(10+Math.min(1,mt)*80)+'%');r.style.setProperty('--moon-y',A(mt,52,10)+'vh');
r.classList.toggle('calm-motion',L.getItem('wisdawn-motion')==='1');r.classList.toggle('text-large',L.getItem('wisdawn-text')==='1');
r.style.setProperty('--wind',(.7+M(day*40503,10)/10).toFixed(2));r.style.setProperty('--flare-dir',6+st*88<50?'1':'-1');
}catch(e){}})();`;

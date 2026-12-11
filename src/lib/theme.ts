/**
 * Appearance: theme choice, time of day and weather.
 *
 * Auto (the default) follows the learner's own clock and time zone: morning and day
 * use the light interface, evening and night the dark one, and the sky changes with
 * them. Day and Night fix the interface; the top-bar switch only appears then.
 *
 * Weather changes every two days in a fixed, fun pattern (or the learner picks one).
 */

export type ThemeChoice = "auto" | "light" | "dark";
export type Phase = "morning" | "day" | "evening" | "night";
export type Weather = "clear" | "cloudy" | "rain" | "snow" | "fog" | "storm";
export type WeatherChoice = "auto" | Weather;

export const THEME_KEY = "wisdawn-theme";
export const WEATHER_KEY = "wisdawn-weather";
export const THEME_VERSION_KEY = "wisdawn-theme-v";
export const THEME_VERSION = "2";

/** Every two days the sky moves to the next weather in this pattern. */
export const WEATHER_PATTERN: Weather[] = ["clear", "cloudy", "rain", "clear", "snow", "fog", "clear", "storm", "cloudy", "clear", "rain", "snow"];

export const weatherNames: Record<Weather, string> = {
  clear: "Clear skies",
  cloudy: "Cloudy",
  rain: "Rain",
  snow: "Snow",
  fog: "Fog",
  storm: "Thunderstorm",
};

export const phaseNames: Record<Phase, string> = { morning: "Morning", day: "Day", evening: "Evening", night: "Night" };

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

export function weatherOn(d: Date): Weather {
  const block = Math.floor(localDayNumber(d) / 2);
  return WEATHER_PATTERN[((block % WEATHER_PATTERN.length) + WEATHER_PATTERN.length) % WEATHER_PATTERN.length];
}

/** The date the current two-day weather ends (exclusive), for "until …" labels. */
export function weatherChangesOn(d: Date) {
  const day = localDayNumber(d);
  const next = (Math.floor(day / 2) + 1) * 2;
  return new Date((next - day) * 86_400_000 + new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime());
}

export type SkyState = { choice: ThemeChoice; dark: boolean; phase: Phase; weatherChoice: WeatherChoice; weather: Weather };

export function resolveSky(choice: ThemeChoice, weatherChoice: WeatherChoice, now: Date): SkyState {
  const timePhase = phaseAt(now.getHours());
  let phase: Phase = timePhase;
  if (choice === "light") phase = timePhase === "morning" ? "morning" : "day";
  if (choice === "dark") phase = timePhase === "evening" ? "evening" : "night";
  const dark = phase === "evening" || phase === "night";
  const weather = weatherChoice === "auto" ? weatherOn(now) : weatherChoice;
  return { choice, dark, phase, weatherChoice, weather };
}

export function readChoices(): { choice: ThemeChoice; weatherChoice: WeatherChoice } {
  try {
    if (localStorage.getItem(THEME_VERSION_KEY) !== THEME_VERSION) {
      localStorage.setItem(THEME_KEY, "auto");
      localStorage.setItem(THEME_VERSION_KEY, THEME_VERSION);
    }
    const t = localStorage.getItem(THEME_KEY);
    const w = localStorage.getItem(WEATHER_KEY);
    const choice: ThemeChoice = t === "light" || t === "dark" ? t : "auto";
    const weatherChoice = (w && (w === "auto" || w in weatherNames) ? w : "auto") as WeatherChoice;
    return { choice, weatherChoice };
  } catch {
    return { choice: "auto", weatherChoice: "auto" };
  }
}

export function applySky(s: SkyState) {
  const root = document.documentElement;
  root.classList.toggle("dark", s.dark);
  root.dataset.phase = s.phase;
  root.dataset.weather = s.weather;
}

/** Runs before paint so the page never flashes the wrong sky. Mirrors resolveSky above. */
export const themeScript = `(function(){try{
var V='${THEME_VERSION}';if(localStorage.getItem('${THEME_VERSION_KEY}')!==V){localStorage.setItem('${THEME_KEY}','auto');localStorage.setItem('${THEME_VERSION_KEY}',V);}
var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark')t='auto';
var w=localStorage.getItem('${WEATHER_KEY}')||'auto';
var n=new Date(),h=n.getHours();
var p=h>=5&&h<11?'morning':h>=11&&h<17?'day':h>=17&&h<20?'evening':'night';
if(t==='light')p=p==='morning'?'morning':'day';
if(t==='dark')p=p==='evening'?'evening':'night';
var P=${JSON.stringify(WEATHER_PATTERN)};
var day=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
if(w==='auto'||P.indexOf(w)<0)w=P[(Math.floor(day/2)%P.length+P.length)%P.length];
var r=document.documentElement;r.classList.toggle('dark',p==='evening'||p==='night');r.dataset.phase=p;r.dataset.weather=w;
}catch(e){}})();`;

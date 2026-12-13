"use client";

import type { Weather } from "./theme";

/**
 * Real local weather (optional). When the learner allows their location in the Control Center, Wisdawn
 * asks Open-Meteo (free, no account) for the current weather every 30 minutes. Auto weather then shows the
 * real sky outside, and the island and the Control Center show the real temperature, the day's high and low,
 * the next hours and the town (from BigDataCloud). Only the rounded location is kept, on this device.
 */
export const LIVE_WX_KEY = "wisdawn-live-weather";
export type LiveHour = { label: string; weather: Weather; temp: number; night: boolean };
export type LiveWeather = {
  lat: number;
  lon: number;
  at: number;
  weather: Weather;
  temp: number;
  place?: string;
  hi?: number;
  lo?: number;
  night?: boolean;
  hours?: LiveHour[];
};

const FRESH = 3 * 60 * 60 * 1000;

export function readLiveWeather(): LiveWeather | null {
  try {
    const v = JSON.parse(localStorage.getItem(LIVE_WX_KEY) ?? "null") as LiveWeather | null;
    return v && Date.now() - v.at < FRESH ? v : null;
  } catch {
    return null;
  }
}

export function liveWeatherOn(): boolean {
  try {
    return localStorage.getItem(LIVE_WX_KEY) !== null;
  } catch {
    return false;
  }
}

/** WMO weather codes to Wisdawn's skies. */
export function weatherFromCode(code: number): Weather {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "rain";
}

type MeteoReply = {
  current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
  hourly?: { time?: string[]; temperature_2m?: number[]; weather_code?: number[]; is_day?: number[] };
  daily?: { temperature_2m_max?: number[]; temperature_2m_min?: number[] };
};

async function placeName(lat: number, lon: number): Promise<string | undefined> {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    if (!r.ok) return undefined;
    const j = (await r.json()) as { city?: string; locality?: string };
    return j.city || j.locality || undefined;
  } catch {
    return undefined;
  }
}

async function fetchAt(lat: number, lon: number, place?: string): Promise<LiveWeather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day` +
    `&daily=temperature_2m_max,temperature_2m_min&forecast_days=2&timezone=auto`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("weather");
  const j = (await r.json()) as MeteoReply;
  const code = j.current?.weather_code ?? 0;
  // The next six hours, starting now.
  const hours: LiveHour[] = [];
  const times = j.hourly?.time ?? [];
  const nowHour = new Date();
  nowHour.setMinutes(0, 0, 0);
  const start = Math.max(0, times.findIndex((t) => new Date(t).getTime() >= nowHour.getTime()));
  for (let i = start; i < Math.min(times.length, start + 6); i++) {
    const d = new Date(times[i]);
    hours.push({
      label: i === start ? "Now" : d.toLocaleTimeString(undefined, { hour: "numeric" }),
      weather: weatherFromCode(j.hourly?.weather_code?.[i] ?? 0),
      temp: Math.round(j.hourly?.temperature_2m?.[i] ?? 0),
      night: (j.hourly?.is_day?.[i] ?? 1) === 0,
    });
  }
  return {
    lat,
    lon,
    at: Date.now(),
    weather: weatherFromCode(code),
    temp: Math.round(j.current?.temperature_2m ?? 0),
    night: (j.current?.is_day ?? 1) === 0,
    hi: j.daily?.temperature_2m_max?.[0] !== undefined ? Math.round(j.daily.temperature_2m_max[0]) : undefined,
    lo: j.daily?.temperature_2m_min?.[0] !== undefined ? Math.round(j.daily.temperature_2m_min[0]) : undefined,
    hours,
    place: place ?? (await placeName(lat, lon)),
  };
}

/** Ask for the location once, then fetch. Resolves with the weather or rejects with a reason a person can read. */
export function enableLiveWeather(): Promise<LiveWeather> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("This browser cannot share a location."));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          // Rounded to about 1 km: enough for the weather, not an exact address.
          const lat = Math.round(pos.coords.latitude * 100) / 100;
          const lon = Math.round(pos.coords.longitude * 100) / 100;
          const w = await fetchAt(lat, lon);
          localStorage.setItem(LIVE_WX_KEY, JSON.stringify(w));
          resolve(w);
        } catch {
          reject(new Error("The weather service could not be reached. Try again in a moment."));
        }
      },
      () => reject(new Error("Location was not allowed, so Wisdawn keeps its own sky.")),
      { maximumAge: 30 * 60 * 1000, timeout: 15000 },
    );
  });
}

export function disableLiveWeather() {
  try {
    localStorage.removeItem(LIVE_WX_KEY);
  } catch {}
}

/** Refresh the stored weather if it is older than 30 minutes (no location prompt: uses the saved spot). */
export async function refreshLiveWeather(): Promise<LiveWeather | null> {
  try {
    const v = JSON.parse(localStorage.getItem(LIVE_WX_KEY) ?? "null") as LiveWeather | null;
    if (!v) return null;
    if (Date.now() - v.at < 30 * 60 * 1000) return v;
    const w = await fetchAt(v.lat, v.lon, v.place);
    localStorage.setItem(LIVE_WX_KEY, JSON.stringify(w));
    return w;
  } catch {
    return null;
  }
}

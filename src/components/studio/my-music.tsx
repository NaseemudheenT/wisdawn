"use client";

import { useRef } from "react";
import { Music2, Pause, Play, Plus, SkipForward, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { addTracks, nextTrack, playTrack, removeTrack, setMusicVolume, toggleMusic, useMyMusic } from "@/lib/my-music";
import { SwipeRow } from "@/components/ui/swipe-row";

/** My music: the learner's own songs and rhymes, played softly on this device. */
export function MyMusic() {
  const m = useMyMusic();
  const input = useRef<HTMLInputElement>(null);
  const current = m.tracks?.find((t) => t.id === m.playing);
  return (
    <section className="glass grid gap-4 rounded-3xl p-5" aria-labelledby="my-music">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-[linear-gradient(160deg,#4f6bff,#2234b8)] text-white">
          <Music2 className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="my-music" className="font-display text-h3 font-[700]">
            My music
          </h2>
          <p className="truncate text-small text-fg-2">{current ? `${m.paused ? "Paused" : "Playing"}: ${current.name}` : "Add your own calm songs or rhymes."}</p>
        </div>
        <button type="button" onClick={toggleMusic} disabled={!m.tracks?.length} className="grid size-11 place-items-center rounded-full bg-brand text-white disabled:opacity-40" aria-label={m.paused ? "Play" : "Pause"}>
          {m.paused ? <Play className="ml-0.5 size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
        </button>
        <button type="button" onClick={() => void nextTrack()} disabled={(m.tracks?.length ?? 0) < 2} className="grid size-11 place-items-center rounded-full border-2 border-line disabled:opacity-40" aria-label="Next song">
          <SkipForward className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={() => input.current?.click()} className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-line px-4 font-bold hover:border-line-strong">
          <Plus className="size-4" aria-hidden /> Add songs
        </button>
        <input ref={input} type="file" accept="audio/*" multiple hidden onChange={(e) => e.target.files && void addTracks(e.target.files).then(() => (e.target.value = ""))} />
      </div>
      <label className="flex items-center gap-3 text-small font-bold text-fg-2">
        Volume
        <input type="range" min={0} max={1} step={0.05} value={m.volume} onChange={(e) => setMusicVolume(Number(e.target.value))} className="flex-1 accent-[#3552f0]" />
      </label>
      {m.tracks?.length ? (
        <ul className="grid gap-2">
          {m.tracks.map((t) => (
            <li key={t.id}>
              <SwipeRow onDelete={() => void removeTrack(t.id)}>
                <div className={cn("flex items-center gap-3 rounded-2xl bg-subtle p-2.5", t.id === m.playing && "ring-2 ring-ink/40")}>
                  <button type="button" onClick={() => (t.id === m.playing ? toggleMusic() : void playTrack(t.id))} className="grid size-9 place-items-center rounded-full bg-elevated" aria-label={`Play ${t.name}`}>
                    {t.id === m.playing && !m.paused ? <Pause className="size-4" aria-hidden /> : <Play className="ml-0.5 size-4" aria-hidden />}
                  </button>
                  <span className="min-w-0 flex-1 truncate font-semibold">{t.name}</span>
                  <span className="text-caption font-semibold text-fg-3">{(t.size / 1048576).toFixed(1)} MB</span>
                  <button type="button" onClick={() => void removeTrack(t.id)} className="grid size-9 place-items-center rounded-lg text-fg-3 hover:text-bad" aria-label={`Remove ${t.name}`}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </SwipeRow>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

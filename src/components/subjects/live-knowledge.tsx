"use client";

import { useEffect, useState } from "react";
import { ExternalLink, RefreshCw, Sparkles } from "lucide-react";
import type { Subject } from "@/data/subjects";

type Item = { kind: string; title: string; text?: string; link: string; image?: string; date?: string };

/**
 * "What's new": live knowledge from open sources, so lessons stay up to date. Each item names its source and
 * links to it. Sources: NASA's Astronomy Picture of the Day, the Spaceflight News API, Wikipedia's featured
 * article and "On this day", and the newest research on arXiv.
 */
async function load(subject: Subject): Promise<Item[]> {
  const out: Item[] = [];
  const jobs: Promise<void>[] = [];
  if (subject.feeds.includes("apod"))
    jobs.push(
      fetch("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY")
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (j?.title) out.push({ kind: "NASA picture of the day", title: j.title, text: String(j.explanation ?? "").slice(0, 220), link: j.hdurl || j.url || "https://apod.nasa.gov/", image: j.media_type === "image" ? j.url : undefined, date: j.date });
        })
        .catch(() => {}),
    );
  if (subject.feeds.includes("spaceflight"))
    jobs.push(
      fetch("https://api.spaceflightnewsapi.net/v4/articles/?limit=3")
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          for (const a of j?.results ?? []) out.push({ kind: `Space news · ${a.news_site}`, title: a.title, text: String(a.summary ?? "").slice(0, 200), link: a.url, image: a.image_url, date: String(a.published_at ?? "").slice(0, 10) });
        })
        .catch(() => {}),
    );
  if (subject.feeds.includes("wikipedia")) {
    const d = new Date();
    const ymd = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${String(d.getUTCDate()).padStart(2, "0")}`;
    jobs.push(
      fetch(`https://api.wikimedia.org/feed/v1/wikipedia/en/featured/${ymd}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          const tfa = j?.tfa;
          if (tfa) out.push({ kind: "Wikipedia featured article", title: tfa.normalizedtitle ?? tfa.title, text: String(tfa.extract ?? "").slice(0, 220), link: tfa.content_urls?.desktop?.page ?? "https://en.wikipedia.org", image: tfa.thumbnail?.source });
          const otd = j?.onthisday?.[0];
          if (otd) out.push({ kind: `On this day · ${otd.year}`, title: otd.text, link: otd.pages?.[0]?.content_urls?.desktop?.page ?? "https://en.wikipedia.org/wiki/Main_Page" });
        })
        .catch(() => {}),
    );
  }
  if (subject.feeds.includes("research") && subject.research)
    jobs.push(
      fetch(`/api/research?cat=${encodeURIComponent(subject.research)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          for (const a of (j?.items ?? []).slice(0, 3)) out.push({ kind: "New research · arXiv", title: a.title, text: a.summary, link: a.link, date: a.date });
        })
        .catch(() => {}),
    );
  await Promise.all(jobs);
  return out;
}

export function LiveKnowledge({ subject }: { subject: Subject }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    void load(subject).then((x) => live && setItems(x));
    return () => {
      live = false;
    };
  }, [subject, n]);
  return (
    <section aria-labelledby="live-h" className="glass rounded-xl p-5">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="size-5 text-ink" aria-hidden />
        <h2 id="live-h" className="flex-1 font-display text-h3 font-[650]">
          What&apos;s new in the world
        </h2>
        <button type="button" onClick={() => { setItems(null); setN((x) => x + 1); }} aria-label="Refresh" className="grid size-9 place-items-center rounded-full hover:bg-subtle">
          <RefreshCw className="size-4" aria-hidden />
        </button>
      </div>
      {items === null ? (
        <div className="grid gap-2" aria-busy="true">
          {[0, 1, 2].map((k) => (
            <div key={k} className="h-16 animate-pulse rounded-xl bg-subtle" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-xl bg-subtle p-4 text-small font-semibold text-fg-2">Live news couldn&apos;t be loaded right now. Check your connection and refresh.</p>
      ) : (
        <ul className="grid gap-2.5">
          {items.map((it, i) => (
            <li key={`${it.link}-${i}`}>
              <a href={it.link} target="_blank" rel="noreferrer" className="flex gap-3 rounded-xl bg-subtle p-3 transition-colors hover:bg-muted">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- remote images from the source
                  <img src={it.image} alt="" className="size-16 shrink-0 rounded-lg object-cover" loading="lazy" />
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-ink">
                    {it.kind}
                    {it.date ? ` · ${it.date}` : ""}
                  </span>
                  <span className="line-clamp-2 block font-bold leading-snug">{it.title}</span>
                  {it.text ? <span className="line-clamp-2 block text-small text-fg-2">{it.text}</span> : null}
                </span>
                <ExternalLink className="size-4 shrink-0 text-fg-3" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

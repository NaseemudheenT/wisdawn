/**
 * Real knowledge videos from NASA's Image and Video Library (images.nasa.gov), for the Reels "Real videos" tab.
 * NASA media is generally free to use with credit (https://www.nasa.gov/nasa-brand-center/images-and-media/);
 * each video keeps its title, date, centre and a link to its NASA page. Cached for six hours.
 */
type Item = { href: string; data: { nasa_id: string; title: string; description?: string; date_created?: string; center?: string }[] };

const TOPICS: Record<string, string> = {
  // WisMovie (the theatre): the best real footage
  "earth-4k": "earth from space 4k",
  "deep-space": "james webb space telescope",
  "black-holes": "black hole",
  "galaxies": "hubble galaxy",
  "sun": "solar dynamics observatory sun",
  "oceans": "ocean earth science",
  space: "solar system",
  earth: "earth from space",
  ocean: "ocean",
  tech: "technology demonstration",
  mars: "mars rover",
  moon: "artemis moon",
};

export async function GET(req: Request) {
  const topic = new URL(req.url).searchParams.get("topic") ?? "space";
  const q = TOPICS[topic] ?? TOPICS.space;
  try {
    const r = await fetch(`https://images-api.nasa.gov/search?media_type=video&page_size=24&q=${encodeURIComponent(q)}`, { next: { revalidate: 21600 } });
    if (!r.ok) return Response.json({ error: "source", status: r.status }, { status: 502 });
    const j = (await r.json()) as { collection?: { items?: Item[] } };
    const items = (j.collection?.items ?? []).slice(0, 14);
    const videos = (
      await Promise.all(
        items.map(async (it) => {
          const d = it.data?.[0];
          if (!d) return null;
          try {
            const c = await fetch(it.href, { next: { revalidate: 21600 } });
            if (!c.ok) return null;
            const files = (await c.json()) as string[];
            const pick = files.find((f) => /~mobile\.mp4$/i.test(f)) ?? files.find((f) => /~medium\.mp4$/i.test(f)) ?? files.find((f) => /~small\.mp4$/i.test(f)) ?? files.find((f) => /\.mp4$/i.test(f));
            const poster = files.find((f) => /~(large|medium)\.jpg$/i.test(f)) ?? files.find((f) => /~(thumb|small)\.jpg$/i.test(f));
            const hd = files.find((f) => /~large\.mp4$/i.test(f)) ?? files.find((f) => /~medium\.mp4$/i.test(f));
            const orig = files.find((f) => /~orig\.mp4$/i.test(f));
            const k4 = /4k|uhd|2160/i.test(`${d.nasa_id} ${d.title}`);
            if (!pick) return null;
            return {
              id: d.nasa_id,
              title: d.title,
              description: (d.description ?? "").replace(/<[^>]+>/g, "").slice(0, 400),
              date: d.date_created?.slice(0, 10) ?? "",
              center: d.center ?? "NASA",
              src: pick.replace(/^http:/, "https:"),
              // For WisMovie: full HD for the big screen, and the 4K original when NASA published the film in 4K.
              hd: hd?.replace(/^http:/, "https:") ?? null,
              uhd: k4 && orig ? orig.replace(/^http:/, "https:") : null,
              poster: poster?.replace(/^http:/, "https:") ?? null,
              page: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
            };
          } catch {
            return null;
          }
        }),
      )
    ).filter(Boolean);
    return Response.json({ topic, videos }, { headers: { "cache-control": "public, s-maxage=21600, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ error: "unreachable" }, { status: 502 });
  }
}

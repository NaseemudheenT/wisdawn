"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Building2, Check, Loader2, MapPin, Search } from "lucide-react";
import type { Institution } from "@/lib/learner-store";
import type { Institution as Found } from "@/app/api/institution/route";
import { cn } from "@/lib/cn";

const field = "h-14 w-full rounded-2xl border-2 border-line bg-elevated/80 px-5 text-lead font-semibold text-fg outline-none transition-colors placeholder:font-medium placeholder:text-fg-3 focus:border-ink";
const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2 text-small font-bold transition-[background,border-color,transform] active:scale-95",
    on ? "border-ink bg-ink-soft text-fg shadow-[0_0_0_4px_rgb(124_104_255/0.14)]" : "border-line bg-elevated/70 text-fg-2 hover:border-line-strong hover:text-fg",
  );

/** Finds the learner's school, college or university online (Wikidata, OpenStreetMap, the Universities list). */
export function PlaceSearch({ kind, country, lang, value, onChange }: { kind: "school" | "university"; country: string; lang: string; value: Institution | null; onChange: (p: Institution | null) => void }) {
  const [q, setQ] = useState(value?.name ?? "");
  const [manual, setManual] = useState(false);
  const [results, setResults] = useState<Found[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const seq = useRef(0);
  useEffect(() => {
    if (value && value.name === q) return;
    const term = q.trim();
    if (term.length < 3) return;
    const n = ++seq.current;
    const t = window.setTimeout(async () => {
      setBusy(true);
      setFailed(false);
      try {
        const r = await fetch(`/api/institution?q=${encodeURIComponent(term)}&kind=${kind}&country=${encodeURIComponent(country)}&lang=${encodeURIComponent(lang)}`);
        const data = (await r.json()) as { results?: Found[] };
        if (n === seq.current) setResults(data.results ?? []);
      } catch {
        if (n === seq.current) {
          setResults([]);
          setFailed(true);
        }
      } finally {
        if (n === seq.current) setBusy(false);
      }
    }, 450);
    return () => window.clearTimeout(t);
  }, [q, kind, country, lang, value]);

  if (value) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border-2 border-good/60 bg-good/10 p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-good text-white">{value.verified ? <BadgeCheck className="size-6" aria-hidden /> : <Building2 className="size-6" aria-hidden />}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{value.name}</span>
          <span className="block text-small font-semibold text-fg-2">{[value.city, value.region, value.country].filter(Boolean).join(", ") || "Location not listed"}{value.founded ? ` · founded ${value.founded}` : ""}</span>
          <span className="mt-1 block text-caption font-bold text-good">{value.verified ? `Found on ${value.source}` : "Added by you (not verified yet)"}</span>
          {value.website ? <span className="block truncate text-caption text-fg-3">{value.verified ? "Website: " : "Website you added: "}{value.website.replace(/^https?:\/\//, "")}</span> : null}
        </span>
        <button type="button" onClick={() => onChange(null)} className="rounded-full px-3 py-1.5 text-small font-bold text-fg-2 hover:bg-subtle">Change</button>
      </div>
    );
  }
  if (manual) return <ManualPlace name={q.trim()} kind={kind} country={country} onCancel={() => setManual(false)} onDone={(p) => { setManual(false); onChange(p); }} />;
  return (
    <div className="grid gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-fg-3" aria-hidden />
        <input autoFocus className={cn(field, "pl-13")} value={q} onChange={(e) => setQ(e.target.value.slice(0, 120))} placeholder={kind === "school" ? "Type your school's name" : "Type your university or college's name"} aria-label={kind === "school" ? "School name" : "University or college name"} />
        {busy ? <Loader2 className="absolute right-5 top-1/2 size-5 -translate-y-1/2 animate-spin text-ink" aria-hidden /> : null}
      </div>
      {q.trim().length >= 3 && results ? (
        <ul className="grid max-h-[320px] gap-1.5 overflow-y-auto" aria-label="Places found">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => onChange({ name: r.name, kind: r.kind, city: r.city, region: r.region, country: r.country, website: r.website, founded: r.founded, source: r.source, sourceUrl: r.sourceUrl, verified: true })}
                className="flex w-full items-start gap-3 rounded-2xl bg-elevated/80 p-3 text-left ring-1 ring-line hover:ring-2 hover:ring-ink/50"
              >
                <MapPin className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{r.name}</span>
                  <span className="block truncate text-caption font-semibold text-fg-2">{[r.city, r.region, r.country].filter(Boolean).join(", ") || r.description}</span>
                </span>
                <span className="shrink-0 rounded-full bg-subtle px-2 py-0.5 text-[10.5px] font-bold capitalize text-fg-2">{r.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {/* Never a dead end: many schools have no website or aren't in any public list. */}
      <button type="button" onClick={() => setManual(true)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-line p-3 text-left text-small font-bold text-fg-2 hover:border-ink">
        <Check className="size-5 shrink-0" aria-hidden />
        <span>
          {q.trim().length >= 3 && results && !results.length ? (failed ? "Couldn't search right now. " : "Not found online. ") : ""}My {kind === "school" ? "school" : "college or university"} isn&apos;t listed
          <span className="block text-caption font-semibold text-fg-3">Add it yourself: name, country and town. A website is optional.</span>
        </span>
      </button>
    </div>
  );
}

/** Adding an institution that isn't in any public list (many schools have no website). Saved as "added by you". */
function ManualPlace({ name, kind, country, onCancel, onDone }: { name: string; kind: "school" | "university"; country: string; onCancel: () => void; onDone: (p: Institution) => void }) {
  const [n, setN] = useState(name);
  const [type, setType] = useState<NonNullable<Institution["kind"]>>(kind === "school" ? "school" : "university");
  const [c, setC] = useState(country);
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [site, setSite] = useState("");
  const siteOk = !site.trim() || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/.*)?$/i.test(site.trim());
  const ok = n.trim().length >= 3 && c.trim().length >= 2 && city.trim().length >= 2 && siteOk;
  return (
    <div className="grid gap-3 rounded-2xl border-2 border-line bg-elevated/70 p-4">
      <p className="font-display text-h3 font-[700]">Add your institution</p>
      <label className="grid gap-1.5">
        <span className="text-small font-bold">Name</span>
        <input className={field} value={n} onChange={(e) => setN(e.target.value.slice(0, 120))} placeholder="Full name, as on your ID or certificate" />
      </label>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Type">
        {(["school", "college", "university", "institute"] as const).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={type === k} onClick={() => setType(k)} className={chip(type === k)}>
            {k === "institute" ? "Institute or learning centre" : k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1.5">
          <span className="text-small font-bold">Country</span>
          <input className={field} value={c} onChange={(e) => setC(e.target.value.slice(0, 60))} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-small font-bold">State or region</span>
          <input className={field} value={region} onChange={(e) => setRegion(e.target.value.slice(0, 60))} placeholder="Optional" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-small font-bold">Town or city</span>
          <input className={field} value={city} onChange={(e) => setCity(e.target.value.slice(0, 60))} />
        </label>
      </div>
      <label className="grid gap-1.5">
        <span className="text-small font-bold">Website (optional)</span>
        <input className={field} value={site} onChange={(e) => setSite(e.target.value.slice(0, 120))} placeholder="Leave empty if it has none" inputMode="url" />
        {!siteOk ? <span className="text-caption font-bold text-bad">That doesn&apos;t look like a website address.</span> : <span className="text-caption font-semibold text-fg-3">Shown as added by you, never as an official website.</span>}
      </label>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} className="h-11 rounded-full px-4 font-bold text-fg-2 hover:bg-subtle">Back to search</button>
        <button
          type="button"
          disabled={!ok}
          onClick={() => onDone({ name: n.trim(), kind: type, country: c.trim(), region: region.trim() || undefined, city: city.trim(), website: site.trim() ? (/^https?:/i.test(site.trim()) ? site.trim() : `https://${site.trim()}`) : undefined, verified: false, source: "Added by the learner" })}
          className="h-11 rounded-full bg-ink px-5 font-bold text-white disabled:opacity-50"
        >
          Use this
        </button>
      </div>
      <p className="text-caption font-semibold text-fg-3">You can change these details any time in Settings.</p>
    </div>
  );
}


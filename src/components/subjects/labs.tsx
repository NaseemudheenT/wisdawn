"use client";

import { useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import type { LabId } from "@/data/subjects";
import { cn } from "@/lib/cn";
import { Glyph } from "@/components/ui/glyph";

/**
 * Hands-on labs: the learner changes the numbers and sees the result straight away. Each lab is small,
 * honest about its assumptions, and works without the internet.
 */
export function Lab({ id }: { id: LabId }) {
  switch (id) {
    case "compound":
      return <Compound />;
    case "budget":
      return <Budget />;
    case "breakeven":
      return <BreakEven />;
    case "planets":
      return <Planets />;
    case "lightspeed":
      return <LightSpeed />;
    case "dive":
      return <Dive />;
    case "heart":
      return <Heart />;
    case "carbon":
      return <Carbon />;
    case "binary":
      return <Binary />;
    case "coins":
      return <Coins />;
    case "powers":
      return <Powers />;
  }
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show: string }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center justify-between text-small font-bold">
        {label}
        <span className="tabular rounded-full bg-ink-soft px-2.5 py-0.5 text-ink">{show}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--ink)]" />
    </label>
  );
}

function Result({ children }: { children: ReactNode }) {
  return <div className="rounded-xl bg-[linear-gradient(135deg,var(--ink),color-mix(in_oklab,var(--ink)_60%,#000))] p-4 text-white">{children}</div>;
}

/* Money: compound interest, with a growing bar for each year. */
function Compound() {
  const [p, setP] = useState(10000);
  const [r, setR] = useState(8);
  const [y, setY] = useState(10);
  const [m, setM] = useState(0);
  const years = useMemo(() => {
    const out: { y: number; total: number; paid: number }[] = [];
    let total = p;
    let paid = p;
    for (let i = 1; i <= y; i++) {
      total = total * (1 + r / 100) + m * 12;
      paid += m * 12;
      out.push({ y: i, total, paid });
    }
    return out;
  }, [p, r, y, m]);
  const last = years[years.length - 1] ?? { total: p, paid: p };
  const max = Math.max(...years.map((x) => x.total), 1);
  return (
    <div className="grid gap-4">
      <Slider label="You put in" value={p} min={1000} max={200000} step={1000} onChange={setP} show={inr(p)} />
      <Slider label="Added every month" value={m} min={0} max={10000} step={500} onChange={setM} show={inr(m)} />
      <Slider label="Interest a year" value={r} min={1} max={15} onChange={setR} show={`${r}%`} />
      <Slider label="Years" value={y} min={1} max={40} onChange={setY} show={`${y}`} />
      <div className="flex h-36 items-end gap-[3px] rounded-xl bg-subtle p-3" aria-hidden>
        {years.map((x) => (
          <div key={x.y} className="relative flex-1">
            <motion.div className="rounded-t bg-ink/80" initial={false} animate={{ height: `${(x.total / max) * 110}px` }} transition={{ type: "spring", stiffness: 200, damping: 24 }} />
            <div className="absolute bottom-0 w-full rounded-t bg-fg/25" style={{ height: `${(x.paid / max) * 110}px` }} />
          </div>
        ))}
      </div>
      <Result>
        <p className="text-small font-semibold opacity-85">After {y} years</p>
        <p className="font-display text-h1 font-[800]">{inr(last.total)}</p>
        <p className="text-small font-semibold opacity-90">
          You put in {inr(last.paid)}; interest earned {inr(last.total - last.paid)}. Rule of 72: doubles in about {Math.round(72 / r)} years.
        </p>
      </Result>
    </div>
  );
}

/* Money: the 50/30/20 budget split. */
function Budget() {
  const [income, setIncome] = useState(30000);
  const [needs, setNeeds] = useState(50);
  const [wants, setWants] = useState(30);
  const save = Math.max(0, 100 - needs - wants);
  const parts = [
    { name: "Needs", pct: needs, c: "#3b6fd6" },
    { name: "Wants", pct: wants, c: "#ff9a2e" },
    { name: "Savings", pct: save, c: "#2fbf7a" },
  ];
  return (
    <div className="grid gap-4">
      <Slider label="Monthly income" value={income} min={5000} max={200000} step={1000} onChange={setIncome} show={inr(income)} />
      <Slider label="Needs" value={needs} min={20} max={80} onChange={(v) => setNeeds(Math.min(v, 100 - wants))} show={`${needs}%`} />
      <Slider label="Wants" value={wants} min={0} max={60} onChange={(v) => setWants(Math.min(v, 100 - needs))} show={`${wants}%`} />
      <div className="flex h-10 overflow-hidden rounded-full" aria-hidden>
        {parts.map((x) => (
          <motion.div key={x.name} className="grid place-items-center text-[12px] font-bold text-white" style={{ background: x.c }} animate={{ width: `${x.pct}%` }}>
            {x.pct >= 12 ? x.name : ""}
          </motion.div>
        ))}
      </div>
      <Result>
        <p className="font-display text-h3 font-[700]">
          Needs {inr((income * needs) / 100)} · Wants {inr((income * wants) / 100)} · Savings {inr((income * save) / 100)}
        </p>
        <p className="text-small font-semibold opacity-90">{save >= 20 ? "Great: you save at least 20%." : `Try to save at least 20%: that is ${inr(income * 0.2)} a month.`}</p>
      </Result>
    </div>
  );
}

/* Business: the break-even point on a chart of costs and revenue. */
function BreakEven() {
  const [fixed, setFixed] = useState(20000);
  const [price, setPrice] = useState(100);
  const [vc, setVc] = useState(60);
  const unit = price - vc;
  const be = unit > 0 ? Math.ceil(fixed / unit) : Infinity;
  const maxQ = Number.isFinite(be) ? Math.max(10, be * 2) : 1000;
  const W = 300;
  const H = 140;
  const maxY = Math.max(fixed + vc * maxQ, price * maxQ);
  const px = (q: number) => (q / maxQ) * W;
  const py = (v: number) => H - (v / maxY) * H;
  return (
    <div className="grid gap-4">
      <Slider label="Fixed costs a month" value={fixed} min={1000} max={100000} step={1000} onChange={setFixed} show={inr(fixed)} />
      <Slider label="Price per item" value={price} min={10} max={500} step={5} onChange={setPrice} show={inr(price)} />
      <Slider label="Variable cost per item" value={vc} min={5} max={400} step={5} onChange={setVc} show={inr(vc)} />
      <svg viewBox={`-6 -6 ${W + 12} ${H + 20}`} className="w-full rounded-xl bg-subtle" role="img" aria-label="Costs and revenue chart">
        <line x1={0} y1={py(fixed)} x2={W} y2={py(fixed + vc * maxQ)} stroke="#ff6b6b" strokeWidth="2.5" />
        <line x1={0} y1={H} x2={W} y2={py(price * maxQ)} stroke="#2fbf7a" strokeWidth="2.5" />
        {Number.isFinite(be) ? <circle cx={px(be)} cy={py(price * be)} r="5" fill="var(--ink)" /> : null}
        <text x="4" y={H + 12} fontSize="9" fill="currentColor">0 items</text>
        <text x={W - 4} y={H + 12} fontSize="9" fill="currentColor" textAnchor="end">{maxQ} items</text>
      </svg>
      <p className="flex gap-4 text-caption font-bold">
        <span className="text-[#ff6b6b]">— Total costs</span>
        <span className="text-[#2fbf7a]">— Revenue</span>
      </p>
      <Result>
        {unit > 0 ? (
          <>
            <p className="font-display text-h2 font-[800]">Break even at {be.toLocaleString("en-IN")} items a month</p>
            <p className="text-small font-semibold opacity-90">Each sale adds {inr(unit)} towards fixed costs, then becomes profit.</p>
          </>
        ) : (
          <p className="font-display text-h3 font-[700]">The price must be higher than the variable cost, or every sale loses money.</p>
        )}
      </Result>
    </div>
  );
}

/* Space: your weight on each world (surface gravity relative to Earth, NASA fact sheets, rounded). */
const WORLDS: [string, number, string][] = [
  ["Mercury", 0.38, "#b5a99a"],
  ["Venus", 0.91, "#e6c27a"],
  ["Earth", 1, "#3b8de6"],
  ["Moon", 0.165, "#c9ccd6"],
  ["Mars", 0.38, "#d9643a"],
  ["Jupiter", 2.53, "#d9a46a"],
  ["Saturn", 1.07, "#e8d08a"],
  ["Uranus", 0.89, "#8fd8e0"],
  ["Neptune", 1.14, "#4a6fe0"],
];
function Planets() {
  const [kg, setKg] = useState(40);
  return (
    <div className="grid gap-4">
      <Slider label="Your weight on Earth" value={kg} min={10} max={120} onChange={setKg} show={`${kg} kg`} />
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {WORLDS.map(([n, g, c]) => (
          <li key={n} className="grid place-items-center gap-1 rounded-xl bg-subtle p-2 text-center">
            <motion.span className="rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 35%, #fff8, ${c})` }} animate={{ width: 18 + g * 14, height: 18 + g * 14 }} />
            <span className="text-caption font-bold">{n}</span>
            <span className="tabular text-small font-[700]">{(kg * g).toFixed(1)} kg</span>
          </li>
        ))}
      </ul>
      <p className="text-caption font-semibold text-fg-3">Gas giants have no surface: their figure is for the cloud tops.</p>
    </div>
  );
}

/* Space: how long light (and radio) takes to cross space. */
const DIST: [string, number][] = [
  ["Moon", 384_400],
  ["Sun", 149_600_000],
  ["Mars (closest)", 54_600_000],
  ["Mars (farthest)", 401_000_000],
  ["Jupiter (average)", 778_000_000],
];
function LightSpeed() {
  const [pick, setPick] = useState(1);
  const [d, km] = [DIST[pick][0], DIST[pick][1]];
  const secs = km / 299_792;
  const nice = secs < 60 ? `${secs.toFixed(1)} seconds` : `${Math.floor(secs / 60)} min ${Math.round(secs % 60)} s`;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {DIST.map(([n], i) => (
          <button key={n} type="button" onClick={() => setPick(i)} aria-pressed={pick === i} className={cn("h-9 rounded-full px-3 text-small font-bold", pick === i ? "bg-brand text-white" : "bg-subtle")}>
            {n}
          </button>
        ))}
      </div>
      <div className="relative h-14 overflow-hidden rounded-xl bg-[#0b0a2a]" aria-hidden>
        <span className="absolute left-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-[#3b8de6]" />
        <motion.span key={pick} className="absolute top-1/2 h-1 w-10 -translate-y-1/2 rounded bg-[linear-gradient(90deg,transparent,#fff7c2)]" initial={{ left: "8%" }} animate={{ left: "88%" }} transition={{ duration: Math.min(4, 0.6 + Math.log10(secs + 1)), ease: "linear", repeat: Infinity }} />
        <span className="absolute right-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-[#d9a46a]" />
      </div>
      <Result>
        <p className="text-small font-semibold opacity-85">Earth to {d}: {km.toLocaleString("en-IN")} km</p>
        <p className="font-display text-h1 font-[800]">{nice}</p>
        <p className="text-small font-semibold opacity-90">at 299,792 km every second</p>
      </Result>
    </div>
  );
}

/* Oceans: dive down and watch light, pressure and life change. */
const ZONES: [number, string, string, string][] = [
  [0, "Sunlight zone", "Plants, coral reefs, most fish", "#2bb8e6"],
  [200, "Twilight zone", "Squid, lanternfish, swordfish", "#145f9c"],
  [1000, "Midnight zone", "Anglerfish, giant squid, glowing jellies", "#0a2c5a"],
  [4000, "The abyss", "Sea cucumbers, tripod fish", "#06183a"],
  [6000, "The trenches", "Snailfish, amphipods", "#020b1f"],
];
function Dive() {
  const [depth, setDepth] = useState(50);
  const zone = [...ZONES].reverse().find(([d]) => depth >= d)!;
  const atm = 1 + depth / 10;
  const light = Math.max(0, 100 * Math.exp(-depth / 40));
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <div className="grid gap-4">
        <Slider label="Depth" value={depth} min={0} max={10900} step={10} onChange={setDepth} show={`${depth.toLocaleString("en-IN")} m`} />
        <Result>
          <p className="font-display text-h2 font-[800]">{zone[1]}</p>
          <p className="text-small font-semibold opacity-90">Life here: {zone[2]}</p>
          <p className="mt-2 text-small font-semibold">
            Pressure ≈ {atm.toFixed(0)} atmospheres · Sunlight ≈ {light < 0.1 ? "none" : `${light.toFixed(1)}%`}
          </p>
        </Result>
      </div>
      <div className="relative h-56 w-full overflow-hidden rounded-xl sm:w-24" style={{ background: "linear-gradient(180deg,#7fe0ff,#0a5e9c 30%,#06325e 60%,#020b1f)" }} aria-hidden>
        <motion.span className="absolute left-1/2 text-white" animate={{ top: `${(Math.log10(depth + 10) / Math.log10(10910)) * 88}%` }} style={{ translate: "-50% 0" }}>
          <Glyph e="🤿" size={24} />
        </motion.span>
      </div>
    </div>
  );
}

/* Body: a beating heart at the learner's pulse, and how much blood it moves. */
function Heart() {
  const [bpm, setBpm] = useState(72);
  const litres = (bpm * 0.07).toFixed(1);
  const day = Math.round(bpm * 0.07 * 60 * 24).toLocaleString("en-IN");
  return (
    <div className="grid gap-4">
      <Slider label="Heart rate" value={bpm} min={40} max={180} onChange={setBpm} show={`${bpm} beats a minute`} />
      <div className="grid place-items-center py-3" aria-hidden>
        <motion.span className="leading-none text-[#e5484d]" animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 60 / bpm, repeat: Infinity, ease: "easeOut" }}>
          <Glyph e="❤️" size={72} />
        </motion.span>
      </div>
      <Result>
        <p className="font-display text-h2 font-[800]">About {litres} litres a minute</p>
        <p className="text-small font-semibold opacity-90">That is about {day} litres a day (each beat moves about 70 ml at rest).</p>
      </Result>
    </div>
  );
}

/* Climate: a weekly carbon footprint from approximate average emission factors. */
function Carbon() {
  const [car, setCar] = useState(50);
  const [bus, setBus] = useState(20);
  const [kwh, setKwh] = useState(25);
  const [meat, setMeat] = useState(3);
  // kg CO2e: petrol car ~0.17/km, bus ~0.1/km per passenger, grid power ~0.7/kWh (India), a meat meal ~3, a plant meal ~0.7
  const parts = [
    { name: "Car", kg: car * 0.17, c: "#ff6b6b" },
    { name: "Bus", kg: bus * 0.1, c: "#ff9a2e" },
    { name: "Electricity", kg: kwh * 0.7, c: "#f0b44a" },
    { name: "Food", kg: meat * 3 + (21 - meat) * 0.7, c: "#2fbf7a" },
  ];
  const total = parts.reduce((n, x) => n + x.kg, 0);
  return (
    <div className="grid gap-4">
      <Slider label="Car km this week" value={car} min={0} max={500} step={5} onChange={setCar} show={`${car} km`} />
      <Slider label="Bus or train km" value={bus} min={0} max={500} step={5} onChange={setBus} show={`${bus} km`} />
      <Slider label="Electricity" value={kwh} min={0} max={150} onChange={setKwh} show={`${kwh} kWh`} />
      <Slider label="Meals with meat (of 21)" value={meat} min={0} max={21} onChange={setMeat} show={`${meat}`} />
      <div className="flex h-8 overflow-hidden rounded-full" aria-hidden>
        {parts.map((x) => (
          <motion.div key={x.name} style={{ background: x.c }} animate={{ width: `${(x.kg / total) * 100}%` }} />
        ))}
      </div>
      <Result>
        <p className="font-display text-h1 font-[800]">{total.toFixed(0)} kg CO₂ a week</p>
        <p className="text-small font-semibold opacity-90">{parts.map((x) => `${x.name} ${x.kg.toFixed(0)} kg`).join(" · ")}. Rough averages; real values vary.</p>
      </Result>
    </div>
  );
}

/* Technology: flip bits and watch the number change. */
function Binary() {
  const [bits, setBits] = useState([0, 0, 0, 0, 1, 1, 0, 1]);
  const value = bits.reduce((n, b, i) => n + b * 2 ** (7 - i), 0);
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-8 gap-1.5">
        {bits.map((b, i) => (
          <button key={i} type="button" aria-pressed={b === 1} aria-label={`Bit worth ${2 ** (7 - i)}: ${b}`} onClick={() => setBits((x) => x.map((v, k) => (k === i ? 1 - v : v)))} className={cn("grid h-16 place-items-center rounded-xl font-display text-h2 font-[800] transition-colors", b ? "bg-brand text-white" : "bg-subtle text-fg-2")}>
            {b}
            <span className="text-[10px] font-bold opacity-70">{2 ** (7 - i)}</span>
          </button>
        ))}
      </div>
      <Result>
        <p className="font-display text-h1 font-[800]">{value}</p>
        <p className="text-small font-semibold opacity-90">
          {bits.join("")} = {bits.map((b, i) => (b ? 2 ** (7 - i) : 0)).filter(Boolean).join(" + ") || "0"}
          {value >= 32 && value < 127 ? ` · as a letter: “${String.fromCharCode(value)}”` : ""}
        </p>
      </Result>
    </div>
  );
}

/* Thinking: flip many coins and watch the share of heads settle near one half. */
function Coins() {
  const [flips, setFlips] = useState<number[]>([]);
  const add = (n: number) => {
    const fresh = Array.from({ length: n }, () => (Math.random() < 0.5 ? 1 : 0));
    setFlips((f) => [...f, ...fresh].slice(-5000));
  };
  const heads = flips.reduce((n, x) => n + x, 0);
  const share = flips.length ? heads / flips.length : 0;
  const points = useMemo(() => {
    const out: number[] = [];
    for (let i = 0, h = 0; i < flips.length; i++) {
      h += flips[i];
      out.push(h / (i + 1));
    }
    return out;
  }, [flips]);
  const W = 300;
  const H = 100;
  const step = Math.max(1, Math.floor(points.length / 150));
  const d = points
    .filter((_, i) => i % step === 0)
    .map((p, i, arr) => `${i === 0 ? "M" : "L"}${(i / Math.max(1, arr.length - 1)) * W} ${H - p * H}`)
    .join(" ");
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {[1, 10, 100, 1000].map((n) => (
          <button key={n} type="button" onClick={() => add(n)} className="h-10 rounded-xl bg-brand px-4 font-bold text-white active:scale-95">
            Flip {n}
          </button>
        ))}
        <button type="button" onClick={() => setFlips([])} className="h-10 rounded-xl bg-subtle px-4 font-bold">
          Reset
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-subtle" role="img" aria-label="Share of heads over time">
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="currentColor" strokeDasharray="4 4" opacity="0.4" />
        <path d={d} fill="none" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <Result>
        <p className="font-display text-h2 font-[800]">
          {flips.length ? `${(share * 100).toFixed(1)}% heads` : "Flip some coins"}
        </p>
        <p className="text-small font-semibold opacity-90">{flips.length} flips · the dashed line is the true chance, 50%</p>
      </Result>
    </div>
  );
}

/* Civics: sort jobs to the three powers of government. */
const JOBS: [string, 0 | 1 | 2][] = [
  ["Passes a new law on road safety", 0],
  ["A judge rules a law breaks the constitution", 2],
  ["A minister runs the health department", 1],
  ["Debates and votes on the budget", 0],
  ["Decides a case between two companies", 2],
  ["Police and officials carry out the law", 1],
];
function Powers() {
  const [ans, setAns] = useState<Record<number, number>>({});
  const names = ["Legislature", "Executive", "Judiciary"];
  const score = JOBS.filter(([, a], i) => ans[i] === a).length;
  return (
    <div className="grid gap-3">
      {JOBS.map(([text, right], i) => (
        <div key={text} className="grid gap-2 rounded-xl bg-subtle p-3">
          <p className="font-semibold">{text}</p>
          <div className="flex flex-wrap gap-2">
            {names.map((n, k) => (
              <button key={n} type="button" onClick={() => setAns((x) => ({ ...x, [i]: k }))} aria-pressed={ans[i] === k} className={cn("h-9 rounded-full px-3 text-small font-bold", ans[i] === k ? (k === right ? "bg-ok text-white" : "bg-bad text-white") : "bg-elevated")}>
                {n}
              </button>
            ))}
          </div>
        </div>
      ))}
      <Result>
        <p className="font-display text-h3 font-[700]">
          {score} of {JOBS.length} right
        </p>
      </Result>
    </div>
  );
}

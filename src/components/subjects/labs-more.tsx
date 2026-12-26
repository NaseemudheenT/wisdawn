"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { LabId, MoreLabId } from "@/data/subjects";
import { inr, Result, Slider } from "./lab-parts";
import { cn } from "@/lib/cn";

const MORE: MoreLabId[] = ["percent", "ratio", "motion", "forces", "ohm", "ph", "market", "timezone", "thirds", "inflation"];
export const isMoreLab = (id: LabId): id is MoreLabId => (MORE as string[]).includes(id);

/** More hands-on labs, one for each idea that is best understood by changing the numbers yourself. */
export function MoreLab({ id }: { id: MoreLabId }) {
  switch (id) {
    case "percent":
      return <Percent />;
    case "ratio":
      return <Ratio />;
    case "motion":
      return <Motion />;
    case "forces":
      return <Forces />;
    case "ohm":
      return <Ohm />;
    case "ph":
      return <Ph />;
    case "market":
      return <Market />;
    case "timezone":
      return <TimeZone />;
    case "thirds":
      return <Thirds />;
    case "inflation":
      return <Inflation />;
  }
}

const round = (n: number, d = 2) => Number(n.toFixed(d)).toLocaleString("en-GB", { maximumFractionDigits: d });

/* Maths: a sale price, and why a rise and a fall of the same size don't cancel. */
function Percent() {
  const [price, setPrice] = useState(1200);
  const [off, setOff] = useState(30);
  const [from, setFrom] = useState(400);
  const [to, setTo] = useState(500);
  const change = ((to - from) / from) * 100;
  const back = ((from - to) / to) * 100;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        <p className="font-display text-h3 font-[650]">The sale</p>
        <Slider label="Price" value={price} min={100} max={10000} step={50} onChange={setPrice} show={inr(price)} />
        <Slider label="Discount" value={off} min={0} max={90} onChange={setOff} show={`${off}% off`} />
        <Result>
          <p className="font-display text-h2 font-[800]">You pay {inr(price * (1 - off / 100))}</p>
          <p className="text-small font-semibold opacity-90">
            {price} × {round(1 - off / 100)} = {round(price * (1 - off / 100))}. You save {inr((price * off) / 100)}.
          </p>
        </Result>
      </div>
      <div className="grid gap-3">
        <p className="font-display text-h3 font-[650]">Percentage change</p>
        <Slider label="Old value" value={from} min={10} max={1000} step={10} onChange={setFrom} show={String(from)} />
        <Slider label="New value" value={to} min={10} max={1000} step={10} onChange={setTo} show={String(to)} />
        <Result>
          <p className="font-display text-h3 font-[750]">
            {change >= 0 ? "A rise" : "A fall"} of {round(Math.abs(change), 1)}%
          </p>
          <p className="text-small font-semibold opacity-90">
            ({to} − {from}) ÷ {from} × 100. Going back from {to} to {from} is {back >= 0 ? "a rise" : "a fall"} of {round(Math.abs(back), 1)}%: the starting value is different.
          </p>
        </Result>
      </div>
    </div>
  );
}

/* Maths: sharing in a ratio, and the unitary method. */
function Ratio() {
  const [amount, setAmount] = useState(900);
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [n, setN] = useState(4);
  const [cost, setCost] = useState(60);
  const [want, setWant] = useState(7);
  const part = amount / (a + b);
  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        <p className="font-display text-h3 font-[650]">Share it out</p>
        <Slider label="Amount" value={amount} min={100} max={10000} step={100} onChange={setAmount} show={inr(amount)} />
        <div className="grid grid-cols-2 gap-3">
          <Slider label="First share" value={a} min={1} max={10} onChange={setA} show={`${a} parts`} />
          <Slider label="Second share" value={b} min={1} max={10} onChange={setB} show={`${b} parts`} />
        </div>
        <div className="flex h-10 overflow-hidden rounded-full text-[12px] font-bold text-white" aria-hidden>
          <motion.div className="grid place-items-center bg-[#3b6fd6]" animate={{ width: `${(a / (a + b)) * 100}%` }}>{inr(part * a)}</motion.div>
          <motion.div className="grid place-items-center bg-[#ff9a2e]" animate={{ width: `${(b / (a + b)) * 100}%` }}>{inr(part * b)}</motion.div>
        </div>
        <Result>
          <p className="font-display text-h3 font-[750]">
            {a} : {b} gives {inr(part * a)} and {inr(part * b)}
          </p>
          <p className="text-small font-semibold opacity-90">
            {a} + {b} = {a + b} parts. One part is {inr(amount)} ÷ {a + b} = {inr(part)}.
          </p>
        </Result>
      </div>
      <div className="grid gap-3">
        <p className="font-display text-h3 font-[650]">Find one, then scale</p>
        <div className="grid grid-cols-2 gap-3">
          <Slider label="Items" value={n} min={1} max={12} onChange={setN} show={String(n)} />
          <Slider label="They cost" value={cost} min={10} max={1000} step={10} onChange={setCost} show={inr(cost)} />
        </div>
        <Slider label="How many do you want?" value={want} min={1} max={30} onChange={setWant} show={String(want)} />
        <Result>
          <p className="font-display text-h3 font-[750]">
            {want} cost {inr((cost / n) * want)}
          </p>
          <p className="text-small font-semibold opacity-90">
            One costs {inr(cost)} ÷ {n} = ₹{round(cost / n)}; then × {want}.
          </p>
        </Result>
      </div>
    </div>
  );
}

/* Physics: speed from distance and time; velocity and distance under steady acceleration. */
function Motion() {
  const reduce = useReducedMotion();
  const [u, setU] = useState(0);
  const [acc, setAcc] = useState(2);
  const [t, setT] = useState(5);
  const v = u + acc * t;
  const s = u * t + 0.5 * acc * t * t;
  const marks = Array.from({ length: t + 1 }, (_, i) => u * i + 0.5 * acc * i * i);
  const far = Math.max(s, 1);
  return (
    <div className="grid gap-4">
      <Slider label="Starting speed (u)" value={u} min={0} max={30} onChange={setU} show={`${u} m/s`} />
      <Slider label="Acceleration (a)" value={acc} min={-3} max={10} step={0.5} onChange={setAcc} show={`${acc} m/s²`} />
      <Slider label="Time (t)" value={t} min={1} max={12} onChange={setT} show={`${t} s`} />
      <div className="relative h-16 rounded-xl bg-subtle" aria-label="Where the car is each second">
        <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-line" />
        {marks.map((m, i) => (
          <span key={i} className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/70" style={{ left: `calc(12px + ${(Math.max(0, m) / far) * 100}% * 0.94)` }} title={`${i} s`} />
        ))}
        <motion.span className="absolute top-1/2 h-6 w-10 -translate-y-1/2 rounded-md bg-[#ff7a3d] shadow" initial={false} animate={{ left: `calc(${(Math.max(0, s) / far) * 94}% - 8px)` }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }} />
      </div>
      <p className="text-caption font-semibold text-fg-2">The dots show where the car is after each second. With acceleration they spread out: it covers more ground every second.</p>
      <Result>
        <p className="font-display text-h3 font-[750]">
          After {t} s: {round(v, 1)} m/s, and {round(s, 1)} m covered
        </p>
        <p className="text-small font-semibold opacity-90">
          v = u + at = {u} + {acc} × {t}. s = ut + ½at² = {u} × {t} + ½ × {acc} × {t}².{v < 0 ? " A negative velocity means it is now going backwards." : ""}
        </p>
      </Result>
    </div>
  );
}

/* Physics: F = ma, with a trolley that speeds up faster for a bigger force or a smaller mass. */
function Forces() {
  const reduce = useReducedMotion();
  const [m, setM] = useState(2);
  const [f, setF] = useState(10);
  const [run, setRun] = useState(0);
  const a = f / m;
  // time to cross a 10 m track from rest: s = ½at²
  const cross = a > 0 ? Math.sqrt((2 * 10) / a) : Infinity;
  return (
    <div className="grid gap-4">
      <Slider label="Mass" value={m} min={1} max={50} onChange={setM} show={`${m} kg`} />
      <Slider label="Unbalanced force" value={f} min={0} max={200} step={5} onChange={setF} show={`${f} N`} />
      <div className="relative h-20 overflow-hidden rounded-xl bg-subtle">
        <div className="absolute inset-x-0 bottom-3 h-1 bg-line" />
        <motion.div
          key={run}
          className="absolute bottom-4 grid h-10 w-16 place-items-center rounded-lg bg-[#3b6fd6] text-[11px] font-bold text-white shadow"
          initial={{ left: "2%" }}
          animate={run && a > 0 && !reduce ? { left: "78%" } : { left: "2%" }}
          transition={run && a > 0 ? { duration: Math.min(8, cross / 2), ease: [0.5, 0, 1, 1] } : { duration: 0 }}
        >
          {m} kg
        </motion.div>
      </div>
      <button type="button" onClick={() => setRun((r) => r + 1)} className="h-11 rounded-xl bg-brand px-5 font-bold text-white">
        Push it
      </button>
      <Result>
        <p className="font-display text-h3 font-[750]">a = F ÷ m = {f} ÷ {m} = {round(a)} m/s²</p>
        <p className="text-small font-semibold opacity-90">
          {a > 0 ? `From rest it crosses a 10 m track in about ${round(cross, 1)} s. Double the force and the acceleration doubles; double the mass and it halves.` : "No unbalanced force: it stays still (Newton's first law)."}
        </p>
      </Result>
    </div>
  );
}

/* Physics: Ohm's law and power, with a bulb that glows with the power and a running cost. */
function Ohm() {
  const [v, setV] = useState(230);
  const [r, setR] = useState(46);
  const [hours, setHours] = useState(3);
  const [rate, setRate] = useState(8);
  const i = v / r;
  const p = v * i;
  const kwh = (p * hours) / 1000;
  const glow = Math.min(1, p / 1500);
  return (
    <div className="grid gap-4">
      <Slider label="Voltage (V)" value={v} min={1} max={240} onChange={setV} show={`${v} V`} />
      <Slider label="Resistance (R)" value={r} min={1} max={500} onChange={setR} show={`${r} Ω`} />
      <div className="flex items-center gap-4 rounded-xl bg-[#0d1028] p-4">
        <svg viewBox="0 0 60 80" className="h-20 w-16 shrink-0" aria-hidden>
          <circle cx="30" cy="30" r="22" fill={`rgba(255,200,80,${0.15 + glow * 0.85})`} style={{ filter: `drop-shadow(0 0 ${4 + glow * 24}px rgba(255,190,60,${glow}))` }} />
          <rect x="20" y="52" width="20" height="16" rx="3" fill="#8a93b8" />
          <path d="M24 34 l3-8 l3 8 l3-8 l3 8" stroke="#5a3a00" strokeWidth="1.6" fill="none" />
        </svg>
        <p className="text-small font-semibold text-white/85">The bulb glows with the power. Lower resistance lets more current through, so more power is used.</p>
      </div>
      <Result>
        <p className="font-display text-h3 font-[750]">
          I = V ÷ R = {round(i)} A · P = V × I = {round(p, 0)} W
        </p>
        <p className="text-small font-semibold opacity-90">Energy = power × time.</p>
      </Result>
      <div className="grid grid-cols-2 gap-3">
        <Slider label="Hours on" value={hours} min={1} max={24} onChange={setHours} show={`${hours} h`} />
        <Slider label="Price per kWh" value={rate} min={1} max={20} onChange={setRate} show={inr(rate)} />
      </div>
      <p className="rounded-xl bg-subtle p-3 text-small font-bold">
        {round(p, 0)} W for {hours} h = {round(kwh)} kWh, about {inr(kwh * rate)} on the bill.
      </p>
    </div>
  );
}

/* Chemistry: the pH scale with an indicator colour and everyday examples (typical values). */
const PH_EXAMPLES: [number, string][] = [
  [1, "Stomach acid"],
  [2, "Lemon juice"],
  [3, "Vinegar"],
  [5, "Black coffee"],
  [6.5, "Milk"],
  [7, "Pure water"],
  [7.4, "Blood"],
  [8.3, "Baking soda in water"],
  [10, "Soapy water"],
  [11, "Household ammonia"],
  [12.5, "Bleach"],
];
const PH_COLOURS = ["#d7263d", "#e8432d", "#f26a21", "#f7941d", "#fbb829", "#f6d32d", "#c6d93a", "#5cb85c", "#2e9e6a", "#1f8a8a", "#2a6fb5", "#3553a8", "#4a3e9c", "#5b2e8f", "#4a1f78"];
function Ph() {
  const [ph, setPh] = useState(7);
  const near = PH_EXAMPLES.reduce((a, b) => (Math.abs(b[0] - ph) < Math.abs(a[0] - ph) ? b : a));
  const kind = ph < 7 ? "acidic" : ph > 7 ? "basic (alkaline)" : "neutral";
  const times = Math.round(10 ** Math.abs(7 - ph));
  return (
    <div className="grid gap-4">
      <Slider label="pH" value={ph} min={0} max={14} step={0.5} onChange={setPh} show={String(ph)} />
      <div className="flex h-10 overflow-hidden rounded-full" aria-hidden>
        {PH_COLOURS.map((c, k) => (
          <div key={k} className={cn("flex-1 transition-transform", Math.round(ph) === k && "scale-y-125 ring-2 ring-white")} style={{ background: c }} />
        ))}
      </div>
      <div className="flex items-center gap-4 rounded-xl bg-subtle p-4">
        <motion.span className="size-14 shrink-0 rounded-full shadow-inner" animate={{ backgroundColor: PH_COLOURS[Math.round(ph)] }} aria-hidden />
        <p className="text-small font-semibold">
          Universal indicator turns this colour. Close to pH {ph}: <span className="font-bold">{near[1]}</span> (about pH {near[0]}).
        </p>
      </div>
      <Result>
        <p className="font-display text-h3 font-[750]">pH {ph} is {kind}</p>
        <p className="text-small font-semibold opacity-90">
          {ph === 7 ? "Pure water at room temperature." : `Each step on the scale is ten times stronger: pH ${ph} is about ${times.toLocaleString("en-GB")} times more ${ph < 7 ? "acidic" : "basic"} than pure water.`}
        </p>
      </Result>
      <p className="text-caption font-semibold text-fg-3">Examples are typical values; real ones vary a little.</p>
    </div>
  );
}

/* Economics: supply and demand lines; shift them and watch the market price and quantity move. */
function Market() {
  const [dShift, setDShift] = useState(0);
  const [sShift, setSShift] = useState(0);
  // demand: P = 100 + dShift − Q ; supply: P = 20 − sShift + Q
  const q = (100 + dShift - (20 - sShift)) / 2;
  const p = 100 + dShift - q;
  const W = 300;
  const H = 220;
  const x = (qq: number) => 30 + (qq / 100) * (W - 40);
  const y = (pp: number) => H - 25 - (pp / 140) * (H - 40);
  const line = (p0: number, slope: number) => `M${x(0)},${y(p0)} L${x(100)},${y(p0 + slope * 100)}`;
  return (
    <div className="grid gap-4">
      <Slider label="Demand (people want more or less)" value={dShift} min={-30} max={30} step={5} onChange={setDShift} show={dShift === 0 ? "as usual" : dShift > 0 ? `+${dShift}` : String(dShift)} />
      <Slider label="Supply (more or less on offer)" value={sShift} min={-30} max={30} step={5} onChange={setSShift} show={sShift === 0 ? "as usual" : sShift > 0 ? `+${sShift}` : String(sShift)} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-subtle" role="img" aria-label={`Market price ${Math.round(p)}, quantity ${Math.round(q)}`}>
        <line x1={x(0)} y1={y(0)} x2={x(100)} y2={y(0)} stroke="currentColor" opacity="0.3" />
        <line x1={x(0)} y1={y(0)} x2={x(0)} y2={y(140)} stroke="currentColor" opacity="0.3" />
        <text x={x(100)} y={y(0) + 16} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.7">quantity</text>
        <text x={x(0) + 4} y={y(140) + 4} fontSize="10" fill="currentColor" opacity="0.7">price</text>
        <path d={line(100, -1)} stroke="#3b6fd6" strokeWidth="3" fill="none" opacity="0.25" />
        <path d={line(20, 1)} stroke="#ff7a3d" strokeWidth="3" fill="none" opacity="0.25" />
        <motion.path initial={false} animate={{ d: line(100 + dShift, -1) }} stroke="#3b6fd6" strokeWidth="3" fill="none" />
        <motion.path initial={false} animate={{ d: line(20 - sShift, 1) }} stroke="#ff7a3d" strokeWidth="3" fill="none" />
        <motion.circle initial={false} animate={{ cx: x(q), cy: y(p) }} r="6" fill="#2fbf7a" stroke="white" strokeWidth="2" />
        <text x={x(96)} y={y(100 + dShift - 96) - 6} textAnchor="end" fontSize="11" fontWeight="700" fill="#3b6fd6">demand</text>
        <text x={x(96)} y={y(20 - sShift + 96) + 14} textAnchor="end" fontSize="11" fontWeight="700" fill="#ff7a3d">supply</text>
      </svg>
      <Result>
        <p className="font-display text-h3 font-[750]">
          Market price {inr(p)} · {Math.round(q)} sold
        </p>
        <p className="text-small font-semibold opacity-90">
          {p > 60 ? `The price is ${inr(p - 60)} higher than usual.` : p < 60 ? `The price is ${inr(60 - p)} lower than usual.` : "Where the two lines cross: the equilibrium."} More demand or less supply pushes the price up; less demand or more supply pulls it down.
        </p>
      </Result>
    </div>
  );
}

/* Geography: longitude and time: 15° of longitude is an hour of sun time; clocks follow time zones. */
const PLACES: { name: string; lon: number; zone: number; zoneName: string }[] = [
  { name: "London", lon: -0.1, zone: 0, zoneName: "UTC" },
  { name: "New Delhi", lon: 77.2, zone: 5.5, zoneName: "UTC+5:30" },
  { name: "Tokyo", lon: 139.7, zone: 9, zoneName: "UTC+9" },
  { name: "New York", lon: -74, zone: -5, zoneName: "UTC−5 (winter)" },
];
const hm = (h: number) => {
  const m = Math.round(((h % 24) + 24) % 24 * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
function TimeZone() {
  const [lon, setLon] = useState(77);
  const sun = lon / 15;
  return (
    <div className="grid gap-4">
      <Slider label="Longitude" value={lon} min={-180} max={180} onChange={setLon} show={`${Math.abs(lon)}° ${lon >= 0 ? "E" : "W"}`} />
      <div className="relative h-14 overflow-hidden rounded-xl bg-[linear-gradient(90deg,#0d1b4d,#2f6bff_50%,#0d1b4d)]" aria-hidden>
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/60" />
        <motion.div className="absolute inset-y-1 w-1.5 -translate-x-1/2 rounded-full bg-[#ffd36b] shadow-[0_0_12px_#ffd36b]" initial={false} animate={{ left: `${((lon + 180) / 360) * 100}%` }} />
        <span className="absolute bottom-1 left-1/2 ml-1 text-[10px] font-bold text-white/80">Greenwich 0°</span>
      </div>
      <Result>
        <p className="font-display text-h3 font-[750]">When it is 12:00 at Greenwich, the sun here says {hm(12 + sun)}</p>
        <p className="text-small font-semibold opacity-90">
          {round(Math.abs(lon), 0)}° ÷ 15° per hour = {round(Math.abs(sun), 2)} hours {lon >= 0 ? "ahead" : "behind"}. The Earth turns 360° in 24 hours.
        </p>
      </Result>
      <div className="grid gap-2 sm:grid-cols-2">
        {PLACES.map((p) => (
          <button key={p.name} type="button" onClick={() => setLon(Math.round(p.lon))} className="rounded-xl bg-subtle p-3 text-left hover:bg-ink-soft">
            <span className="block font-bold">{p.name}</span>
            <span className="block text-caption font-semibold text-fg-2">
              Sun time {hm(12 + p.lon / 15)}; clocks {hm(12 + p.zone)} ({p.zoneName})
            </span>
          </button>
        ))}
      </div>
      <p className="text-caption font-semibold text-fg-3">Clocks follow time zones, not the exact sun: India keeps one zone, set from 82.5° E, so its clocks are UTC+5:30 everywhere.</p>
    </div>
  );
}

/* Art: the rule of thirds: move the subject and the horizon and see when the picture feels balanced. */
function Thirds() {
  const [sx, setSx] = useState(50);
  const [sy, setSy] = useState(50);
  const [hz, setHz] = useState(50);
  const near = (v: number) => Math.abs(v - 33.3) < 5 || Math.abs(v - 66.7) < 5;
  const subjectOk = near(sx) && near(sy);
  const horizonOk = near(hz);
  return (
    <div className="grid gap-4">
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl" aria-label="A picture with a sun and a horizon">
        <div className="absolute inset-0 bg-[linear-gradient(#ffcf7a,#ff9f5a_55%,#7a4dbd)]" style={{ clipPath: `inset(0 0 ${100 - hz}% 0)` }} />
        <div className="absolute inset-0 bg-[linear-gradient(#1f4f7a,#0d2340)]" style={{ clipPath: `inset(${hz}% 0 0 0)` }} />
        <motion.span className="absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff3c4] shadow-[0_0_40px_#ffe08a]" initial={false} animate={{ left: `${sx}%`, top: `${sy}%` }} />
        {[33.3, 66.7].map((v) => (
          <span key={`v${v}`} className="absolute inset-y-0 w-px bg-white/50" style={{ left: `${v}%` }} />
        ))}
        {[33.3, 66.7].map((v) => (
          <span key={`h${v}`} className="absolute inset-x-0 h-px bg-white/50" style={{ top: `${v}%` }} />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="Sun across" value={sx} min={5} max={95} onChange={setSx} show={`${sx}%`} />
        <Slider label="Sun up and down" value={sy} min={5} max={95} onChange={setSy} show={`${sy}%`} />
        <Slider label="Horizon" value={hz} min={10} max={90} onChange={setHz} show={`${hz}%`} />
      </div>
      <Result>
        <p className="font-display text-h3 font-[750]">{subjectOk && horizonOk ? "Balanced: the sun sits where two lines cross, and the horizon is on a third." : "Try it: put the sun where two lines cross and the horizon on a line."}</p>
        <p className="text-small font-semibold opacity-90">
          Sun {subjectOk ? "on a crossing" : "off the crossings"} · Horizon {horizonOk ? "on a third" : hz > 45 && hz < 55 ? "in the middle, which splits the picture in two" : "between the lines"}
        </p>
      </Result>
    </div>
  );
}

/* Money: what prices and savings look like after years of inflation. */
function Inflation() {
  const [price, setPrice] = useState(200);
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(10);
  const [earn, setEarn] = useState(3);
  const future = price * (1 + rate / 100) ** years;
  const power = ((1 + earn / 100) / (1 + rate / 100)) ** years;
  return (
    <div className="grid gap-4">
      <Slider label="Price today" value={price} min={10} max={5000} step={10} onChange={setPrice} show={inr(price)} />
      <Slider label="Inflation a year" value={rate} min={0} max={15} step={0.5} onChange={setRate} show={`${rate}%`} />
      <Slider label="Years" value={years} min={1} max={40} onChange={setYears} show={String(years)} />
      <Result>
        <p className="font-display text-h3 font-[750]">
          {inr(price)} today costs about {inr(future)} in {years} years
        </p>
        <p className="text-small font-semibold opacity-90">
          {inr(price)} × (1 + {rate}%)^{years}.
        </p>
      </Result>
      <Slider label="Your savings earn a year" value={earn} min={0} max={15} step={0.5} onChange={setEarn} show={`${earn}%`} />
      <p className={cn("rounded-xl p-3 text-small font-bold", power >= 1 ? "bg-ok-soft text-ok-strong" : "bg-bad-soft text-bad-strong")}>
        {power >= 1 ? `Your savings grow faster than prices: after ${years} years they buy ${round((power - 1) * 100, 0)}% more.` : `Prices grow faster than your savings: after ${years} years they buy ${round((1 - power) * 100, 0)}% less.`}
      </p>
    </div>
  );
}

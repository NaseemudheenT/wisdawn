import { CT, SHOTS, STORY, XF } from "./cosmos";
import { F } from "./timing";

/**
 * Cinematic sound made in the browser (no recordings, no downloads): an original calm space score (warm slow chords and a
 * soft piano phrase for each world, warm strings at the big moments), a deep drone, soft air under each dissolve, electric crackles while the orb burns,
 * slow rising sweeps, deep hits with a long hall echo, and a bright shimmer as the logo forms.
 */
function soundDesign(ctx: BaseAudioContext) {
  // Mastering: a gentle compressor, then a limiter, so nothing ever clips or distorts.
  const master = ctx.createGain();
  master.gain.value = 0.7;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 10;
  comp.ratio.value = 3;
  comp.attack.value = 0.02;
  comp.release.value = 0.25;
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -2;
  limit.knee.value = 0;
  limit.ratio.value = 20;
  limit.attack.value = 0.003;
  limit.release.value = 0.1;
  master.connect(comp).connect(limit).connect(ctx.destination);
  // A large, soft hall: five seconds of tail that darkens as it fades, slightly different in each ear.
  const hall = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 5);
  const pre = Math.floor(ctx.sampleRate * 0.025);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = pre; i < len; i++) {
      const tt = i / len;
      lp += (0.06 + 0.8 * (1 - tt) ** 2) * (Math.random() * 2 - 1 - lp);
      d[i] = lp * (1 - tt) ** 3 * 1.6;
    }
  }
  hall.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  hall.connect(wet).connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const out = (node: AudioNode, reverb = 0.6) => {
    node.connect(master);
    if (reverb) {
      const g = ctx.createGain();
      g.gain.value = reverb;
      node.connect(g).connect(hall);
    }
  };
  // The music (chords, strings, piano, arpeggio) has its own bus, which dips a little under each narrated line so
  // the voice sits clearly on top, then comes back.
  const music = ctx.createGain();
  music.gain.value = 1;
  music.connect(master);
  const musicHall = ctx.createGain();
  musicHall.gain.value = 1;
  musicHall.connect(hall);
  const duck = (from: number, to: number, now: number) => {
    const a = ctx.currentTime + Math.max(0, (from - now) / 1000);
    const b = ctx.currentTime + Math.max(0, (to - now) / 1000);
    if (b <= ctx.currentTime) return;
    for (const p of [music.gain, musicHall.gain]) {
      p.setValueAtTime(1, Math.max(ctx.currentTime, a - 0.05));
      p.linearRampToValueAtTime(0.62, a + 0.5);
      p.setValueAtTime(0.62, Math.max(a + 0.5, b - 0.2));
      p.linearRampToValueAtTime(1, b + 0.8);
    }
  };
  const outM = (node: AudioNode, reverb = 0.6) => {
    node.connect(music);
    if (reverb) {
      const g = ctx.createGain();
      g.gain.value = reverb;
      node.connect(g).connect(musicHall);
    }
  };
  const nodes: AudioScheduledSourceNode[] = [];
  const at = (ms: number, now: number) => ctx.currentTime + Math.max(0, (ms - now) / 1000);

  const drone = (start: number, end: number) => {
    for (const f of [41.2, 41.6, 82.4]) {
      const o = ctx.createOscillator();
      o.type = f > 60 ? "triangle" : "sine";
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(f > 60 ? 0.04 : 0.12, start + 3);
      g.gain.linearRampToValueAtTime(0, end);
      o.connect(g);
      out(g, 0.3);
      o.start(start);
      o.stop(end + 0.1);
      nodes.push(o);
    }
  };
  const riser = (start: number, end: number) => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3;
    bp.frequency.setValueAtTime(250, start);
    bp.frequency.exponentialRampToValueAtTime(5000, end);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.25, end);
    g.gain.linearRampToValueAtTime(0, end + 0.05);
    s.connect(bp).connect(g);
    out(g, 0.4);
    s.start(start);
    s.stop(end + 0.1);
    nodes.push(s);
  };
  const impact = (when: number) => {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(95, when);
    o.frequency.exponentialRampToValueAtTime(32, when + 1.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.7, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 2.2);
    o.connect(g);
    out(g, 0.9);
    o.start(when);
    o.stop(when + 2.3);
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(6000, when);
    lp.frequency.exponentialRampToValueAtTime(200, when + 1.2);
    const n = ctx.createGain();
    n.gain.setValueAtTime(0.25, when);
    n.gain.exponentialRampToValueAtTime(0.0001, when + 1.4);
    s.connect(lp).connect(n);
    out(n, 1);
    s.start(when);
    s.stop(when + 1.5);
    nodes.push(o, s);
  };
  const shimmer = (when: number) => {
    [1318.5, 1760, 2637, 3520].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.05, when + i * 0.06 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + i * 0.06 + 2.4);
      o.connect(g);
      out(g, 1);
      o.start(when + i * 0.06);
      o.stop(when + i * 0.06 + 2.5);
      nodes.push(o);
    });
  };

  const air = (when: number, dur: number, level: number) => {
    // A slow, soft rush of air (never a fast whoosh), drifting gently across the stereo field.
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(500, when);
    bp.frequency.linearRampToValueAtTime(1100, when + dur * 0.5);
    bp.frequency.linearRampToValueAtTime(600, when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(level, when + dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, when + dur);
    const pn = ctx.createStereoPanner();
    pn.pan.setValueAtTime(-0.3, when);
    pn.pan.linearRampToValueAtTime(0.3, when + dur);
    src.connect(bp).connect(g).connect(pn);
    out(pn, 0.5);
    src.start(when);
    src.stop(when + dur + 0.1);
    nodes.push(src);
  };
  const swell = (when: number) => {
    // A wide rising tone (not music): detuned voices opening up through a filter, then settling.
    for (const f of [110, 110.6, 164.8, 220.4]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(200, when);
      lp.frequency.exponentialRampToValueAtTime(2600, when + 1.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.035, when + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 4.5);
      o.connect(lp).connect(g);
      out(g, 0.8);
      o.start(when);
      o.stop(when + 4.6);
      nodes.push(o);
    }
  };
  const rumble = (start: number, end: number) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 120;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.38, start + 2.5);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    src.connect(lp).connect(g);
    out(g, 0.5);
    src.start(start);
    src.stop(end + 0.1);
    nodes.push(src);
  };

  // An original score, played by the browser (no recordings): calm, slow chords, a soft bell, low hits.
  const note = (n: number) => 440 * 2 ** ((n - 69) / 12);
  const pad = (start: number, end: number, notes: number[], level = 0.03, bright = 1400) => {
    // Calm, warm chords: soft sine and triangle voices, slightly detuned so they shimmer, through one gentle filter.
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = bright;
    lp.Q.value = 0.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(level, start + Math.min(2.5, (end - start) / 2));
    g.gain.setValueAtTime(level, Math.max(start + 0.1, end - 0.8));
    g.gain.linearRampToValueAtTime(0.0001, end + 1.6);
    lp.connect(g);
    outM(g, 1.2);
    for (const n of notes) {
      for (const [type, det, amp] of [
        ["sine", 0, 1],
        ["triangle", -7, 0.4],
        ["triangle", 7, 0.4],
        ["sine", 1203, 0.1],
      ] as const) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = note(n);
        o.detune.value = det;
        const og = ctx.createGain();
        og.gain.value = amp;
        o.connect(og).connect(lp);
        o.start(start);
        o.stop(end + 1.7);
        nodes.push(o);
      }
    }
  };
  const strings = (start: number, end: number, notes: number[], level: number, bright: number) => {
    // A warm string section: five slightly detuned voices per note, swelling in slowly through one filter.
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = bright;
    lp.Q.value = 0.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(level, start + Math.min(3, (end - start) * 0.6));
    g.gain.setValueAtTime(level, Math.max(start + 0.1, end - 0.6));
    g.gain.linearRampToValueAtTime(0.0001, end + 2);
    lp.connect(g);
    outM(g, 1.1);
    for (const n of notes) {
      for (const det of [-13, -5, 0, 6, 14]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = note(n);
        o.detune.value = det;
        o.connect(lp);
        o.start(start);
        o.stop(end + 2.1);
        nodes.push(o);
      }
    }
  };
  const piano = (when: number, n: number, level: number) => {
    // A soft felt piano: slightly stretched overtones that ring out, and the hush of the hammer.
    for (const [k, amp, dec] of [
      [1, 1, 4.2],
      [2.003, 0.42, 2.6],
      [3.01, 0.18, 1.5],
      [4.02, 0.08, 0.9],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = note(n) * k;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(level * amp, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dec);
      o.connect(g);
      outM(g, 1.2);
      o.start(when);
      o.stop(when + dec + 0.05);
      nodes.push(o);
    }
    const h = ctx.createBufferSource();
    h.buffer = noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "lowpass";
    hp.frequency.value = 900;
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(level * 0.25, when);
    hg.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    h.connect(hp).connect(hg);
    outM(hg, 0.6);
    h.start(when, Math.random());
    h.stop(when + 0.08);
    nodes.push(h);
  };
  const celesta = (when: number, n: number, level: number, pan: number) => {
    // A soft, glassy celesta note for the slow arpeggio that carries the planets: pure tone, a bell-like overtone.
    const pn = ctx.createStereoPanner();
    pn.pan.value = pan;
    outM(pn, 1.4);
    for (const [k, amp, dec] of [
      [1, 1, 2.6],
      [4.01, 0.12, 0.7],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = note(n) * k;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(level * amp, when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dec);
      o.connect(g).connect(pn);
      o.start(when);
      o.stop(when + dec + 0.05);
      nodes.push(o);
    }
  };
  const arpeggio = (from: number, to: number, chord: number[], level: number, now: number) => {
    // Up and back down the chord, two notes a beat at a calm 74 beats a minute.
    const step = 60 / 74 / 2;
    const order = [0, 1, 2, 3, 2, 1];
    let k = 0;
    for (let ms = from; ms < to; ms += step * 1000, k++) {
      if (ms < now - 50) continue;
      const n = chord[order[k % order.length] % chord.length] + 12;
      celesta(ctx.currentTime + Math.max(0, (ms - now) / 1000), n, level * (k % 2 ? 0.75 : 1), k % 2 ? 0.25 : -0.25);
    }
  };
  const braam = (when: number) => {
    // A deep, wide cinematic hit: low voices opening up through a filter, then settling.
    for (const n of [24, 31, 36, 43]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = note(n);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(180, when);
      lp.frequency.exponentialRampToValueAtTime(2200, when + 0.25);
      lp.frequency.exponentialRampToValueAtTime(260, when + 3.2);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.09, when + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 4);
      o.connect(lp).connect(g);
      out(g, 0.9);
      o.start(when);
      o.stop(when + 4.1);
      nodes.push(o);
    }
  };
  const boom = (when: number) => {
    // A deep cinematic hit (like a huge drum in a hall).
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(70, when);
    o.frequency.exponentialRampToValueAtTime(28, when + 1.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.9, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 3);
    o.connect(g);
    out(g, 1);
    o.start(when);
    o.stop(when + 3.1);
    nodes.push(o);
  };
  const score = (now: number) => {
    const S = (ms: number) => at(Math.max(ms, now), now);
    const span = (a: number, b: number, notes: number[], level: number, bright: number) => {
      if (b > now - 200) pad(S(a), S(b), notes, level, bright);
    };
    const bow = (a: number, b: number, notes: number[], level: number, bright: number) => {
      if (b > now - 200) strings(S(a), S(b), notes, level, bright);
    };
    const st = (name: string) => SHOTS.find((s) => s.name === name)?.start ?? 0;
    // The black hole: C minor, low and dark, with a few slow piano notes falling into it.
    span(0, CT.planets + XF, [36, 48, 51, 55], 0.055, 750);
    [[600, 67], [1800, 63], [3000, 60], [4100, 55]].forEach(([ms, n]) => ms > now - 50 && piano(S(ms), n, 0.03));
    // The calm space theme: a slow celesta arpeggio that follows the chords from Mercury to the sunrise over Earth.
    const arp: [string, string | null, number[]][] = [
      ["Mercury", "Earth", [56, 60, 63, 67]],
      ["Earth", "Jupiter", [55, 58, 63, 67]],
      ["Jupiter", "Saturn", [56, 60, 65, 68]],
      ["Saturn", "Uranus", [58, 62, 65, 70]],
      ["Uranus", null, [56, 60, 63, 67]],
    ];
    for (const [a, b, chord] of arp) arpeggio(st(a), b ? st(b) : CT.home + 400, chord, 0.016, now);
    arpeggio(CT.home + 400, CT.bang - 300, [55, 60, 62, 67], 0.014, now);
    // The music steps back a little under each narrated line.
    for (const [, from, to] of STORY) duck(from + 200, Math.min(to, from + 3400), now);
    // The planets: a slow chord every world or two, climbing, and a soft piano phrase as each one appears.
    span(st("Mercury"), st("Earth") + XF, [44, 56, 60, 63], 0.045, 1200);
    span(st("Earth"), st("Jupiter") + XF, [39, 55, 58, 63, 67], 0.042, 1400);
    bow(st("Earth"), st("Jupiter") + XF, [51, 55, 58], 0.007, 1500);
    span(st("Jupiter"), st("Saturn") + XF, [41, 56, 60, 65], 0.045, 1400);
    span(st("Saturn"), st("Uranus") + XF, [46, 58, 62, 65, 70], 0.045, 1700);
    bow(st("Saturn"), st("Uranus") + XF, [46, 58, 62, 65], 0.008, 1800);
    span(st("Uranus"), CT.home + XF, [44, 56, 60, 63, 67], 0.042, 1400);
    const phrases: Record<string, number[]> = {
      Mercury: [67, 70, 74],
      Venus: [70, 74, 77],
      Earth: [63, 67, 70, 75],
      Mars: [74, 72],
      Jupiter: [65, 68, 72],
      Saturn: [70, 74, 77, 82],
      Uranus: [77, 75],
      Neptune: [75, 72, 70],
      Pluto: [70, 67],
    };
    for (const s of SHOTS) {
      const ph = phrases[s.name];
      if (ph) ph.forEach((n, j) => s.start + XF * 0.4 + j * 380 > now && piano(S(s.start + XF * 0.4 + j * 380), n, 0.03 - j * 0.003));
    }
    // Home: the strings rise with the Sun over Earth, a slow piano climbing with them, the bass swelling underneath.
    span(CT.home, CT.bang, [36, 48, 55, 60, 63, 67], 0.05, 2000);
    bow(CT.home, CT.bang, [48, 55, 60, 63, 67], 0.011, 2400);
    [63, 67, 70, 74, 75].forEach((n, j) => CT.home + 500 + j * 560 > now && piano(S(CT.home + 500 + j * 560), n, 0.028));
    // The big bang: a deep hit, then the orb's tension (F minor over C).
    if (CT.bang > now - 300) {
      boom(S(CT.bang));
      braam(S(CT.bang));
    }
    span(CT.bang + 600, F.logo, [36, 53, 56, 60], 0.04, 1000);
    // The logo forms: the resolution into E-flat major, strings and all, rising as the Start button arrives.
    span(F.logo, F.end + 2500, [39, 51, 55, 58, 63, 67], 0.05, 2000);
    bow(F.logo, F.end + 2500, [51, 55, 58, 63, 67], 0.01, 2600);
    [67, 70, 75].forEach((n, j) => F.name + j * 450 > now && piano(S(F.name + j * 450), n, 0.03));
  };

  return {
    /**
     * Schedules every sound from film time `now` (ms) on, in step with the picture. With `music` (the recorded score
     * and narration) it plays that and adds only the sound effects; without it, it plays the synthesized score.
     */
    play(now: number, music?: AudioBuffer | null) {
      if (music) {
        const src = ctx.createBufferSource();
        src.buffer = music;
        const g = ctx.createGain();
        g.gain.value = 1.15;
        src.connect(g).connect(master);
        src.start(ctx.currentTime, Math.max(0, now / 1000));
        nodes.push(src);
      } else score(now);
      drone(ctx.currentTime, at(F.end + 1500, now));
      if (now < CT.planets) rumble(ctx.currentTime, at(CT.planets + XF, now));
      // Soft air under each dissolve.
      for (const shot of SHOTS.slice(1)) if (shot.start + XF > now) air(at(Math.max(now, shot.start - 300), now), 2.2, 0.022);
      // As the Sun rises over Earth: a long, slow rise into the big bang.
      if (now < CT.bang) riser(at(Math.max(now, CT.home), now), at(CT.bang, now));
      if (now < CT.bang + 100) impact(at(CT.bang, now));
      if (now < F.name + 900 && !music) shimmer(at(F.name + 300, now));
      if (now < F.swell + 200 && !music) swell(at(F.swell, now));
    },
    /** The Start transformation: a long, soft rush of air and a bright chime. */
    transform() {
      air(ctx.currentTime, 3, 0.12);
      shimmer(ctx.currentTime + 0.5);
    },
  };
}

/** The film's sound, mixed into one recording and played in step with the picture, so it never breaks up. */
export type Score = { buffer: AudioBuffer; voiced: boolean } | null;

/**
 * Renders the whole film mix offline: the recorded score and narration (if given) or the synthesized score, plus every
 * sound effect, through the compressor and limiter. Used once to make public/audio/intro-film.m4a
 * (scripts/intro-score/bake.py), and in the browser only as the fallback when that file can't load.
 */
export async function mixFilm(music: AudioBuffer | null): Promise<AudioBuffer> {
  const OAC = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const rate = 44100;
  const ctx = new OAC(2, Math.ceil(((F.end + 5000) / 1000) * rate), rate);
  soundDesign(ctx).play(0, music);
  return ctx.startRendering();
}

/**
 * The film's sound, ready to play: the finished mix (score, narration and sound effects, recorded once) is only
 * downloaded and decoded, so the film can start as soon as someone taps. Without it, the synthesized score is mixed
 * here and the browser reads the story lines itself (`voiced` false).
 */
export async function renderScore(): Promise<Score> {
  try {
    const OAC = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    const r = await fetch("/audio/intro-film.m4a");
    if (r.ok) {
      const buffer = await new OAC(2, 1, 44100).decodeAudioData(await r.arrayBuffer());
      return { buffer, voiced: true };
    }
  } catch {}
  try {
    return { buffer: await mixFilm(null), voiced: false };
  } catch {
    return null;
  }
}

/** Plays the rendered score from wherever the film is, and the live sounds of the Start transformation. */
export function filmAudio(score: Promise<Score>) {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  let src: AudioBufferSourceNode | null = null;
  let stopped = false;
  let asked = false;
  const unlock = () => {
    void ctx.resume().catch(() => undefined);
    // A silent sample played inside the tap is what lets Safari on iPhone and iPad make sound at all.
    try {
      const b = ctx.createBuffer(1, 1, ctx.sampleRate);
      const s = ctx.createBufferSource();
      s.buffer = b;
      s.connect(ctx.destination);
      s.start(0);
    } catch {}
  };
  return {
    unlock,
    play(filmNow: () => number) {
      if (asked) return;
      asked = true;
      unlock();
      void score.then((sc) => {
        const buf = sc?.buffer;
        if (!buf || stopped) return;
        // Start only once the sound is really running, and from where the picture is at that moment.
        const go = () => {
          if (stopped || src) return;
          const off = filmNow() / 1000 + 0.03;
          if (off >= buf.duration) return;
          src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(ctx.currentTime + 0.03, off);
        };
        if (ctx.state === "running") go();
        else {
          const onState = () => {
            if (ctx.state !== "running") return;
            ctx.removeEventListener("statechange", onState);
            go();
          };
          ctx.addEventListener("statechange", onState);
        }
      });
    },
    transform() {
      unlock();
      try {
        soundDesign(ctx).transform();
      } catch {}
    },
    stop() {
      stopped = true;
      try {
        src?.stop();
      } catch {}
      window.setTimeout(() => void ctx.close().catch(() => undefined), 300);
    },
  };
}

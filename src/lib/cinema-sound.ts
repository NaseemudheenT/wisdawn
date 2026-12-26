/**
 * WisMovie's opening sound: a deep cinematic whoosh rising into a low boom, made live in the browser with the
 * Web Audio API (no audio file). Played only when a film opens and the theatre's sound is on.
 */
let ctx: AudioContext | null = null;

export function playCinemaIdent(volume = 0.6) {
  try {
    ctx = ctx ?? new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = Math.max(0, Math.min(1, volume));
    out.connect(ctx.destination);

    // The whoosh: filtered noise sweeping upward for 1.3 seconds.
    const len = Math.floor(ctx.sampleRate * 1.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(180, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 1.25);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.55, t + 1.05);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    noise.connect(bp).connect(ng).connect(out);
    noise.start(t);
    noise.stop(t + 1.6);

    // The boom: a low tone falling from 90 Hz to 34 Hz, landing as the whoosh peaks.
    const boom = ctx.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(90, t + 1.15);
    boom.frequency.exponentialRampToValueAtTime(34, t + 3.2);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, t + 1.15);
    bg.gain.exponentialRampToValueAtTime(0.9, t + 1.22);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
    boom.connect(bg).connect(out);
    boom.start(t + 1.15);
    boom.stop(t + 3.5);

    // A soft shimmer on top of the boom.
    const shine = ctx.createOscillator();
    shine.type = "triangle";
    shine.frequency.setValueAtTime(660, t + 1.2);
    shine.frequency.exponentialRampToValueAtTime(990, t + 2.6);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, t + 1.2);
    sg.gain.exponentialRampToValueAtTime(0.06, t + 1.4);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    shine.connect(sg).connect(out);
    shine.start(t + 1.2);
    shine.stop(t + 2.9);
  } catch {}
}

"""
Records each Wis Film's soundtrack: an original orchestral score that follows the film's shots, and the soft narrator
reading its lines, mixed with the music dipping under the voice. Same instruments, voice and mix as the opening film
(scripts/intro-score/compose.py).

  npx tsx scripts/wis-films/export.mts [from YYYY-MM] [to YYYY-MM]
  python3 scripts/wis-films/make.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <soundfont.sf3> [--all]

Writes public/audio/films/<id>.m4a for every film in scripts/wis-films/films.json that doesn't have one yet (or all
of them with --all). Instruments: FluidSynth with the MuseScore General soundfont (MIT). Voice: Kokoro-82M (Apache
2.0), "af_heart". Needs pretty_midi, soundfile, numpy, kokoro-onnx, fluidsynth and ffmpeg.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
import pretty_midi

ONNX, VOICES, SF = sys.argv[1:4]
ALL = "--all" in sys.argv
SR = 44100
XF = 1.0
OUT_DIR = "public/audio/films"
films = json.load(open("scripts/wis-films/films.json"))

# Keys for the films, in turn: C, D, B-flat, A, E-flat, G (as MIDI roots an octave below middle C).
ROOTS = [48, 50, 46, 45, 51, 43]
# A calm loop of chords for the planet shots, as steps above the key: I, vi, IV, V (with added colour notes).
LOOP = [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]]


def score(film, length):
    pm = pretty_midi.PrettyMIDI(initial_tempo=70)

    def inst(program, name, drum=False):
        i = pretty_midi.Instrument(program=program, name=name, is_drum=drum)
        pm.instruments.append(i)
        return i

    strings, lowstr, bass, choir, pad = inst(49, "Strings"), inst(42, "Cellos"), inst(43, "Contrabass"), inst(52, "Choir"), inst(89, "Pad")
    celesta, piano, horns, brass, harp = inst(8, "Celesta"), inst(0, "Piano"), inst(60, "Horns"), inst(61, "Brass"), inst(46, "Harp")
    timp, rev, drums = inst(47, "Timpani"), inst(119, "Reverse cymbal"), inst(0, "Percussion", drum=True)

    def note(i, p, a, b, v):
        i.notes.append(pretty_midi.Note(velocity=int(max(1, min(127, v))), pitch=int(p), start=max(0.0, a), end=max(a + 0.05, b)))

    def chord(i, ps, a, b, v):
        for p in ps:
            note(i, p, a, b, v)

    def expr(i, a, b, v0, v1, steps=20):
        for k in range(steps + 1):
            i.control_changes.append(pretty_midi.ControlChange(11, int(v0 + (v1 - v0) * k / steps), a + (b - a) * k / steps))

    for i in (strings, lowstr, bass, choir, pad, horns, brass):
        i.control_changes.append(pretty_midi.ControlChange(11, 100, 0))
    root = ROOTS[(film["n"] - 1) % len(ROOTS)]
    t, planet_k = 0.0, 0
    shots = film["shots"]
    for si, shot in enumerate(shots):
        a, b = t, t + shot["ms"] / 1000 + (XF if si < len(shots) - 1 else 0)
        name = shot["name"]
        if name == "blackhole":
            # The dark: the key's minor, low; a far choir; slow piano notes falling.
            r = root - 12
            chord(bass, [r], a, b, 50); chord(strings, [root, root + 3, root + 7], a, b, 50); chord(pad, [root, root + 7, root + 12], a, b, 40)
            chord(choir, [root + 12, root + 15, root + 19], a + 0.8, b, 32)
            for j, p in enumerate([root + 19, root + 15, root + 12, root + 7]):
                note(piano, p, a + 0.6 + j * 1.3, a + 3.2 + j * 1.3, 42)
        elif name == "home":
            # The sunrise: the strings and horns climb towards the end.
            chord(bass, [root - 12], a, b, 58); chord(strings, [root + 7, root + 12, root + 16, root + 19], a, b + 0.2, 66); expr(strings, a, b, 60, 124)
            chord(horns, [root + 12, root + 19], a + 0.8, b, 54); expr(horns, a, b, 55, 122)
            chord(choir, [root + 12, root + 16, root + 19, root + 24], a + 0.5, b, 46); expr(choir, a, b, 48, 118)
            for j, p in enumerate([root + 16, root + 19, root + 23, root + 24]):
                note(piano, p + 12, a + 0.5 + j * 0.6, a + 2.8 + j * 0.6, 44)
        else:
            # A planet: the next chord of the calm loop, a slow celesta arpeggio (the space theme), horns in the second half.
            steps = LOOP[planet_k % len(LOOP)]
            planet_k += 1
            ch = [root + s for s in steps]
            chord(bass, [root - 12 + steps[0]], a, b, 50)
            chord(strings, ch, a, b, 54); chord(pad, ch[-3:], a, b, 36)
            arp, order, k, x = [p + 12 for p in ch], [0, 1, 2, 3, 2, 1], 0, a + 0.2
            while x < b - XF:
                note(celesta, arp[order[k % 6] % len(arp)] + 12, x, x + 1.4, 40 if k % 2 == 0 else 30)
                x += 60 / 70 / 2
                k += 1
            mid = (a + b) / 2
            chord(horns, ch[1:3], mid, b, 40); expr(horns, mid, b, 60, 100)
            if si == 0:
                for j, p in enumerate(ch + [ch[0] + 12]):
                    note(harp, p + 12, a + 0.3 + j * 0.07, a + 3, 58)
        t += shot["ms"] / 1000
    end = t
    if film["ending"] == "bang":
        x = end - 2.2
        while x < end - 0.03:
            note(timp, root - 12, x, x + 0.07, 40 + 80 * (x - (end - 2.2)) / 2.2)
            x += 0.07
        note(rev, 72, end - 2.6, end, 88)
        note(timp, root - 12, end, end + 2.5, 124); note(drums, 35, end, end + 1, 124); note(drums, 49, end, end + 3, 112)
        chord(brass, [root - 12, root, root + 7], end, end + 1.6, 118)
        chord(strings, [root + 4, root + 7, root + 12, root + 16], end + 0.4, length - 0.3, 60); expr(strings, end + 0.4, length, 90, 30)
        chord(choir, [root + 12, root + 16, root + 19], end + 0.6, length - 0.3, 44); expr(choir, end + 0.6, length, 90, 30)
    else:
        # A soft close: the home chord, held and fading away, a last harp sweep.
        chord(bass, [root - 12], end - 1.5, length - 0.3, 50); chord(strings, [root, root + 4, root + 7, root + 11], end - 1.5, length - 0.3, 56)
        expr(strings, end, length, 100, 20); chord(choir, [root + 12, root + 16, root + 19], end - 1, length - 0.3, 38); expr(choir, end, length, 90, 20)
        for j, p in enumerate([root + 12, root + 16, root + 19, root + 23, root + 24, root + 28]):
            note(harp, p + 12, end - 1.2 + j * 0.09, length, 56)
    return pm


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


from kokoro_onnx import Kokoro
kok = Kokoro(ONNX, VOICES)
os.makedirs(OUT_DIR, exist_ok=True)
for film in films:
    out = os.path.join(OUT_DIR, f"{film['id']}.m4a")
    if os.path.exists(out) and not ALL:
        continue
    length = film["length"] / 1000 + 2.0
    work = tempfile.mkdtemp()
    mid, music = os.path.join(work, "score.mid"), os.path.join(work, "music.wav")
    score(film, length).write(mid)
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.55", "-r", str(SR), "-F", music, "-o", "synth.reverb.active=1", "-o", "synth.reverb.room-size=0.92",
                    "-o", "synth.reverb.damp=0.35", "-o", "synth.reverb.width=1.0", "-o", "synth.reverb.level=0.75", "-o", "synth.chorus.active=1",
                    "-o", "synth.chorus.level=1.2", SF, mid], check=True)
    m, sr = sf.read(music, dtype="float32")
    n = int(length * SR)
    m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]
    voice = np.zeros(n, dtype=np.float32)
    for text, at, _to in film["lines"]:
        s, vsr = kok.create(text.replace("Wisdawn", "Wiz-dawn"), voice="af_heart", speed=0.86, lang="en-us")
        s = np.interp(np.arange(0, len(s), vsr / SR), np.arange(len(s)), s).astype(np.float32)
        a = int((at / 1000 + 0.25) * SR)
        voice[a:a + len(s)] += s[: max(0, n - a)]
    voice = voice - onepole_lp(voice, 90.0)
    voice = 0.8 * voice + 0.2 * onepole_lp(voice, 5200.0)
    ir_len = int(1.1 * SR)
    ir = np.random.default_rng(7).standard_normal(ir_len).astype(np.float32) * np.exp(-np.linspace(0, 6, ir_len)).astype(np.float32)
    room = np.convolve(voice, ir, mode="full")[:n] * 0.012
    voice = voice / (np.abs(voice).max() + 1e-9) * 0.4
    room = room / (np.abs(room).max() + 1e-9) * 0.07
    body = m[int(1 * SR):max(int(2 * SR), n - int(2 * SR))]
    m = m * (0.11 / (np.sqrt(np.mean(body ** 2)) + 1e-9))
    env = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
    env = np.minimum(1, env / (env.max() * 0.35 + 1e-9))
    duck = 1 - 0.32 * onepole_lp(env.astype(np.float32), 3.0)
    mix = m * duck[:, None] + (voice + room)[:, None]
    rms = np.sqrt(np.mean(mix[int(1 * SR):max(int(2 * SR), n - int(2 * SR))] ** 2))
    mix *= 0.13 / (rms + 1e-9)
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix *= 0.89 / max(1e-9, np.abs(mix).max())
    fade = int(1.5 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    wav = os.path.join(work, "mix.wav")
    sf.write(wav, mix, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], check=True)
    print("wrote", out, os.path.getsize(out) // 1024, "KB,", round(length, 1), "s", flush=True)

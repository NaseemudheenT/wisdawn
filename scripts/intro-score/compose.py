"""
Wisdawn's opening-film soundtrack: an original orchestral score and a soft narrator, locked to the film's timeline.

  python3 scripts/intro-score/compose.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <soundfont.sf3> <out.m4a>

Instruments are played by FluidSynth from the MuseScore General soundfont (MIT licence); the narration is spoken by
the Kokoro-82M open voice model (Apache 2.0) with the "af_heart" voice. The result is mixed (the music dips under each
line of narration), limited and encoded as AAC. Sound effects (rumbles, risers, the big-bang impact, air) are added live in the
browser by src/components/intro/film-sound.ts. Keep the times below in step with src/components/intro/cosmos.ts and
timing.ts (all in seconds).
"""
import subprocess, sys, tempfile, os
import numpy as np
import soundfile as sf
import pretty_midi

ONNX, VOICES, SF, OUT = sys.argv[1:5]
SR = 44100
# The film's timeline (cosmos.ts SHOTS / CT, timing.ts F).
SHOT = {"Mercury": 4.8, "Venus": 6.6, "Earth": 8.4, "Mars": 10.8, "Jupiter": 12.6, "Saturn": 14.8, "Uranus": 17.6, "Neptune": 19.4, "Pluto": 21.2, "home": 23.0}
# Keep in step with src/components/intro/timing.ts (F) and cosmos.ts (CT).
BANG, GONE = 26.2, 28.8
LOGO, NAME, SWELL, START, END = GONE - 0.4, GONE + 1.4, GONE + 2.5, GONE + 2.9, GONE + 3.9
LENGTH = END + 5.0
STORY = [
    ("In the beginning, there was only darkness.", 1.3),
    ("Then light found worlds to shine on.", 5.5),
    ("On one of them, someone looked up and asked why.", 9.1),
    ("Every answer opened the door to a new question.", 12.9),
    ("Curiosity carried us to the very edge of the solar system.", 17.9),
    ("Knowledge became wisdom. And wisdom, a new dawn.", 23.3),
    ("Now it begins with you.", 27.6),
    ("Welcome to Wiz-dawn.", NAME + 0.2),
]

pm = pretty_midi.PrettyMIDI(initial_tempo=74)
def inst(program, name, drum=False):
    i = pretty_midi.Instrument(program=program, name=name, is_drum=drum)
    pm.instruments.append(i)
    return i
strings = inst(49, "Slow strings")
lowstr = inst(42, "Cellos")
bass = inst(43, "Contrabass")
trem = inst(44, "Tremolo strings")
choir = inst(52, "Choir")
pad = inst(89, "Warm pad")
celesta = inst(8, "Celesta")
piano = inst(0, "Piano")
horns = inst(60, "Horns")
brass = inst(61, "Brass")
harp = inst(46, "Harp")
timp = inst(47, "Timpani")
rev = inst(119, "Reverse cymbal")
drums = inst(0, "Percussion", drum=True)

def note(i, pitch, a, b, vel):
    i.notes.append(pretty_midi.Note(velocity=int(max(1, min(127, vel))), pitch=int(pitch), start=a, end=b))
def chord(i, pitches, a, b, vel):
    for p in pitches:
        note(i, p, a, b, vel)
def expr(i, a, b, v0, v1, steps=24):
    for k in range(steps + 1):
        t = a + (b - a) * k / steps
        i.control_changes.append(pretty_midi.ControlChange(11, int(v0 + (v1 - v0) * k / steps), t))

for i in (strings, lowstr, bass, trem, choir, pad, horns, brass):
    i.control_changes.append(pretty_midi.ControlChange(11, 100, 0))

# 1. The black hole: C minor, low and dark; a choir far away; slow piano notes falling into it.
chord(bass, [36], 0.2, 6.0, 52); chord(strings, [48, 51, 55], 0.3, 6.2, 50); chord(pad, [48, 55, 60], 0.0, 6.0, 42)
chord(choir, [60, 63, 67], 1.0, 6.0, 34)
for t, p in [(0.6, 67), (1.8, 63), (3.0, 60), (4.1, 55)]:
    note(piano, p, t, t + 2.6, 44)
# 2. The planets: a slow chord every world or two, climbing.
CH = [
    ("Mercury", "Earth", 32, [44, 51, 60, 63], [56, 60, 63, 67]),
    ("Earth", "Jupiter", 39, [55, 58, 63, 67], [55, 58, 63, 67]),
    ("Jupiter", "Saturn", 41, [56, 60, 65], [56, 60, 65, 68]),
    ("Saturn", "Uranus", 34, [50, 53, 58, 62], [58, 62, 65, 70]),
    ("Uranus", "home", 32, [44, 55, 60, 63], [56, 60, 63, 67]),
]
for a, b, root, voicing, arp in CH:
    t0, t1 = SHOT[a], SHOT[b] + 0.9
    chord(bass, [root], t0, t1, 50); chord(strings, voicing, t0, t1, 54); chord(pad, voicing[-3:], t0, t1, 36)
    # The calm space theme: a slow celesta arpeggio, up and back down the chord, two notes a beat at 74 bpm.
    step, order, k, t = 60 / 74 / 2, [0, 1, 2, 3, 2, 1], 0, SHOT[a]
    while t < SHOT[b] - 0.02:
        note(celesta, arp[order[k % 6] % len(arp)] + 12, t, t + 1.4, 40 if k % 2 == 0 else 31)
        t += step; k += 1
chord(horns, [58, 63], SHOT["Earth"] + 0.3, SHOT["Mars"] + 1.2, 40); expr(horns, SHOT["Earth"], SHOT["Mars"], 70, 100)
chord(horns, [53, 58, 62], SHOT["Saturn"] + 0.2, SHOT["Uranus"] + 0.8, 46); expr(horns, SHOT["Saturn"], SHOT["Uranus"], 64, 110)
chord(choir, [62, 65, 70], SHOT["Saturn"] + 0.4, SHOT["Uranus"] + 1.0, 36)
chord(choir, [60, 63, 67], SHOT["Uranus"] + 0.6, SHOT["home"] + 0.6, 30)
PHRASES = {"Mercury": [67, 70, 74], "Venus": [70, 74, 77], "Earth": [63, 67, 70, 75], "Mars": [74, 72], "Jupiter": [65, 68, 72],
           "Saturn": [70, 74, 77, 82], "Uranus": [77, 75], "Neptune": [75, 72, 70], "Pluto": [70, 67]}
for planet, ph in PHRASES.items():
    for j, p in enumerate(ph):
        t = SHOT[planet] + 0.4 + j * 0.38
        note(piano, p, t, t + 2.2, 42 - j * 3)
# 3. Home: the Sun rises over Earth; everything builds to the big bang.
h = SHOT["home"]
chord(bass, [36], h, BANG, 60); chord(strings, [55, 60, 62, 63, 67], h, BANG + 0.2, 70); expr(strings, h, BANG, 60, 125)
chord(horns, [60, 67], h + 0.8, BANG, 58); expr(horns, h, BANG, 55, 125)
chord(choir, [60, 63, 67, 72], h + 0.5, BANG, 50); expr(choir, h, BANG, 50, 120)
for j, p in enumerate([63, 67, 70, 74, 75]):
    note(piano, p, h + 0.5 + j * 0.56, h + 2.8 + j * 0.56, 46)
t = BANG - 2.2
while t < BANG - 0.03:  # a timpani roll, growing
    note(timp, 36, t, t + 0.07, 40 + 80 * (t - (BANG - 2.2)) / 2.2); t += 0.07
note(rev, 72, BANG - 2.6, BANG, 90)
# 4. The big bang: a huge hit.
note(timp, 36, BANG, BANG + 2.5, 127); note(drums, 35, BANG, BANG + 1.0, 127); note(drums, 49, BANG, BANG + 3.0, 118)
chord(brass, [36, 48, 55], BANG, BANG + 1.4, 120)
# 5. The light of the big bang settles: low strings and a distant choir hold the tension, gently.
chord(bass, [29], BANG + 0.6, LOGO, 48); chord(trem, [41, 48], BANG + 1.2, LOGO + 0.3, 38); expr(trem, BANG + 1.2, LOGO, 40, 92)
chord(choir, [53, 56, 60], BANG + 1.6, LOGO + 0.2, 30); expr(choir, BANG + 1.6, LOGO, 45, 90)
note(rev, 72, LOGO - 1.8, LOGO, 64)
# 6. The logo builds itself: a soft timpani and cymbal, harp notes as each stroke flies home, then the resolution
# into E-flat major, rising as the Start button arrives.
note(timp, 39, LOGO, LOGO + 3, 78); note(drums, 57, LOGO + 0.02, LOGO + 3, 52)
for j, p in enumerate([51, 58, 63, 67]):
    note(harp, p, LOGO + 0.6 + j * 0.18, LOGO + 3.2, 62)
chord(bass, [39], LOGO, LENGTH - 0.5, 58); chord(lowstr, [51, 58], LOGO + 0.2, LENGTH - 0.5, 56)
chord(strings, [55, 58, 63, 67, 70], LOGO + 0.3, LENGTH - 0.4, 60); expr(strings, LOGO, SWELL, 62, 116); expr(strings, END, LENGTH, 116, 40)
chord(horns, [58, 63, 67], LOGO + 0.6, LENGTH - 0.5, 50); expr(horns, LOGO, SWELL, 55, 110); expr(horns, END, LENGTH, 110, 40)
chord(choir, [63, 67, 70, 75], NAME - 0.2, LENGTH - 0.3, 50); expr(choir, NAME, SWELL, 60, 112); expr(choir, END, LENGTH, 112, 40)
for j, p in enumerate([63, 67, 70, 75, 79, 82, 87]):  # a harp sweeping up as the name rises
    note(harp, p, NAME + j * 0.05, NAME + 3.5, 70)
for j, p in enumerate([67, 70, 75]):
    note(piano, p, NAME + 0.3 + j * 0.45, NAME + 3 + j * 0.45, 48)
for j, p in enumerate([75, 79, 82, 87]):
    note(celesta, p, SWELL + j * 0.18, SWELL + 2, 46)

work = tempfile.mkdtemp()
mid, music = os.path.join(work, "score.mid"), os.path.join(work, "music.wav")
pm.write(mid)
subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.55", "-r", str(SR), "-F", music,
                "-o", "synth.reverb.active=1", "-o", "synth.reverb.room-size=0.92", "-o", "synth.reverb.damp=0.35",
                "-o", "synth.reverb.width=1.0", "-o", "synth.reverb.level=0.75", "-o", "synth.chorus.active=1",
                "-o", "synth.chorus.level=1.2", SF, mid], check=True)
m, sr = sf.read(music, dtype="float32")
assert sr == SR
n = int(LENGTH * SR)
m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]

# The narrator: soft, unhurried, close; a touch of room.
from kokoro_onnx import Kokoro
k = Kokoro(ONNX, VOICES)
voice = np.zeros(n, dtype=np.float32)
for text, at in STORY:
    s, vsr = k.create(text, voice="af_heart", speed=0.86, lang="en-us")
    s = np.interp(np.arange(0, len(s), vsr / SR), np.arange(len(s)), s).astype(np.float32)  # 24 kHz to 44.1 kHz
    a = int((at + 0.25) * SR)
    voice[a:a + len(s)] += s[: max(0, n - a)]
# Gentle high-pass (no rumble) and a soft top, so it sounds close and calm rather than bright.
def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
voice = voice - onepole_lp(voice, 90.0)
voice = 0.8 * voice + 0.2 * onepole_lp(voice, 5200.0)
ir_len = int(1.1 * SR); rng = np.random.default_rng(7)
ir = rng.standard_normal(ir_len).astype(np.float32) * np.exp(-np.linspace(0, 6, ir_len)).astype(np.float32)
room = np.convolve(voice, ir, mode="full")[:n] * 0.012
voice = voice / (np.abs(voice).max() + 1e-9) * 0.4
room = room / (np.abs(room).max() + 1e-9) * 0.07
# The music carries the film: set its level first, the voice sits softly on top.
m = m * (0.11 / (np.sqrt(np.mean(m[int(1 * SR):int(36 * SR)] ** 2)) + 1e-9))

# The music steps back under the voice (smooth side-chain from the voice's level).
env = np.abs(voice)
win = int(0.25 * SR)
env = np.convolve(env, np.ones(win) / win, mode="same")
env = np.minimum(1, env / (env.max() * 0.35 + 1e-9))
duck = 1 - 0.32 * onepole_lp(env.astype(np.float32), 3.0)
mix = m * duck[:, None] + (voice + room)[:, None] * np.array([1.0, 1.0], dtype=np.float32)
# Level: about -16 LUFS-ish by RMS, peaks limited below -1 dBFS with a soft knee.
rms = np.sqrt(np.mean(mix[int(1 * SR):int(36 * SR)] ** 2))
mix *= 0.13 / (rms + 1e-9)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix *= 0.89 / max(1e-9, np.abs(mix).max())
fade = int(1.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
wav = os.path.join(work, "mix.wav")
sf.write(wav, mix, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", OUT], check=True)
print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB,", round(LENGTH, 2), "s")

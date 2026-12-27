"""
Bakes the opening film's finished mix: the recorded score and narration (scripts/intro-score/intro-score.m4a, made by
compose.py) plus every sound effect from src/components/intro/film-sound.ts, rendered by a real browser's
OfflineAudioContext exactly as the film would, then encoded as AAC. The film only has to download and decode the
result, so it can start the moment someone taps.

  python3 scripts/intro-score/bake.py [scripts/intro-score/intro-score.m4a] [public/audio/intro-film.m4a]

Needs npx (esbuild), Playwright for Python with Chrome or Chromium (set CHROME=/path/to/chrome to choose one), ffmpeg.
"""
import asyncio, base64, os, subprocess, sys, tempfile, wave

SRC = sys.argv[1] if len(sys.argv) > 1 else "scripts/intro-score/intro-score.m4a"
OUT = sys.argv[2] if len(sys.argv) > 2 else "public/audio/intro-film.m4a"
work = tempfile.mkdtemp()
bundle = os.path.join(work, "fs.js")
subprocess.run(["npx", "esbuild", "src/components/intro/film-sound.ts", "--bundle", "--format=iife", "--global-name=FS", f"--outfile={bundle}", "--log-level=warning"], check=True)


async def render():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        opts = {"args": ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"]}
        if os.environ.get("CHROME"):
            opts["executable_path"] = os.environ["CHROME"]
        b = await p.chromium.launch(**opts)
        page = await b.new_page()
        await page.goto("about:blank")
        await page.add_script_tag(content=open(bundle).read())
        music = base64.b64encode(open(SRC, "rb").read()).decode()
        data = await page.evaluate("""async (b64) => {
          const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
          const music = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(bytes.buffer);
          const buf = await FS.mixFilm(music);
          const L = buf.getChannelData(0), R = buf.getChannelData(1), n = buf.length;
          const pcm = new Int16Array(n * 2);
          for (let i = 0; i < n; i++) {
            pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767;
            pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767;
          }
          let s = "";
          const u8 = new Uint8Array(pcm.buffer);
          for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
          return { rate: buf.sampleRate, pcm: btoa(s) };
        }""", music)
        await b.close()
        return data


data = asyncio.run(render())
wav = os.path.join(work, "mix.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(data["rate"])
    w.writeframes(base64.b64decode(data["pcm"]))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "alimiter=limit=0.9:level=false", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", OUT], check=True)
print(f"wrote {OUT} {os.path.getsize(OUT) // 1024} KB")

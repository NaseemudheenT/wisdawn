"""
Crisp star fields for renders with a transparent sky: sharp, anti-aliased stars of real colours and a soft Milky Way
glow from NASA's Tycho star map are laid in behind the rendered scene (numpy + Pillow, outside Blender's
denoiser, which would smear single-pixel stars).
"""
import numpy as np
from PIL import Image, ImageFilter


def star_layer(w, h, count, seed=1, milky=None, glow=0.8):
    rng = np.random.default_rng(seed)
    img = np.zeros((h, w, 3), np.float32)
    if milky:
        m = Image.open(milky).convert("RGB")
        # a band across the frame, taken from the map's galactic plane region
        crop = m.crop((int(m.width * 0.08), int(m.height * 0.2), int(m.width * 0.58), int(m.height * 0.62)))
        crop = crop.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(w / 500))
        g = np.asarray(crop, np.float32) / 255.0
        img += np.clip(g * 2.4 - 0.02, 0, 1) * glow
    temps = rng.choice([(1.0, 0.82, 0.62), (1.0, 0.93, 0.82), (1.0, 1.0, 1.0), (0.85, 0.9, 1.0), (0.72, 0.8, 1.0)], size=count, p=[0.12, 0.25, 0.33, 0.2, 0.1])
    mag = rng.power(6, count)[::-1] if False else rng.random(count) ** 7
    xs = rng.random(count) * w
    ys = rng.random(count) * h
    for x, y, m, c in zip(xs, ys, mag, temps):
        b = 0.12 + m * 2.2
        r = 0.6 + m * 1.6
        x0, x1 = int(max(0, x - 4)), int(min(w, x + 5))
        y0, y1 = int(max(0, y - 4)), int(min(h, y + 5))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1]
        k = np.exp(-(((xx + 0.5 - x) ** 2 + (yy + 0.5 - y) ** 2) / (2 * (r * 0.55) ** 2))) * b
        img[y0:y1, x0:x1] += k[..., None] * np.array(c, np.float32)
    return np.clip(img, 0, 1)


def composite_stars(path, milky=None, count=1800, glow=0.8, seed=1):
    im = Image.open(path).convert("RGBA")
    a = np.asarray(im, np.float32) / 255.0
    rgb = a[..., :3]
    # soften the alpha edge of the thin atmosphere, which is grainy after denoising
    alpha = np.asarray(im.getchannel("A").filter(ImageFilter.GaussianBlur(1.4)), np.float32)[..., None] / 255.0
    stars = star_layer(im.width, im.height, count, seed, milky, glow)
    out = rgb * alpha + stars * (1 - alpha)  # Blender writes straight alpha: weight the render by its coverage
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), "RGB").save(path)
    print("stars composited", path, flush=True)

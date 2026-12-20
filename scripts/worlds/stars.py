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


def _noise(w, h, cells, rnd):
    """Smooth value noise: a small random grid scaled up with bicubic filtering."""
    g = rnd.random((max(2, int(h / w * cells)), cells)).astype(np.float32)
    im = Image.fromarray((g * 255).astype(np.uint8), "L").resize((w, h), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255.0


def galaxy_layer(w, h, seed=7, strength=0.55):
    """
    An original Milky Way: a diagonal band of glowing gas and star clouds with dark dust lanes, a warm core and
    violet, blue and rose edges, made from layered noise. Drawn behind the planets, only where the sky shows.
    """
    rnd = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # the band runs from lower left to upper right
    nx, ny = xx / w - 0.5, yy / h - 0.5
    d = (ny + nx * 0.42 + 0.08) / 0.16
    fbm = sum(_noise(w, h, c, rnd) * a for c, a in ((6, 0.5), (14, 0.25), (34, 0.15), (80, 0.1)))
    dust = sum(_noise(w, h, c, rnd) * a for c, a in ((10, 0.55), (28, 0.3), (70, 0.15)))
    band = np.exp(-(d * (0.85 + 0.3 * fbm)) ** 2)
    lanes = np.clip((dust - 0.48) * 3.2, 0, 1) * np.exp(-(d / 0.55) ** 2)
    fine = sum(_noise(w, h, c, rnd) * a for c, a in ((150, 0.6), (320, 0.4)))
    ridge = np.exp(-(d / 0.35) ** 2)  # a brighter spine down the middle of the band
    density = np.clip(band * (0.35 + 0.7 * fbm) * (0.7 + 0.6 * fine) + ridge * 0.25 * fbm - lanes * 0.8, 0, 1)
    # a bright core along the band
    cx, cy = 0.18, -0.16
    core = np.exp(-(((nx - cx) / 0.16) ** 2 + ((ny - cy) / 0.09) ** 2))
    hue = _noise(w, h, 9, rnd)
    warm = np.array([1.0, 0.8, 0.6], np.float32)
    white = np.array([0.86, 0.9, 1.0], np.float32)
    violet = np.array([0.52, 0.38, 1.0], np.float32)
    rose = np.array([1.0, 0.42, 0.72], np.float32)
    blue = np.array([0.3, 0.58, 1.0], np.float32)
    teal = np.array([0.25, 0.9, 0.85], np.float32)
    # the band glows blue-white, warming only towards the core; its fringes go violet and blue
    fringe = violet * hue[..., None] + blue * (1 - hue[..., None])
    b = np.clip(band[..., None] * 1.25, 0, 1)
    k = core[..., None]
    col = fringe * (1 - b) + (white * (1 - k) + warm * k) * b
    glow = density[..., None] * col * strength + k * warm * 0.42 * strength
    # two faint nebulae off the band: rose and teal clouds give the sky depth and colour
    for (ux, uy, rx, ry, c, amt) in ((-0.32, -0.3, 0.18, 0.13, rose, 0.45), (0.36, 0.3, 0.16, 0.11, teal, 0.32)):
        neb = np.exp(-(((nx - ux) / rx) ** 2 + ((ny - uy) / ry) ** 2)) * np.clip(fbm * 1.4 - 0.25, 0, 1)
        glow += neb[..., None] * c * amt * strength * 1.6
    # dense star clouds inside the band
    sparkle = (rnd.random((h, w)) > 0.993).astype(np.float32) * band * (0.4 + fbm)
    glow += sparkle[..., None] * 0.7
    return np.clip(glow, 0, 1)


def composite_stars(path, milky=None, count=1800, glow=0.8, seed=1, galaxy=0.0):
    im = Image.open(path).convert("RGBA")
    raw = path[:-4] + "-raw.png"
    if im.getchannel("A").getextrema()[0] < 255:
        im.save(raw)  # keep the untouched render so the sky can be re-composited without rendering again
    a = np.asarray(im, np.float32) / 255.0
    rgb = a[..., :3]
    # soften the alpha edge of the thin atmosphere, which is grainy after denoising
    alpha = np.asarray(im.getchannel("A").filter(ImageFilter.GaussianBlur(1.4)), np.float32)[..., None] / 255.0
    stars = star_layer(im.width, im.height, count, seed, milky, glow)
    if galaxy:
        g = galaxy_layer(im.width, im.height, seed + 3, galaxy)
        stars = 1 - (1 - stars) * (1 - g)  # screen: the galaxy glows behind the stars
    out = rgb * alpha + stars * (1 - alpha)  # Blender writes straight alpha: weight the render by its coverage
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), "RGB").save(path)
    print("stars composited", path, flush=True)

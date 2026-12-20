"""
Space plate "earth": Earth's night side from orbit, its curve along the bottom of the frame. City lights from NASA's
Earth at Night map glow gold on a moonlit blue planet; a bright blue atmosphere rims the limb; above it a deep star
field with a faint Milky Way. Drawn in 2D from the NASA maps (orthographic sphere projection, OpenCV remap), so it is
sharp at any size. Original composition for Wisdawn.

Usage: python scripts/worlds/night_earth.py --out /home/claude/renders [--w 2400 --h 1350]
"""
import argparse
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from stars import galaxy_layer, star_layer  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--out", default="/home/claude/renders")
ap.add_argument("--w", type=int, default=2400)
ap.add_argument("--h", type=int, default=1350)
a = ap.parse_args()
W, H = a.w, a.h
SRC = os.path.join(os.path.dirname(__file__), "..", "..", "worlds-src")

night = cv2.imread(os.path.join(SRC, "nasa-earth-night.jpg"))[:, :, ::-1].astype(np.float32) / 255.0
day = cv2.imread(os.path.join(SRC, "nasa-blue-marble.jpg"))[:, :, ::-1].astype(np.float32) / 255.0
th, tw = night.shape[:2]

# ---- the sphere: a big Earth whose top cap rises into the lower third of the frame
R = 1.05 * W
cap = 0.36 * H
cx, cy = W * 0.5, H - cap + R
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
nx = (xx - cx) / R
ny = (cy - yy) / R
d2 = nx * nx + ny * ny
inside = d2 < 1.0
nz = np.sqrt(np.clip(1.0 - d2, 0, 1))

# tilt so the visible cap shows the Middle East, India and Europe at night (about 28N, 60E under the view)
tilt = math.radians(52.0)
wy = ny * math.cos(tilt) - nz * math.sin(tilt)
wz = ny * math.sin(tilt) + nz * math.cos(tilt)
wx = nx
lat = np.arcsin(np.clip(wy, -1, 1))
lon = np.arctan2(wx, wz) + math.radians(62.0)
u = ((lon + math.pi) % (2 * math.pi)) / (2 * math.pi) * tw
v = (math.pi / 2 - lat) / math.pi * th
mapx, mapy = u.astype(np.float32), np.clip(v, 0, th - 1).astype(np.float32)
lights = cv2.remap(night, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
land = cv2.remap(day, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)

# moonlit planet: the day map, dark and blue; city lights: warm gold, brightest in the cores
moon = land * np.array([0.16, 0.26, 0.55], np.float32) * 0.32
# the map's land and sea are blue-green; the city lights are the only light with red in it
glow = np.clip((lights[..., 0] - 0.055) * 3.2, 0, 1) ** 1.05
city = glow[..., None] * np.array([1.0, 0.74, 0.38], np.float32) * 1.9
halo = cv2.GaussianBlur(glow, (0, 0), W / 700)[..., None]
city += halo * np.array([1.0, 0.55, 0.2], np.float32) * 0.9
shade = (0.35 + 0.65 * nz[..., None])  # darker towards the limb
planet = (moon * shade + city * (0.55 + 0.45 * nz[..., None]))

# ---- atmosphere: a bright blue rim inside the limb and a soft glow above it
d = np.sqrt(d2)
rim_in = np.clip(1 - nz, 0, 1) ** 3.2
planet = planet + rim_in[..., None] * np.array([0.25, 0.55, 1.0], np.float32) * 0.85
alt = (d - 1.0) * R  # pixels above the limb
outer = np.where(alt > 0, np.exp(-alt / (W * 0.011)) * 0.95 + np.exp(-alt / (W * 0.05)) * 0.28, 0)
line = np.exp(-((alt) / (W * 0.0016)) ** 2) * 0.9

# ---- the sky: deep navy near the planet, black above, a faint Milky Way and a dense star field
sky_grad = np.clip(1 - yy / (H * 0.9), 0, 1)
sky = np.zeros((H, W, 3), np.float32)
sky += (1 - sky_grad)[..., None] * np.array([0.01, 0.04, 0.12], np.float32)
gal = galaxy_layer(W, H, seed=21, strength=0.07)
stars = star_layer(W, H, count=int(5200 * (W / 2400) ** 2), seed=5, milky=None, glow=0.9)
# a handful of bright blue-white stars with soft halos, like the reference sky
rng = np.random.default_rng(9)
big = np.zeros((H, W), np.float32)
for _ in range(int(60 * (W / 2400) ** 2)):
    x, y = int(rng.random() * W), int(rng.random() * H * 0.7)
    big[y, x] = 0.8 + rng.random() * 1.6
big = cv2.GaussianBlur(big, (0, 0), 1.2) * 6 + cv2.GaussianBlur(big, (0, 0), 5.0) * 2.2
sky = 1 - (1 - sky) * (1 - gal) * (1 - stars) * (1 - np.clip(big[..., None] * np.array([0.75, 0.88, 1.0], np.float32), 0, 1))

atmos = (outer + line)[..., None] * np.array([0.3, 0.62, 1.0], np.float32)
img = np.where(inside[..., None], planet, sky) + atmos * (~inside)[..., None]
# soften the very edge of the planet so the limb is clean
edge = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 0.8)[..., None]
img = planet * edge + (sky + atmos) * (1 - edge)

# gentle filmic curve
img = 1 - np.exp(-img * 1.35)
img = np.clip(img / (1 - math.exp(-1.35)), 0, 1)
out = os.path.join(a.out, "space-earth.png")
cv2.imwrite(out, (img[:, :, ::-1] * 255).astype(np.uint8))
print("night earth", out)

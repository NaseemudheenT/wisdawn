"""
Colour grade for the ocean render: deep, clear tropical water. Adds contrast and colour, a depth gradient that turns
the distance to deep blue, shafts of sunlight from the surface and a little vibrance, as a 2D pass on the finished
render (fast to adjust, no re-render). Usage: grade_ocean.py in.png out.png
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
w, h = im.size
a = np.asarray(im, np.float32) / 255.0
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
ny, nx = yy / h, xx / w

# 1. pull the haze down: lift blacks less, deepen the mid-tones, S-curve
a = np.clip((a - 0.06) / 0.94, 0, 1)
a = a ** 1.25
a = a * a * (3 - 2 * a) * 0.55 + a * 0.45

# 2. depth: the open water band (roughly the middle of the frame) goes to a deep turquoise-blue
deep = np.array([0.0, 0.34, 0.58], np.float32)
mid = np.array([0.02, 0.62, 0.78], np.float32)
band = np.exp(-((ny - 0.42) / 0.2) ** 2)[..., None]
lum = a.mean(axis=2, keepdims=True)
water = deep * (1 - lum) + mid * lum
a = a * (1 - band * 0.55) + water * band * 0.55 * 1.15
# the surface: a brighter aqua mirror
top = np.clip(1 - ny / 0.3, 0, 1)[..., None]
a = a * (1 - top * 0.35) + (a * np.array([0.55, 1.0, 1.05], np.float32) + 0.04) * top * 0.35

# 3. a cool cast over everything and warmer, brighter sand at the bottom
a *= np.array([0.82, 1.0, 1.04], np.float32)
sand = np.clip((ny - 0.62) / 0.38, 0, 1)[..., None]
a = a * (1 - sand * 0.25) + a * np.array([1.08, 1.04, 0.92], np.float32) * sand * 0.25

# 4. sun shafts from the surface, slanting from the upper right
rng = np.random.default_rng(5)
ang = np.arctan2(yy - (-0.35 * h), xx - 0.68 * w)
streak = np.zeros_like(ang)
for f, amp in ((28, 0.5), (61, 0.3), (113, 0.2)):
    ph = rng.random() * 6.28
    streak += amp * (0.5 + 0.5 * np.sin(ang * f + ph))
streak = np.clip(streak - 0.55, 0, 1) * 2.2
fade = np.clip(1 - ny / 0.85, 0, 1) ** 1.6
rays = Image.fromarray((np.clip(streak * fade, 0, 1) * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(w / 320))
rays = np.asarray(rays, np.float32)[..., None] / 255.0 * np.array([0.55, 0.95, 1.0], np.float32) * 0.32
a = 1 - (1 - np.clip(a, 0, 1)) * (1 - rays)

# 5. vibrance: push weak colours more than strong ones
mx = a.max(axis=2, keepdims=True)
mn = a.min(axis=2, keepdims=True)
sat = (mx - mn) / (mx + 1e-4)
g = a.mean(axis=2, keepdims=True)
a = g + (a - g) * (1 + 0.55 * (1 - sat))

Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), "RGB").save(dst)
print("graded", dst)

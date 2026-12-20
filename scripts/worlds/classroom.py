"""
Classroom: a bright modern international classroom. Tall windows along one wall let in sunlight (or the night sky),
rows of desks and chairs with notebooks, tablets and pens, a teacher's desk, a bookshelf, a world map, and an
interactive display at the front showing a real lesson (photosynthesis).

Variants: day (sun through the windows) and night (ceiling lights, dark windows).
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
from common import *  # noqa: F401,F403
import os

# Blender's built-in font has no π, so the board uses DejaVu Sans Oblique (Bitstream Vera licence) when installed.
BOARD_FONT = next((f for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf", "/usr/share/fonts/TTF/DejaVuSans-Oblique.ttf") if os.path.exists(f)), None)

a = args(["day", "night"])
sc = reset(seed=21)
night = a.variant == "night"
setup(sc, a.w, a.h, a.samples, exposure=1.25 if not night else 0.2, look="AgX - Medium High Contrast", clamp=10)

W, D, Hh = 12.0, 11.0, 3.3  # room width (x), depth (y), height
X0, X1, Y0, Y1 = -W / 2, W / 2, -5.0, 6.0

# ---------------------------------------------------------------- outside: sky, ground and trees seen through the windows
if night:
    world_nishita(sc, -9, 150, strength=0.25, stars=0.6, sun_disc=False)
else:
    world_nishita(sc, 32, 240, strength=0.9, air=1.0, dust=1.2, sun_disc=False)
grass = mottled("Grass", (0.12, 0.25, 0.07), (0.25, 0.38, 0.12), rough=0.9, scale=0.3, bump_strength=0.2)
plane("Ground", 300, 300, (-150, 0, -0.6), grass)
tree_mat = mottled("Trees", (0.05, 0.11, 0.04), (0.16, 0.24, 0.08), rough=0.9, scale=4, bump_strength=0.9, bump_scale=9)
trunk_mat = pbr("Trunk", (0.18, 0.12, 0.08), rough=0.9)
for i in range(14):
    tx = -48 - random.random() * 50
    ty = -40 + i * 7 + random.random() * 3
    r = 2.6 + random.random() * 2.2
    cyl(f"trunk{i}", 0.25, 4, (tx, ty, 1.4), trunk_mat)
    t = ico(f"tree{i}", r, (tx, ty, 3.5 + r * 0.6), tree_mat, sub=4)
    t.scale = (1.0, 1.0, 1.25)
    displace(t, strength=1.3, scale=0.45, subdiv=1)
far = mottled("Hills", (0.2, 0.3, 0.2), (0.35, 0.45, 0.35), rough=1, scale=0.1, bump_strength=0)
hill = plane("Hills", 40, 400, (-70, 0, 2), far, rot=(0, math.radians(80), 0))

# ---------------------------------------------------------------- the room
paint = mottled("Paint", (0.86, 0.85, 0.82), (0.9, 0.89, 0.86), rough=0.75, scale=3, bump_strength=0.03, bump_scale=60)
accent = mottled("Accent", (0.42, 0.52, 0.47), (0.46, 0.56, 0.5), rough=0.8, scale=3, bump_strength=0.03, bump_scale=60)
floor = planks("Floor", light=(0.62, 0.47, 0.32), dark=(0.38, 0.26, 0.15), plank_w=0.19, plank_l=1.4, rough=0.38)
ceiling = pbr("Ceiling", (0.9, 0.9, 0.9), rough=0.9)
frame = pbr("Frame", (0.08, 0.085, 0.09), rough=0.35, metal=0.6)
pane = window_glass("Glass")

box("Floor", (W, D, 0.1), (0, (Y0 + Y1) / 2, -0.05), floor)
box("Ceiling", (W, D, 0.1), (0, (Y0 + Y1) / 2, Hh + 0.05), ceiling)
box("FrontWall", (W, 0.2, Hh), (0, Y1 + 0.1, Hh / 2), paint)
box("BackWall", (W, 0.2, Hh), (0, Y0 - 0.1, Hh / 2), accent)
box("RightWall", (0.2, D, Hh), (X1 + 0.1, (Y0 + Y1) / 2, Hh / 2), paint)
# left wall with three tall windows
win_w, win_h, sill = 2.5, 2.05, 0.85
win_y = [-2.6, 0.5, 3.6]
box("LeftLower", (0.25, D, sill), (X0 - 0.12, (Y0 + Y1) / 2, sill / 2), paint)
box("LeftUpper", (0.25, D, Hh - sill - win_h), (X0 - 0.12, (Y0 + Y1) / 2, sill + win_h + (Hh - sill - win_h) / 2), paint)
edges = [Y0] + [y for c in win_y for y in (c - win_w / 2, c + win_w / 2)] + [Y1]
for i in range(0, len(edges), 2):
    y0, y1 = edges[i], edges[i + 1]
    if y1 - y0 > 0.01:
        box(f"Pier{i}", (0.25, y1 - y0, win_h), (X0 - 0.12, (y0 + y1) / 2, sill + win_h / 2), paint)
for k, c in enumerate(win_y):
    box(f"Sill{k}", (0.32, win_w + 0.1, 0.04), (X0 + 0.04, c, sill), pbr("SillStone", (0.82, 0.8, 0.76), rough=0.3))
    for z in (sill + 0.02, sill + win_h - 0.02):
        box(f"FrameH{k}{z:.2f}", (0.08, win_w, 0.05), (X0 - 0.1, c, z), frame)
    for y in (c - win_w / 2 + 0.03, c, c + win_w / 2 - 0.03):
        box(f"FrameV{k}{y:.2f}", (0.08, 0.05, win_h), (X0 - 0.1, y, sill + win_h / 2), frame)
    box(f"Transom{k}", (0.08, win_w, 0.04), (X0 - 0.1, c, sill + win_h * 0.74), frame)
    box(f"Pane{k}", (0.012, win_w - 0.06, win_h - 0.06), (X0 - 0.1, c, sill + win_h / 2), pane)
    if not night:
        area((X0 - 0.3, c, sill + win_h / 2), win_w, 1.0, size_y=win_h, target=(X0 + 3, c, sill + win_h / 2), portal=True, name=f"Portal{k}")
    # roller blind, part way down
    box(f"Blind{k}", (0.02, win_w - 0.1, 0.42 + 0.1 * k), (X0 + 0.02, c, sill + win_h - 0.21 - 0.05 * k), pbr("Blind", (0.86, 0.84, 0.8), rough=0.9, sss=0.0))

if not night:
    sun(30, -112, strength=5.5, color=(1.0, 0.95, 0.86), angle_deg=0.8)

# ceiling: acoustic tile grid and linear lights
grid = pbr("Grid", (0.8, 0.8, 0.8), rough=0.5, metal=0.2)
for x in range(-5, 6, 2):
    box(f"GridX{x}", (0.03, D, 0.02), (x, (Y0 + Y1) / 2, Hh - 0.01), grid)
for y in range(-4, 6, 2):
    box(f"GridY{y}", (W, 0.03, 0.02), (0, y, Hh - 0.01), grid)
lamp_on = emission("LED", (1.0, 0.95, 0.86), 6.0 if night else 1.4)
for x in (-3.5, 0.0, 3.5):
    for y in (-2.5, 1.0, 4.4):
        box(f"Light{x}{y}", (0.22, 1.6, 0.04), (x, y, Hh - 0.03), lamp_on)
if night:
    for x in (-3.5, 0.0, 3.5):
        for y in (-2.5, 1.0, 4.4):
            area((x, y, Hh - 0.08), 0.25, 140, color=(1, 0.93, 0.82), size_y=1.6, target=(x, y, 0), name=f"CeilLight{x}{y}")

# ---------------------------------------------------------------- the interactive display at the front
bezel = pbr("Bezel", (0.03, 0.03, 0.035), rough=0.25, metal=0.4)
box("Display", (2.5, 0.06, 1.46), (0, Y1 - 0.04, 1.62), bezel, bevel=0.01)
slide = image_mat("Slide", os.path.join(SRC, "generated", "lesson-photosynthesis.png"), emission_strength=2.4 if night else 1.6, rough=0.08)
screen = plane("Screen", 2.38, 1.34, (0, Y1 - 0.075, 1.62), slide, rot=(math.radians(90), 0, 0))
box("DisplayShelf", (1.0, 0.12, 0.03), (0, Y1 - 0.12, 0.86), frame)
for i, (x, col) in enumerate(((-0.25, (0.1, 0.1, 0.12)), (-0.1, (0.82, 0.15, 0.15)), (0.05, (0.15, 0.35, 0.8)))):
    cyl(f"Stylus{i}", 0.007, 0.15, (x, Y1 - 0.12, 0.88), pbr(f"StylusM{i}", col, rough=0.3), rot=(0, math.radians(90), 0))
# side whiteboards
wb = pbr("Whiteboard", (0.93, 0.94, 0.95), rough=0.12, coat=0.6)
for x in (-2.9, 2.9):
    box(f"Whiteboard{x}", (2.2, 0.03, 1.2), (x, Y1 - 0.02, 1.55), wb, bevel=0.01)
    box(f"WbTray{x}", (2.2, 0.08, 0.02), (x, Y1 - 0.06, 0.93), frame)
ink = emission("Ink", (0.08, 0.2, 0.5), 0.0)
ink_m = pbr("Marker", (0.05, 0.15, 0.45), rough=0.4)
text("WbText1", "a² + b² = c²", (2.0, Y1 - 0.04, 1.85), 0.16, ink_m, font=BOARD_FONT)
text("WbText2", "Area = πr²", (2.15, Y1 - 0.04, 1.55), 0.14, ink_m, font=BOARD_FONT)
text("WbText3", "Homework: p. 42", (-3.8, Y1 - 0.04, 1.85), 0.13, pbr("MarkerRed", (0.55, 0.06, 0.06), rough=0.4), font=BOARD_FONT)

# world map poster (NASA Blue Marble) on the right wall
world_map = image_mat("WorldMap", os.path.join(SRC, "nasa-blue-marble.jpg"), rough=0.6)
mp = plane("MapPoster", 2.4, 1.2, (X1 - 0.035, -0.6, 1.75), world_map, rot=(math.radians(90), 0, math.radians(-90)))
box("MapFrame", (0.03, 2.5, 1.3), (X1 - 0.005, -0.6, 1.75), frame)
# wall clock
cyl("Clock", 0.2, 0.04, (X1 - 0.03, 3.6, 2.5), pbr("ClockFace", (0.95, 0.95, 0.93), rough=0.3), rot=(0, math.radians(90), 0), bevel=0.01)
box("Hand1", (0.01, 0.14, 0.012), (X1 - 0.06, 3.62, 2.54), frame, rot=(math.radians(30), 0, 0))
box("Hand2", (0.01, 0.1, 0.012), (X1 - 0.06, 3.57, 2.5), frame, rot=(math.radians(-60), 0, 0))

# ---------------------------------------------------------------- bookshelf on the back wall
oak = wood("Oak", light=(0.62, 0.45, 0.28), dark=(0.42, 0.28, 0.16), rough=0.5)
shelf_x0, shelf_w = 1.0, 4.4
for k in range(5):
    box(f"Shelf{k}", (shelf_w, 0.34, 0.025), (shelf_x0 + shelf_w / 2, Y0 + 0.18, 0.1 + k * 0.42), oak)
for x in (shelf_x0, shelf_x0 + shelf_w / 2, shelf_x0 + shelf_w):
    box(f"ShelfSide{x}", (0.025, 0.34, 1.85), (x, Y0 + 0.18, 0.93), oak)
book_cols = [(0.55, 0.12, 0.1), (0.1, 0.22, 0.45), (0.12, 0.35, 0.25), (0.75, 0.6, 0.3), (0.85, 0.82, 0.75), (0.2, 0.2, 0.22), (0.45, 0.25, 0.45), (0.9, 0.45, 0.15), (0.3, 0.5, 0.65)]
books = []
for k in range(4):
    x = shelf_x0 + 0.03
    while x < shelf_x0 + shelf_w - 0.08:
        if abs(x - (shelf_x0 + shelf_w / 2)) < 0.03:
            x += 0.04
            continue
        t = 0.025 + random.random() * 0.035
        h = 0.22 + random.random() * 0.12
        if random.random() < 0.08:
            x += 0.12
            continue
        c = random.choice(book_cols)
        c = tuple(min(1, v * (0.8 + random.random() * 0.4)) for v in c)
        books.append(((t, 0.2 + random.random() * 0.05, h), (x + t / 2, Y0 + 0.2, 0.1 + k * 0.42 + 0.0125 + h / 2), 0, c))
        x += t + 0.003
boxes_mesh("Books", books, vertex_color_mat("BookCloth", rough=0.6), bevel=0.003)

# ---------------------------------------------------------------- desks, chairs and what's on them
desk_top = pbr("DeskTop", (0.88, 0.86, 0.82), rough=0.35, coat=0.2)
metal = pbr("Metal", (0.2, 0.21, 0.23), rough=0.35, metal=0.8)
seat_cols = [(0.08, 0.32, 0.36), (0.75, 0.52, 0.2), (0.1, 0.32, 0.36), (0.12, 0.13, 0.15)]
paper = pbr("Paper", (0.92, 0.91, 0.88), rough=0.8)
cover_cols = [(0.6, 0.1, 0.1), (0.1, 0.3, 0.55), (0.15, 0.45, 0.3), (0.85, 0.6, 0.15)]
tablet_screen = emission("TabletScreen", (0.55, 0.7, 0.95), 0.6 if not night else 1.2)


def chair(x, y, rot, col):
    m = pbr(f"Seat{x}{y}", col, rough=0.45, coat=0.1)
    g = bpy.data.objects.new(f"Chair{x}{y}", None)
    link(g)
    parts = [box("seat", (0.44, 0.42, 0.025), (0, 0, 0.46), m, bevel=0.015), box("back", (0.42, 0.025, 0.3), (0, -0.21, 0.78), m, bevel=0.012)]
    parts[1].rotation_euler = (math.radians(-8), 0, 0)
    for dx in (-0.19, 0.19):
        for dy in (-0.18, 0.18):
            parts.append(cyl("leg", 0.011, 0.46, (dx, dy, 0.23), metal, verts=12))
    for dx in (-0.19, 0.19):
        parts.append(cyl("post", 0.01, 0.32, (dx, -0.2, 0.62), metal, verts=12))
    for p in parts:
        p.parent = g
    g.location = (x, y, 0)
    g.rotation_euler = (0, 0, rot)


def desk(x, y):
    box(f"Desk{x}{y}", (1.25, 0.62, 0.03), (x, y, 0.74), desk_top, bevel=0.012)
    box(f"Modesty{x}{y}", (1.15, 0.02, 0.32), (x, y + 0.28, 0.55), metal)
    for dx in (-0.58, 0.58):
        for dy in (-0.26, 0.26):
            cyl(f"DeskLeg{x}{y}{dx}{dy}", 0.016, 0.74, (x + dx, y + dy, 0.37), metal, verts=12)


rows = [(-1.4, 1.2), (-0.4, 1.2), (0.6, 1.2)]
cols_x = [-2.6, -0.6, 1.6, 3.6]
row_y = [2.2, 0.4, -1.4]
for r, y in enumerate(row_y):
    for c, x in enumerate(cols_x):
        desk(x, y)
        for side in (-0.31, 0.31):
            chair(x + side + random.uniform(-0.05, 0.05), y - 0.55 - random.uniform(0, 0.12), random.uniform(-0.15, 0.15), random.choice(seat_cols))
            roll = random.random()
            if roll < 0.45:
                cc = random.choice(cover_cols)
                box("Notebook", (0.21, 0.28, 0.012), (x + side, y - 0.05, 0.762), pbr("Cover", cc, rough=0.6), rot=(0, 0, random.uniform(-0.3, 0.3)), bevel=0.003)
                box("Pages", (0.2, 0.27, 0.006), (x + side, y - 0.05, 0.771), paper, rot=(0, 0, random.uniform(-0.3, 0.3)))
                cyl("Pen", 0.005, 0.14, (x + side + 0.13, y - 0.04, 0.76), pbr("PenM", random.choice([(0.05, 0.1, 0.4), (0.05, 0.05, 0.05), (0.6, 0.05, 0.05)]), rough=0.3), rot=(math.radians(90), 0, random.uniform(0, 3)))
            elif roll < 0.75:
                box("Tablet", (0.25, 0.18, 0.008), (x + side, y - 0.06, 0.76), pbr("TabletBody", (0.08, 0.08, 0.09), rough=0.25, metal=0.5), rot=(0, 0, random.uniform(-0.2, 0.2)), bevel=0.004)
                t = box("TabletScreenObj", (0.23, 0.16, 0.002), (x + side, y - 0.06, 0.765), tablet_screen, rot=(0, 0, 0))
            elif roll < 0.9:
                cyl("Bottle", 0.035, 0.22, (x + side + 0.2, y + 0.15, 0.86), glass("BottleGlass", (0.85, 0.95, 1.0), rough=0.05), verts=24)

# teacher's desk with a laptop, a plant and a mug
box("TeacherDesk", (1.7, 0.75, 0.04), (-3.9, 4.4, 0.76), oak, bevel=0.01)
box("TeacherCab", (0.5, 0.7, 0.72), (-4.5, 4.4, 0.37), oak, bevel=0.01)
for dx in (0.75,):
    for dy in (-0.32, 0.32):
        cyl("TDLeg", 0.02, 0.74, (-3.9 + dx, 4.4 + dy, 0.37), metal, verts=12)
box("LaptopBase", (0.33, 0.23, 0.015), (-3.7, 4.25, 0.788), pbr("Alu", (0.75, 0.76, 0.78), rough=0.3, metal=0.9), bevel=0.004)
lid = box("LaptopLid", (0.33, 0.01, 0.22), (-3.7, 4.37, 0.9), pbr("Alu2", (0.75, 0.76, 0.78), rough=0.3, metal=0.9), bevel=0.004)
lid.rotation_euler = (math.radians(-12), 0, 0)
cyl("Mug", 0.04, 0.1, (-3.25, 4.25, 0.83), pbr("Ceramic", (0.92, 0.9, 0.85), rough=0.2), verts=24)
cyl("Pot", 0.12, 0.2, (-4.55, 4.6, 0.88), pbr("Terracotta", (0.6, 0.32, 0.2), rough=0.8), r2=0.1, verts=24)
leaf = mottled("Leaves", (0.07, 0.28, 0.08), (0.18, 0.45, 0.15), rough=0.6, scale=12, bump_strength=0.3)
for i in range(9):
    p = ico(f"PlantLeaf{i}", 0.11, (-4.55 + random.uniform(-0.12, 0.12), 4.6 + random.uniform(-0.12, 0.12), 1.05 + random.uniform(0, 0.22)), leaf, sub=2)
    p.scale = (1.4, 0.5, 0.7)
    p.rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))
# a tall floor plant in the corner
cyl("BigPot", 0.25, 0.5, (X1 - 0.5, Y1 - 0.6, 0.25), pbr("PotGrey", (0.25, 0.26, 0.27), rough=0.6), r2=0.21, verts=32)
for i in range(16):
    p = ico(f"BigLeaf{i}", 0.2, (X1 - 0.5 + random.uniform(-0.3, 0.3), Y1 - 0.6 + random.uniform(-0.3, 0.3), 0.9 + random.uniform(0, 1.0)), leaf, sub=2)
    p.scale = (1.5, 0.35, 0.9)
    p.rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))
cyl("Stem", 0.02, 1.4, (X1 - 0.5, Y1 - 0.6, 1.1), pbr("StemM", (0.25, 0.3, 0.12), rough=0.8), verts=10)

# ---------------------------------------------------------------- camera
camera((4.6, -4.55, 1.62), (-1.2, 4.2, 1.25), lens=22, dof=6.5, fstop=8)
compositor(sc, glare="FOG_GLOW", glare_threshold=2.5, glare_size=7, glare_mix=-0.85, vignette=0.1)
render(sc, a.out, f"classroom-{a.variant}" + ("-preview" if a.preview else ""))

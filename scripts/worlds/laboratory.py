"""
Science laboratory: a modern teaching lab. Island benches with black resin tops and white cabinets, reagent
shelves of glassware with coloured solutions, a microscope, a DNA double-helix model (10 base pairs per turn), a
fume hood, a monitor with a reaction-rate chart, a periodic table on the wall and daylight from tall windows.

Variants: day, night.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
import bmesh
from common import *  # noqa: F401,F403
from mathutils import Vector

a = args(["day", "night"])
sc = reset(seed=44)
night = a.variant == "night"
setup(sc, a.w, a.h, a.samples, exposure=0.45 if not night else -1.0, look="AgX - Medium High Contrast", clamp=10)

X0, X1, Y0, Y1, HT = -6.0, 6.0, -5.0, 7.0, 3.4
if night:
    world_nishita(sc, -9, 120, strength=0.15, stars=0.5, sun_disc=False)
else:
    world_nishita(sc, 40, 300, strength=0.9, sun_disc=False)

white = mottled("WhitePaint", (0.88, 0.89, 0.9), (0.92, 0.93, 0.94), rough=0.7, scale=3, bump_strength=0.02, bump_scale=60)
floor_m = mottled("Vinyl", (0.56, 0.6, 0.62), (0.62, 0.66, 0.68), rough=0.32, scale=1.5, bump_strength=0.02, bump_scale=30)
resin = mottled("Resin", (0.03, 0.035, 0.04), (0.06, 0.065, 0.07), rough=0.28, scale=8, bump_strength=0.02, bump_scale=80)
cabinet = pbr("Cabinet", (0.9, 0.91, 0.92), rough=0.35, coat=0.2)
steel = pbr("Steel", (0.7, 0.72, 0.74), rough=0.25, metal=1.0)
dark_metal = pbr("DarkMetal", (0.08, 0.085, 0.09), rough=0.35, metal=0.7)
frame = pbr("Frame", (0.12, 0.13, 0.14), rough=0.35, metal=0.6)
pane = window_glass("WindowGlass")
lab_glass = glass("LabGlass", (0.97, 0.99, 1.0), rough=0.02, ior=1.47)

box("Floor", (X1 - X0, Y1 - Y0, 0.1), (0, (Y0 + Y1) / 2, -0.05), floor_m)
box("Ceiling", (X1 - X0, Y1 - Y0, 0.1), (0, (Y0 + Y1) / 2, HT + 0.05), pbr("Ceil", (0.92, 0.92, 0.92), rough=0.9))
box("LeftWall", (0.2, Y1 - Y0, HT), (X0 - 0.1, (Y0 + Y1) / 2, HT / 2), white)
box("BackWall", (X1 - X0, 0.2, HT), (0, Y0 - 0.1, HT / 2), white)
# far wall: a band of tall windows
sill, wh = 0.9, 2.2
box("FarLower", (X1 - X0, 0.25, sill), (0, Y1 + 0.12, sill / 2), white)
box("FarUpper", (X1 - X0, 0.25, HT - sill - wh), (0, Y1 + 0.12, sill + wh + (HT - sill - wh) / 2), white)
for x in (-5.6, -1.9, 1.9, 5.6):
    box(f"FarPier{x}", (0.8 if abs(x) > 5 else 0.4, 0.25, wh), (x, Y1 + 0.12, sill + wh / 2), white)
for cx in (-3.75, 0.0, 3.75):
    box(f"Pane{cx}", (3.3, 0.012, wh), (cx, Y1 + 0.1, sill + wh / 2), pane)
    for x in (cx - 1.65, cx, cx + 1.65):
        box(f"Mull{cx}{x}", (0.05, 0.08, wh), (x, Y1 + 0.1, sill + wh / 2), frame)
    box(f"MullH{cx}", (3.3, 0.08, 0.05), (cx, Y1 + 0.1, sill + 0.03), frame)
    box(f"MullT{cx}", (3.3, 0.08, 0.05), (cx, Y1 + 0.1, sill + wh - 0.03), frame)
    if not night:
        area((cx, Y1 + 0.4, sill + wh / 2), 3.3, 1.0, size_y=wh, target=(cx, 0, sill + wh / 2), portal=True, name=f"Portal{cx}")
# outside: a campus courtyard and buildings
plane("Court", 200, 200, (0, Y1 + 100, -0.3), mottled("Paving", (0.55, 0.55, 0.52), (0.62, 0.61, 0.58), rough=0.8, scale=0.4, bump_strength=0.1))
for i, (x, w, h) in enumerate(((-18, 14, 12), (2, 10, 16), (16, 14, 10))):
    box(f"Building{i}", (w, 8, h), (x, Y1 + 30 + i * 4, h / 2), mottled(f"BuildingM{i}", (0.7, 0.68, 0.64), (0.78, 0.76, 0.72), rough=0.7, scale=0.5, bump_strength=0.05))
    for r in range(int(h // 3)):
        box(f"BWin{i}{r}", (w * 0.9, 0.05, 1.2), (x, Y1 + 30 + i * 4 - 4.03, 1.8 + r * 3), pbr(f"BWinM{i}{r}", (0.12, 0.16, 0.2), rough=0.05, metal=0.3))
if not night:
    sun(40, 150, strength=4.0, color=(1, 0.96, 0.9))

# right wall: periodic table, fume hood
box("RightWall", (0.2, Y1 - Y0, HT), (X1 + 0.1, (Y0 + Y1) / 2, HT / 2), white)
pt = image_mat("PeriodicTable", os.path.join(SRC, "generated", "periodic-table.png"), rough=0.5)
plane("PTPoster", 2.4, 1.47, (X0 + 0.035, 1.6, 1.95), pt, rot=(math.radians(90), 0, math.radians(90)))
box("PTFrame", (0.03, 2.5, 1.57), (X0 + 0.005, 1.6, 1.95), frame)
# fume hood
hx, hy = X1 - 0.5, 3.6
box("HoodBody", (0.95, 1.8, 2.4), (hx + 0.05, hy, 1.2), cabinet, bevel=0.02)
box("HoodInner", (0.8, 1.6, 1.2), (hx - 0.05, hy, 1.55), pbr("HoodLiner", (0.85, 0.86, 0.86), rough=0.5))
box("HoodSash", (0.03, 1.62, 0.8), (hx - 0.46, hy, 1.85), glass("SashGlass", (0.95, 0.98, 1.0), rough=0.05))
box("HoodTop", (1.0, 1.85, 0.4), (hx + 0.02, hy, 2.62), cabinet)
area((hx - 0.1, hy, 2.1), 1.4, 30 if not night else 60, color=(1, 0.98, 0.94), size_y=0.2, target=(hx - 0.1, hy, 0.9), name="HoodLamp")

# ceiling lights
led = emission("LED", (1.0, 0.98, 0.95), 7.0 if night else 2.0)
for x in (-3.0, 0.0, 3.0):
    for y in (-2.5, 1.0, 4.5):
        box(f"Panel{x}{y}", (0.6, 1.2, 0.03), (x, y, HT - 0.02), led)
        if night:
            area((x, y, HT - 0.07), 0.6, 150, color=(1, 0.97, 0.92), size_y=1.2, target=(x, y, 0), name=f"PanelL{x}{y}")


# ---------------------------------------------------------------- benches
def bench(cx, cy, length):
    box(f"Top{cx}{cy}", (length, 1.5, 0.035), (cx, cy, 0.92), resin, bevel=0.006)
    box(f"Cab{cx}{cy}", (length - 0.1, 1.35, 0.86), (cx, cy, 0.45), cabinet, bevel=0.005)
    n = int(length / 0.6)
    for i in range(n):
        x = cx - length / 2 + 0.3 + i * (length - 0.6) / max(1, n - 1)
        for sy in (-1, 1):
            box(f"Pull{cx}{cy}{i}{sy}", (0.14, 0.015, 0.015), (x, cy + sy * 0.68, 0.8), steel)
    # reagent shelf over the bench
    for px in (cx - length / 2 + 0.15, cx + length / 2 - 0.15):
        cyl(f"Post{cx}{px}", 0.025, 1.0, (px, cy, 1.42), steel, verts=16)
    for z in (1.45, 1.85):
        box(f"RShelf{cx}{cy}{z}", (length - 0.2, 0.32, 0.02), (cx, cy, z), glass("ShelfGlass", (0.92, 0.97, 0.96), rough=0.05))
    # a sink and gooseneck tap
    box(f"Sink{cx}", (0.45, 0.35, 0.02), (cx + length / 2 - 0.5, cy - 0.45, 0.94), steel)
    tap = torus(f"Tap{cx}", 0.12, 0.012, (cx + length / 2 - 0.5, cy - 0.3, 1.12), steel, rot=(math.radians(90), 0, 0), major=32, minor=8)


bench(-1.6, -0.2, 4.2)
bench(-1.6, 3.4, 4.2)
# wall bench on the left
box("WallTop", (0.75, 8.0, 0.035), (X0 + 0.4, 1.5, 0.92), resin)
box("WallCab", (0.7, 7.9, 0.86), (X0 + 0.38, 1.5, 0.45), cabinet)


# ---------------------------------------------------------------- glassware
def lathe(name, profile, loc, mat, thickness=0.0025, steps=64):
    """Turn a profile (r, z pairs) around the vertical axis: beakers, flasks and bottles."""
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in profile]
    for i in range(len(verts) - 1):
        bm.edges.new((verts[i], verts[i + 1]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = mesh_obj(name, me, mat)
    sc_ = o.modifiers.new("screw", "SCREW")
    sc_.steps = steps
    sc_.render_steps = steps
    sc_.use_smooth_shade = True
    if thickness:
        so = o.modifiers.new("solid", "SOLIDIFY")
        so.thickness = thickness
    o.location = loc
    return o


liquids = {
    "blue": glass("LiquidBlue", (0.25, 0.55, 1.0), rough=0.0, ior=1.33),
    "green": glass("LiquidGreen", (0.35, 0.9, 0.45), rough=0.0, ior=1.33),
    "amber": glass("LiquidAmber", (1.0, 0.6, 0.15), rough=0.0, ior=1.33),
    "violet": glass("LiquidViolet", (0.6, 0.3, 0.9), rough=0.0, ior=1.33),
    "pink": glass("LiquidPink", (1.0, 0.45, 0.6), rough=0.0, ior=1.33),
}


def beaker(x, y, z, r, h, liquid=None, fill=0.5):
    lathe("Beaker", [(0.0, 0.0), (r, 0.0), (r, h), (r * 1.06, h + 0.004)], (x, y, z), lab_glass)
    if liquid:
        lathe("BeakerLiquid", [(0.0, 0.003), (r - 0.004, 0.003), (r - 0.004, h * fill), (0.0, h * fill)], (x, y, z), liquids[liquid], thickness=0)


def flask(x, y, z, s, liquid=None):
    prof = [(0, 0), (0.06 * s, 0), (0.065 * s, 0.01 * s), (0.05 * s, 0.07 * s), (0.02 * s, 0.13 * s), (0.016 * s, 0.17 * s), (0.017 * s, 0.2 * s)]
    lathe("Flask", prof, (x, y, z), lab_glass)
    if liquid:
        lathe("FlaskLiquid", [(0, 0.004 * s), (0.057 * s, 0.004 * s), (0.06 * s, 0.012 * s), (0.044 * s, 0.075 * s), (0, 0.075 * s)], (x, y, z), liquids[liquid], thickness=0)


def bottle(x, y, z, s, col):
    lathe("Bottle", [(0, 0), (0.04 * s, 0), (0.04 * s, 0.14 * s), (0.015 * s, 0.17 * s), (0.015 * s, 0.2 * s)], (x, y, z), glass("Amber", col, rough=0.05), thickness=0.003)
    cyl("Cap", 0.017 * s, 0.025 * s, (x, y, z + 0.21 * s), pbr("CapM", (0.05, 0.05, 0.05), rough=0.5), verts=16)


names = list(liquids)
for bx, by in ((-1.6, -0.2), (-1.6, 3.4)):
    for k in range(9):
        x = bx - 1.8 + k * 0.45 + random.uniform(-0.05, 0.05)
        kind = random.random()
        if kind < 0.4:
            bottle(x, by, 1.46, 1.0, random.choice([(0.6, 0.32, 0.08), (0.85, 0.9, 0.95), (0.3, 0.45, 0.35)]))
        elif kind < 0.75:
            flask(x, by, 1.46, 1.0, random.choice(names))
        else:
            beaker(x, by, 1.46, 0.04, 0.11, random.choice(names), 0.6)
    for k in range(7):
        x = bx - 1.6 + k * 0.55 + random.uniform(-0.05, 0.05)
        bottle(x, by + 0.02, 1.86, 0.9, random.choice([(0.6, 0.32, 0.08), (0.85, 0.9, 0.95)]))

# on the front bench: beakers, a flask on a stand, test tubes in a rack
beaker(-3.0, -0.55, 0.94, 0.06, 0.16, "blue", 0.55)
beaker(-2.75, -0.35, 0.94, 0.045, 0.12, "green", 0.4)
flask(-2.2, -0.6, 0.94, 1.4, "amber")
box("Rack", (0.32, 0.1, 0.07), (-1.2, -0.5, 0.98), pbr("RackM", (0.9, 0.9, 0.9), rough=0.4), bevel=0.005)
for i in range(6):
    tx = -1.33 + i * 0.052
    lathe("Tube", [(0, 0), (0.008, 0.002), (0.009, 0.01), (0.009, 0.15)], (tx, -0.5, 0.96), lab_glass, steps=32)
    lathe("TubeLiq", [(0, 0.002), (0.0075, 0.004), (0.0075, 0.06 + i * 0.012), (0, 0.06 + i * 0.012)], (tx, -0.5, 0.962), liquids[names[i % len(names)]], thickness=0, steps=32)
# retort stand with a clamp holding a flask over a hot plate
box("StandBase", (0.22, 0.14, 0.015), (-0.4, -0.45, 0.945), dark_metal)
cyl("StandRod", 0.008, 0.55, (-0.48, -0.45, 1.22), steel, verts=12)
box("Clamp", (0.14, 0.02, 0.02), (-0.42, -0.45, 1.18), steel)
flask(-0.36, -0.45, 1.04, 1.1, "violet")
box("HotPlate", (0.2, 0.2, 0.06), (-0.36, -0.45, 0.97), pbr("HotPlateM", (0.85, 0.85, 0.85), rough=0.4), bevel=0.01)
cyl("PlateTop", 0.075, 0.006, (-0.36, -0.45, 1.003), pbr("Ceramic", (0.75, 0.74, 0.7), rough=0.3), verts=32)

# ---------------------------------------------------------------- microscope
mx, my = 0.0, -0.55
mz = 0.94
body = pbr("Scope", (0.92, 0.92, 0.9), rough=0.3, coat=0.4)
box("ScopeBase", (0.2, 0.26, 0.04), (mx, my, mz + 0.02), body, bevel=0.015)
arm = torus("ScopeArm", 0.12, 0.022, (mx, my + 0.08, mz + 0.18), body, rot=(0, math.radians(90), 0), major=32, minor=10)
ab = bmesh.new()
ab.from_mesh(arm.data)
bmesh.ops.delete(ab, geom=[v for v in ab.verts if v.co.y < -0.02 or v.co.x > 0.05], context="VERTS")
ab.to_mesh(arm.data)
ab.free()
box("Stage", (0.14, 0.13, 0.012), (mx, my - 0.01, mz + 0.14), dark_metal)
cyl("Head", 0.035, 0.12, (mx, my - 0.02, mz + 0.29), body, verts=24)
for dx in (-0.022, 0.022):
    cyl(f"Eyepiece{dx}", 0.012, 0.1, (mx + dx, my + 0.02, mz + 0.38), dark_metal, verts=16, rot=(math.radians(-35), 0, 0))
cyl("Turret", 0.03, 0.02, (mx, my - 0.02, mz + 0.22), steel, verts=24)
for i in range(3):
    ang = math.radians(i * 120)
    cyl(f"Objective{i}", 0.008, 0.045, (mx + 0.018 * math.cos(ang), my - 0.02 + 0.018 * math.sin(ang), mz + 0.19), steel, verts=12)
cyl("FocusKnob", 0.03, 0.03, (mx + 0.06, my + 0.06, mz + 0.1), dark_metal, verts=24, rot=(0, math.radians(90), 0))
box("Slide", (0.075, 0.025, 0.002), (mx, my - 0.01, mz + 0.147), lab_glass)

# ---------------------------------------------------------------- DNA double helix model (B-DNA: 10 base pairs a turn)
dna_x, dna_y, dna_z = 0.9, 3.2, 0.94
cyl("DNAStand", 0.09, 0.02, (dna_x, dna_y, dna_z + 0.01), dark_metal, verts=32)
cyl("DNARod", 0.006, 0.62, (dna_x, dna_y, dna_z + 0.32), steel, verts=12)
backbone = pbr("Backbone", (0.85, 0.85, 0.88), rough=0.3, coat=0.3)
bases = [pbr("BaseA", (0.9, 0.25, 0.2), rough=0.35), pbr("BaseT", (0.95, 0.75, 0.15), rough=0.35), pbr("BaseG", (0.2, 0.55, 0.9), rough=0.35), pbr("BaseC", (0.25, 0.75, 0.35), rough=0.35)]
pairs = [(0, 1), (1, 0), (2, 3), (3, 2)]
rise, r = 0.03, 0.055
for i in range(20):
    ang = i * 2 * math.pi / 10
    z = dna_z + 0.05 + i * rise
    p1 = Vector((dna_x + r * math.cos(ang), dna_y + r * math.sin(ang), z))
    p2 = Vector((dna_x + r * math.cos(ang + math.radians(150)), dna_y + r * math.sin(ang + math.radians(150)), z))
    sphere(f"S1{i}", 0.012, tuple(p1), backbone, seg=16, rings=8)
    sphere(f"S2{i}", 0.012, tuple(p2), backbone, seg=16, rings=8)
    pa, pb = random.choice(pairs)
    mid = (p1 + p2) / 2
    for (q, base) in ((p1, pa), (p2, pb)):
        seg = (mid - q)
        c = cyl(f"Rung{i}{base}", 0.006, seg.length, tuple((q + mid) / 2), bases[base], verts=10)
        c.rotation_euler = seg.to_track_quat("Z", "Y").to_euler()

# ---------------------------------------------------------------- monitor with live data, notebook, lab coat
box("MonStand", (0.18, 0.14, 0.012), (-2.8, 3.55, 0.945), dark_metal)
cyl("MonNeck", 0.015, 0.25, (-2.8, 3.6, 1.07), dark_metal, verts=12)
box("Monitor", (0.62, 0.03, 0.37), (-2.8, 3.62, 1.32), dark_metal, bevel=0.006)
chart = image_mat("Chart", os.path.join(SRC, "generated", "lab-chart.png"), emission_strength=1.6 if night else 1.0, rough=0.1)
plane("MonScreen", 0.59, 0.33, (-2.8, 3.604, 1.32), chart, rot=(math.radians(90), 0, 0))
box("Notebook", (0.21, 0.29, 0.01), (-2.5, -0.3, 0.945), pbr("LabBook", (0.1, 0.2, 0.45), rough=0.5), rot=(0, 0, 0.2), bevel=0.003)
cyl("Pen", 0.005, 0.14, (-2.35, -0.25, 0.95), dark_metal, rot=(math.radians(90), 0, 0.6))
# stools
for x, y in ((-3.0, -1.35), (-1.6, -1.35), (-0.2, -1.35), (-2.3, 2.25), (-0.9, 2.25)):
    cyl(f"StoolSeat{x}{y}", 0.18, 0.05, (x, y, 0.68), pbr(f"StoolTop{x}", (0.05, 0.3, 0.35), rough=0.4), verts=32, bevel=0.01)
    cyl(f"StoolPost{x}{y}", 0.025, 0.62, (x, y, 0.35), steel, verts=12)
    cyl(f"StoolFoot{x}{y}", 0.2, 0.02, (x, y, 0.02), steel, verts=32)
# safety shower sign and eyewash: small green square on the left wall
box("Sign", (0.01, 0.3, 0.3), (X0 + 0.01, -2.5, 2.0), emission("SignGreen", (0.1, 0.7, 0.3), 0.8 if not night else 1.5))
# goggles on the bench
torus("Goggles", 0.05, 0.012, (-0.9, -0.6, 0.96), pbr("GoggleStrap", (0.1, 0.1, 0.1), rough=0.6), rot=(0, 0, 0), major=24, minor=8)

camera((1.15, -2.75, 1.42), (-2.3, 1.6, 1.05), lens=26, dof=2.6, fstop=5.6)
compositor(sc, glare="FOG_GLOW", glare_threshold=2.5, glare_size=7, glare_mix=-0.85, vignette=0.12)
render(sc, a.out, f"laboratory-{a.variant}" + ("-preview" if a.preview else ""))

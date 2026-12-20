"""
Forest: a temperate broadleaf woodland. Tall trunks rise from a mossy floor scattered with ferns, rocks, a fallen
log and mushrooms; the canopy filters the sun into shafts through morning mist.

Variants: day (morning mist and sun shafts), golden (low evening sun), night (an original bioluminescent forest:
glowing moss, fern tips, fungus shelves on the trunks, lantern flowers and a glowing stream under blue moonlight,
with fireflies and drifting light seeds in the mist; inspired by night-time rainforest bioluminescence, not by any
film's designs).
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
from common import *  # noqa: F401,F403
from flora import bark, broadleaf, card_material, ferns, mushroom
from mathutils import Vector

a = args(["day", "golden", "night"])
sc = reset(seed=77)
v = a.variant
setup(sc, a.w, a.h, a.samples, exposure={"day": 0.05, "golden": 0.1, "night": 0.2}[v], look="AgX - Medium High Contrast", clamp=12)
rnd = random.Random(77)

if v == "day":
    # the sun is ahead of us, low through the canopy, so light comes towards the camera in shafts
    world_nishita(sc, 42, 345, strength=0.6, dust=2.0, sun_disc=False)
    sun(42, 165, strength=7.0, color=(1.0, 0.94, 0.82), angle_deg=1.0)
elif v == "golden":
    world_nishita(sc, 6, 330, strength=0.6, dust=3.0, sun_disc=False)
    sun(7, 150, strength=8.0, color=(1.0, 0.62, 0.32), angle_deg=1.2)
else:
    world_nishita(sc, -12, 120, strength=0.08, stars=0.6, sun_disc=False)
    sun(35, -40, strength=0.25, color=(0.55, 0.65, 1.0), angle_deg=1.0, name="Moon")

# ---------------------------------------------------------------- the forest floor
floor = mottled("Soil", (0.05, 0.035, 0.022), (0.13, 0.09, 0.05), rough=0.95, scale=3, bump_strength=0.6, bump_scale=25)
nt = floor.node_tree
bsdf = nt.nodes["Principled BSDF"]
tc = nt.nodes.new("ShaderNodeTexCoord")
moss_n = nt.nodes.new("ShaderNodeTexNoise")
moss_n.inputs["Scale"].default_value = 0.35
moss_n.inputs["Detail"].default_value = 8
nt.links.new(tc.outputs["Object"], moss_n.inputs["Vector"])
moss_r = nt.nodes.new("ShaderNodeMapRange")
moss_r.inputs["From Min"].default_value = 0.48
moss_r.inputs["From Max"].default_value = 0.6
nt.links.new(moss_n.outputs["Fac"], moss_r.inputs["Value"])
litter = nt.nodes.new("ShaderNodeTexVoronoi")
litter.inputs["Scale"].default_value = 30
nt.links.new(tc.outputs["Object"], litter.inputs["Vector"])
lit_col = nt.nodes.new("ShaderNodeMix")
lit_col.data_type = "RGBA"
lit_col.inputs[7].default_value = (0.3, 0.17, 0.06, 1)
nt.links.new(nt.nodes["Color Ramp"].outputs["Color"], lit_col.inputs[6])
lit_mask = nt.nodes.new("ShaderNodeMath")
lit_mask.operation = "LESS_THAN"
lit_mask.inputs[1].default_value = 0.32
nt.links.new(litter.outputs["Distance"], lit_mask.inputs[0])
nt.links.new(lit_mask.outputs[0], lit_col.inputs["Factor"])
moss = nt.nodes.new("ShaderNodeMix")
moss.data_type = "RGBA"
moss.inputs[7].default_value = (0.12, 0.24, 0.05, 1)
nt.links.new(lit_col.outputs[2], moss.inputs[6])
nt.links.new(moss_r.outputs["Result"], moss.inputs["Factor"])
nt.links.new(moss.outputs[2], bsdf.inputs["Base Color"])
ground = plane("Ground", 160, 160, (0, 40, 0), floor, subdiv=120)
displace(ground, strength=1.6, scale=9, subdiv=0)

# ---------------------------------------------------------------- trees
trunk_bark = bark("BeechBark", a=(0.09, 0.08, 0.07), b=(0.2, 0.18, 0.15), scale=(3, 3, 0.4), bump_strength=0.35)
oak_bark = bark("OakBark", a=(0.06, 0.05, 0.035), b=(0.16, 0.13, 0.09), scale=(5, 5, 0.5), bump_strength=0.9)
leaves = card_material("Leaves", "twigs-green.png", translucency=0.4, tint=(1.0, 1.0, 0.9) if v != "golden" else (1.1, 0.95, 0.7))
spots = []
for i in range(40):
    for _ in range(30):
        x = rnd.uniform(-22, 22)
        y = rnd.uniform(4, 62)
        if abs(x - (y - 4) * 0.08) < 2.2 and y < 30:
            continue  # leave the path clear
        if all((x - sx) ** 2 + (y - sy) ** 2 > 16 for sx, sy in spots):
            spots.append((x, y))
            break
for i, (x, y) in enumerate(spots):
    h = rnd.uniform(17, 27)
    broadleaf(f"Tree{i}", (x, y, 0), h, trunk_bark if i % 4 else oak_bark, leaves, seed=100 + i, depth=4, spread=0.9, leaf_scale=1.35, density=1.5, clear_trunk=0.55, lean=rnd.uniform(-0.05, 0.05))
# a few younger trees and saplings in the middle distance
for i in range(10):
    x, y = rnd.uniform(-12, 12), rnd.uniform(8, 30)
    if abs(x) < 2:
        x += 4
    broadleaf(f"Young{i}", (x, y, 0), rnd.uniform(4, 7), trunk_bark, leaves, seed=300 + i, depth=3, spread=1.1, leaf_scale=1.3, density=1.3, clear_trunk=0.3)

# ---------------------------------------------------------------- ferns, rocks, a fallen log, mushrooms
fern_mat = card_material("Fern", "fern-frond.png", translucency=0.35)
centers = []
for _ in range(70):
    x, y = rnd.uniform(-10, 10), rnd.uniform(1.5, 26)
    if abs(x - (y - 4) * 0.08) < 1.1:
        continue
    centers.append((x, y, 0.0))
ferns("Ferns", centers, fern_mat, rnd, size=0.9, per=8)
rock_m = mottled("MossRock", (0.1, 0.1, 0.09), (0.07, 0.13, 0.04), rough=0.85, scale=2.5, bump_strength=0.8, bump_scale=10)
for i in range(10):
    r = ico(f"Rock{i}", rnd.uniform(0.3, 0.9), (rnd.uniform(-7, 7), rnd.uniform(3, 20), 0.0), rock_m, sub=3)
    r.scale = (1.3, 1.0, 0.6)
    displace(r, 0.25, 0.8, subdiv=1)
log = cyl("Log", 0.32, 7, (-3.2, 7.5, 0.25), oak_bark, verts=32, rot=(math.radians(90), 0, math.radians(68)))
displace(log, 0.05, 0.6, subdiv=1)
moss_cap = cyl("LogMoss", 0.33, 6.6, (-3.2, 7.5, 0.3), mottled("Moss", (0.05, 0.1, 0.02), (0.1, 0.18, 0.04), rough=0.95, scale=12, bump_strength=0.6, bump_scale=60), verts=32, rot=(math.radians(90), 0, math.radians(68)))
moss_cap.scale = (1, 0.6, 1)
for k in range(7):
    mushroom((1.1 + rnd.uniform(-0.25, 0.25), 2.6 + rnd.uniform(-0.25, 0.25), 0.02), rnd.uniform(0.8, 1.4), rnd=rnd)
for k in range(5):
    mushroom((-2.0 + rnd.uniform(-0.6, 0.6), 7.1 + rnd.uniform(-0.2, 0.2), 0.5), rnd.uniform(0.6, 1.0), cap=(0.75, 0.6, 0.35), rnd=rnd)

# ---------------------------------------------------------------- atmosphere: mist and light shafts
mist = box("Mist", (90, 90, 30), (0, 38, 15), None)
mm = bpy.data.materials.new("Mist")
mm.use_nodes = True
mn = mm.node_tree
mn.nodes.clear()
mo = mn.nodes.new("ShaderNodeOutputMaterial")
pv = mn.nodes.new("ShaderNodeVolumePrincipled")
pv.inputs["Density"].default_value = {"day": 0.008, "golden": 0.007, "night": 0.012}[v]
pv.inputs["Color"].default_value = (0.9, 0.95, 1.0, 1) if v == "day" else ((1.0, 0.85, 0.7, 1) if v == "golden" else (0.55, 0.75, 1.0, 1))
pv.inputs["Anisotropy"].default_value = 0.6
mn.links.new(pv.outputs[0], mo.inputs["Volume"])
mist.data.materials.append(mm)
mist.visible_shadow = False
sc.cycles.volume_step_rate = 5.0
sc.cycles.volume_max_steps = 256

if v == "night":
    # ---------------------------------------------------------------- bioluminescent night
    # moss on the forest floor glows teal where it grows
    em = nt.nodes.new("ShaderNodeMath")
    em.operation = "MULTIPLY"
    em.inputs[1].default_value = 0.5
    nt.links.new(moss_r.outputs["Result"], em.inputs[0])
    bsdf.inputs["Emission Color"].default_value = (0.0, 0.62, 0.95, 1)
    nt.links.new(em.outputs[0], bsdf.inputs["Emission Strength"])
    # fern fronds glow faintly blue-green from inside
    fb = fern_mat.node_tree.nodes.get("Principled BSDF") or next(n for n in fern_mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    fb.inputs["Emission Color"].default_value = (0.1, 0.7, 1.0, 1)
    fb.inputs["Emission Strength"].default_value = 0.35
    # fungus shelves glowing on the trunks near the path
    shelf_cols = [(0.1, 0.9, 1.0), (0.55, 0.35, 1.0), (0.2, 1.0, 0.6)]
    shelf_m = [emission(f"Shelf{k}", c, 14.0) for k, c in enumerate(shelf_cols)]
    near = sorted(spots, key=lambda p: p[1])[:16]
    for i, (x, y) in enumerate(near):
        for j in range(rnd.randint(3, 6)):
            ang = rnd.uniform(0, math.tau)
            z = rnd.uniform(0.3, 2.6)
            sh = sphere(f"Fungus{i}_{j}", rnd.uniform(0.08, 0.16), (x + math.cos(ang) * 0.45, y + math.sin(ang) * 0.42, z), shelf_m[(i + j) % 3], seg=12, rings=6)
            sh.scale = (1.4, 1.4, 0.3)
    # lantern flowers: thin stems with glowing bulbs, in drifts beside the path
    stem_m = pbr("Stem", (0.02, 0.06, 0.04), rough=0.6)
    bulb_cols = [(0.15, 0.85, 1.0), (0.85, 0.3, 1.0), (0.3, 1.0, 0.75), (1.0, 0.45, 0.85)]
    bulb_m = [emission(f"Bulb{k}", c, 5.0) for k, c in enumerate(bulb_cols)]
    for k in range(150):
        x, y = rnd.uniform(-8, 8), rnd.uniform(1.6, 22)
        if abs(x - (y - 4) * 0.08) < 0.9:
            continue
        h = rnd.uniform(0.18, 0.7)
        cyl(f"Stem{k}", 0.006, h, (x, y, h / 2), stem_m, verts=5)
        sphere(f"Bulb{k}", rnd.uniform(0.018, 0.04), (x, y, h + 0.02), bulb_m[k % 4], seg=10, rings=5)
    # a slow stream crossing the path, still enough to mirror the glow
    water = pbr("Stream", (0.01, 0.02, 0.03), rough=0.03, spec=0.9)
    plane("Stream", 40, 2.6, (0, 11.0, 0.12), water, rot=(0, 0, math.radians(-8)))
    # fireflies and drifting light seeds in the mist
    fly = emission("Firefly", (0.75, 1.0, 0.45), 70.0)
    for k in range(140):
        sphere(f"Firefly{k}", 0.011, (rnd.uniform(-8, 8), rnd.uniform(1.5, 24), rnd.uniform(0.3, 3.2)), fly, seg=8, rings=4)
    seed = emission("Seed", (0.85, 0.95, 1.0), 9.0)
    for k in range(26):
        sphere(f"Seed{k}", 0.03, (rnd.uniform(-4, 4), rnd.uniform(2, 12), rnd.uniform(0.8, 2.6)), seed, seg=10, rings=5)

camera((0.2, -1.5, 1.15), (1.4, 22.0, 5.2), lens=24, dof=6.0, fstop=8)
compositor(sc, glare="FOG_GLOW", glare_threshold=1.5, glare_size=8, glare_mix=-0.75, vignette=0.18)
render(sc, a.out, f"forest-{v}" + ("-preview" if a.preview else ""))

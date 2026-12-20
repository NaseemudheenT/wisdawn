"""
The Wisdawn World (home): a lakeside learning campus. A long glass-and-timber pavilion with white cantilevered
roofs stands on the far shore with a jetty into the water; forested hills and blue mountains rise behind; a grassy
bank with young trees and a path in front. The still lake mirrors the sky.

Variants: day, golden (sunset), night (the pavilion lit from inside, path lamps, stars).
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
from common import *  # noqa: F401,F403
from flora import bark, broadleaf, card_material, crowns, grass
from mathutils import Vector

a = args(["day", "golden", "night"])
sc = reset(seed=12)
v = a.variant
rnd = random.Random(12)
setup(sc, a.w, a.h, a.samples, exposure={"day": -2.3, "golden": -1.4, "night": 0.4}[v], look="AgX - Medium High Contrast", clamp=12)

if v == "day":
    world_nishita(sc, 34, 205, strength=0.5, dust=1.2)
    sun(34, 25, strength=5.0, color=(1.0, 0.96, 0.9), angle_deg=0.6)
elif v == "golden":
    world_nishita(sc, 3.5, 230, strength=0.6, dust=2.6)
    sun(3.5, 50, strength=6.0, color=(1.0, 0.55, 0.28), angle_deg=0.8)
else:
    world_nishita(sc, -11, 230, strength=0.1, stars=0.9, sun_disc=False)
    sun(30, 160, strength=0.2, color=(0.55, 0.65, 1.0), name="Moon")

# ---------------------------------------------------------------- land, lake and mountains
lake = plane("Lake", 900, 600, (0, 250, 0), None, subdiv=0)
lm = pbr("LakeWater", (0.02, 0.05, 0.06), rough=0.03, spec=0.6)
ln = lm.node_tree
lb = ln.nodes["Principled BSDF"]
rip = ln.nodes.new("ShaderNodeTexNoise")
rip.inputs["Scale"].default_value = 2.5
rip.inputs["Detail"].default_value = 4
rmap = ln.nodes.new("ShaderNodeMapping")
rmap.inputs["Scale"].default_value = (1, 6, 1)
rtc = ln.nodes.new("ShaderNodeTexCoord")
ln.links.new(rtc.outputs["Object"], rmap.inputs["Vector"])
ln.links.new(rmap.outputs[0], rip.inputs["Vector"])
rbp = ln.nodes.new("ShaderNodeBump")
rbp.inputs["Strength"].default_value = 0.08
ln.links.new(rip.outputs["Fac"], rbp.inputs["Height"])
ln.links.new(rbp.outputs["Normal"], lb.inputs["Normal"])
lake.data.materials.append(lm)

grass_mat = mottled("Turf", (0.06, 0.12, 0.03), (0.16, 0.24, 0.06), rough=0.95, scale=0.4, bump_strength=0.3, bump_scale=30)
# foreground bank (where we stand) and far shore
bank = plane("Bank", 120, 30, (0, 2, 0.05), grass_mat, subdiv=80)
displace(bank, 0.9, 4, subdiv=0)
bank.location.z = 0.4
far = plane("FarShore", 700, 220, (0, 330, 0.0), mottled("FarGround", (0.07, 0.11, 0.04), (0.14, 0.18, 0.07), rough=0.95, scale=0.05, bump_strength=0), subdiv=200)
displace(far, 26, 70, subdiv=0)
far.location.z = -2
mount = plane("Mountains", 2400, 600, (0, 1100, 0), mottled("Rock", (0.13, 0.14, 0.17), (0.27, 0.28, 0.31), rough=0.9, scale=0.004, bump_strength=0.5, bump_scale=0.6), subdiv=420)
displace(mount, 420, 300, subdiv=0)
mount.location.z = 40

# forested hills: seen from across the lake, a canopy is a bumpy, mottled green surface
canopy = mottled("Canopy", (0.018, 0.035, 0.012), (0.07, 0.1, 0.035), rough=0.9, scale=0.08, bump_strength=1.0, bump_scale=1.6, contrast=(0.2, 0.8))
cn = canopy.node_tree
vor = cn.nodes.new("ShaderNodeTexVoronoi")
vor.inputs["Scale"].default_value = 0.9
vtc = cn.nodes.new("ShaderNodeTexCoord")
cn.links.new(vtc.outputs["Object"], vor.inputs["Vector"])
cbp = cn.nodes.new("ShaderNodeBump")
cbp.inputs["Strength"].default_value = 1.0
cbp.inputs["Distance"].default_value = 1.5
cn.links.new(vor.outputs["Distance"], cbp.inputs["Height"])
cn.links.new(cbp.outputs["Normal"], cn.nodes["Principled BSDF"].inputs["Normal"])
hills = plane("Hills", 900, 260, (0, 420, 0), canopy, subdiv=300)
displace(hills, 110, 120, subdiv=0)
hills.location.z = 12
# the shoreline: a fringe of real trees close to the pavilion
for i in range(14):
    x = rnd.uniform(-120, 40) if i % 2 else rnd.uniform(170, 260)
    broadleaf(f"ShoreTree{i}", (x, rnd.uniform(270, 285), 0), rnd.uniform(14, 22), bark("ShoreBark", a=(0.1, 0.08, 0.06), b=(0.2, 0.17, 0.13)), card_material("ShoreLeaves", "twigs-green.png", translucency=0.3), seed=600 + i, depth=4, leaf_scale=1.8, density=1.6, clear_trunk=0.3)

# ---------------------------------------------------------------- the pavilion on the far shore
stone = mottled("Stone", (0.55, 0.53, 0.5), (0.66, 0.64, 0.6), rough=0.7, scale=2, bump_strength=0.15, bump_scale=8)
white = pbr("White", (0.86, 0.86, 0.84), rough=0.35)
timber = wood("Timber", light=(0.55, 0.36, 0.2), dark=(0.33, 0.2, 0.1), rough=0.55, coat=0.1)
frame = pbr("Frame", (0.05, 0.05, 0.055), rough=0.35, metal=0.6)
glass_m = window_glass("Curtain", tint=(0.85, 0.92, 0.95))
inside = emission("Interior", (1.0, 0.75, 0.48), 5.0 if v == "night" else (0.9 if v == "golden" else 0.25))
BX, BY = 95, 262
box("Plinth", (120, 24, 3), (BX, BY, 1.5), stone)
for k, (dx, w, h) in enumerate(((-28, 46, 10), (22, 54, 13))):
    cx = BX + dx
    box(f"Floor{k}", (w, 18, 0.6), (cx, BY, 3.3), stone)
    box(f"Inner{k}", (w - 2, 14, h - 1), (cx, BY + 1, 3.6 + (h - 1) / 2), inside)
    box(f"Glass{k}", (w, 0.2, h), (cx, BY - 8, 3.6 + h / 2), glass_m)
    for j in range(int(w / 2.2)):
        box(f"Mullion{k}{j}", (0.25, 0.4, h), (cx - w / 2 + 1.1 + j * 2.2, BY - 8.2, 3.6 + h / 2), frame)
    for j in range(int(w / 1.1)):
        if j % 5 in (0, 1):
            box(f"Fin{k}{j}", (0.35, 1.4, h - 0.5), (cx - w / 2 + 0.55 + j * 1.1, BY - 9, 3.6 + h / 2), timber)
    roof = box(f"Roof{k}", (w + 10, 26, 0.8), (cx, BY - 1, 3.6 + h + 0.4), white, bevel=0.1)
# a tower like a lantern at one end
box("Lantern", (10, 10, 26), (BX + 58, BY + 4, 13), glass_m)
box("LanternCore", (8, 8, 25), (BX + 58, BY + 4, 13), inside)
for z in range(4, 27, 3):
    box(f"LBand{z}", (10.3, 10.3, 0.35), (BX + 58, BY + 4, z), white)
# jetty
box("Jetty", (4, 40, 0.4), (BX - 10, BY - 30, 1.2), timber)
for j in range(10):
    for sx in (-1.8, 1.8):
        cyl(f"Pile{j}{sx}", 0.18, 3, (BX - 10 + sx, BY - 48 + j * 4, -0.2), timber, verts=12)

# ---------------------------------------------------------------- the near bank: grass, young trees, a path, lamps
ground_grass = plane("Lawn", 60, 16, (0, -1, 0.42), grass_mat, subdiv=40)
grass(ground_grass, count=60000 if not a.preview else 20000, length=0.32, children=8)
path = plane("Path", 2.2, 30, (-7, 0, 0.47), mottled("Gravel", (0.45, 0.42, 0.38), (0.6, 0.57, 0.52), rough=0.95, scale=60, bump_strength=0.6, bump_scale=200), rot=(0, 0, math.radians(-25)))
bark_m = bark("Bark", a=(0.12, 0.1, 0.08), b=(0.28, 0.25, 0.2), scale=(4, 4, 0.5), bump_strength=0.6)
leaves = card_material("Leaves", "twigs-green.png", translucency=0.4, tint=(1.0, 1.0, 0.9))
for i, (x, y, h) in enumerate(((-22, 6, 12), (-30, 12, 15), (24, 8, 11), (33, 14, 14), (-14, 14, 9))):
    broadleaf(f"BankTree{i}", (x, y, 0.4), h, bark_m, leaves, seed=40 + i, depth=4, leaf_scale=1.3, density=1.3, clear_trunk=0.4)
lamp_glow = emission("LampGlow", (1.0, 0.8, 0.55), 40.0 if v == "night" else 0.5)
for i, (x, y) in enumerate(((-9.5, -3), (-5.5, 6), (-1.8, 14))):
    cyl(f"LampPost{i}", 0.05, 3.2, (x, y, 2.0), frame, verts=12)
    box(f"LampHead{i}", (0.3, 0.3, 0.4), (x, y, 3.7), lamp_glow)
    if v == "night":
        point((x, y, 3.5), 60, color=(1.0, 0.78, 0.5), radius=0.15)
# a bench facing the lake
box("BenchSeat", (1.8, 0.45, 0.06), (6, 3.5, 0.95), timber)
box("BenchBack", (1.8, 0.06, 0.45), (6, 3.75, 1.25), timber)
for dx in (-0.8, 0.8):
    box(f"BenchLeg{dx}", (0.06, 0.45, 0.5), (6 + dx, 3.5, 0.7), frame)

if v != "day":
    compositor(sc, glare="FOG_GLOW", glare_threshold=1.2, glare_size=8, glare_mix=-0.65, mist={"start": 100, "depth": 1100, "color": (0.85, 0.55, 0.4) if v == "golden" else (0.05, 0.07, 0.12), "amount": 0.55 if v == "golden" else 0.4}, vignette=0.15)
else:
    compositor(sc, glare="FOG_GLOW", glare_threshold=1.6, glare_size=8, glare_mix=-0.8, mist={"start": 100, "depth": 1100, "color": (0.62, 0.72, 0.85), "amount": 0.72}, vignette=0.12)
# aerial perspective: a thin, even layer of air over the whole valley, so the far mountains turn blue-grey and soft
# the way they do in real air, instead of staying dark against the sky
air = box("Air", (3200, 1700, 320), (0, 550, 160), None)
am = bpy.data.materials.new("Air")
am.use_nodes = True
an = am.node_tree
an.nodes.clear()
ao = an.nodes.new("ShaderNodeOutputMaterial")
av = an.nodes.new("ShaderNodeVolumePrincipled")
av.inputs["Density"].default_value = {"day": 0.0004, "golden": 0.00035, "night": 0.00015}[v]
av.inputs["Color"].default_value = {"day": (0.62, 0.76, 1.0, 1), "golden": (1.0, 0.78, 0.6, 1), "night": (0.4, 0.5, 0.8, 1)}[v]
av.inputs["Anisotropy"].default_value = 0.5
an.links.new(av.outputs[0], ao.inputs["Volume"])
air.data.materials.append(am)
air.visible_shadow = False

camera((-3.0, -14.0, 1.8), (40.0, 260.0, 22.0), lens=32)
render(sc, a.out, f"home-{v}" + ("-preview" if a.preview else ""))

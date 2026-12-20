"""
Business district: a waterfront financial district at the edge of the desert. Glass towers of different forms
(slabs, tapering spires, a twisting tower, a cylinder) rise behind a marina; a palm-lined promenade with lamps runs
along the water in front. Office windows light up at night.

Variants: day, golden (sunset), night.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
import bmesh
from common import *  # noqa: F401,F403
from flora import bark, card_material, palm
from mathutils import Matrix, Vector

a = args(["day", "golden", "night"])
sc = reset(seed=19)
v = a.variant
rnd = random.Random(19)
setup(sc, a.w, a.h, a.samples, exposure={"day": -2.0, "golden": -1.2, "night": -0.2}[v], look="AgX - Medium High Contrast", clamp=12)

if v == "day":
    world_nishita(sc, 38, 160, strength=0.5, dust=3.0)
    sun(38, -20, strength=5.0)
elif v == "golden":
    world_nishita(sc, 3, 250, strength=0.6, dust=4.0)
    sun(3, 70, strength=6.0, color=(1.0, 0.52, 0.25))
else:
    world_nishita(sc, -9, 250, strength=0.12, stars=0.4, dust=3.0, sun_disc=False)


def facade(name, glass_tint, lit):
    """Curtain wall: reflective glass with mullions and spandrels; a share of the windows glow at night."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*glass_tint, 1)
    b.inputs["Metallic"].default_value = 0.55
    b.inputs["Roughness"].default_value = 0.06
    tc = nt.nodes.new("ShaderNodeTexCoord")
    # wrap the window grid around every vertical face: u runs along the wall (x + y), v up the tower (z)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    uu = nt.nodes.new("ShaderNodeMath")
    uu.operation = "ADD"
    nt.links.new(sep.outputs["X"], uu.inputs[0])
    nt.links.new(sep.outputs["Y"], uu.inputs[1])
    uv = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(uu.outputs[0], uv.inputs["X"])
    nt.links.new(sep.outputs["Z"], uv.inputs["Y"])
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.0
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Brick Width"].default_value = 1.6
    br.inputs["Row Height"].default_value = 3.6
    br.inputs["Mortar Size"].default_value = 0.08
    br.inputs["Color1"].default_value = (1, 1, 1, 1)
    br.inputs["Color2"].default_value = (0.92, 0.92, 0.92, 1)
    br.inputs["Mortar"].default_value = (0, 0, 0, 1)
    nt.links.new(uv.outputs[0], br.inputs["Vector"])
    # mullions: darker, rougher lines
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    nt.links.new(br.outputs["Fac"], inv.inputs[1])
    rough = nt.nodes.new("ShaderNodeMapRange")
    rough.inputs["To Min"].default_value = 0.06
    rough.inputs["To Max"].default_value = 0.5
    nt.links.new(br.outputs["Fac"], rough.inputs["Value"])
    nt.links.new(rough.outputs["Result"], b.inputs["Roughness"])
    if lit > 0:
        # which offices are lit: one random value per block of four windows on one floor, so lights come on in
        # runs along a floor the way offices do, not as single scattered pixels
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / 6.4, 1 / 3.6, 1)
        nt.links.new(uv.outputs[0], mp.inputs["Vector"])
        fl = nt.nodes.new("ShaderNodeVectorMath")
        fl.operation = "FLOOR"
        nt.links.new(mp.outputs[0], fl.inputs[0])
        cell = nt.nodes.new("ShaderNodeTexWhiteNoise")
        cell.noise_dimensions = "3D"
        nt.links.new(fl.outputs[0], cell.inputs["Vector"])
        gt = nt.nodes.new("ShaderNodeMath")
        gt.operation = "GREATER_THAN"
        gt.inputs[1].default_value = 1 - lit
        nt.links.new(cell.outputs["Value"], gt.inputs[0])
        win = nt.nodes.new("ShaderNodeMath")
        win.operation = "MULTIPLY"
        nt.links.new(gt.outputs[0], win.inputs[0])
        nt.links.new(inv.outputs[0], win.inputs[1])
        inv2 = nt.nodes.new("ShaderNodeMath")
        inv2.operation = "SUBTRACT"
        inv2.inputs[0].default_value = 1.0
        nt.links.new(inv.outputs[0], inv2.inputs[1])
        mask = nt.nodes.new("ShaderNodeMath")
        mask.operation = "MULTIPLY"
        nt.links.new(gt.outputs[0], mask.inputs[0])
        nt.links.new(inv.outputs[0], mask.inputs[1])  # the glass panes, not the mullions
        b.inputs["Emission Color"].default_value = (1.0, 0.82, 0.58, 1)
        nt.links.new(mask.outputs[0], b.inputs["Emission Strength"])
        b.inputs["Emission Strength"].default_value = 1.0
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = 0.55
        nt.links.new(mask.outputs[0], mul.inputs[0])
        nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
    return m


lit = 0.14 if v == "night" else (0.04 if v == "golden" else 0.0)  # share of offices with the lights on
tints = [(0.12, 0.2, 0.25), (0.2, 0.25, 0.3), (0.08, 0.15, 0.2), (0.25, 0.22, 0.18), (0.1, 0.2, 0.22)]
facades = [facade(f"Glass{i}", t, lit) for i, t in enumerate(tints)]
crown = emission("CrownLight", (1.0, 0.9, 0.75), 18.0 if v == "night" else 0.0)


def tower(x, y, w, d, h, kind, mat):
    if kind == "slab":
        box(f"Tower{x}", (w, d, h), (x, y, h / 2), mat)
    elif kind == "spire":
        # stepped setbacks towards a needle, like the tallest towers of the region
        z = 0
        ww, dd = w, d
        for k in range(6):
            hh = h * [0.32, 0.22, 0.16, 0.12, 0.1, 0.08][k]
            box(f"Spire{x}{k}", (ww, dd, hh), (x, y, z + hh / 2), mat)
            z += hh
            ww *= 0.78
            dd *= 0.78
        cyl(f"Needle{x}", 0.8, h * 0.18, (x, y, z + h * 0.09), pbr("Steel", (0.7, 0.72, 0.75), rough=0.2, metal=1.0), verts=16, r2=0.15)
    elif kind == "twist":
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=Vector((w, d, h)), verts=bm.verts)
        me = bpy.data.meshes.new(f"Twist{x}")
        bm.to_mesh(me)
        bm.free()
        o = mesh_obj(f"Twist{x}", me, mat)
        o.location = (x, y, h / 2)
        sub = o.modifiers.new("cuts", "SUBSURF")
        sub.subdivision_type = "SIMPLE"
        sub.levels = sub.render_levels = 5
        tw = o.modifiers.new("twist", "SIMPLE_DEFORM")
        tw.deform_method = "TWIST"
        tw.angle = math.radians(90)
        tw.deform_axis = "Z"
    elif kind == "cylinder":
        cyl(f"Cyl{x}", w / 2, h, (x, y, h / 2), mat, verts=64)
    box(f"Crown{x}", (w * 0.6, 0.3, 1.2), (x, y - d / 2 - 0.2, h - 3), crown)


towers = [
    (-120, 210, 30, 30, 150, "slab"), (-80, 260, 34, 28, 210, "slab"), (-40, 200, 26, 26, 170, "twist"),
    (0, 280, 40, 40, 420, "spire"), (38, 215, 30, 30, 190, "cylinder"), (78, 250, 36, 30, 240, "slab"),
    (118, 205, 28, 28, 160, "twist"), (160, 245, 34, 30, 200, "slab"), (-160, 250, 30, 30, 130, "cylinder"),
    (200, 215, 26, 26, 140, "slab"), (-200, 215, 28, 28, 110, "slab"), (240, 260, 30, 30, 170, "cylinder"),
]
CITY = 320  # the skyline stands across the water
for i, (x, y, w, d, h, kind) in enumerate(towers):
    tower(x, y + CITY, w, d, h, kind, facades[i % len(facades)])
# low-rise podiums and the far city
podium = mottled("Podium", (0.36, 0.33, 0.3), (0.45, 0.42, 0.38), rough=0.6, scale=0.2, bump_strength=0.05)
box("Podium", (560, 70, 5), (40, 210 + CITY, 2.5), podium)
if v != "day":
    # shops and restaurants along the waterfront light the podium edge after sunset
    box("Shopfronts", (560, 0.2, 1.2), (40, 210 + CITY - 35.15, 1.4), emission("Shops", (1.0, 0.78, 0.5), 2.5 if v == "night" else 0.8))
for i in range(60):
    x, y = rnd.uniform(-520, 560), rnd.uniform(320 + CITY, 700 + CITY)
    h = rnd.uniform(20, 90)
    box(f"Far{i}", (rnd.uniform(18, 40), rnd.uniform(18, 40), h), (x, y, h / 2), facades[i % len(facades)])
# desert hills on the horizon
dunes = plane("Dunes", 3000, 800, (0, 1400, 0), mottled("Sand", (0.62, 0.48, 0.32), (0.72, 0.58, 0.4), rough=0.95, scale=0.003, bump_strength=0.1), subdiv=200)
displace(dunes, 70, 260, subdiv=0)

# ---------------------------------------------------------------- the water and the promenade
water = plane("Marina", 2000, 1400, (0, 0, 0), None)
wm = pbr("Water", (0.02, 0.06, 0.07), rough=0.04, spec=0.6)
wn = wm.node_tree
wb = wn.nodes["Principled BSDF"]
rip = wn.nodes.new("ShaderNodeTexNoise")
rip.inputs["Scale"].default_value = 0.8
rip.inputs["Detail"].default_value = 6
rmp = wn.nodes.new("ShaderNodeMapping")
rmp.inputs["Scale"].default_value = (1, 5, 1)
rtc = wn.nodes.new("ShaderNodeTexCoord")
wn.links.new(rtc.outputs["Object"], rmp.inputs["Vector"])
wn.links.new(rmp.outputs[0], rip.inputs["Vector"])
rbp = wn.nodes.new("ShaderNodeBump")
rbp.inputs["Strength"].default_value = 0.12
wn.links.new(rip.outputs["Fac"], rbp.inputs["Height"])
wn.links.new(rbp.outputs["Normal"], wb.inputs["Normal"])
water.data.materials.append(wm)
water.location = (0, 500, 0)
paving = mottled("Paving", (0.62, 0.58, 0.52), (0.72, 0.68, 0.62), rough=0.55, scale=3, bump_strength=0.08, bump_scale=8)
box("Promenade", (300, 18, 1.2), (0, -12, 0.6), paving)
box("QuayEdge", (300, 0.6, 1.3), (0, -2.8, 0.65), pbr("Granite", (0.25, 0.24, 0.23), rough=0.4))
rail = pbr("Rail", (0.75, 0.76, 0.78), rough=0.25, metal=1.0)
box("Railing", (300, 0.06, 0.06), (0, -3.2, 2.25), rail)
for x in range(-40, 41, 2):
    cyl(f"Baluster{x}", 0.03, 1.0, (x, -3.2, 1.75), rail, verts=8)
bark_m = bark("PalmBark", a=(0.3, 0.24, 0.17), b=(0.45, 0.38, 0.28), scale=(6, 6, 2.5), bump_strength=1.0)
fronds = card_material("Fronds", "palm-fronds.png", translucency=0.35, tint=(0.95, 1.0, 0.85))
for i, x in enumerate(range(-36, 40, 12)):
    palm(f"Palm{i}", (x + rnd.uniform(-1, 1), -8 + rnd.uniform(-1, 1), 1.2), rnd.uniform(8, 11), bark_m, fronds, seed=70 + i)
lamp_m = emission("Lamp", (1.0, 0.82, 0.6), 40.0 if v == "night" else (6.0 if v == "golden" else 0.2))
for i, x in enumerate(range(-30, 34, 12)):
    cyl(f"LampPost{i}", 0.08, 4.5, (x, -5.5, 3.45), pbr("LampGrey", (0.15, 0.15, 0.16), rough=0.4, metal=0.6), verts=12)
    box(f"LampHead{i}", (0.6, 0.25, 0.15), (x, -5.2, 5.7), lamp_m)
    if v == "night":
        spot((x, -5.2, 5.6), (x, -5.2, 0), 300, color=(1.0, 0.8, 0.55), angle_deg=80, blend=0.6)
# boats in the marina
hull = pbr("Hull", (0.92, 0.92, 0.9), rough=0.3, coat=0.6)
for i, (x, y) in enumerate(((-70, 120), (-25, 180), (40, 140), (95, 230), (-120, 260))):
    b = box(f"Boat{i}", (14, 4, 2.2), (x, y, 1.0), hull, bevel=0.6)
    box(f"Cabin{i}", (6, 3, 1.8), (x - 1, y, 2.9), pbr("Tinted", (0.05, 0.06, 0.08), rough=0.05, metal=0.4), bevel=0.3)

mist = {"start": 120, "depth": 1400, "color": (0.85, 0.75, 0.62) if v == "day" else ((0.95, 0.55, 0.35) if v == "golden" else (0.05, 0.06, 0.1)), "amount": 0.45 if v != "night" else 0.3}
compositor(sc, glare="FOG_GLOW", glare_threshold=1.3, glare_size=8, glare_mix=-0.6 if v == "night" else -0.8, mist=mist, vignette=0.14)
camera((-24.0, -40.0, 16.0), (20.0, 560.0, 115.0), lens=24)
render(sc, a.out, f"business-{v}" + ("-preview" if a.preview else ""))

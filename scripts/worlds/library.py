"""
Library: a grand reading hall. Two storeys of shelves holding thousands of books line both sides, with a gallery
and railing above; long reading tables with brass lamps run down the middle; a barrel-vaulted ceiling with ribs;
a tall arched window at the far end. By day sunlight streams through it in shafts of dusty light; by night the
lamps and hanging globes glow warm.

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
sc = reset(seed=33)
night = a.variant == "night"
setup(sc, a.w, a.h, a.samples, exposure=-0.35 if not night else 0.55, look="AgX - Medium High Contrast", clamp=10)

X = 5.0  # half width
YB, YF = -12.0, 14.0
HT = 9.0
SPRING = 6.8  # where the vault starts

if night:
    world_nishita(sc, -10, 200, strength=0.12, stars=0.5, sun_disc=False)
else:
    world_nishita(sc, 14, 180, strength=0.9, dust=1.4, sun_disc=False)

plaster = mottled("Plaster", (0.78, 0.72, 0.62), (0.84, 0.78, 0.68), rough=0.85, scale=2, bump_strength=0.04, bump_scale=40)
walnut = wood("Walnut", light=(0.36, 0.22, 0.12), dark=(0.18, 0.1, 0.05), rough=0.42, coat=0.35)
oak = wood("ShelfOak", light=(0.44, 0.28, 0.15), dark=(0.25, 0.15, 0.07), rough=0.5, coat=0.15)
floor = planks("Floor", light=(0.32, 0.2, 0.11), dark=(0.16, 0.09, 0.04), plank_w=0.16, plank_l=1.8, rough=0.3)
brass = pbr("Brass", (0.85, 0.62, 0.3), rough=0.25, metal=1.0)
iron = pbr("Iron", (0.08, 0.08, 0.08), rough=0.4, metal=0.8)

box("Floor", (2 * X + 1, YF - YB + 1, 0.1), (0, (YB + YF) / 2, -0.05), floor)
# runner rug down the aisle
rug = pbr("Rug", (0.3, 0.06, 0.06), rough=0.95)
nt = rug.node_tree
b = nt.nodes["Principled BSDF"]
br = nt.nodes.new("ShaderNodeTexBrick")
br.inputs["Scale"].default_value = 6
br.inputs["Color1"].default_value = (0.32, 0.05, 0.05, 1)
br.inputs["Color2"].default_value = (0.08, 0.1, 0.22, 1)
br.inputs["Mortar"].default_value = (0.55, 0.42, 0.2, 1)
br.inputs["Mortar Size"].default_value = 0.04
tc = nt.nodes.new("ShaderNodeTexCoord")
nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
b.inputs["Sheen Weight"].default_value = 0.6
box("Rug", (1.6, 20, 0.012), (0, 1.5, 0.006), rug)

# far wall with a tall arched window cut out of it
win_w, win_bot, win_top_straight = 3.6, 1.2, 6.0
win_r = win_w / 2


def in_arch(x, z):
    if abs(x) > win_r or z < win_bot:
        return False
    if z <= win_top_straight:
        return True
    return x * x + (z - win_top_straight) ** 2 <= win_r * win_r


def wall_with_hole(name, y, mat, nx=120, nz=110):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=nx, y_segments=nz, size=0.5)
    top = SPRING + X + 0.6  # tall enough to close the end of the vault
    bmesh.ops.scale(bm, vec=Vector((2 * X, top, 1)), verts=bm.verts)
    for v in bm.verts:
        v.co = Vector((v.co.x, y, v.co.y + top / 2))
    kill = [f for f in bm.faces if in_arch(f.calc_center_median().x, f.calc_center_median().z)]
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = mesh_obj(name, me, mat)
    s = o.modifiers.new("solid", "SOLIDIFY")
    s.thickness = 0.4
    return o


wall_with_hole("FarWall", YF, plaster)
box("BackWall", (2 * X, 0.3, SPRING + X + 0.6), (0, YB - 0.15, (SPRING + X + 0.6) / 2), plaster)
# window glass and mullions
pane_mat = window_glass("Glass")
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=60, y_segments=90, size=0.5)
bmesh.ops.scale(bm, vec=Vector((win_w, win_top_straight + win_r - win_bot, 1)), verts=bm.verts)
for v in bm.verts:
    v.co = Vector((v.co.x, YF + 0.05, v.co.y + (win_top_straight + win_r + win_bot) / 2))
bmesh.ops.delete(bm, geom=[f for f in bm.faces if not in_arch(f.calc_center_median().x, f.calc_center_median().z)], context="FACES")
me = bpy.data.meshes.new("Pane")
bm.to_mesh(me)
bm.free()
mesh_obj("Pane", me, pane_mat)
for x in (-win_r * 0.5, 0, win_r * 0.5):
    top = win_top_straight + math.sqrt(max(0, win_r * win_r - x * x))
    box(f"Mullion{x}", (0.06, 0.12, top - win_bot), (x, YF + 0.02, (top + win_bot) / 2), iron)
for z in (2.6, 4.2, win_top_straight):
    box(f"Transom{z}", (win_w, 0.12, 0.06), (0, YF + 0.02, z), iron)
arch = torus("Arch", win_r, 0.05, (0, YF + 0.02, win_top_straight), iron, rot=(math.radians(90), 0, 0), major=96, minor=8)
outside = mottled("Outside", (0.35, 0.45, 0.3), (0.55, 0.6, 0.45), rough=1, scale=0.2, bump_strength=0)
plane("Garden", 200, 200, (0, YF + 100, -1.5), outside)
for i in range(8):
    t = ico(f"Tree{i}", 3 + random.random() * 2, (random.uniform(-14, 14), YF + 20 + random.uniform(0, 25), 3 + random.random() * 2), mottled(f"TreeM{i}", (0.1, 0.2, 0.08), (0.22, 0.32, 0.12), rough=0.9, scale=2, bump_strength=0.5, bump_scale=5), sub=3)
    displace(t, 0.9, 0.6, subdiv=1)

# barrel vault with ribs
vault = cyl("Vault", X, YF - YB, (0, (YB + YF) / 2, SPRING), plaster, verts=96, rot=(math.radians(90), 0, 0))
bpy.context.view_layer.update()
me = vault.data
bm = bmesh.new()
bm.from_mesh(me)
# keep the upper half of the barrel (local +Y becomes world up after the turn) and drop its end caps
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < 0 or abs(f.normal.z) > 0.5], context="FACES")
bm.to_mesh(me)
bm.free()
for p in me.polygons:
    p.use_smooth = True
fl = vault.modifiers.new("flip", "SOLIDIFY")
fl.thickness = 0.2
for k, y in enumerate(range(int(YB) + 5, int(YF), 3)):
    rib = torus(f"Rib{k}", X - 0.05, 0.12, (0, y, SPRING), walnut, rot=(math.radians(90), 0, 0), major=64, minor=10)
    rb = bmesh.new()
    rb.from_mesh(rib.data)
    bmesh.ops.delete(rb, geom=[v for v in rb.verts if v.co.y < -0.02], context="VERTS")  # keep the arch over the hall
    rb.to_mesh(rib.data)
    rb.free()
# walls between shelves and vault
for sgn in (-1, 1):
    box(f"SideWall{sgn}", (0.3, YF - YB, SPRING), (sgn * (X + 0.15), (YB + YF) / 2, SPRING / 2), plaster)

# ---------------------------------------------------------------- shelves full of books, two storeys
book_palette = [(0.42, 0.08, 0.06), (0.1, 0.16, 0.32), (0.1, 0.25, 0.16), (0.55, 0.38, 0.16), (0.68, 0.6, 0.45), (0.15, 0.12, 0.1), (0.3, 0.16, 0.28), (0.62, 0.28, 0.08), (0.2, 0.32, 0.42), (0.75, 0.7, 0.6)]
books = []
GALLERY = 3.3


def shelf_bank(sgn, z0, z1, rows):
    xface = sgn * (X - 0.02)
    depth = 0.38
    xc = xface - sgn * depth / 2
    box(f"Back{sgn}{z0}", (0.04, YF - YB - 1.2, z1 - z0), (sgn * (X - 0.02), (YB + YF) / 2, (z0 + z1) / 2), oak)
    for r in range(rows + 1):
        z = z0 + (z1 - z0) * r / rows
        box(f"Shelf{sgn}{z:.2f}", (depth, YF - YB - 1.2, 0.035), (xc, (YB + YF) / 2, z), oak)
    y = YB + 0.6
    while y < YF - 0.6:
        box(f"Upright{sgn}{z0}{y:.1f}", (depth + 0.03, 0.06, z1 - z0), (xc - sgn * 0.01, y, (z0 + z1) / 2), walnut)
        y += 1.1
    for r in range(rows):
        zb = z0 + (z1 - z0) * r / rows + 0.02
        gap = (z1 - z0) / rows
        y = YB + 0.66
        while y < YF - 0.66:
            if abs(((y - (YB + 0.6)) % 1.1)) < 0.05:
                y += 0.06
                continue
            t = 0.025 + random.random() * 0.045
            hgt = min(gap - 0.05, 0.2 + random.random() * 0.17)
            if random.random() < 0.04:
                y += 0.1 + random.random() * 0.2
                continue
            c = random.choice(book_palette)
            c = tuple(min(1, v * (0.75 + random.random() * 0.5)) for v in c)
            d = 0.22 + random.random() * 0.08
            tilt = math.radians(random.uniform(-6, 6)) if random.random() < 0.06 else 0
            books.append(((d, t, hgt), (xface - sgn * (d / 2 + 0.06 + random.random() * 0.02), y + t / 2, zb + hgt / 2), tilt, c))
            y += t + 0.002


for sgn in (-1, 1):
    shelf_bank(sgn, 0.08, 3.0, 6)
    shelf_bank(sgn, GALLERY + 0.15, 6.4, 6)
    # gallery walkway and railing
    box(f"Gallery{sgn}", (1.1, YF - YB - 1.2, 0.15), (sgn * (X - 0.95), (YB + YF) / 2, GALLERY), walnut)
    box(f"Rail{sgn}", (0.06, YF - YB - 1.2, 0.06), (sgn * (X - 1.48), (YB + YF) / 2, GALLERY + 1.0), brass)
    y = YB + 0.8
    while y < YF - 0.6:
        cyl(f"Baluster{sgn}{y:.1f}", 0.018, 0.9, (sgn * (X - 1.48), y, GALLERY + 0.53), iron, verts=10)
        y += 0.35
    # columns under the gallery
    for yc in range(int(YB) + 2, int(YF), 4):
        cyl(f"Column{sgn}{yc}", 0.11, GALLERY, (sgn * (X - 1.48), yc, GALLERY / 2), walnut, verts=24)
boxes_mesh("Books", books, vertex_color_mat("Cloth", rough=0.55, sheen=0.3), bevel=0.003)

# ---------------------------------------------------------------- reading tables, chairs, lamps, open books
shade = pbr("Shade", (0.05, 0.35, 0.15), rough=0.15, coat=0.8, transmission=0.0)
lamp_light = emission("LampGlow", (1.0, 0.72, 0.42), 30.0 if night else 6.0)
paper = pbr("Paper", (0.93, 0.89, 0.8), rough=0.85)
leather = pbr("Leather", (0.25, 0.08, 0.05), rough=0.45, coat=0.3)
for ty in (-5.0, 0.5, 6.0):
    box(f"Table{ty}", (1.5, 4.4, 0.07), (0, ty, 0.78), walnut, bevel=0.02)
    for dx in (-0.6, 0.6):
        for dy in (-1.9, 1.9):
            box(f"TLeg{ty}{dx}{dy}", (0.09, 0.09, 0.75), (dx, ty + dy, 0.38), walnut, bevel=0.01)
    for side in (-1, 1):
        for k in range(4):
            cy = ty - 1.6 + k * 1.07
            cx = side * 1.05
            seat = box(f"Seat{ty}{side}{k}", (0.46, 0.46, 0.06), (cx, cy, 0.47), leather, bevel=0.02)
            back = box(f"Backrest{ty}{side}{k}", (0.06, 0.44, 0.5), (cx + side * 0.22, cy, 0.78), walnut, bevel=0.02)
            for lx in (-0.18, 0.18):
                for ly in (-0.18, 0.18):
                    box(f"CL{ty}{side}{k}{lx}{ly}", (0.04, 0.04, 0.45), (cx + lx, cy + ly, 0.22), walnut)
    for ly in (-1.1, 1.1):
        cyl(f"LampBase{ty}{ly}", 0.08, 0.03, (0, ty + ly, 0.83), brass, verts=24)
        cyl(f"LampPost{ty}{ly}", 0.012, 0.36, (0, ty + ly, 1.0), brass, verts=12)
        sh = cyl(f"LampShade{ty}{ly}", 0.09, 0.42, (0, ty + ly, 1.2), shade, verts=32, rot=(math.radians(90), 0, 0))
        glow = cyl(f"LampBulb{ty}{ly}", 0.07, 0.36, (0, ty + ly, 1.175), lamp_light, verts=24, rot=(math.radians(90), 0, 0))
        point((0, ty + ly, 1.12), 22 if night else 3, color=(1.0, 0.72, 0.42), radius=0.06)
    # open books and stacks on the tables
    for k in range(3):
        by = ty - 1.4 + k * 1.3 + random.uniform(-0.2, 0.2)
        bx = random.choice((-0.35, 0.35))
        box(f"OpenL{ty}{k}", (0.2, 0.28, 0.012), (bx - 0.1, by, 0.82), paper, rot=(0, math.radians(-4), 0))
        box(f"OpenR{ty}{k}", (0.2, 0.28, 0.012), (bx + 0.1, by, 0.82), paper, rot=(0, math.radians(4), 0))
        for j in range(random.randint(1, 4)):
            box(f"Stack{ty}{k}{j}", (0.18, 0.26, 0.035), (-bx, by + 0.3, 0.83 + j * 0.037), pbr(f"SB{ty}{k}{j}", random.choice(book_palette), rough=0.5), rot=(0, 0, random.uniform(-0.2, 0.2)), bevel=0.004)

# hanging globe lights above the aisle
globe = emission("Globe", (1.0, 0.78, 0.5), 18.0 if night else 3.5)
for y in (-7.5, -2.25, 3.25, 8.5):
    cyl(f"Chain{y}", 0.008, 3.0, (0, y, 8.0), iron, verts=8)
    sphere(f"GlobeLamp{y}", 0.32, (0, y, 6.4), globe)
    if night:
        point((0, y, 6.4), 400, color=(1.0, 0.75, 0.48), radius=0.3)

# ---------------------------------------------------------------- light
if not night:
    sun(18, 180, strength=9.0, color=(1.0, 0.88, 0.72), angle_deg=0.5)
    area((0, YF + 0.5, 4.0), win_w, 4.0, size_y=6.5, target=(0, 0, 3.5), portal=True, name="WindowPortal")
    # dusty air: light shafts from the window
    haze = box("Haze", (2 * X - 0.2, YF - YB - 0.4, HT - 0.2), (0, (YB + YF) / 2, HT / 2), None)
    hm = bpy.data.materials.new("Haze")
    hm.use_nodes = True
    hn = hm.node_tree
    hn.nodes.clear()
    hout = hn.nodes.new("ShaderNodeOutputMaterial")
    pv = hn.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Density"].default_value = 0.009
    pv.inputs["Color"].default_value = (1.0, 0.95, 0.88, 1)
    pv.inputs["Anisotropy"].default_value = 0.55
    hn.links.new(pv.outputs[0], hout.inputs["Volume"])
    haze.data.materials.append(hm)
    haze.visible_shadow = False
    sc.cycles.volume_step_rate = 4.0
else:
    area((0, YF - 0.5, 4.5), 3, 60, color=(0.4, 0.5, 0.9), size_y=5, target=(0, 0, 3), name="Moonlight")

camera((0.0, -10.6, 1.55), (0.0, 12.0, 3.4), lens=21, dof=12, fstop=11)
compositor(sc, glare="FOG_GLOW", glare_threshold=1.8, glare_size=8, glare_mix=-0.75, vignette=0.16)
render(sc, a.out, f"library-{a.variant}" + ("-preview" if a.preview else ""))

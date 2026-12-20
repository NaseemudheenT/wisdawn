"""
Creator studio: a calm, professional space for making reels. A camera on a tripod faces a seamless backdrop lit
by two softboxes and a ring light; a boom arm holds a microphone over the desk; acoustic panels line the walls;
an editing monitor shows a fact reel in Wisdawn Edits.

Variants: day (soft window light) and night (practical lights and a coloured wash on the backdrop).
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
from common import *  # noqa: F401,F403
from mathutils import Vector

a = args(["day", "night"])
sc = reset(seed=55)
night = a.variant == "night"
setup(sc, a.w, a.h, a.samples, exposure=0.6 if not night else 0.4, look="AgX - Medium High Contrast", clamp=10)
world_color(sc, (0.02, 0.02, 0.025), 1.0)

X0, X1, Y0, Y1, HT = -5.0, 5.0, -4.5, 5.0, 3.2
wall = mottled("Charcoal", (0.07, 0.07, 0.08), (0.1, 0.1, 0.11), rough=0.85, scale=2, bump_strength=0.05, bump_scale=40)
floor = planks("Floor", light=(0.3, 0.22, 0.16), dark=(0.14, 0.1, 0.07), plank_w=0.2, plank_l=1.6, rough=0.4)
foam = mottled("Foam", (0.05, 0.05, 0.06), (0.09, 0.09, 0.1), rough=1.0, scale=40, bump_strength=0.5, bump_scale=120)
black = pbr("Black", (0.02, 0.02, 0.022), rough=0.4, metal=0.3)
alu = pbr("Alu", (0.55, 0.56, 0.58), rough=0.3, metal=1.0)

box("Floor", (X1 - X0, Y1 - Y0, 0.1), (0, (Y0 + Y1) / 2, -0.05), floor)
box("Ceiling", (X1 - X0, Y1 - Y0, 0.1), (0, (Y0 + Y1) / 2, HT + 0.05), wall)
box("BackWall", (X1 - X0, 0.2, HT), (0, Y1 + 0.1, HT / 2), wall)
box("LeftWall", (0.2, Y1 - Y0, HT), (X0 - 0.1, (Y0 + Y1) / 2, HT / 2), wall)
box("RightWall", (0.2, Y1 - Y0, HT), (X1 + 0.1, (Y0 + Y1) / 2, HT / 2), wall)
box("FrontWall", (X1 - X0, 0.2, HT), (0, Y0 - 0.1, HT / 2), wall)
# acoustic panels on the side walls
for k in range(4):
    for j in range(2):
        box(f"PanelL{k}{j}", (0.06, 0.58, 0.58), (X0 + 0.03, -1.6 + k * 0.62, 1.2 + j * 0.62), foam, bevel=0.02)
        box(f"PanelR{k}{j}", (0.06, 0.58, 0.58), (X1 - 0.03, -0.4 + k * 0.62, 1.2 + j * 0.62), foam, bevel=0.02)

# seamless backdrop (cyclorama): a sheet curving from the wall onto the floor
bd = pbr("Backdrop", (0.3, 0.33, 0.37), rough=0.9)
import bmesh  # noqa: E402

bm = bmesh.new()
bm.loops.layers.uv.new("UVMap")
pts = []
for i in range(25):
    t = i / 24
    ang = t * math.pi / 2
    pts.append((Y1 - 0.25 - 0.8 + 0.8 * math.sin(ang) - 1.6 * (1 - t) * 0, 0.8 - 0.8 * math.cos(ang)))
prof = [(Y1 - 2.4, 0.0)] + [(Y1 - 1.05 + 0.8 * math.sin(i / 24 * math.pi / 2), 0.8 - 0.8 * math.cos(i / 24 * math.pi / 2)) for i in range(25)] + [(Y1 - 0.25, HT - 0.4)]
for i in range(len(prof) - 1):
    (y0, z0), (y1, z1) = prof[i], prof[i + 1]
    v = [bm.verts.new((-2.4, y0, z0)), bm.verts.new((2.4, y0, z0)), bm.verts.new((2.4, y1, z1)), bm.verts.new((-2.4, y1, z1))]
    bm.faces.new(v)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
me = bpy.data.meshes.new("Cyc")
bm.to_mesh(me)
bm.free()
for p in me.polygons:
    p.use_smooth = True
mesh_obj("Cyclorama", me, bd)

# presenter's stool and a small table with a plant on the set
cyl("SetStool", 0.2, 0.05, (0.2, Y1 - 1.6, 0.72), pbr("Walnut", (0.35, 0.2, 0.1), rough=0.4), verts=32, bevel=0.01)
for k in range(3):
    ang = k * 2 * math.pi / 3
    c = cyl(f"StoolLeg{k}", 0.015, 0.74, (0.2 + 0.13 * math.cos(ang), Y1 - 1.6 + 0.13 * math.sin(ang), 0.36), black, verts=10)
    c.rotation_euler = (0.12 * math.sin(ang), -0.12 * math.cos(ang), 0)
cyl("SidePot", 0.13, 0.32, (-0.9, Y1 - 1.5, 0.16), pbr("PotWhite", (0.85, 0.84, 0.8), rough=0.4), r2=0.1, verts=32)
leaf = mottled("Leaves", (0.05, 0.22, 0.07), (0.14, 0.38, 0.12), rough=0.6, scale=12, bump_strength=0.3)
for i in range(14):
    p = ico(f"Leaf{i}", 0.13, (-0.9 + random.uniform(-0.2, 0.2), Y1 - 1.5 + random.uniform(-0.2, 0.2), 0.55 + random.uniform(0, 0.55)), leaf, sub=2)
    p.scale = (1.5, 0.35, 0.8)
    p.rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))


def stand(x, y, h):
    cyl(f"Pole{x}{y}", 0.014, h, (x, y, h / 2), alu, verts=12)
    for k in range(3):
        ang = k * 2 * math.pi / 3
        leg = cyl(f"Leg{x}{y}{k}", 0.01, 0.75, (x + 0.22 * math.cos(ang), y + 0.22 * math.sin(ang), 0.28), alu, verts=8)
        leg.rotation_euler = (0.55 * math.sin(ang), -0.55 * math.cos(ang), 0)


# softboxes: black housings with glowing diffusers, aimed at the set
def softbox(pos, target, size, energy, color):
    """A softbox: an empty aimed at the subject carries the black housing behind a glowing diffuser."""
    rig = bpy.data.objects.new("SoftRig", None)
    link(rig)
    rig.location = pos
    look_at(rig, target)  # local -Z points at the subject
    hb = box("SoftHousing", (size[0] + 0.06, size[1] + 0.06, 0.4), (0, 0, 0.2), black)
    hb.parent = rig
    face = plane("SoftFace", size[0], size[1], (0, 0, -0.005), emission("Diffuser", color, energy / 60.0), rot=(math.radians(180), 0, 0))
    face.parent = rig
    lamp = area((0, 0, -0.02), size[0], energy, color=color, size_y=size[1], name="SoftLight")
    lamp.parent = rig
    lamp.rotation_euler = (0, 0, 0)
    stand(pos[0], pos[1], pos[2] - 0.1)


softbox((-2.2, Y1 - 3.3, 2.0), (0.2, Y1 - 1.6, 1.1), (0.9, 1.2), 260 if not night else 180, (1.0, 0.96, 0.9))
softbox((2.4, Y1 - 3.0, 2.1), (0.2, Y1 - 1.6, 1.1), (0.6, 1.0), 110 if not night else 80, (0.95, 0.97, 1.0))

# ring light on a stand with a phone in the middle
ring_pos = Vector((0.25, Y1 - 3.6, 1.45))
rl = torus("RingLight", 0.24, 0.025, tuple(ring_pos), emission("Ring", (1.0, 0.97, 0.92), 9.0), rot=(math.radians(90), 0, 0), major=64, minor=12)
torus("RingHousing", 0.24, 0.035, tuple(ring_pos + Vector((0, -0.02, 0))), black, rot=(math.radians(90), 0, 0), major=64, minor=12)
box("Phone", (0.075, 0.012, 0.155), tuple(ring_pos), black, bevel=0.005)
stand(ring_pos.x, ring_pos.y - 0.05, ring_pos.z - 0.25)

# camera on a tripod
cam_pos = Vector((1.05, Y1 - 3.7, 1.3))
box("CamBody", (0.14, 0.12, 0.1), tuple(cam_pos), black, bevel=0.01)
cyl("Lens", 0.04, 0.16, tuple(cam_pos + Vector((0.0, 0.13, 0.0))), black, verts=32, rot=(math.radians(90), 0, 0))
cyl("LensRing", 0.042, 0.01, tuple(cam_pos + Vector((0.0, 0.2, 0.0))), alu, verts=32, rot=(math.radians(90), 0, 0))
box("CamScreen", (0.1, 0.01, 0.07), tuple(cam_pos + Vector((0, -0.065, 0.0))), emission("CamLCD", (0.4, 0.6, 0.9), 1.2))
box("Rec", (0.012, 0.012, 0.012), tuple(cam_pos + Vector((0.05, 0.06, 0.055))), emission("RecLED", (1.0, 0.1, 0.1), 8.0))
stand(cam_pos.x, cam_pos.y, cam_pos.z - 0.08)

# editing desk with monitor, keyboard, boom microphone and a warm lamp
desk_y = Y0 + 1.6
box("Desk", (1.8, 0.75, 0.04), (2.6, desk_y, 0.76), pbr("DeskOak", (0.42, 0.28, 0.16), rough=0.45, coat=0.2), bevel=0.01)
for dx in (-0.85, 0.85):
    box(f"DeskLeg{dx}", (0.05, 0.7, 0.74), (2.6 + dx, desk_y, 0.37), black)
box("Monitor", (0.95, 0.04, 0.55), (2.6, desk_y + 0.22, 1.18), black, bevel=0.008)
tl = image_mat("Timeline", os.path.join(SRC, "generated", "studio-timeline.png"), emission_strength=1.4 if night else 1.0, rough=0.15)
plane("MonScreen", 0.92, 0.517, (2.6, desk_y + 0.197, 1.18), tl, rot=(math.radians(90), 0, 0))
cyl("MonNeck", 0.02, 0.35, (2.6, desk_y + 0.26, 0.95), black, verts=12)
box("Keyboard", (0.44, 0.14, 0.015), (2.55, desk_y - 0.12, 0.79), pbr("Keys", (0.75, 0.76, 0.78), rough=0.4), bevel=0.004)
box("Mouse", (0.06, 0.1, 0.03), (2.95, desk_y - 0.1, 0.795), pbr("MouseM", (0.75, 0.76, 0.78), rough=0.35), bevel=0.012)
arm1 = cyl("Boom1", 0.012, 0.6, (1.9, desk_y + 0.2, 1.05), black, verts=10, rot=(0, math.radians(30), 0))
arm2 = cyl("Boom2", 0.012, 0.55, (2.12, desk_y, 1.32), black, verts=10, rot=(math.radians(60), math.radians(-20), 0))
mic = cyl("Mic", 0.03, 0.16, (2.25, desk_y - 0.18, 1.18), pbr("MicMesh", (0.15, 0.15, 0.16), rough=0.6, metal=0.5), verts=24, rot=(math.radians(70), 0, 0))
sphere("MicHead", 0.032, (2.25, desk_y - 0.25, 1.21), pbr("Grille", (0.3, 0.3, 0.32), rough=0.5, metal=0.8))
cyl("LampBase", 0.08, 0.02, (1.95, desk_y + 0.2, 0.79), black, verts=24)
cyl("LampStem", 0.01, 0.45, (1.95, desk_y + 0.2, 1.0), alu, verts=10)
sphere("LampBulb", 0.07, (1.95, desk_y + 0.2, 1.25), emission("WarmBulb", (1.0, 0.7, 0.4), 14.0 if night else 3.0))
point((1.95, desk_y + 0.2, 1.25), 25 if night else 6, color=(1.0, 0.68, 0.4), radius=0.07)
# headphones on the desk
torus("Headphones", 0.09, 0.012, (3.25, desk_y + 0.05, 0.84), black, rot=(math.radians(80), 0, 0.4), major=32, minor=8)

if night:
    # coloured wash across the backdrop
    spot((-1.6, Y1 - 2.0, 2.8), (0.8, Y1 - 0.4, 1.4), 600, color=(0.25, 0.4, 1.0), angle_deg=70, blend=0.8, name="BlueWash")
    spot((2.0, Y1 - 2.2, 2.8), (-0.6, Y1 - 0.4, 1.2), 420, color=(1.0, 0.35, 0.55), angle_deg=60, blend=0.8, name="PinkWash")
else:
    # soft daylight from a window to the right, behind the blinds
    area((X1 - 0.15, 0.4, 1.8), 1.6, 220, color=(0.95, 0.97, 1.0), size_y=1.4, target=(0, 0.4, 1.2), name="WindowLight")
    box("Window", (0.02, 1.6, 1.4), (X1 - 0.02, 0.4, 1.8), emission("WindowGlow", (0.9, 0.95, 1.0), 2.5))
    for k in range(10):
        box(f"Slat{k}", (0.03, 1.62, 0.02), (X1 - 0.05, 0.4, 1.15 + k * 0.14), pbr("SlatM", (0.85, 0.85, 0.83), rough=0.6), rot=(math.radians(-25), 0, 0))

camera((3.95, Y0 + 0.75, 1.5), (-0.3, Y1 - 1.4, 1.0), lens=22, dof=3.6, fstop=4)
compositor(sc, glare="FOG_GLOW", glare_threshold=2.0, glare_size=7, glare_mix=-0.8, vignette=0.2)
render(sc, a.out, f"studio-{a.variant}" + ("-preview" if a.preview else ""))

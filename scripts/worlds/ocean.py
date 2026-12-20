"""
Ocean: a tropical coral reef a few metres down. Rippled white sand, rocks crowned with brain, branching and table
corals, sea fans and anemones; reef fish and a shoal of silver fish; sunbeams slanting down through blue-green
water, and the dancing net of caustic light on the sand.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
import bmesh
from common import *  # noqa: F401,F403
from flora import Cards, card_material
from mathutils import Quaternion, Vector

a = args(["reef"])
sc = reset(seed=88)
setup(sc, a.w, a.h, a.samples, exposure=0.1, look="AgX - Medium High Contrast", clamp=12)
rnd = random.Random(88)
SURF = 9.0

# deep blue water beyond, brighter towards the surface
w = bpy.data.worlds.new("World")
sc.world = w
w.use_nodes = True
nt = w.node_tree
bg = nt.nodes["Background"]
grad = nt.nodes.new("ShaderNodeTexGradient")
tc = nt.nodes.new("ShaderNodeTexCoord")
mp = nt.nodes.new("ShaderNodeMapping")
mp.inputs["Rotation"].default_value = (0, math.radians(-90), 0)
nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
nt.links.new(mp.outputs[0], grad.inputs["Vector"])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.0, 0.03, 0.08, 1)
ramp.color_ramp.elements[1].color = (0.08, 0.45, 0.6, 1)
nt.links.new(grad.outputs["Fac"], ramp.inputs[0])
nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.2

sun(64, 170, strength=11.0, color=(0.97, 1.0, 0.98), angle_deg=2.0)

# ---------------------------------------------------------------- sand with ripples
sand = pbr("Sand", (0.66, 0.62, 0.5), rough=0.9)
snt = sand.node_tree
sb = snt.nodes["Principled BSDF"]
stc = snt.nodes.new("ShaderNodeTexCoord")
wave = snt.nodes.new("ShaderNodeTexWave")
wave.inputs["Scale"].default_value = 1.4
wave.inputs["Distortion"].default_value = 5
wave.inputs["Detail"].default_value = 4
snt.links.new(stc.outputs["Object"], wave.inputs["Vector"])
grain = snt.nodes.new("ShaderNodeTexNoise")
grain.inputs["Scale"].default_value = 300
snt.links.new(stc.outputs["Object"], grain.inputs["Vector"])
add = snt.nodes.new("ShaderNodeMath")
add.operation = "MULTIPLY_ADD"
add.inputs[1].default_value = 0.15
snt.links.new(grain.outputs["Fac"], add.inputs[0])
snt.links.new(wave.outputs["Fac"], add.inputs[2])
bp = snt.nodes.new("ShaderNodeBump")
bp.inputs["Strength"].default_value = 0.5
bp.inputs["Distance"].default_value = 0.05
snt.links.new(add.outputs[0], bp.inputs["Height"])
snt.links.new(bp.outputs["Normal"], sb.inputs["Normal"])
floor = plane("Sand", 420, 420, (0, 60, 0), sand, subdiv=160)
displace(floor, 0.8, 6, subdiv=0)

# ---------------------------------------------------------------- reef rocks and corals
rock = mottled("ReefRock", (0.16, 0.13, 0.12), (0.3, 0.22, 0.2), rough=0.9, scale=3, bump_strength=1.2, bump_scale=18)
rnt = rock.node_tree
rr_ = rnt.nodes["Color Ramp"].color_ramp
rr_.elements[0].color = (0.17, 0.12, 0.14, 1)
rr_.elements[1].color = (0.32, 0.28, 0.16, 1)
for pos, col in ((0.42, (0.36, 0.17, 0.28, 1)), (0.55, (0.16, 0.26, 0.17, 1)), (0.62, (0.44, 0.27, 0.16, 1))):
    e = rr_.elements.new(pos)
    e.color = col
coral_cols = [(0.62, 0.22, 0.5), (0.2, 0.32, 0.72), (0.85, 0.45, 0.25), (0.75, 0.68, 0.32), (0.25, 0.6, 0.45), (0.85, 0.3, 0.35)]


def brain_coral(p, r, col):
    m = pbr(f"Brain{p}", col, rough=0.7)
    n = m.node_tree
    b = n.nodes["Principled BSDF"]
    t = n.nodes.new("ShaderNodeTexWave")
    t.wave_type = "RINGS"
    t.inputs["Scale"].default_value = 26
    t.inputs["Distortion"].default_value = 18
    t.inputs["Detail"].default_value = 3
    tc_ = n.nodes.new("ShaderNodeTexCoord")
    n.links.new(tc_.outputs["Object"], t.inputs["Vector"])
    bp_ = n.nodes.new("ShaderNodeBump")
    bp_.inputs["Strength"].default_value = 1.0
    bp_.inputs["Distance"].default_value = 0.04
    n.links.new(t.outputs["Fac"], bp_.inputs["Height"])
    n.links.new(bp_.outputs["Normal"], b.inputs["Normal"])
    s = sphere(f"BrainCoral{p}", r, p, m, seg=48, rings=24)
    s.scale = (1, 1, 0.65)


def branching_coral(p, h, col, seed):
    r2 = random.Random(seed)
    cu = bpy.data.curves.new(f"Branch{seed}", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 2
    cu.use_fill_caps = True

    def grow(start, d, L, rad, lvl):
        sp = cu.splines.new("POLY")
        sp.points.add(3)
        q = Vector(start)
        for i in range(4):
            sp.points[i].co = (*q, 1)
            sp.points[i].radius = rad * (1 - 0.35 * i / 3)
            d = (d + Vector((r2.uniform(-0.25, 0.25), r2.uniform(-0.25, 0.25), 0.15))).normalized()
            q = q + d * L / 3
        if lvl:
            for k in range(2):
                az = r2.uniform(0, 6.28)
                nd = (d + Vector((math.cos(az), math.sin(az), 0)) * 0.8).normalized()
                grow(q, nd, L * 0.72, rad * 0.75, lvl - 1)

    for k in range(7):
        az = k * 0.9
        grow(Vector((0, 0, 0)), Vector((math.cos(az) * 0.5, math.sin(az) * 0.5, 1)).normalized(), h * 0.4, h * 0.035, 3)
    o = bpy.data.objects.new(f"BranchCoral{seed}", cu)
    link(o)
    o.location = p
    m = pbr(f"BranchM{seed}", col, rough=0.55, sss=0.15)
    o.data.materials.append(m)


def table_coral(p, r, col):
    # A real table coral grows as stacked, ragged plates on a short trunk that rises out of the rock, tilted
    # towards the light, not as a disc on a post.
    m = mottled(f"TableM{p}", col, tuple(c * 0.8 for c in col), rough=0.7, scale=12, bump_strength=0.6, bump_scale=60)
    for i, (k, dz) in enumerate(((1.0, 0.0), (0.72, 0.16), (0.45, 0.29))):
        t = cyl(f"Table{p}{i}", r * k, 0.06, (p[0] + 0.05 * i, p[1] - 0.04 * i, p[2] + dz), m, verts=48)
        t.rotation_euler = (math.radians(7 + 3 * i), math.radians(-5), 0)
        displace(t, 0.16 * k, 0.45, subdiv=2)
    cyl(f"TableStem{p}", r * 0.14, 0.42, (p[0], p[1], p[2] - 0.2), m, verts=16)


def anemone(p, r, col):
    base = sphere(f"Anemone{p}", r, p, pbr(f"AnemoneBase{p}", tuple(c * 0.6 for c in col), rough=0.6), seg=24, rings=12)
    base.scale = (1, 1, 0.5)
    ps = base.modifiers.new("tentacles", "PARTICLE_SYSTEM").particle_system
    st = ps.settings
    st.type = "HAIR"
    st.count = 400
    st.hair_length = r * 1.4
    st.child_type = "INTERPOLATED"
    st.rendered_child_count = 6
    st.root_radius = 1.0
    st.tip_radius = 0.3
    st.radius_scale = 0.012
    st.roughness_1 = 0.2
    st.kink = "CURL"
    st.kink_amplitude = 0.02
    st.use_close_tip = True
    m = pbr(f"Tentacle{p}", col, rough=0.4, sss=0.4)
    base.data.materials.append(m)
    st.material = 2


fan_mat = card_material("SeaFan", "sea-fan.png", translucency=0.5, rough=0.6)
fans = Cards("SeaFans", fan_mat)
for side in (-1, 1):
    for k in range(9):
        y = 4 + k * 3.2 + rnd.uniform(-1, 1)
        x = side * (4.0 + rnd.uniform(0, 4.5) + k * 0.25)
        rr = rnd.uniform(1.0, 2.0)
        mound = ico(f"Rock{side}{k}", rr, (x, y, rr * 0.1), rock, sub=4)
        mound.scale = (1.6, 1.3, 0.55)
        displace(mound, 0.45, 0.9, subdiv=1)
        top = rr * 0.25 + rr * 0.6
        kind = rnd.random()
        col = rnd.choice(coral_cols)
        if kind < 0.3:
            brain_coral((x + rnd.uniform(-0.4, 0.4), y, top), rnd.uniform(0.4, 0.7), col)
        elif kind < 0.6:
            branching_coral((x, y, top - 0.1), rnd.uniform(1.0, 1.6), col, seed=1000 + k * 7 + side)
        elif kind < 0.8:
            table_coral((x, y, top + 0.3), rnd.uniform(0.8, 1.3), col)
        else:
            anemone((x, y, top), rnd.uniform(0.25, 0.4), (0.95, 0.5, 0.65))
        if rnd.random() < 0.6:
            d = Vector((rnd.uniform(-1, 1), rnd.uniform(-0.3, 0.3), 0)).normalized()
            fans.add(Vector((x + rnd.uniform(-0.6, 0.6), y + rnd.uniform(-0.5, 0.5), top - 0.2)), d, Vector((0, 0, 1)), rnd.uniform(1.0, 1.6), rnd.uniform(1.1, 1.7), base_at_center=True)
        for j in range(rnd.randint(3, 6)):
            branching_coral((x + rnd.uniform(-1, 1), y + rnd.uniform(-1, 1), rr * 0.3), rnd.uniform(0.5, 0.9), rnd.choice(coral_cols), seed=2000 + k * 11 + j * 3 + side)
fans.build()
# a large brain coral and an anemone near the camera
brain_coral((1.8, 2.2, 0.25), 0.8, (0.62, 0.5, 0.22))
for j in range(10):
    branching_coral((rnd.uniform(-3, 3), rnd.uniform(1.5, 6), 0.0), rnd.uniform(0.4, 0.8), rnd.choice(coral_cols), seed=5000 + j)
anemone((-1.4, 1.6, 0.15), 0.35, (0.95, 0.55, 0.7))


# ---------------------------------------------------------------- fish
def fish_mesh(name, length, height, mat):
    """A fish body turned from a profile, flattened sideways, with a forked tail and a dorsal fin."""
    bm = bmesh.new()
    prof = [(0.0, 0.0)] + [(height * 0.5 * math.sin(math.pi * t) ** 0.7 * (1 - 0.35 * t), t * length) for t in [i / 16 for i in range(1, 16)]] + [(0.0, length)]
    rings = []
    for r, x in prof:
        ring = []
        for k in range(12):
            a_ = k * 2 * math.pi / 12
            ring.append(bm.verts.new((x - length / 2, math.cos(a_) * r * 0.45, math.sin(a_) * r)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(12):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % 12], rings[i + 1][(k + 1) % 12], rings[i + 1][k]))
    tx = length / 2
    t1 = bm.verts.new((tx - length * 0.05, 0, 0))
    t2 = bm.verts.new((tx + length * 0.28, 0, height * 0.42))
    t3 = bm.verts.new((tx + length * 0.18, 0, 0))
    t4 = bm.verts.new((tx + length * 0.28, 0, -height * 0.42))
    bm.faces.new((t1, t2, t3))
    bm.faces.new((t1, t3, t4))
    d1 = bm.verts.new((-length * 0.05, 0, height * 0.45))
    d2 = bm.verts.new((length * 0.18, 0, height * 0.7))
    d3 = bm.verts.new((length * 0.3, 0, height * 0.32))
    bm.faces.new((d1, d2, d3))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = mesh_obj(name, me, mat)
    return o


def stripe_mat(name, base, stripe, scale=8.0, metal=0.0, rough=0.4):
    m = pbr(name, base, rough=rough, metal=metal)
    n = m.node_tree
    b = n.nodes["Principled BSDF"]
    t = n.nodes.new("ShaderNodeTexWave")
    t.inputs["Scale"].default_value = scale
    t.inputs["Distortion"].default_value = 0.5
    tc_ = n.nodes.new("ShaderNodeTexCoord")
    n.links.new(tc_.outputs["Object"], t.inputs["Vector"])
    r_ = n.nodes.new("ShaderNodeValToRGB")
    r_.color_ramp.elements[0].position = 0.45
    r_.color_ramp.elements[0].color = (*base, 1)
    r_.color_ramp.elements[1].position = 0.55
    r_.color_ramp.elements[1].color = (*stripe, 1)
    n.links.new(t.outputs["Fac"], r_.inputs[0])
    n.links.new(r_.outputs["Color"], b.inputs["Base Color"])
    return m


species = [
    ("Tang", 0.28, 0.2, pbr("YellowTang", (0.95, 0.78, 0.05), rough=0.35)),
    ("BlueTang", 0.26, 0.15, stripe_mat("BlueTangM", (0.05, 0.25, 0.85), (0.02, 0.03, 0.08), scale=3)),
    ("Clown", 0.12, 0.06, stripe_mat("ClownM", (0.95, 0.42, 0.06), (0.95, 0.95, 0.92), scale=10)),
    ("Angel", 0.3, 0.24, stripe_mat("AngelM", (0.15, 0.2, 0.55), (0.95, 0.8, 0.2), scale=14)),
]
for i in range(26):
    nm, L, H, m = rnd.choice(species)
    f = fish_mesh(f"Fish{i}", L, H, m)
    f.location = (rnd.uniform(-5, 5), rnd.uniform(3, 20), rnd.uniform(0.8, 4.0))
    f.rotation_euler = (rnd.uniform(-0.15, 0.15), rnd.uniform(-0.2, 0.2), rnd.uniform(0, 6.28))
    s_ = rnd.uniform(0.9, 1.4)
    f.scale = (s_, s_, s_)
# a shoal of silver fish turning together in open water
silver = pbr("Silver", (0.8, 0.85, 0.9), rough=0.2, metal=0.8)
proto = fish_mesh("SilverFish", 0.16, 0.05, silver)
centre = Vector((0.5, 14.0, 4.6))
for i in range(260):
    t = rnd.uniform(0, 2 * math.pi)
    rr = rnd.uniform(0.2, 2.6)
    pos = centre + Vector((math.cos(t) * rr * 1.6, math.sin(t) * rr * 0.9, rnd.uniform(-0.8, 0.8) + math.sin(t * 2) * 0.3))
    f = bpy.data.objects.new(f"Shoal{i}", proto.data)
    link(f)
    f.location = pos
    f.rotation_euler = (rnd.uniform(-0.1, 0.1), 0, t + math.pi / 2 + rnd.uniform(-0.2, 0.2))
proto.location = (0, -100, 0)

# ---------------------------------------------------------------- the water: volume, surface and caustics
water = box("Water", (400, 400, SURF), (0, 60, SURF / 2), None)
wm = bpy.data.materials.new("WaterVolume")
wm.use_nodes = True
wn = wm.node_tree
wn.nodes.clear()
wo = wn.nodes.new("ShaderNodeOutputMaterial")
pv = wn.nodes.new("ShaderNodeVolumePrincipled")
pv.inputs["Color"].default_value = (0.05, 0.62, 0.8, 1)  # vivid lagoon turquoise
pv.inputs["Density"].default_value = 0.03  # clear tropical water that still deepens to blue
pv.inputs["Anisotropy"].default_value = 0.65
pv.inputs["Absorption Color"].default_value = (0.0, 0.36, 0.52, 1)
wn.links.new(pv.outputs[0], wo.inputs["Volume"])
water.data.materials.append(wm)
water.visible_shadow = False
sc.cycles.volume_step_rate = 5.0
sc.cycles.volume_max_steps = 256

surface = plane("Surface", 420, 420, (0, 60, SURF), None, subdiv=0)
sm = bpy.data.materials.new("SurfaceFromBelow")
sm.use_nodes = True
sn = sm.node_tree
sbsdf = sn.nodes["Principled BSDF"]
sbsdf.inputs["Base Color"].default_value = (0.8, 0.95, 1.0, 1)
sbsdf.inputs["Roughness"].default_value = 0.05
sbsdf.inputs["Transmission Weight"].default_value = 1.0
sbsdf.inputs["IOR"].default_value = 1.33
wv = sn.nodes.new("ShaderNodeTexNoise")
wv.inputs["Scale"].default_value = 0.8
wv.inputs["Detail"].default_value = 6
bpp = sn.nodes.new("ShaderNodeBump")
bpp.inputs["Strength"].default_value = 0.4
sn.links.new(wv.outputs["Fac"], bpp.inputs["Height"])
sn.links.new(bpp.outputs["Normal"], sbsdf.inputs["Normal"])
surface.data.materials.append(sm)
surface.visible_shadow = False

# caustic net: an invisible sheet that lets sunlight through in a web of bright lines
gobo = plane("Caustics", 120, 120, (0, 30, SURF - 0.2), None)
gm = bpy.data.materials.new("CausticGobo")
gm.use_nodes = True
gn = gm.node_tree
gn.nodes.clear()
go = gn.nodes.new("ShaderNodeOutputMaterial")
vtc = gn.nodes.new("ShaderNodeTexCoord")
vw = gn.nodes.new("ShaderNodeTexNoise")
vw.inputs["Scale"].default_value = 0.6
vmix = gn.nodes.new("ShaderNodeMix")
vmix.data_type = "VECTOR"
vmix.inputs["Factor"].default_value = 0.3
gn.links.new(vtc.outputs["Object"], vmix.inputs[4])
gn.links.new(vw.outputs["Color"], vmix.inputs[5])
gn.links.new(vtc.outputs["Object"], vw.inputs["Vector"])
vor = gn.nodes.new("ShaderNodeTexVoronoi")
vor.feature = "DISTANCE_TO_EDGE"
vor.inputs["Scale"].default_value = 1.1
gn.links.new(vmix.outputs[1], vor.inputs["Vector"])
cr = gn.nodes.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].position = 0.0
cr.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1)
cr.color_ramp.elements[1].position = 0.09
cr.color_ramp.elements[1].color = (0.28, 0.28, 0.28, 1)
gn.links.new(vor.outputs["Distance"], cr.inputs[0])
tb = gn.nodes.new("ShaderNodeBsdfTransparent")
gn.links.new(cr.outputs["Color"], tb.inputs["Color"])
gn.links.new(tb.outputs[0], go.inputs["Surface"])
gobo.data.materials.append(gm)
gobo.visible_camera = False
gobo.visible_diffuse = False
gobo.visible_glossy = False
gobo.visible_transmission = False
gobo.visible_volume_scatter = False

camera((0.3, -3.2, 1.7), (0.2, 14.0, 3.4), lens=22, dof=7.0, fstop=11)
compositor(sc, glare="FOG_GLOW", glare_threshold=1.4, glare_size=8, glare_mix=-0.8, vignette=0.22)
render(sc, a.out, "ocean-reef" + ("-preview" if a.preview else ""))

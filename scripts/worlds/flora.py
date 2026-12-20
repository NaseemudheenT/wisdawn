"""
Plants for Wisdawn's outdoor worlds: branching broadleaf trees (bark-covered limbs as tapered curves, foliage as
twig cards with real transparency and light passing through the leaves), pines, palms, ferns, grass and mushrooms.
Everything is generated from a seed, so a scene can be rebuilt exactly.
"""
import math
import os
import random

import bpy  # noqa: I001
import bmesh
from common import SRC, link, mottled, pbr
from mathutils import Matrix, Quaternion, Vector

GEN = os.path.join(SRC, "generated")


def bark(name="Bark", a=(0.24, 0.2, 0.16), b=(0.4, 0.36, 0.3), scale=(6, 6, 0.6), bump_strength=0.8):
    """Bark: vertical fissures (stretched noise) with lichen-grey highlights."""
    m = pbr(name, a, rough=0.9)
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 4
    n.inputs["Detail"].default_value = 10
    n.inputs["Roughness"].default_value = 0.65
    nt.links.new(mp.outputs[0], n.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*a, 1)
    ramp.color_ramp.elements[1].color = (*b, 1)
    nt.links.new(n.outputs["Fac"], ramp.inputs[0])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump_strength
    bp.inputs["Distance"].default_value = 0.03
    nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def card_material(name, image, translucency=0.35, rough=0.55, tint=(1, 1, 1)):
    """Foliage cards: colour and cut-out from the image, with light glowing through the leaves."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(GEN, image))
    tex.interpolation = "Cubic"
    col = nt.nodes.new("ShaderNodeMix")
    col.data_type = "RGBA"
    col.blend_type = "MULTIPLY"
    col.inputs["Factor"].default_value = 1.0
    col.inputs[7].default_value = (*tint, 1)
    nt.links.new(tex.outputs["Color"], col.inputs[6])
    # per-object variation so neighbouring trees differ a little
    info = nt.nodes.new("ShaderNodeObjectInfo")
    hue = nt.nodes.new("ShaderNodeHueSaturation")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = 0.85
    mr.inputs["To Max"].default_value = 1.12
    nt.links.new(info.outputs["Random"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], hue.inputs["Value"])
    nt.links.new(col.outputs[2], hue.inputs["Color"])
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    nt.links.new(hue.outputs["Color"], bsdf.inputs["Base Color"])
    tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
    nt.links.new(hue.outputs["Color"], tr.inputs["Color"])
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = translucency
    nt.links.new(bsdf.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    tp = nt.nodes.new("ShaderNodeBsdfTransparent")
    cut = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tex.outputs["Alpha"], cut.inputs[0])
    nt.links.new(tp.outputs[0], cut.inputs[1])
    nt.links.new(mix.outputs[0], cut.inputs[2])
    nt.links.new(cut.outputs[0], out.inputs[0])
    return m


def _rand_dir(rnd):
    z = rnd.uniform(-1, 1)
    t = rnd.uniform(0, 2 * math.pi)
    s = math.sqrt(1 - z * z)
    return Vector((s * math.cos(t), s * math.sin(t), z))


def _turn(d, angle, azim):
    """Turn direction d away from itself by angle, around an azimuth."""
    perp = d.orthogonal().normalized()
    perp.rotate(Quaternion(d, azim))
    return (Quaternion(perp, angle) @ d).normalized()


class Cards:
    """Many textured quads in one mesh, each picking a cell of an atlas."""

    def __init__(self, name, mat, cols=1, rows=1):
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new("UVMap")
        self.name, self.mat, self.cols, self.rows = name, mat, cols, rows

    def add(self, center, normal, up, w, h, cell=None, base_at_center=False):
        normal = normal.normalized()
        up = (up - normal * up.dot(normal)).normalized()
        right = up.cross(normal).normalized()
        c = Vector(center) + (up * h * 0.5 if base_at_center else Vector())
        p = [c - right * w / 2 - up * h / 2, c + right * w / 2 - up * h / 2, c + right * w / 2 + up * h / 2, c - right * w / 2 + up * h / 2]
        vs = [self.bm.verts.new(q) for q in p]
        f = self.bm.faces.new(vs)
        cell = cell if cell is not None else random.randrange(self.cols * self.rows)
        cx, cy = cell % self.cols, cell // self.cols
        u0, v0 = cx / self.cols, 1 - (cy + 1) / self.rows
        du, dv = 1 / self.cols, 1 / self.rows
        for lp, (u, v) in zip(f.loops, ((u0, v0), (u0 + du, v0), (u0 + du, v0 + dv), (u0, v0 + dv))):
            lp[self.uv].uv = (u, v)

    def build(self, parent_loc=(0, 0, 0)):
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        o = bpy.data.objects.new(self.name, me)
        link(o)
        o.data.materials.append(self.mat)
        o.location = parent_loc
        return o


def broadleaf(name, loc, height, bark_mat, leaf_mat, seed=1, depth=4, spread=1.0, leaf_scale=1.0, density=1.0, clear_trunk=0.35, lean=0.0):
    """A broadleaf tree: a trunk that forks into tapering limbs, with twig cards gathered at the ends."""
    rnd = random.Random(seed)
    curve = bpy.data.curves.new(name + "Wood", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 1.0
    curve.bevel_resolution = 3
    curve.use_fill_caps = True
    tips = []

    def limb(start, d, length, radius, level):
        sp = curve.splines.new("POLY")
        segs = 7 if level == depth else 5
        sp.points.add(segs)
        p = Vector(start)
        for i in range(segs + 1):
            t = i / segs
            sp.points[i].co = (*p, 1)
            sp.points[i].radius = radius * (1 - 0.62 * t)
            d = (d + _rand_dir(rnd) * 0.16 + Vector((0, 0, 0.06 if level < depth else 0.02))).normalized()
            p = p + d * (length / segs)
        end = p
        if level == 0:
            tips.append((end, d, length))
            return
        kids = 2 if level == depth else rnd.choice((2, 3, 3))
        start_t = clear_trunk if level == depth else 0.35
        for k in range(kids):
            t = rnd.uniform(start_t, 0.92)
            i = min(segs, int(t * segs))
            q = Vector(sp.points[i].co[:3])
            child = _turn(d, math.radians(rnd.uniform(28, 52) * spread), k * 2.4 + rnd.uniform(-0.4, 0.4))
            limb(q, child, length * rnd.uniform(0.58, 0.72), radius * (1 - 0.62 * t) * 0.68, level - 1)
        limb(end, (d + Vector((0, 0, 0.3))).normalized(), length * 0.6, radius * 0.38, level - 1)

    up = Vector((math.sin(lean), 0, math.cos(lean)))
    limb(Vector((0, 0, -0.3)), up, height * 0.42, height * 0.022, depth)
    wood = bpy.data.objects.new(name + "Wood", curve)
    link(wood)
    wood.location = loc
    wood.data.materials.append(bark_mat)
    cards = Cards(name + "Leaves", leaf_mat, 2, 2)
    size = height * 0.075 * leaf_scale
    for end, d, ln in tips:
        n = int(rnd.uniform(10, 16) * density)
        for _ in range(n):
            c = end - d * rnd.uniform(0, ln * 0.7) + _rand_dir(rnd) * size * 0.9
            outward = (c - Vector((0, 0, end.z * 0.8))).normalized() * 0.4 + _rand_dir(rnd) * 0.6 + Vector((0, 0, 0.5))
            cards.add(c, outward, _rand_dir(rnd) + d, size * rnd.uniform(0.8, 1.2), size * rnd.uniform(0.9, 1.3))
    leaves = cards.build(loc)
    return wood, leaves


def pine(name, loc, height, bark_mat, needle_mat, seed=1):
    rnd = random.Random(seed)
    curve = bpy.data.curves.new(name + "Wood", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 1.0
    curve.bevel_resolution = 3
    sp = curve.splines.new("POLY")
    sp.points.add(5)
    for i in range(6):
        t = i / 5
        sp.points[i].co = (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), t * height, 1)
        sp.points[i].radius = height * 0.018 * (1 - 0.9 * t)
    cards = Cards(name + "Needles", needle_mat)
    z = height * 0.28
    while z < height * 0.98:
        t = (z - height * 0.28) / (height * 0.7)
        L = height * 0.26 * (1 - t) + 0.25
        for k in range(rnd.randint(5, 7)):
            az = k * 2 * math.pi / 6 + rnd.uniform(-0.3, 0.3)
            d = Vector((math.cos(az), math.sin(az), -0.25 - 0.2 * (1 - t))).normalized()
            b = curve.splines.new("POLY")
            b.points.add(1)
            b.points[0].co = (0, 0, z, 1)
            b.points[0].radius = height * 0.004
            e = Vector((0, 0, z)) + d * L
            b.points[1].co = (*e, 1)
            b.points[1].radius = height * 0.001
            for s in range(int(L / 0.35) + 1):
                q = Vector((0, 0, z)) + d * (L * (0.3 + 0.7 * s / max(1, int(L / 0.35))))
                for _ in range(2):
                    cards.add(q + _rand_dir(rnd) * 0.08, _rand_dir(rnd) + Vector((0, 0, 1.2)), d, 0.5 * (1 - 0.4 * t) + 0.2, 0.6 * (1 - 0.4 * t) + 0.25)
        z += rnd.uniform(0.45, 0.7)
    wood = bpy.data.objects.new(name + "Wood", curve)
    link(wood)
    wood.location = loc
    wood.data.materials.append(bark_mat)
    needles = cards.build(loc)
    return wood, needles


def palm(name, loc, height, bark_mat, frond_mat, seed=1):
    """A date palm: a gently curving ringed trunk and a crown of long arching fronds."""
    rnd = random.Random(seed)
    curve = bpy.data.curves.new(name + "Trunk", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 1.0
    curve.bevel_resolution = 4
    sp = curve.splines.new("POLY")
    sp.points.add(9)
    bend = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)).normalized() * height * 0.06
    for i in range(10):
        t = i / 9
        p = Vector((0, 0, t * height)) + bend * t * t
        sp.points[i].co = (*p, 1)
        sp.points[i].radius = height * 0.028 * (1.25 - 0.4 * t)
    top = Vector((0, 0, height)) + bend
    wood = bpy.data.objects.new(name + "Trunk", curve)
    link(wood)
    wood.location = loc
    wood.data.materials.append(bark_mat)
    cards = Cards(name + "Fronds", frond_mat, 2, 2)
    for k in range(26):
        az = k * 2.4 + rnd.uniform(-0.2, 0.2)
        rise = rnd.uniform(-0.6, 0.7)
        L = height * rnd.uniform(0.3, 0.42)
        d = Vector((math.cos(az), math.sin(az), rise)).normalized()
        # each frond: a row of cards bending down along an arc
        for s in range(6):
            t = s / 5
            q = top + d * L * t + Vector((0, 0, -L * 0.45 * t * t))
            dirn = (d + Vector((0, 0, -0.9 * t))).normalized()
            n = dirn.cross(Vector((-d.y, d.x, 0))).normalized() + Vector((0, 0, 0.3))
            cards.add(q, n, dirn, L * 0.62 * (1 - 0.45 * t), L * 0.3)
    fronds = cards.build(loc)
    return wood, fronds


def ferns(name, centers, mat, rnd, size=0.6, per=7):
    cards = Cards(name, mat)
    for c in centers:
        for k in range(per):
            az = k * 2 * math.pi / per + rnd.uniform(-0.3, 0.3)
            d = Vector((math.cos(az), math.sin(az), rnd.uniform(0.6, 1.4))).normalized()
            s = size * rnd.uniform(0.7, 1.2)
            n = d.cross(Vector((-d.y, d.x, 0))).normalized()
            cards.add(Vector(c), n, d, s * 0.7, s, base_at_center=True)
    return cards.build()


def grass(ground, count=30000, length=0.12, color_root=(0.05, 0.1, 0.02), color_tip=(0.26, 0.38, 0.1), children=8):
    """Real grass: short hair strands on a ground object, coloured from root to tip."""
    ps = ground.modifiers.new("grass", "PARTICLE_SYSTEM").particle_system
    st = ps.settings
    st.type = "HAIR"
    st.count = count
    st.hair_length = length
    st.child_type = "SIMPLE"
    st.child_percent = 1
    st.rendered_child_count = children
    st.child_radius = 0.06
    st.child_length = 0.85
    st.child_length_threshold = 0.3
    st.roughness_1 = 0.05
    st.roughness_1_size = 1.0
    st.root_radius = 1.0
    st.tip_radius = 0.0
    st.radius_scale = 0.004
    st.use_hair_bspline = True
    st.factor_random = 0.0
    m = bpy.data.materials.new("Grass")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    hi = nt.nodes.new("ShaderNodeHairInfo")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*color_root, 1)
    ramp.color_ramp.elements[1].color = (*color_tip, 1)
    nt.links.new(hi.outputs["Intercept"], ramp.inputs[0])
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Roughness"].default_value = 0.6
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
    nt.links.new(ramp.outputs["Color"], tr.inputs["Color"])
    mx = nt.nodes.new("ShaderNodeMixShader")
    mx.inputs[0].default_value = 0.3
    nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    ground.data.materials.append(m)
    st.material = len(ground.data.materials)
    return ps


def crowns(name, centers, leaf_mat, inner_mat, rnd, cards_per=110):
    """Distant tree crowns: a dark leafy core covered in twig cards, so far woods read as real foliage."""
    from common import ico

    cards = Cards(name, leaf_mat, 2, 2)
    for i, (c, r) in enumerate(centers):
        core = ico(f"{name}Core{i}", r * 0.82, c, inner_mat, sub=2)
        core.scale = (1, 1, 1.25)
        for _ in range(cards_per):
            d = _rand_dir(rnd)
            d.z = abs(d.z) * 1.1 - 0.15
            d.normalize()
            p = Vector(c) + Vector((d.x * r, d.y * r, d.z * r * 1.25))
            cards.add(p, d + _rand_dir(rnd) * 0.4, _rand_dir(rnd), r * 0.42, r * 0.5)
    return cards.build()


def mushroom(loc, s, cap=(0.55, 0.28, 0.14), stem=(0.88, 0.84, 0.74), rnd=None):
    from common import cyl, sphere

    rnd = rnd or random
    h = 0.07 * s
    cyl("MushStem", 0.009 * s, h, (loc[0], loc[1], loc[2] + h / 2), pbr("Stem", stem, rough=0.7, sss=0.2), verts=16)
    c = sphere("MushCap", 0.032 * s, (loc[0], loc[1], loc[2] + h), pbr("Cap", cap, rough=0.45, coat=0.3, sss=0.1), seg=24, rings=12)
    c.scale = (1, 1, 0.55)
    c.rotation_euler = (rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), 0)

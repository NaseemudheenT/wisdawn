"""
Shared toolkit for Wisdawn's world renders (Blender 4.5, Cycles).

Every environment image in public/worlds is rendered from a script in this folder, so it can be rebuilt,
changed and re-lit. Run a scene with the Blender Python module, for example:

    blender-env/bin/python scripts/worlds/classroom.py --variant day --out /tmp/renders

Materials are procedural (no downloaded textures) unless a scene says otherwise; NASA imagery used by the space
and Earth scenes lives in worlds-src/ and is listed in docs/ASSET_REGISTER.md.
"""
import argparse
import math
import os
import random
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Euler, Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "worlds-src")


def args(variants):
    p = argparse.ArgumentParser()
    p.add_argument("--variant", default=variants[0], choices=variants)
    p.add_argument("--out", default="/tmp/renders")
    p.add_argument("--w", type=int, default=2048)
    p.add_argument("--h", type=int, default=1152)
    p.add_argument("--samples", type=int, default=48)
    p.add_argument("--preview", action="store_true", help="small, fast render for checking composition")
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    a = p.parse_args(argv)
    if a.preview:
        a.w, a.h, a.samples = 960, 540, 16
    os.makedirs(a.out, exist_ok=True)
    return a


def reset(seed=7):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed)
    return bpy.context.scene


def setup(sc, w, h, samples, exposure=0.0, look="AgX - Medium High Contrast", bounces=8, clamp=8.0):
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.03
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.max_bounces = bounces
    c.diffuse_bounces = 4
    c.glossy_bounces = 4
    c.transmission_bounces = 8
    c.volume_bounces = 1
    c.transparent_max_bounces = 16
    c.sample_clamp_indirect = clamp
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.use_light_tree = True
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = look
    except TypeError:
        pass
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.image_settings.color_depth = "8"
    sc.render.use_persistent_data = True


# ---------------------------------------------------------------------------------------------- world and light


def world_nishita(sc, sun_elev_deg, sun_rot_deg, strength=1.0, air=1.0, dust=1.0, ozone=1.0, altitude=0.0, stars=0.0, sun_disc=True):
    """Physically based sky (Nishita). Optional stars mixed in for twilight and night."""
    w = bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "NISHITA"
    sky.sun_elevation = math.radians(sun_elev_deg)
    sky.sun_rotation = math.radians(sun_rot_deg)
    sky.air_density = air
    sky.dust_density = dust
    sky.ozone_density = ozone
    sky.altitude = altitude
    sky.sun_disc = sun_disc
    bg.inputs["Strength"].default_value = strength
    col = sky.outputs["Color"]
    if stars > 0:
        col = _mix_stars(nt, col, stars)
    nt.links.new(col, bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w


def _mix_stars(nt, sky_col, amount):
    coord = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "F1"
    vor.inputs["Scale"].default_value = 900
    vor.inputs["Randomness"].default_value = 1.0
    nt.links.new(coord.outputs["Generated"], vor.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
    ramp.color_ramp.elements[1].position = 0.035
    ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
    nt.links.new(vor.outputs["Distance"], ramp.inputs[0])
    # only some cells are stars
    noise = nt.nodes.new("ShaderNodeTexWhiteNoise")
    nt.links.new(vor.outputs["Position"], noise.inputs["Vector"])
    gate = nt.nodes.new("ShaderNodeMath")
    gate.operation = "GREATER_THAN"
    gate.inputs[1].default_value = 0.82
    nt.links.new(noise.outputs["Value"], gate.inputs[0])
    m1 = nt.nodes.new("ShaderNodeMix")
    m1.data_type = "RGBA"
    m1.blend_type = "MULTIPLY"
    m1.inputs["Factor"].default_value = 1.0
    nt.links.new(ramp.outputs["Color"], m1.inputs[6])
    nt.links.new(gate.outputs[0], m1.inputs[7])
    add = nt.nodes.new("ShaderNodeMix")
    add.data_type = "RGBA"
    add.blend_type = "ADD"
    add.inputs["Factor"].default_value = amount
    nt.links.new(sky_col, add.inputs[6])
    nt.links.new(m1.outputs[2], add.inputs[7])
    return add.outputs[2]


def world_image(sc, path, strength=1.0, rotation_z=0.0):
    w = bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tex = nt.nodes.new("ShaderNodeTexEnvironment")
    tex.image = bpy.data.images.load(path)
    mapn = nt.nodes.new("ShaderNodeMapping")
    mapn.inputs["Rotation"].default_value = (0, 0, rotation_z)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(coord.outputs["Generated"], mapn.inputs["Vector"])
    nt.links.new(mapn.outputs[0], tex.inputs["Vector"])
    bg.inputs["Strength"].default_value = strength
    nt.links.new(tex.outputs[0], bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w


def world_stars(sc, glow_path=None, glow_strength=0.6, star_strength=1.0, scale=1400, density=0.9, rotation_z=0.0):
    """Night sky: fine stars of different brightness and colour, plus an optional Milky Way glow image."""
    w = bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mapn = nt.nodes.new("ShaderNodeMapping")
    mapn.inputs["Rotation"].default_value = (0, 0, rotation_z)
    nt.links.new(coord.outputs["Generated"], mapn.inputs["Vector"])
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = scale
    nt.links.new(mapn.outputs[0], vor.inputs["Vector"])
    rnd = nt.nodes.new("ShaderNodeTexWhiteNoise")
    nt.links.new(vor.outputs["Position"], rnd.inputs["Vector"])
    # size of each star from its random value: most are faint points, a few are bright
    pw = nt.nodes.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = 9.0
    nt.links.new(rnd.outputs["Value"], pw.inputs[0])
    gate = nt.nodes.new("ShaderNodeMath")
    gate.operation = "GREATER_THAN"
    gate.inputs[1].default_value = 1 - density
    nt.links.new(rnd.outputs["Value"], gate.inputs[0])
    rad = nt.nodes.new("ShaderNodeMapRange")
    rad.inputs["From Min"].default_value = 0.0
    rad.inputs["From Max"].default_value = 1.0
    rad.inputs["To Min"].default_value = 0.035
    rad.inputs["To Max"].default_value = 0.16
    nt.links.new(pw.outputs[0], rad.inputs["Value"])
    core = nt.nodes.new("ShaderNodeMath")
    core.operation = "LESS_THAN"
    nt.links.new(vor.outputs["Distance"], core.inputs[0])
    nt.links.new(rad.outputs["Result"], core.inputs[1])
    b1 = nt.nodes.new("ShaderNodeMath")
    b1.operation = "MULTIPLY"
    nt.links.new(core.outputs[0], b1.inputs[0])
    nt.links.new(gate.outputs[0], b1.inputs[1])
    bright = nt.nodes.new("ShaderNodeMapRange")
    bright.inputs["To Min"].default_value = 0.15
    bright.inputs["To Max"].default_value = 14.0
    nt.links.new(pw.outputs[0], bright.inputs["Value"])
    b2 = nt.nodes.new("ShaderNodeMath")
    b2.operation = "MULTIPLY"
    nt.links.new(b1.outputs[0], b2.inputs[0])
    nt.links.new(bright.outputs["Result"], b2.inputs[1])
    temp = nt.nodes.new("ShaderNodeMapRange")
    temp.inputs["To Min"].default_value = 3200
    temp.inputs["To Max"].default_value = 11000
    rnd2 = nt.nodes.new("ShaderNodeTexWhiteNoise")
    rnd2.noise_dimensions = "4D"
    rnd2.inputs["W"].default_value = 3.7
    nt.links.new(vor.outputs["Position"], rnd2.inputs["Vector"])
    nt.links.new(rnd2.outputs["Value"], temp.inputs["Value"])
    bb = nt.nodes.new("ShaderNodeBlackbody")
    nt.links.new(temp.outputs["Result"], bb.inputs["Temperature"])
    starcol = nt.nodes.new("ShaderNodeMix")
    starcol.data_type = "RGBA"
    starcol.blend_type = "MULTIPLY"
    starcol.inputs["Factor"].default_value = 1.0
    nt.links.new(bb.outputs[0], starcol.inputs[6])
    nt.links.new(b2.outputs[0], starcol.inputs[7])
    sum_ = starcol.outputs[2]
    sscale = nt.nodes.new("ShaderNodeMix")
    sscale.data_type = "RGBA"
    sscale.blend_type = "MULTIPLY"
    sscale.inputs["Factor"].default_value = 1.0
    sscale.inputs[7].default_value = (star_strength, star_strength, star_strength, 1)
    nt.links.new(sum_, sscale.inputs[6])
    sum_ = sscale.outputs[2]
    if glow_path:
        tex = nt.nodes.new("ShaderNodeTexEnvironment")
        tex.image = bpy.data.images.load(glow_path)
        nt.links.new(mapn.outputs[0], tex.inputs["Vector"])
        add = nt.nodes.new("ShaderNodeMix")
        add.data_type = "RGBA"
        add.blend_type = "ADD"
        add.inputs["Factor"].default_value = glow_strength
        nt.links.new(sum_, add.inputs[6])
        nt.links.new(tex.outputs[0], add.inputs[7])
        sum_ = add.outputs[2]
    nt.links.new(sum_, bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w


def world_color(sc, color, strength=1.0):
    w = bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*color, 1)
    bg.inputs["Strength"].default_value = strength
    return w


def sun(elev_deg, rot_deg, strength=3.0, color=(1, 0.97, 0.92), angle_deg=0.6, name="Sun"):
    l = bpy.data.lights.new(name, "SUN")
    l.energy = strength
    l.color = color
    l.angle = math.radians(angle_deg)
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    # Blender sun points down -Z; tilt to the elevation and turn to the azimuth
    o.rotation_euler = Euler((math.radians(90 - elev_deg), 0, math.radians(rot_deg)), "XYZ")
    return o


def area(loc, size, energy, color=(1, 1, 1), target=None, shape="RECTANGLE", size_y=None, name="Area", portal=False):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.color = color
    l.shape = shape
    l.size = size
    if size_y is not None:
        l.size_y = size_y
    if portal:
        l.cycles.is_portal = True
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if target is not None:
        look_at(o, target)
    return o


def point(loc, energy, color=(1, 0.85, 0.65), radius=0.05, name="Point"):
    l = bpy.data.lights.new(name, "POINT")
    l.energy = energy
    l.color = color
    l.shadow_soft_size = radius
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    return o


def spot(loc, target, energy, color=(1, 0.9, 0.75), angle_deg=50, blend=0.4, radius=0.05, name="Spot"):
    l = bpy.data.lights.new(name, "SPOT")
    l.energy = energy
    l.color = color
    l.spot_size = math.radians(angle_deg)
    l.spot_blend = blend
    l.shadow_soft_size = radius
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    return o


# ---------------------------------------------------------------------------------------------- materials


def _bsdf(m):
    return m.node_tree.nodes["Principled BSDF"]


def pbr(name, color, rough=0.5, metal=0.0, spec=0.5, coat=0.0, sss=0.0, transmission=0.0, ior=1.45, emission=None, emission_strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = _bsdf(m)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Transmission Weight"].default_value = transmission
    b.inputs["IOR"].default_value = ior
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
    if emission is not None:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m


def glass(name, color=(1, 1, 1), rough=0.0, ior=1.45):
    return pbr(name, color, rough=rough, transmission=1.0, ior=ior, spec=0.5)


def window_glass(name, tint=(0.96, 0.98, 1.0), rough=0.0):
    """Architectural glass: reflects and refracts for the camera, but lets sunlight and bounced light straight
    through (Cycles would otherwise treat sun through glass as a caustic and drop it)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    g = nt.nodes.new("ShaderNodeBsdfGlass")
    g.inputs["Color"].default_value = (*tint, 1)
    g.inputs["Roughness"].default_value = rough
    g.inputs["IOR"].default_value = 1.45
    t = nt.nodes.new("ShaderNodeBsdfTransparent")
    t.inputs["Color"].default_value = (*tint, 1)
    lp = nt.nodes.new("ShaderNodeLightPath")
    mx = nt.nodes.new("ShaderNodeMath")
    mx.operation = "MAXIMUM"
    nt.links.new(lp.outputs["Is Shadow Ray"], mx.inputs[0])
    nt.links.new(lp.outputs["Is Diffuse Ray"], mx.inputs[1])
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mx.outputs[0], mix.inputs[0])
    nt.links.new(g.outputs[0], mix.inputs[1])
    nt.links.new(t.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


def _noise_color(m, a, b, scale=6.0, detail=6.0, contrast=(0.35, 0.65), coord="Object"):
    nt = m.node_tree
    bsdf = _bsdf(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    nt.links.new(tc.outputs[coord], n.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = contrast[0]
    ramp.color_ramp.elements[0].color = (*a, 1)
    ramp.color_ramp.elements[1].position = contrast[1]
    ramp.color_ramp.elements[1].color = (*b, 1)
    nt.links.new(n.outputs["Fac"], ramp.inputs[0])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    return n


def bump(m, strength=0.2, scale=40.0, distance=0.02, noise_type="noise"):
    nt = m.node_tree
    bsdf = _bsdf(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    if noise_type == "voronoi":
        t = nt.nodes.new("ShaderNodeTexVoronoi")
        t.inputs["Scale"].default_value = scale
        val = t.outputs["Distance"]
    else:
        t = nt.nodes.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = 8
        val = t.outputs["Fac"]
    nt.links.new(tc.outputs["Object"], t.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    bp.inputs["Distance"].default_value = distance
    nt.links.new(val, bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def mottled(name, a, b, rough=0.6, scale=6.0, bump_strength=0.15, bump_scale=30.0, metal=0.0, contrast=(0.3, 0.7)):
    m = pbr(name, a, rough=rough, metal=metal)
    _noise_color(m, a, b, scale=scale, contrast=contrast)
    if bump_strength:
        bump(m, bump_strength, bump_scale)
    return m


def wood(name, light=(0.55, 0.36, 0.2), dark=(0.3, 0.17, 0.08), rough=0.45, scale=3.0, coat=0.25, direction="X"):
    """Wood with grain rings (wave texture distorted by noise) and fine pores."""
    m = pbr(name, light, rough=rough, coat=coat)
    nt = m.node_tree
    bsdf = _bsdf(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1, 12, 1) if direction == "X" else (12, 1, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Y" if direction == "X" else "X"
    wave.inputs["Scale"].default_value = scale
    wave.inputs["Distortion"].default_value = 6
    wave.inputs["Detail"].default_value = 3
    wave.inputs["Detail Scale"].default_value = 1.5
    nt.links.new(mp.outputs[0], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].color = (*light, 1)
    nt.links.new(wave.outputs["Fac"], ramp.inputs[0])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.08
    nt.links.new(wave.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def planks(name, light=(0.62, 0.43, 0.26), dark=(0.36, 0.22, 0.12), plank_w=0.18, plank_l=1.6, rough=0.35):
    """Wooden floor boards: a brick texture lays out the boards, wave grain inside each."""
    m = pbr(name, light, rough=rough, coat=0.3)
    nt = m.node_tree
    bsdf = _bsdf(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Brick Width"].default_value = plank_l
    brick.inputs["Row Height"].default_value = plank_w
    brick.inputs["Mortar Size"].default_value = 0.002
    brick.offset = 0.37
    brick.inputs["Color1"].default_value = (*light, 1)
    brick.inputs["Color2"].default_value = (*[c * 0.82 for c in light], 1)
    brick.inputs["Mortar"].default_value = (*[c * 0.3 for c in dark], 1)
    nt.links.new(tc.outputs["Object"], brick.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 4
    wave.inputs["Distortion"].default_value = 8
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.4, 6, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs[0], wave.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 0.35
    nt.links.new(brick.outputs["Color"], mix.inputs[6])
    nt.links.new(wave.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.25
    nt.links.new(brick.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def image_mat(name, path, emission_strength=0.0, rough=0.4, alpha=False):
    m = pbr(name, (1, 1, 1), rough=rough)
    nt = m.node_tree
    bsdf = _bsdf(m)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if emission_strength:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha:
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    return m


def vertex_color_mat(name, attr="Col", rough=0.55, sheen=0.0, bump_strength=0.0):
    """Base colour from a per-face colour attribute, for many varied objects in one mesh (books, windows)."""
    m = pbr(name, (1, 1, 1), rough=rough)
    nt = m.node_tree
    bsdf = _bsdf(m)
    a = nt.nodes.new("ShaderNodeAttribute")
    a.attribute_name = attr
    nt.links.new(a.outputs["Color"], bsdf.inputs["Base Color"])
    if sheen:
        bsdf.inputs["Sheen Weight"].default_value = sheen
    if bump_strength:
        bump(m, bump_strength, 120)
    return m


# ---------------------------------------------------------------------------------------------- objects


def link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o)
    return o


def mesh_obj(name, mesh, mat=None):
    o = bpy.data.objects.new(name, mesh)
    link(o)
    if mat is not None:
        o.data.materials.append(mat)
    return o


def box(name, size, loc, mat=None, bevel=0.0, rot=(0, 0, 0), segments=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = mesh_obj(name, me, mat)
    o.location = loc
    o.rotation_euler = rot
    if bevel > 0:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
    return o


def cyl(name, r, depth, loc, mat=None, verts=40, rot=(0, 0, 0), r2=None, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = mesh_obj(name, me, mat)
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    return o


def sphere(name, r, loc, mat=None, seg=48, rings=24, smooth=True):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r, calc_uvs=True)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    o = mesh_obj(name, me, mat)
    o.location = loc
    return o


def ico(name, r, loc, mat=None, sub=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = mesh_obj(name, me, mat)
    o.location = loc
    return o


def plane(name, sx, sy, loc, mat=None, rot=(0, 0, 0), subdiv=0):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_grid(bm, x_segments=max(1, subdiv), y_segments=max(1, subdiv), size=0.5, calc_uvs=True)
    bmesh.ops.scale(bm, vec=Vector((sx, sy, 1)), verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = mesh_obj(name, me, mat)
    o.location = loc
    o.rotation_euler = rot
    return o


def torus(name, R, r, loc, mat=None, rot=(0, 0, 0), major=64, minor=16):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=major, minor_segments=minor, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    for p in o.data.polygons:
        p.use_smooth = True
    if mat is not None:
        o.data.materials.append(mat)
    return o


def displace(o, strength=0.3, scale=1.5, subdiv=3, tex_type="CLOUDS", detail=4):
    if subdiv:
        s = o.modifiers.new("subd", "SUBSURF")
        s.levels = subdiv
        s.render_levels = subdiv
    t = bpy.data.textures.new(o.name + "_tex", tex_type)
    if hasattr(t, "noise_scale"):
        t.noise_scale = scale
    if hasattr(t, "noise_depth"):
        t.noise_depth = detail
    d = o.modifiers.new("disp", "DISPLACE")
    d.texture = t
    d.strength = strength
    d.texture_coords = "GLOBAL"
    return o


def smooth(o, levels=2):
    s = o.modifiers.new("subd", "SUBSURF")
    s.levels = levels
    s.render_levels = levels
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def text(name, body, loc, size, mat, rot=(math.radians(90), 0, 0), align="LEFT", extrude=0.0, font=None):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.extrude = extrude
    if font:
        cu.font = bpy.data.fonts.load(font)
    o = bpy.data.objects.new(name, cu)
    link(o)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(mat)
    return o


def boxes_mesh(name, items, mat, attr="Col", bevel=0.0):
    """Many boxes in one mesh, each with its own colour: items = [(size, loc, rot_z, color), ...]."""
    bm = bmesh.new()
    col_layer = bm.loops.layers.color.new(attr)
    for size, loc, rz, color in items:
        geom = bmesh.ops.create_cube(bm, size=1.0)
        vs = geom["verts"]
        bmesh.ops.scale(bm, vec=Vector(size), verts=vs)
        bmesh.ops.rotate(bm, verts=vs, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(rz, 3, "Z"))
        bmesh.ops.translate(bm, vec=Vector(loc), verts=vs)
        faces = {f for v in vs for f in v.link_faces}
        for f in faces:
            for lp in f.loops:
                lp[col_layer] = (*color, 1)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = mesh_obj(name, me, mat)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        mod.limit_method = "ANGLE"
    return o


def import_glb(path, loc=(0, 0, 0), scale=1.0, rot=(0, 0, 0)):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in new if o.parent is None]
    holder = bpy.data.objects.new(os.path.basename(path) + "_root", None)
    link(holder)
    for r in roots:
        r.parent = holder
    holder.location = loc
    holder.scale = (scale, scale, scale)
    holder.rotation_euler = rot
    return holder, new


# ---------------------------------------------------------------------------------------------- camera and output


def look_at(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=35.0, dof=None, fstop=5.6, sensor=36.0, shift_y=0.0, shift_x=0.0):
    cd = bpy.data.cameras.new("Camera")
    cd.lens = lens
    cd.sensor_width = sensor
    cd.shift_y = shift_y
    cd.shift_x = shift_x
    cd.clip_start = 0.05
    cd.clip_end = 50000
    o = bpy.data.objects.new("Camera", cd)
    link(o)
    o.location = loc
    look_at(o, target)
    if dof:
        cd.dof.use_dof = True
        cd.dof.focus_distance = dof
        cd.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o
    return o


def compositor(sc, glare=None, mist=None, vignette=0.0, glare_threshold=1.0, glare_size=8, glare_mix=-0.6):
    """Optional glare (bloom or streaks), mist (depth haze) and a soft lens vignette."""
    sc.use_nodes = True
    nt = sc.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers")
    comp = nt.nodes.new("CompositorNodeComposite")
    last = rl.outputs["Image"]
    if mist:
        sc.view_layers[0].use_pass_mist = True
        sc.world.mist_settings.start = mist["start"]
        sc.world.mist_settings.depth = mist["depth"]
        sc.world.mist_settings.falloff = "QUADRATIC"
        mix = nt.nodes.new("CompositorNodeMixRGB")
        mix.blend_type = "MIX"
        col = nt.nodes.new("CompositorNodeRGB")
        col.outputs[0].default_value = (*mist["color"], 1)
        mul = nt.nodes.new("CompositorNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = mist.get("amount", 0.6)
        nt.links.new(rl.outputs["Mist"], mul.inputs[0])
        nt.links.new(mul.outputs[0], mix.inputs[0])
        nt.links.new(last, mix.inputs[1])
        nt.links.new(col.outputs[0], mix.inputs[2])
        last = mix.outputs[0]
    if glare:
        g = nt.nodes.new("CompositorNodeGlare")
        g.glare_type = glare
        g.quality = "HIGH"
        g.threshold = glare_threshold
        g.size = glare_size
        g.mix = glare_mix
        if glare == "STREAKS":
            g.streaks = 6
            g.angle_offset = math.radians(15)
        nt.links.new(last, g.inputs["Image"])
        last = g.outputs["Image"]
    if vignette > 0:
        lens = nt.nodes.new("CompositorNodeEllipseMask")
        lens.width = 1.05
        lens.height = 0.95
        blur = nt.nodes.new("CompositorNodeBlur")
        blur.size_x = 400
        blur.size_y = 400
        blur.use_relative = False
        nt.links.new(lens.outputs["Mask"], blur.inputs["Image"])
        mix = nt.nodes.new("CompositorNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mr = nt.nodes.new("CompositorNodeMapRange")
        mr.inputs["To Min"].default_value = 1 - vignette
        mr.inputs["To Max"].default_value = 1.0
        nt.links.new(blur.outputs["Image"], mr.inputs["Value"])
        nt.links.new(last, mix.inputs[1])
        nt.links.new(mr.outputs["Value"], mix.inputs[2])
        mix.inputs[0].default_value = 1.0
        last = mix.outputs[0]
    nt.links.new(last, comp.inputs["Image"])


def render(sc, out_dir, name):
    import time

    sc.render.filepath = os.path.join(out_dir, name + ".png")
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"RENDERED {name} in {time.time() - t:.0f}s -> {sc.render.filepath}", flush=True)

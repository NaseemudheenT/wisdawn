"""
Space: Earth's horizon seen from low orbit at sunrise, the thin blue atmosphere, city lights on the night side,
the International Space Station passing in front, the Moon, and the real star field.

Sources (NASA, public domain): Blue Marble and Earth at Night maps, Tycho star map, Moon photo, ISS model.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
import bmesh
from common import *  # noqa: F401,F403
from mathutils import Vector

a = args(["orbit"])
sc = reset()
setup(sc, a.w, a.h, a.samples, exposure=-0.2, look="AgX - High Contrast", clamp=20)

R = 100.0
H = 30.0
# Camera high above the Indian Ocean, looking out at the curve of the Earth
cam_pos = Vector((0, 0, R + H))
_yaw = Vector((0.52, 0.85, 0)).normalized()
_pitch = math.radians(-36)
fwd = Vector((_yaw.x * math.cos(_pitch), _yaw.y * math.cos(_pitch), math.sin(_pitch))).normalized()
right = fwd.cross(Vector((0, 0, 1))).normalized()
up = right.cross(fwd).normalized()
target = cam_pos + fwd * 50
# Where the view meets the ground: that spot gets bright daylight; dusk falls towards the right
_down = Vector((_yaw.x * math.cos(math.radians(-50)), _yaw.y * math.cos(math.radians(-50)), math.sin(math.radians(-50)))).normalized()
_b = cam_pos.dot(_down)
_t = -_b - math.sqrt(_b * _b - (cam_pos.length_squared - R * R))
N_HIT = (cam_pos + _down * _t).normalized()
SUN_DIR = (0.75 * N_HIT - 0.55 * right - 0.15 * fwd).normalized()


def geo(lat, lon):
    """Point on the textured sphere for a latitude and longitude (equirectangular map on a UV sphere)."""
    th = math.radians(lon + 180)
    ph = math.radians(lat)
    return Vector((math.cos(ph) * math.cos(th), math.cos(ph) * math.sin(th), math.sin(ph)))

# ---- stars: fine stars of every colour, with the Milky Way glow from NASA's Tycho star map
world_color(sc, (0.0, 0.0, 0.0), 0.0)
sc.render.film_transparent = True  # the star field is laid in afterwards (stars.py) so every star stays a crisp point

# ---- the Sun
s = bpy.data.lights.new("Sun", "SUN")
s.energy = 5.0
s.color = (1.0, 0.96, 0.9)
s.angle = math.radians(0.53)
so = bpy.data.objects.new("Sun", s)
link(so)
so.rotation_euler = (-SUN_DIR).to_track_quat("-Z", "Y").to_euler()


def earth_sphere(name, r, seg=256, rings=128):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")  # the layer must exist before the sphere is made, or no UVs are written
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r, calc_uvs=True)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    link(o)
    return o


def sun_facing(nt, lo=-0.12, hi=0.18):
    """0 on the night side, 1 on the day side, smooth across the terminator."""
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = SUN_DIR
    nt.links.new(geo.outputs["Normal"], dot.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.interpolation_type = "SMOOTHSTEP"
    mr.inputs["From Min"].default_value = lo
    mr.inputs["From Max"].default_value = hi
    nt.links.new(dot.outputs["Value"], mr.inputs["Value"])
    return mr.outputs["Result"]


# ---- Earth: Blue Marble colour, shiny oceans, city lights on the night side
earth = earth_sphere("Earth", R)
m = bpy.data.materials.new("Earth")
m.use_nodes = True
nt = m.node_tree
bsdf = nt.nodes["Principled BSDF"]
day = nt.nodes.new("ShaderNodeTexImage")
day.image = bpy.data.images.load(os.path.join(SRC, "nasa-blue-marble.jpg"))
night = nt.nodes.new("ShaderNodeTexImage")
night.image = bpy.data.images.load(os.path.join(SRC, "nasa-earth-night.jpg"))
water = nt.nodes.new("ShaderNodeTexImage")
water.image = bpy.data.images.load(os.path.join(SRC, "nasa-earth-water.png"))
water.image.colorspace_settings.name = "Non-Color"
hsv = nt.nodes.new("ShaderNodeHueSaturation")
hsv.inputs["Saturation"].default_value = 1.15
hsv.inputs["Value"].default_value = 1.05
nt.links.new(day.outputs["Color"], hsv.inputs["Color"])
detail = nt.nodes.new("ShaderNodeTexNoise")
detail.inputs["Scale"].default_value = 4.0
detail.inputs["Detail"].default_value = 12
dmr = nt.nodes.new("ShaderNodeMapRange")
dmr.inputs["To Min"].default_value = 0.86
dmr.inputs["To Max"].default_value = 1.12
nt.links.new(detail.outputs["Fac"], dmr.inputs["Value"])
dmul = nt.nodes.new("ShaderNodeMix")
dmul.data_type = "RGBA"
dmul.blend_type = "MULTIPLY"
dmul.inputs["Factor"].default_value = 1.0
nt.links.new(hsv.outputs["Color"], dmul.inputs[6])
nt.links.new(dmr.outputs["Result"], dmul.inputs[7])
nt.links.new(dmul.outputs[2], bsdf.inputs["Base Color"])
rough = nt.nodes.new("ShaderNodeMapRange")
rough.inputs["To Min"].default_value = 0.88
rough.inputs["To Max"].default_value = 0.32
nt.links.new(water.outputs["Color"], rough.inputs["Value"])
nt.links.new(rough.outputs["Result"], bsdf.inputs["Roughness"])
# city lights: the warm, bright pixels of the night map, only where the Sun has set
lights_only = nt.nodes.new("ShaderNodeValToRGB")
lights_only.color_ramp.elements[0].position = 0.32
lights_only.color_ramp.elements[0].color = (0, 0, 0, 1)
lights_only.color_ramp.elements[1].position = 0.8
lights_only.color_ramp.elements[1].color = (1.0, 0.72, 0.38, 1)
sep = nt.nodes.new("ShaderNodeSeparateColor")
nt.links.new(night.outputs["Color"], sep.inputs[0])
nt.links.new(sep.outputs["Red"], lights_only.inputs[0])
inv = nt.nodes.new("ShaderNodeMath")
inv.operation = "SUBTRACT"
inv.inputs[0].default_value = 1.0
nt.links.new(sun_facing(nt), inv.inputs[1])
em = nt.nodes.new("ShaderNodeMix")
em.data_type = "RGBA"
em.blend_type = "MULTIPLY"
nt.links.new(inv.outputs[0], em.inputs["Factor"])
em.inputs[6].default_value = (0, 0, 0, 1)
nt.links.new(lights_only.outputs["Color"], em.inputs[7])
em.blend_type = "MIX"
nt.links.new(em.outputs[2], bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = 3.0
earth.data.materials.append(m)
# turn Earth so the Indian Ocean, Arabia and India face the camera at sunrise
# turn the globe so the Arabian Sea and India sit under the view, north towards the top of the frame
q = geo(16, 66).rotation_difference(N_HIT)
north = q @ Vector((0, 0, 1))
twist = (north - N_HIT * north.dot(N_HIT)).normalized().rotation_difference((up - N_HIT * up.dot(N_HIT)).normalized())
earth.rotation_mode = "QUATERNION"
earth.rotation_quaternion = twist @ q

# ---- clouds: swirling weather systems, casting soft shadows on the ground below
clouds = earth_sphere("Clouds", R * 1.006, seg=192, rings=96)
cm = bpy.data.materials.new("Clouds")
cm.use_nodes = True
nt = cm.node_tree
nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial")
tc = nt.nodes.new("ShaderNodeTexCoord")
warp = nt.nodes.new("ShaderNodeTexNoise")
warp.inputs["Scale"].default_value = 0.022
warp.inputs["Detail"].default_value = 3
mixv = nt.nodes.new("ShaderNodeMix")
mixv.data_type = "VECTOR"
mixv.inputs["Factor"].default_value = 0.55
nt.links.new(tc.outputs["Object"], mixv.inputs[4])
nt.links.new(warp.outputs["Color"], mixv.inputs[5])
nt.links.new(tc.outputs["Object"], warp.inputs["Vector"])
n = nt.nodes.new("ShaderNodeTexNoise")
n.inputs["Scale"].default_value = 0.085
n.inputs["Detail"].default_value = 6
nt.links.new(mixv.outputs[1], n.inputs["Vector"])
fine = nt.nodes.new("ShaderNodeTexNoise")
fine.inputs["Scale"].default_value = 0.9
fine.inputs["Detail"].default_value = 15
fine.inputs["Roughness"].default_value = 0.7
nt.links.new(mixv.outputs[1], fine.inputs["Vector"])
comb = nt.nodes.new("ShaderNodeMath")
comb.operation = "MULTIPLY_ADD"
comb.inputs[1].default_value = 0.6
nt.links.new(fine.outputs["Fac"], comb.inputs[0])
nt.links.new(n.outputs["Fac"], comb.inputs[2])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.8
ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
ramp.color_ramp.elements[1].position = 0.9
ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
nt.links.new(comb.outputs[0], ramp.inputs[0])
white = nt.nodes.new("ShaderNodeBsdfPrincipled")
white.inputs["Base Color"].default_value = (0.97, 0.97, 1.0, 1)
white.inputs["Roughness"].default_value = 1.0
white.inputs["Subsurface Weight"].default_value = 0.0
transp = nt.nodes.new("ShaderNodeBsdfTransparent")
mixs = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(ramp.outputs["Color"], mixs.inputs[0])
nt.links.new(transp.outputs[0], mixs.inputs[1])
nt.links.new(white.outputs[0], mixs.inputs[2])
nt.links.new(mixs.outputs[0], out.inputs[0])
clouds.data.materials.append(cm)
clouds.rotation_mode = 'QUATERNION'
clouds.rotation_quaternion = earth.rotation_quaternion

# ---- atmosphere: real light scattering in a thin shell that thins out with height (blue limb, hazy horizon)
atm = earth_sphere("Atmosphere", R * 1.02, seg=192, rings=96)
am = bpy.data.materials.new("Atmosphere")
am.use_nodes = True
nt = am.node_tree
nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial")
geo = nt.nodes.new("ShaderNodeNewGeometry")
ln = nt.nodes.new("ShaderNodeVectorMath")
ln.operation = "LENGTH"
nt.links.new(geo.outputs["Position"], ln.inputs[0])
h = nt.nodes.new("ShaderNodeMath")
h.operation = "SUBTRACT"
h.inputs[1].default_value = R
nt.links.new(ln.outputs["Value"], h.inputs[0])
sh = nt.nodes.new("ShaderNodeMath")
sh.operation = "MULTIPLY"
sh.inputs[1].default_value = -1.0 / 0.42
nt.links.new(h.outputs[0], sh.inputs[0])
ex = nt.nodes.new("ShaderNodeMath")
ex.operation = "EXPONENT"
nt.links.new(sh.outputs[0], ex.inputs[0])
dens = nt.nodes.new("ShaderNodeMath")
dens.operation = "MULTIPLY"
dens.inputs[1].default_value = 0.14
nt.links.new(ex.outputs[0], dens.inputs[0])
vol = nt.nodes.new("ShaderNodeVolumePrincipled")
vol.inputs["Color"].default_value = (0.22, 0.48, 1.0, 1)
vol.inputs["Absorption Color"].default_value = (0.0, 0.0, 0.0, 1)
vol.inputs["Anisotropy"].default_value = 0.35
nt.links.new(dens.outputs[0], vol.inputs["Density"])
nt.links.new(vol.outputs[0], out.inputs["Volume"])
atm.data.materials.append(am)
atm.visible_shadow = False
sc.cycles.volume_step_rate = 1.5

# ---- camera
cam = camera(tuple(cam_pos), tuple(target), lens=30)

# ---- the International Space Station passing in front (NASA model)
iss, parts = import_glb(os.path.join(SRC, "nasa-iss.glb"))
bpy.context.view_layer.update()
mn = Vector((1e9, 1e9, 1e9))
mx = Vector((-1e9, -1e9, -1e9))
for o in parts:
    if o.type == "MESH":
        for v in o.bound_box:
            p = o.matrix_world @ Vector(v)
            mn = Vector(map(min, mn, p))
            mx = Vector(map(max, mx, p))
span = max(mx - mn)
iss.scale = (2.4 / span,) * 3
iss.location = cam_pos + fwd * 7.5 + right * 2.35 + up * 1.15
iss.rotation_euler = (math.radians(14), math.radians(-18), math.radians(52))

# ---- the Moon, high in the black sky (NASA photograph of the full Moon)
moon_img = bpy.data.images.load(os.path.join(SRC, "nasa-moon.jpg"))
mm = bpy.data.materials.new("Moon")
mm.use_nodes = True
nt = mm.node_tree
nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial")
mt = nt.nodes.new("ShaderNodeTexImage")
mt.image = moon_img
emm = nt.nodes.new("ShaderNodeEmission")
emm.inputs["Strength"].default_value = 1.6
nt.links.new(mt.outputs["Color"], emm.inputs["Color"])
lum = nt.nodes.new("ShaderNodeRGBToBW")
nt.links.new(mt.outputs["Color"], lum.inputs[0])
cr = nt.nodes.new("ShaderNodeMapRange")
cr.inputs["From Min"].default_value = 0.02
cr.inputs["From Max"].default_value = 0.08
nt.links.new(lum.outputs[0], cr.inputs["Value"])
trm = nt.nodes.new("ShaderNodeBsdfTransparent")
mix = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(cr.outputs["Result"], mix.inputs[0])
nt.links.new(trm.outputs[0], mix.inputs[1])
nt.links.new(emm.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], out.inputs[0])
bpy.context.view_layer.update()
d = 900.0
moon_pos = cam.matrix_world @ Vector((d * 0.6 * (2 * 0.2 - 1), d * 0.3375 * (2 * 0.8 - 1), -d))
moon = plane("Moon", 44, 44, tuple(moon_pos), mm)
look_at(moon, tuple(cam_pos))
moon.rotation_euler.rotate_axis("X", math.radians(180))
moon.visible_shadow = False

compositor(sc, glare="FOG_GLOW", glare_threshold=1.5, glare_size=8, glare_mix=-0.7, vignette=0.12)
sc.render.image_settings.color_mode = "RGBA"
name = "space-orbit" if not a.preview else "space-orbit-preview"
render(sc, a.out, name)
from stars import composite_stars  # noqa: E402

composite_stars(os.path.join(a.out, name + ".png"), os.path.join(SRC, "nasa-tycho-star-map.jpg"), count=int(2200 * (a.w / 2400) ** 2), glow=0.9, seed=11, galaxy=0.6)

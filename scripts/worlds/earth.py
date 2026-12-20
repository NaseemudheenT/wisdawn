"""
Earth and climate: the whole planet from deep space. NASA's Blue Marble surface with shining oceans, swirling
weather systems (a cyclone among them), the thin blue atmosphere scattering sunlight at the edge, and city lights
coming on along the line between day and night.

Sources (NASA, public domain): Blue Marble, Earth at Night, ocean mask.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: I001
import bmesh
from common import *  # noqa: F401,F403
from mathutils import Quaternion, Vector

a = args(["globe"])
sc = reset(seed=3)
setup(sc, a.w, a.h, a.samples, exposure=-0.1, look="AgX - High Contrast", clamp=20)
world_color(sc, (0, 0, 0), 0.0)
sc.render.film_transparent = True

R = 100.0
cam_pos = Vector((0, -650, 45))
# the globe sits right of centre so the page has open sky on the left
target = Vector((-78, 0, 10))
cam = camera(tuple(cam_pos), tuple(target), lens=50)
bpy.context.view_layer.update()
fwd = (target - cam_pos).normalized()
right = fwd.cross(Vector((0, 0, 1))).normalized()
up = right.cross(fwd).normalized()
SUN_DIR = (-0.22 * fwd - 0.95 * right + 0.22 * up).normalized()  # sunlight from the left: dusk crosses Arabia and city lights show on the night side

s = bpy.data.lights.new("Sun", "SUN")
s.energy = 5.0
s.color = (1.0, 0.97, 0.92)
s.angle = math.radians(0.53)
so = bpy.data.objects.new("Sun", s)
link(so)
so.rotation_euler = (-SUN_DIR).to_track_quat("-Z", "Y").to_euler()


def uvsphere(name, r, seg=256, rings=128):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r, calc_uvs=True)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    link(o)
    return o


def sun_facing(nt, lo=-0.1, hi=0.15):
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


earth = uvsphere("Earth", R)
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
hsv.inputs["Saturation"].default_value = 1.12
nt.links.new(day.outputs["Color"], hsv.inputs["Color"])
nt.links.new(hsv.outputs["Color"], bsdf.inputs["Base Color"])
rough = nt.nodes.new("ShaderNodeMapRange")
rough.inputs["To Min"].default_value = 0.9
rough.inputs["To Max"].default_value = 0.35
nt.links.new(water.outputs["Color"], rough.inputs["Value"])
nt.links.new(rough.outputs["Result"], bsdf.inputs["Roughness"])
lights = nt.nodes.new("ShaderNodeValToRGB")
lights.color_ramp.elements[0].position = 0.3
lights.color_ramp.elements[0].color = (0, 0, 0, 1)
lights.color_ramp.elements[1].position = 0.8
lights.color_ramp.elements[1].color = (1.0, 0.7, 0.36, 1)
sep = nt.nodes.new("ShaderNodeSeparateColor")
nt.links.new(night.outputs["Color"], sep.inputs[0])
nt.links.new(sep.outputs["Red"], lights.inputs[0])
inv = nt.nodes.new("ShaderNodeMath")
inv.operation = "SUBTRACT"
inv.inputs[0].default_value = 1.0
nt.links.new(sun_facing(nt), inv.inputs[1])
mixl = nt.nodes.new("ShaderNodeMix")
mixl.data_type = "RGBA"
mixl.inputs[6].default_value = (0, 0, 0, 1)
nt.links.new(inv.outputs[0], mixl.inputs["Factor"])
nt.links.new(lights.outputs["Color"], mixl.inputs[7])
nt.links.new(mixl.outputs[2], bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = 2.5
earth.data.materials.append(m)
# Africa and Europe face us; the Americas turn into night on the left edge... the terminator falls on the right
earth.rotation_mode = "QUATERNION"
earth.rotation_quaternion = Quaternion((0, 0, 1), math.radians(-95)) @ Quaternion((1, 0, 0), math.radians(-12))

# weather: cloud bands and swirling systems, a cyclone among them
clouds = uvsphere("Clouds", R * 1.008, seg=192, rings=96)
cm = bpy.data.materials.new("Clouds")
cm.use_nodes = True
nt = cm.node_tree
nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial")
tc = nt.nodes.new("ShaderNodeTexCoord")
# a swirl: rotate coordinates around one axis by an angle that falls off with distance from the eye
geo = nt.nodes.new("ShaderNodeNewGeometry")
warp = nt.nodes.new("ShaderNodeTexNoise")
warp.inputs["Scale"].default_value = 0.018
warp.inputs["Detail"].default_value = 3
nt.links.new(tc.outputs["Object"], warp.inputs["Vector"])
mixv = nt.nodes.new("ShaderNodeMix")
mixv.data_type = "VECTOR"
mixv.inputs["Factor"].default_value = 0.5
nt.links.new(tc.outputs["Object"], mixv.inputs[4])
nt.links.new(warp.outputs["Color"], mixv.inputs[5])
big = nt.nodes.new("ShaderNodeTexNoise")
big.inputs["Scale"].default_value = 0.045
big.inputs["Detail"].default_value = 6
nt.links.new(mixv.outputs[1], big.inputs["Vector"])
fine = nt.nodes.new("ShaderNodeTexNoise")
fine.inputs["Scale"].default_value = 0.5
fine.inputs["Detail"].default_value = 15
fine.inputs["Roughness"].default_value = 0.68
nt.links.new(mixv.outputs[1], fine.inputs["Vector"])
comb = nt.nodes.new("ShaderNodeMath")
comb.operation = "MULTIPLY_ADD"
comb.inputs[1].default_value = 0.55
nt.links.new(fine.outputs["Fac"], comb.inputs[0])
nt.links.new(big.outputs["Fac"], comb.inputs[2])
# bands: fewer clouds in the subtropics, more at the equator and mid-latitudes, like the real Earth
sepz = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(tc.outputs["Object"], sepz.inputs[0])
lat = nt.nodes.new("ShaderNodeMath")
lat.operation = "DIVIDE"
lat.inputs[1].default_value = R
nt.links.new(sepz.outputs["Z"], lat.inputs[0])
band = nt.nodes.new("ShaderNodeFloatCurve")
cv = band.mapping.curves[0]
cv.points[0].location = (0.0, 0.5)
cv.points[1].location = (1.0, 0.5)
absl = nt.nodes.new("ShaderNodeMath")
absl.operation = "ABSOLUTE"
nt.links.new(lat.outputs[0], absl.inputs[0])
for x, y in ((0.0, 0.62), (0.2, 0.48), (0.42, 0.4), (0.65, 0.6), (0.9, 0.55)):
    cv.points.new(x, y)
band.mapping.update()
nt.links.new(absl.outputs[0], band.inputs["Value"])
addb = nt.nodes.new("ShaderNodeMath")
addb.operation = "ADD"
nt.links.new(comb.outputs[0], addb.inputs[0])
nt.links.new(band.outputs["Value"], addb.inputs[1])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 1.32
ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
ramp.color_ramp.elements[1].position = 1.46
ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
mr = nt.nodes.new("ShaderNodeMapRange")
mr.inputs["From Min"].default_value = 0.0
mr.inputs["From Max"].default_value = 2.0
nt.links.new(addb.outputs[0], mr.inputs["Value"])
nt.links.new(mr.outputs["Result"], ramp.inputs[0])
ramp.color_ramp.elements[0].position = 0.66
ramp.color_ramp.elements[1].position = 0.74
white = nt.nodes.new("ShaderNodeBsdfPrincipled")
white.inputs["Base Color"].default_value = (0.97, 0.97, 1.0, 1)
white.inputs["Roughness"].default_value = 1.0
transp = nt.nodes.new("ShaderNodeBsdfTransparent")
mixs = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(ramp.outputs["Color"], mixs.inputs[0])
nt.links.new(transp.outputs[0], mixs.inputs[1])
nt.links.new(white.outputs[0], mixs.inputs[2])
nt.links.new(mixs.outputs[0], out.inputs[0])
clouds.data.materials.append(cm)
clouds.rotation_mode = "QUATERNION"
clouds.rotation_quaternion = earth.rotation_quaternion

# atmosphere: scattering in a shell that thins with height
atm = uvsphere("Atmosphere", R * 1.025, seg=192, rings=96)
am = bpy.data.materials.new("Atmosphere")
am.use_nodes = True
nt = am.node_tree
nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial")
g2 = nt.nodes.new("ShaderNodeNewGeometry")
ln = nt.nodes.new("ShaderNodeVectorMath")
ln.operation = "LENGTH"
nt.links.new(g2.outputs["Position"], ln.inputs[0])
h = nt.nodes.new("ShaderNodeMath")
h.operation = "SUBTRACT"
h.inputs[1].default_value = R
nt.links.new(ln.outputs["Value"], h.inputs[0])
shh = nt.nodes.new("ShaderNodeMath")
shh.operation = "MULTIPLY"
shh.inputs[1].default_value = -1.0 / 0.6
nt.links.new(h.outputs[0], shh.inputs[0])
ex = nt.nodes.new("ShaderNodeMath")
ex.operation = "EXPONENT"
nt.links.new(shh.outputs[0], ex.inputs[0])
dens = nt.nodes.new("ShaderNodeMath")
dens.operation = "MULTIPLY"
dens.inputs[1].default_value = 0.12
nt.links.new(ex.outputs[0], dens.inputs[0])
vol = nt.nodes.new("ShaderNodeVolumePrincipled")
vol.inputs["Color"].default_value = (0.22, 0.48, 1.0, 1)
vol.inputs["Anisotropy"].default_value = 0.3
nt.links.new(dens.outputs[0], vol.inputs["Density"])
nt.links.new(vol.outputs[0], out.inputs["Volume"])
atm.data.materials.append(am)
atm.visible_shadow = False
sc.cycles.volume_step_rate = 1.5

sc.render.image_settings.color_mode = "RGBA"
compositor(sc, glare="FOG_GLOW", glare_threshold=1.6, glare_size=8, glare_mix=-0.8, vignette=0.1)
name = "earth-globe" if not a.preview else "earth-globe-preview"
render(sc, a.out, name)
from stars import composite_stars  # noqa: E402

composite_stars(os.path.join(a.out, name + ".png"), os.path.join(SRC, "nasa-tycho-star-map.jpg"), count=int(1500 * (a.w / 2048) ** 2), glow=0.55, seed=23)

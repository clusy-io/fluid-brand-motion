"""blender -b --python make_yosemite.py -- ELEVATION.bip OUT.blend [SUN_ELEVATION] [SUN_ROTATION] [STEP] : Yosemite Valley.

The ground is real: the U.S. Geological Survey's 3D Elevation Program (public domain), longitude -119.72 to -119.50,
latitude 37.675 to 37.785, 1800 x 900 heights as 32-bit floats (fetch.sh gets the file). Everything else is made
here: granite, forest and a dusting of snow by height and slope, firs on the valley floor, a sea of fog in the valley,
haze, the sky with a low sun, and a 144-frame flight up the valley from Tunnel View toward Half Dome (24 pictures a
second). One unit is 100 metres; heights are true to scale. Cycles, 1920x1080."""
import math
import random
import sys

import bpy
import numpy as np
from mathutils import Vector, noise

args = sys.argv[sys.argv.index("--") + 1:]
DATA, OUT = args[0], args[1]
SUN_EL = math.radians(float(args[2]) if len(args) > 2 else 9.0)
SUN_ROT = math.radians(float(args[3]) if len(args) > 3 else 70.0)
STEP = int(args[4]) if len(args) > 4 else 1
FRAMES = 144
W, H = 1800, 900
LON0, LON1, LAT0, LAT1 = -119.72, -119.50, 37.675, 37.785
KM_X = (LON1 - LON0) * 111.32 * math.cos(math.radians((LAT0 + LAT1) / 2))     # 19.4 km
KM_Y = (LAT1 - LAT0) * 110.95                                                # 12.2 km
SX, SY = KM_X * 10, KM_Y * 10                                               # in units of 100 m
FLOOR = 1200.0
random.seed(3)

raw = np.fromfile(DATA, dtype="<f4")[: W * H].reshape(H, W)[::-1]            # row 0 is the north edge: south first
raw = np.nan_to_num(raw, nan=float(np.nanmin(raw)))
grid = raw[::STEP, ::STEP]
h, w = grid.shape
z = (grid - FLOOR) / 100.0


def xy(lon, lat):
    return ((lon - LON0) / (LON1 - LON0) - 0.5) * SX, ((lat - LAT0) / (LAT1 - LAT0) - 0.5) * SY


def ground(x, y):
    i = min(w - 1, max(0, int(round((x / SX + 0.5) * (w - 1)))))
    j = min(h - 1, max(0, int(round((y / SY + 0.5) * (h - 1)))))
    return float(z[j, i])


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
xs = np.linspace(-SX / 2, SX / 2, w, dtype=np.float32)
ys = np.linspace(-SY / 2, SY / 2, h, dtype=np.float32)
gx, gy = np.meshgrid(xs, ys)
co = np.stack([gx, gy, z.astype(np.float32)], axis=-1).reshape(-1, 3)
idx = np.arange(h * w, dtype=np.int32).reshape(h, w)
quads = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], axis=-1).reshape(-1, 4)
mesh = bpy.data.meshes.new("valley")
mesh.vertices.add(len(co)); mesh.vertices.foreach_set("co", co.ravel())
mesh.loops.add(quads.size); mesh.loops.foreach_set("vertex_index", quads.ravel())
mesh.polygons.add(len(quads))
mesh.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
mesh.polygons.foreach_set("loop_total", np.full(len(quads), 4, dtype=np.int32))
mesh.polygons.foreach_set("use_smooth", np.ones(len(quads), dtype=bool))
mesh.update(); mesh.validate()
terrain = bpy.data.objects.new("valley", mesh)
scene.collection.objects.link(terrain)
print(f"SCENE ground {w}x{h}, {SX:.1f} x {SY:.1f} units, heights {z.min():.1f} to {z.max():.1f}")


def nodes_of(material):
    try:
        material.use_nodes = True
    except Exception:
        pass
    tree = material.node_tree
    out = next((x for x in tree.nodes if x.type == "OUTPUT_MATERIAL"), None) or tree.nodes.new("ShaderNodeOutputMaterial")
    bsdf = next((x for x in tree.nodes if x.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        bsdf = tree.nodes.new("ShaderNodeBsdfPrincipled")
        tree.links.new(bsdf.outputs[0], out.inputs[0])
    return tree, bsdf, out


def put(node, names, value):
    for name in names:
        if name in node.inputs:
            node.inputs[name].default_value = value
            return True
    return False


def ramp(tree, stops):
    r = tree.nodes.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], (*stops[0][1], 1)
    els[1].position, els[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = els.new(pos)
        e.color = (*col, 1)
    return r


def span(tree, source, lo, hi):
    m = tree.nodes.new("ShaderNodeMapRange")
    tree.links.new(source, m.inputs[0])
    m.inputs[1].default_value, m.inputs[2].default_value = lo, hi
    return m.outputs[0]


def times(tree, a, b):
    m = tree.nodes.new("ShaderNodeMath"); m.operation = "MULTIPLY"
    tree.links.new(a, m.inputs[0]); tree.links.new(b, m.inputs[1])
    return m.outputs[0]


# ---- granite, forest floor and a dusting of snow, by height and slope -----------------------------------------------
m = bpy.data.materials.new("ground")
tree, bsdf, _ = nodes_of(m)
L = tree.links.new
geo = tree.nodes.new("ShaderNodeNewGeometry")
sep_p = tree.nodes.new("ShaderNodeSeparateXYZ"); L(geo.outputs["Position"], sep_p.inputs[0])
sep_n = tree.nodes.new("ShaderNodeSeparateXYZ"); L(geo.outputs["Normal"], sep_n.inputs[0])
big = tree.nodes.new("ShaderNodeTexNoise"); big.inputs["Scale"].default_value = 0.35; big.inputs["Detail"].default_value = 6
mid = tree.nodes.new("ShaderNodeTexNoise"); mid.inputs["Scale"].default_value = 3.0; mid.inputs["Detail"].default_value = 12
small = tree.nodes.new("ShaderNodeTexNoise"); small.inputs["Scale"].default_value = 26.0; small.inputs["Detail"].default_value = 10
streak = tree.nodes.new("ShaderNodeTexNoise"); streak.inputs["Scale"].default_value = 5.0; streak.inputs["Detail"].default_value = 8
stretch = tree.nodes.new("ShaderNodeMapping"); stretch.inputs["Scale"].default_value = (1.0, 1.0, 0.07)       # water stains run down the walls
L(geo.outputs["Position"], stretch.inputs["Vector"]); L(stretch.outputs[0], streak.inputs["Vector"])
hn = tree.nodes.new("ShaderNodeMath"); hn.operation = "MULTIPLY_ADD"
L(big.outputs[0], hn.inputs[0]); hn.inputs[1].default_value = 3.0; L(sep_p.outputs["Z"], hn.inputs[2])
wood = times(tree, span(tree, sep_n.outputs["Z"], 0.62, 0.86), span(tree, hn.outputs[0], 14.5, 11.0))
snow = times(tree, span(tree, hn.outputs[0], 11.0, 14.0), span(tree, sep_n.outputs["Z"], 0.70, 0.92))
rock = ramp(tree, [(0.25, (0.150, 0.140, 0.130)), (0.50, (0.300, 0.285, 0.265)), (0.80, (0.470, 0.450, 0.420))]); L(mid.outputs[0], rock.inputs[0])
stain = ramp(tree, [(0.40, (0.42, 0.42, 0.42)), (0.62, (1.0, 1.0, 1.0))]); L(streak.outputs[0], stain.inputs[0])
rock2 = tree.nodes.new("ShaderNodeMix"); rock2.data_type = "RGBA"; rock2.blend_type = "MULTIPLY"; rock2.inputs[0].default_value = 0.8
L(rock.outputs[0], rock2.inputs[6]); L(stain.outputs[0], rock2.inputs[7])
trees = ramp(tree, [(0.35, (0.012, 0.028, 0.012)), (0.60, (0.028, 0.052, 0.020)), (0.80, (0.070, 0.085, 0.036))]); L(small.outputs[0], trees.inputs[0])
mix1 = tree.nodes.new("ShaderNodeMix"); mix1.data_type = "RGBA"
L(wood, mix1.inputs[0]); L(rock2.outputs[2], mix1.inputs[6]); L(trees.outputs[0], mix1.inputs[7])
mix2 = tree.nodes.new("ShaderNodeMix"); mix2.data_type = "RGBA"
L(snow, mix2.inputs[0]); L(mix1.outputs[2], mix2.inputs[6]); mix2.inputs[7].default_value = (0.86, 0.89, 0.94, 1)
L(mix2.outputs[2], bsdf.inputs["Base Color"])
put(bsdf, ("Roughness",), 0.82)
b1 = tree.nodes.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = 0.7; b1.inputs["Distance"].default_value = 0.25
L(mid.outputs[0], b1.inputs["Height"])
b2 = tree.nodes.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.6; b2.inputs["Distance"].default_value = 0.05
L(small.outputs[0], b2.inputs["Height"]); L(b1.outputs[0], b2.inputs["Normal"]); L(b2.outputs[0], bsdf.inputs["Normal"])
terrain.data.materials.append(m)

# ---- firs on the gentle low ground the flight passes over: one mesh of small upright trees ---------------------------
fm = bpy.data.materials.new("fir")
tree, bsdf, _ = nodes_of(fm)
g2 = tree.nodes.new("ShaderNodeNewGeometry")
fn = tree.nodes.new("ShaderNodeTexNoise"); fn.inputs["Scale"].default_value = 2.2
tree.links.new(g2.outputs["Position"], fn.inputs["Vector"])
fr = ramp(tree, [(0.30, (0.008, 0.022, 0.010)), (0.70, (0.030, 0.058, 0.020))]); tree.links.new(fn.outputs[0], fr.inputs[0])
tree.links.new(fr.outputs[0], bsdf.inputs["Base Color"]); put(bsdf, ("Roughness",), 0.9)
nz = np.zeros_like(z)
dzdx = np.gradient(z, SX / (w - 1), axis=1); dzdy = np.gradient(z, SY / (h - 1), axis=0)
nz = 1.0 / np.sqrt(1.0 + dzdx ** 2 + dzdy ** 2)
SIDES = 6
ring = [(math.cos(2 * math.pi * k / SIDES), math.sin(2 * math.pi * k / SIDES)) for k in range(SIDES)]
fv, ff = [], []
count = 0
x_lo, x_hi = xy(-119.70, 0)[0], xy(-119.575, 0)[0]
for _ in range(900000):
    if count >= 330000:
        break
    x0 = random.uniform(x_lo, x_hi); y0 = random.uniform(-SY / 2 + 1, SY / 2 - 1)
    i = int((x0 / SX + 0.5) * (w - 1)); j = int((y0 / SY + 0.5) * (h - 1))
    z0 = float(z[j, i])
    if z0 > 5.6 or nz[j, i] < 0.60:
        continue
    patch = 0.5 + 0.5 * noise.noise(Vector((x0 * 0.35, y0 * 0.35, 9.0)))
    if patch < 0.36:                                                # meadows
        continue
    hgt = 0.26 + 0.26 * random.random(); rad = hgt * 0.17
    for lift, scale in ((0.0, 1.0), (0.40, 0.70)):
        base = len(fv)
        for cx, cy in ring:
            fv.append((x0 + cx * rad * scale, y0 + cy * rad * scale, z0 + hgt * (0.10 + lift)))
        fv.append((x0, y0, z0 + hgt * (0.10 + lift + 0.62)))
        for k in range(SIDES):
            ff.append((base + k, base + (k + 1) % SIDES, base + SIDES))
    count += 1
fmesh = bpy.data.meshes.new("forest"); fmesh.from_pydata(fv, [], ff); fmesh.update()
forest = bpy.data.objects.new("forest", fmesh); scene.collection.objects.link(forest)
forest.data.materials.append(fm)
print("SCENE firs", count)

# ---- sky and sun ---------------------------------------------------------------------------------------------------
world = bpy.data.worlds.new("world"); scene.world = world
try:
    world.use_nodes = True
except Exception:
    pass
wt = world.node_tree
bg = next(x for x in wt.nodes if x.type == "BACKGROUND")
sky = wt.nodes.new("ShaderNodeTexSky")
for kind in ("MULTIPLE_SCATTERING", "NISHITA", "SINGLE_SCATTERING"):
    try:
        sky.sky_type = kind
        break
    except Exception:
        continue
for name, value in (("sun_elevation", SUN_EL), ("sun_rotation", SUN_ROT), ("sun_size", math.radians(1.0)),
                    ("sun_intensity", 1.0), ("altitude", 1300.0), ("air_density", 1.3), ("aerosol_density", 1.6),
                    ("dust_density", 1.6), ("ozone_density", 1.0)):
    if hasattr(sky, name):
        setattr(sky, name, value)
wt.links.new(sky.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = float(args[5]) if len(args) > 5 else 0.2
print("SCENE sky", sky.sky_type, "elevation", round(math.degrees(SUN_EL), 1), "rotation", round(math.degrees(SUN_ROT), 1))


def volume(name, location, scale, density, noisy):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    box = bpy.context.object; box.name = name; box.scale = scale
    mat = bpy.data.materials.new(name)
    try:
        mat.use_nodes = True
    except Exception:
        pass
    t = mat.node_tree
    for x in list(t.nodes):
        if x.type != "OUTPUT_MATERIAL":
            t.nodes.remove(x)
    out = next(x for x in t.nodes if x.type == "OUTPUT_MATERIAL")
    vol = t.nodes.new("ShaderNodeVolumePrincipled")
    put(vol, ("Anisotropy",), 0.55); put(vol, ("Color",), (0.90, 0.93, 1.0, 1))
    if noisy:
        g = t.nodes.new("ShaderNodeNewGeometry")
        n1 = t.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 0.10; n1.inputs["Detail"].default_value = 6
        t.links.new(g.outputs["Position"], n1.inputs["Vector"])
        sp = t.nodes.new("ShaderNodeSeparateXYZ"); t.links.new(g.outputs["Position"], sp.inputs[0])
        low = span(t, sp.outputs["Z"], 3.2, 0.6)
        patch = span(t, n1.outputs[0], 0.46, 0.68)
        d = t.nodes.new("ShaderNodeMath"); d.operation = "MULTIPLY"; t.links.new(times(t, low, patch), d.inputs[0]); d.inputs[1].default_value = density
        t.links.new(d.outputs[0], vol.inputs["Density"])
    else:
        put(vol, ("Density",), density)
    t.links.new(vol.outputs[0], out.inputs["Volume"])
    box.data.materials.append(mat)


volume("haze", (0, 0, 8.0), (SX * 1.02, SY * 1.02, 22.0), 0.0030, False)       # the air itself, lit by the low sun
# A level sea of fog in the valley, of one density. (A patchy fog, its density from a noise texture, was tried first:
# on the sandboxes' T4s Cycles then ends a render now and then with "Illegal address in CUDA queue copy_from_device
# (integrator_shade_volume ...)", on OptiX and on CUDA alike; 5 of 8 desktops in the take of 19 December. With
# volumes of one density 280 frames rendered with none.)
volume("fog", (0, 0, 1.6), (SX * 1.02, SY * 1.02, 3.6), 0.03, False)

# ---- the flight: from above Tunnel View, up the valley, toward Half Dome ---------------------------------------------------
cam = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
cam.data.lens = 28; cam.data.clip_end = 900; cam.data.sensor_width = 36
scene.collection.objects.link(cam); scene.camera = cam
target = bpy.data.objects.new("target", None); scene.collection.objects.link(target)
track = cam.constraints.new("TRACK_TO"); track.target, track.track_axis, track.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"
ax, ay = xy(-119.6950, 37.7135); bx, by = xy(-119.6690, 37.7185)          # west of Tunnel View -> over the valley mouth
tx, ty = xy(-119.5600, 37.7420)                                             # toward Half Dome and the valley's head
for f in (1, FRAMES):
    p = (f - 1) / (FRAMES - 1)
    x, y = ax + (bx - ax) * p, ay + (by - ay) * p
    cam.location = (x, y, max(ground(x, y) + 1.6, 5.6 + 0.6 * p))
    cam.keyframe_insert("location", frame=f)
    target.location = (tx, ty, 7.0)
    target.keyframe_insert("location", frame=f)
print("SCENE camera from", tuple(round(v, 1) for v in (ax, ay, ground(ax, ay))), "to", tuple(round(v, 1) for v in (bx, by, ground(bx, by))))

# ---- the render ------------------------------------------------------------------------------------------------------
scene.render.engine = "CYCLES"
scene.cycles.samples = 64
scene.cycles.use_adaptive_sampling = False
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.volume_bounces = 1
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = 1920, 1080, 100
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, FRAMES
scene.render.use_persistent_data = True
scene.render.image_settings.file_format = "JPEG"; scene.render.image_settings.quality = 95
scene.render.filepath = "//out/frame_"
try:
    scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Medium High Contrast"
except Exception as e:
    print("SCENE view:", e)
scene.view_settings.exposure = float(args[6]) if len(args) > 6 else 0.0
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print(f"SCENE saved {OUT}")

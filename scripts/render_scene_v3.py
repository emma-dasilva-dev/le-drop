"""Le Drop: editable procedural studio scene. Run with Blender, not system Python.
blender -b --factory-startup --python-exit-code 1 -P scripts/render_scene_v3.py
Append -- --final for a higher-resolution render.
"""
import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def args_from_cli():
    parser = argparse.ArgumentParser()
    parser.add_argument('--final', action='store_true')
    parser.add_argument('--output', type=Path, default=Path.cwd() / 'assets' / '3d')
    return parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])


def srgb(hex_color):
    channels = [int(hex_color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in channels) + (1,)


def material(name, color, roughness, metallic=0, transmission=0, coat=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = srgb(color)
    shader = mat.node_tree.nodes.get('Principled BSDF')
    for names, value in [
        (('Base Color',), srgb(color)), (('Roughness',), roughness),
        (('Metallic',), metallic), (('IOR',), 1.46),
        (('Transmission Weight', 'Transmission'), transmission),
        (('Coat Weight', 'Clearcoat'), coat),
        (('Coat Roughness', 'Clearcoat Roughness'), .09),
    ]:
        for socket in names:
            if socket in shader.inputs:
                shader.inputs[socket].default_value = value
                break
    return mat


def activate(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def bevel(obj, width, segments=5, apply=False):
    modifier = obj.modifiers.new('Machined rounded edges', 'BEVEL')
    modifier.width = width
    modifier.segments = segments
    if apply:
        activate(obj)
        bpy.ops.object.modifier_apply(modifier=modifier.name)


def finish(obj, mat):
    if mat is not None:
        obj.data.materials.append(mat)
    if obj.type == 'MESH':
        for polygon in obj.data.polygons:
            polygon.use_smooth = True
        normals = obj.modifiers.new('Weighted surface normals', 'WEIGHTED_NORMAL')
        normals.keep_sharp = True
    return obj


def cube(name, size, location, radius=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if radius:
        bevel(obj, radius, 8, apply=True)
    return obj


def subtract(obj, cutter):
    activate(obj)
    modifier = obj.modifiers.new('Recess', 'BOOLEAN')
    modifier.operation = 'DIFFERENCE'
    modifier.solver = 'EXACT'
    modifier.object = cutter
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def cylinder_y(name, radius, depth, location):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=depth,
                                       location=location, rotation=(math.pi/2, 0, 0))
    obj = bpy.context.object
    obj.name = name
    return obj


def tube(name, points, radius, mat):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 8
    curve.use_fill_caps = True
    spline = curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, xyz in zip(spline.points, points):
        p.co = (*xyz, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


def rounded_rectangle(width, height, radius, segments=24):
    """Counterclockwise perimeter in the X/Z plane, with matching corner samples."""
    points = []
    for cx, cz, angle in [(width/2-radius, height/2-radius, 0),
                          (-width/2+radius, height/2-radius, 90),
                          (-width/2+radius, -height/2+radius, 180),
                          (width/2-radius, -height/2+radius, 270)]:
        for i in range(segments+1):
            a = math.radians(angle+90*i/segments)
            points.append((cx+radius*math.cos(a), cz+radius*math.sin(a)))
    return points


def glass_shell(mat):
    # Continuous rounded glass shell, open on the front. The back and the
    # cavity floor close the volume without overlapping boolean surfaces.
    # Each ring: (depth, width, height, corner radius).
    rings = [(.43,1.65,1.40,.21), (.415,1.73,1.48,.23),
             (.37,1.79,1.54,.24), (.30,1.81,1.56,.24),
             (-.40,1.81,1.56,.24), (-.48,1.78,1.53,.23),
             (-.53,1.72,1.47,.22), (-.55,1.64,1.39,.20),
             (-.55,1.45,1.20,.15), (-.52,1.39,1.14,.14),
             (-.46,1.36,1.11,.13), (.18,1.36,1.11,.13),
             (.24,1.31,1.06,.12), (.26,1.25,1.00,.11)]
    vertices = [(x,y,z) for y,w,h,r in rings for x,z in rounded_rectangle(w,h,r)]
    count = len(vertices)//len(rings)
    faces = [tuple(reversed(range(count)))]
    for j in range(len(rings)-1):
        for i in range(count):
            k = (i+1)%count
            faces.append((j*count+i,j*count+k,(j+1)*count+k,(j+1)*count+i))
    faces.append(tuple(range((len(rings)-1)*count,len(rings)*count)))
    mesh = bpy.data.meshes.new('Continuous optical glass shell')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('Rounded clear glass casing',mesh)
    bpy.context.collection.objects.link(obj)
    # Recalculate outward normals on the closed volume.
    activate(obj)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.data.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth = len(poly.vertices)==4
    return obj


def make_lock():
    glass = material('Optical clear glass', 'FFFFFF', .045, transmission=1)
    chrome = material('Polished silver chrome', 'F3F4F6', .145, metallic=1)
    orange = material('Glossy vermilion enamel', 'E93609', .19, coat=.85)
    dark = material('Dark keyway', '131316', .42)
    parts = [glass_shell(glass)]
    # The orange face sits slightly forward of the clear frame. Keep a small
    # gap to avoid coincident geometry and unstable refraction.
    body = cube('Orange lock mechanism', (1.29, .69, 1.055), (0, -.285, -.025), .145)
    hole_x, hole_z = -.025, .065
    subtract(body, cylinder_y('Round keyway tool', .139, .24, (hole_x, -.63, hole_z)))
    subtract(body, cube('Keyway stem tool', (.112, .24, .31), (hole_x, -.63, -.095), .014))
    bevel(body, .008, 3)
    parts.append(finish(body, orange))
    parts.append(finish(cylinder_y('Keyway dark interior', .133, .025, (hole_x, -.531, hole_z)), dark))
    parts.append(finish(cube('Keyway dark stem', (.105, .025, .296), (hole_x, -.531, -.095), .008), dark))
    # Broader chrome tube with smooth tangent at the shoulders.
    r, shoulder = .465, 1.23
    points = [(-r, .025, .51), (-r, .025, shoulder)]
    points += [(r*math.cos(math.pi-math.pi*i/128), .025,
                shoulder+r*math.sin(math.pi-math.pi*i/128)) for i in range(1,129)]
    points.append((r,.025,.51))
    parts.append(tube('Chrome shackle', points, .178, chrome))
    root = bpy.data.objects.new('PADLOCK - transform as one object', None)
    bpy.context.collection.objects.link(root)
    for part in parts:
        part.parent = root
    root.location = (0, -.05, 1.98)
    root.rotation_euler = (math.radians(3), math.radians(5), math.radians(-15))
    return root


def make_curtain():
    width, height, radius = 4.8, 6.0, 2.4
    columns, rows, folds = 756, 80, 18
    vertices, faces = [], []
    for i in range(columns+1):
        x = width*(i/columns-.5)
        top = height-radius+math.sqrt(max(0, radius**2-x*x))
        phase = 2*math.pi*folds*i/columns
        # A second harmonic creates narrow valleys and broad glossy fold faces.
        ridge = .13*math.cos(phase)+.028*math.cos(2*phase+.15)
        for j in range(rows+1):
            t = j/rows
            y = 1.03 + ridge*(1+.055*math.sin(2*math.pi*t+phase*.5))
            vertices.append((x, y, top*t))
    for i in range(columns):
        for j in range(rows):
            a = i*(rows+1)+j
            faces.append((a, a+rows+1, a+rows+2, a+1))
    mesh = bpy.data.meshes.new('Arch with sculpted vertical folds')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('Pink satin curtain', mesh)
    bpy.context.collection.objects.link(obj)
    mat = material('Pink satin - sculpted folds', 'B41450', .34, metallic=.24, coat=.14)
    shader = mat.node_tree.nodes.get('Principled BSDF')
    for name in ('Sheen Weight', 'Sheen'):
        if name in shader.inputs:
            shader.inputs[name].default_value = .08
            break
    # Art-directed vertical color variation: dark plum at the hem,
    # saturated magenta/crimson near the crown. Lighting still supplies the folds.
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    geo = nodes.new('ShaderNodeNewGeometry')
    separate = nodes.new('ShaderNodeSeparateXYZ')
    remap = nodes.new('ShaderNodeMapRange')
    remap.inputs['From Min'].default_value = 0.0
    remap.inputs['From Max'].default_value = height
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = srgb('180B1C')
    ramp.color_ramp.elements[1].color = srgb('DF164D')
    ramp.color_ramp.elements.new(.30).color = srgb('68113B')
    ramp.color_ramp.elements.new(.70).color = srgb('C71358')
    links.new(geo.outputs['Position'], separate.inputs[0])
    links.new(separate.outputs['Z'], remap.inputs['Value'])
    links.new(remap.outputs['Result'], ramp.inputs['Fac'])
    horizontal = nodes.new('ShaderNodeMapRange')
    horizontal.inputs['From Min'].default_value = -width/2
    horizontal.inputs['From Max'].default_value = width/2
    hue = nodes.new('ShaderNodeValToRGB')
    hue.color_ramp.elements[0].color = srgb('BE78FF')
    hue.color_ramp.elements[1].color = srgb('FF9D99')
    hue.color_ramp.elements.new(.52).color = srgb('FFFFFF')
    mix = nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = .50
    links.new(separate.outputs['X'], horizontal.inputs['Value'])
    links.new(horizontal.outputs['Result'], hue.inputs['Fac'])
    links.new(ramp.outputs['Color'], mix.inputs[1])
    links.new(hue.outputs['Color'], mix.inputs[2])
    links.new(mix.outputs[0], shader.inputs['Base Color'])
    obj.data.materials.append(mat)
    for face in mesh.polygons:
        face.use_smooth = True
    solid = obj.modifiers.new('Fabric thickness', 'SOLIDIFY')
    solid.thickness = .016
    # A subtle arch outline matching the edge in the reference.
    outline = [(-radius, .89, 0), (-radius, .89, height-radius)]
    outline += [(radius*math.cos(math.pi-math.pi*i/160), .89,
                 height-radius+radius*math.sin(math.pi-math.pi*i/160)) for i in range(1,161)]
    outline += [(radius, .89, 0), (-radius, .89, 0)]
    tube('Fine arch trim', outline, .009, material('Muted rose edge', '9C536A', .36, metallic=.5))


def aim(obj, target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z', 'Y').to_euler()


def area(name, pos, target, energy, color, width, height):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy = energy
    light.color = srgb(color)[:3]
    light.shape = 'RECTANGLE'
    light.size = width
    light.size_y = height
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = pos
    aim(obj, target)


def setup_studio(scene):
    world = bpy.data.worlds.new('Neutral studio')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (.28, .28, .28, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = .25
    scene.world = world
    # Soft, broad reflection sources instead of very narrow, harsh strips.
    area('Broad white overhead softbox', (-1.3,-3.5,5.7), (0,0,2.7), 180, 'FFFFFF', 3.4, 1.15)
    area('Left silver reflection panel', (-3.0,-2.4,3.3), (0,0,2.6), 115, 'FFF9FA', 1.1, 3.6)
    area('Right silver reflection panel', (3.2,-1.7,3.7), (0,0,2.5), 95, 'FFFFFF', .85, 3.1)
    # These wash the curtain from behind the lock, limiting orange face glare.
    area('Rose upper wash', (.5,.35,6.5), (0,1,4.0), 220, 'FF7197', 3.3, 1.6)
    area('Lower left warm pool', (-1.1,.30,1.2), (-.9,1,1.65), 48, 'FFD4D1', .7, 1.3)
    area('Violet side fill', (-2.8,.25,3.5), (-1.4,1,3.3), 70, 'D39BFF', .9, 3.0)
    area('Wide frontal reflection', (0,-5,3.5), (0,0,2.6), 65, 'FFFFFF', 3.3, 3.3)
    data = bpy.data.cameras.new('Product camera')
    camera = bpy.data.objects.new('Product camera', data)
    bpy.context.collection.objects.link(camera)
    camera.location = (0,-15,4.1)
    aim(camera, (0,.65,3.0))
    data.type = 'ORTHO'
    data.ortho_scale = 6.18
    scene.camera = camera


def main():
    args = args_from_cli()
    out = args.output.expanduser().resolve()
    out.mkdir(parents=True, exist_ok=True)
    # Start in a fresh scene; this does not modify an existing project file.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    make_curtain()
    make_lock()
    setup_studio(scene)
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 384 if args.final else 192
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .006 if args.final else .012
    scene.cycles.use_denoising = True
    scene.cycles.adaptive_min_samples = 48
    scene.cycles.sample_clamp_indirect = 3.0
    scene.cycles.blur_glossy = .7
    # Suppress difficult reflected/refracted caustics, not visible glass transmission.
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    for layer in scene.view_layers:
        if hasattr(layer.cycles, 'use_denoising'):
            layer.cycles.use_denoising = True
    # Explicit CPU-compatible denoiser; optional settings vary by Blender build.
    for prop, value in [('denoiser', 'OPENIMAGEDENOISE'),
                        ('denoising_input_passes', 'RGB_ALBEDO_NORMAL'),
                        ('denoising_prefilter', 'ACCURATE'),
                        ('denoising_use_gpu', False)]:
        try:
            setattr(scene.cycles, prop, value)
        except (AttributeError, TypeError, ValueError):
            pass
    scene.cycles.max_bounces = 14
    scene.cycles.glossy_bounces = 8
    scene.cycles.transmission_bounces = 12
    scene.render.resolution_x = 960 if args.final else 480
    scene.render.resolution_y = 1200 if args.final else 600
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    try:
        scene.view_settings.view_transform = 'AgX'
    except (TypeError, ValueError):
        scene.view_settings.view_transform = 'Filmic'
    for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
        try:
            scene.view_settings.look = look
            break
        except (TypeError, ValueError):
            pass
    scene.view_settings.exposure = -.15
    scene.render.filepath = str(out / ('drop-v3-final.png' if args.final else 'drop-v3-preview.png'))
    bpy.ops.wm.save_as_mainfile(filepath=str(out / 'drop-v3-scene.blend'))
    bpy.ops.render.render(write_still=True)
    print('LE DROP render:', scene.render.filepath, flush=True)


if __name__ == '__main__':
    main()

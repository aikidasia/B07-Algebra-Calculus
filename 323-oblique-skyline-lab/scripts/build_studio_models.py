import bpy
import bmesh
import math
import os
import shutil

os.makedirs('/workspace/assets/models', exist_ok=True)
shutil.copy('/workspace/assets/textures/studio_slate.jpg', '/tmp/studio_slate.jpg')


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, base_color, metallic=0.1, roughness=0.45, emission=None, emission_strength=0.0, use_slate_tex=False):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness

    if use_slate_tex:
        tex_img = nt.nodes.new('ShaderNodeTexImage')
        img = bpy.data.images.load('/tmp/studio_slate.jpg', check_existing=True)
        img.pack()
        tex_img.image = img
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 0.55
        mix.inputs['B'].default_value = (*base_color, 1.0)
        nt.links.new(tex_img.outputs['Color'], mix.inputs['A'])
        nt.links.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = (*base_color, 1.0)

    if emission is not None and emission_strength > 0.0:
        if 'Emission Color' in bsdf.inputs:
            bsdf.inputs['Emission Color'].default_value = (*emission, 1.0)
            bsdf.inputs['Emission Strength'].default_value = emission_strength
        elif 'Emission' in bsdf.inputs:
            bsdf.inputs['Emission'].default_value = (*emission, 1.0)
            bsdf.inputs['Emission Strength'].default_value = emission_strength
    return mat


def uv_project_box(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=66.0, island_margin=0.02)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)


def add_beveled_box(name, size_xyz, loc_xyz, mat, bevel_width=0.03):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size_xyz, verts=bm.verts)
    if bevel_width > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel_width, segments=2, affect='EDGES', clamp_overlap=True)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc_xyz
    obj.data.materials.append(mat)
    uv_project_box(obj)
    return obj


def add_cylinder(name, radius, depth, segments, loc_xyz, mat, rot_xyz=(0, 0, 0), bevel_width=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=radius, depth=depth)
    if bevel_width > 0:
        cap_edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-4]
        bmesh.ops.bevel(bm, geom=cap_edges, offset=bevel_width, segments=2, affect='EDGES', clamp_overlap=True)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc_xyz
    obj.rotation_euler = rot_xyz
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.select_set(False)
    uv_project_box(obj)
    return obj


def ground_all_objects():
    min_z = min(
        min((obj.matrix_world @ v.co).z for v in obj.data.vertices)
        for obj in bpy.context.scene.objects
        if obj.type == 'MESH'
    )
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH' and obj.parent is None:
            obj.location.z -= min_z


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        export_lights=False,
        export_image_format='WEBP',
        export_image_quality=85,
        export_apply=True,
    )


def build_pedestal():
    clear_scene()
    slate_dark = make_material('SlateDark', (0.18, 0.23, 0.30), metallic=0.15, roughness=0.55, use_slate_tex=True)
    slate_top = make_material('SlateTop', (0.28, 0.35, 0.44), metallic=0.2, roughness=0.38, use_slate_tex=True)
    brass = make_material('BrassTrim', (0.78, 0.62, 0.32), metallic=0.88, roughness=0.26)
    led_cyan = make_material('LedCyan', (0.12, 0.85, 1.0), metallic=0.0, roughness=0.2, emission=(0.15, 0.88, 1.0), emission_strength=2.2)

    # Tiered beveled architectural plinth
    add_beveled_box('PlinthBase', (3.6, 3.6, 0.26), (0, 0, 0.13), slate_dark, bevel_width=0.04)
    add_beveled_box('PlinthMid', (3.15, 3.15, 0.14), (0, 0, 0.31), slate_top, bevel_width=0.03)
    # Recessed LED accent strips around mid tier
    add_beveled_box('LedFront', (2.9, 0.06, 0.04), (0, -1.58, 0.28), led_cyan, bevel_width=0.01)
    add_beveled_box('LedBack', (2.9, 0.06, 0.04), (0, 1.58, 0.28), led_cyan, bevel_width=0.01)
    add_beveled_box('LedLeft', (0.06, 2.9, 0.04), (-1.58, 0, 0.28), led_cyan, bevel_width=0.01)
    add_beveled_box('LedRight', (0.06, 2.9, 0.04), (1.58, 0, 0.28), led_cyan, bevel_width=0.01)

    # Four brass corner datum pins
    for sx in (-1.38, 1.38):
        for sy in (-1.38, 1.38):
            add_cylinder(f'DatumPin_{sx}_{sy}', 0.08, 0.08, 16, (sx, sy, 0.41), brass, bevel_width=0.015)

    ground_all_objects()
    export_glb('/workspace/assets/models/pedestal.glb')


def build_wind_turbine():
    clear_scene()
    housing = make_material('TurbineHousing', (0.20, 0.25, 0.32), metallic=0.45, roughness=0.42, use_slate_tex=True)
    steel = make_material('BrushedSteel', (0.62, 0.68, 0.74), metallic=0.82, roughness=0.28)
    accent = make_material('TurbineAccent', (0.14, 0.86, 1.0), metallic=0.1, roughness=0.2, emission=(0.14, 0.86, 1.0), emission_strength=1.8)

    # Sleek vertical wind-tunnel emitter stand
    add_beveled_box('StandBase', (1.1, 1.8, 0.18), (0, 0, 0.09), housing, bevel_width=0.03)
    add_beveled_box('PillarL', (0.22, 0.24, 3.6), (0, -0.72, 1.98), housing, bevel_width=0.025)
    add_beveled_box('PillarR', (0.22, 0.24, 3.6), (0, 0.72, 1.98), housing, bevel_width=0.025)
    add_beveled_box('TopCap', (0.45, 1.72, 0.18), (0, 0, 3.85), housing, bevel_width=0.03)

    # Three stacked wind-tunnel shroud rings facing +X
    for i, z in enumerate((1.1, 2.05, 3.0)):
        add_cylinder(f'ShroudOuter_{i}', 0.44, 0.42, 24, (0.08, 0, z), steel, rot_xyz=(0, math.pi / 2, 0), bevel_width=0.02)
        add_cylinder(f'CoreHub_{i}', 0.12, 0.48, 16, (0.12, 0, z), accent, rot_xyz=(0, math.pi / 2, 0), bevel_width=0.01)

    # Aerodynamic louver fins
    for i in range(6):
        z = 0.65 + i * 0.56
        add_beveled_box(f'Louver_{i}', (0.36, 1.24, 0.04), (0.32, 0, z), steel, bevel_width=0.008)

    ground_all_objects()
    export_glb('/workspace/assets/models/wind_turbine.glb')


def build_fluid_tank():
    clear_scene()
    slate = make_material('TankSlate', (0.19, 0.24, 0.31), metallic=0.35, roughness=0.45, use_slate_tex=True)
    brass = make_material('TankBrass', (0.80, 0.64, 0.34), metallic=0.88, roughness=0.24)
    glass = make_material('TankFluidGlow', (0.10, 0.78, 0.95), metallic=0.05, roughness=0.12, emission=(0.08, 0.68, 0.92), emission_strength=1.1)

    add_cylinder('TankBase', 0.68, 0.22, 24, (0, 0, 0.11), slate, bevel_width=0.03)
    add_cylinder('TankBody', 0.54, 1.85, 24, (0, 0, 1.14), glass, bevel_width=0.02)
    add_cylinder('TankRingMid', 0.59, 0.08, 24, (0, 0, 1.14), brass, bevel_width=0.015)
    add_cylinder('TankCap', 0.62, 0.18, 24, (0, 0, 2.15), slate, bevel_width=0.025)
    add_cylinder('ValveTop', 0.16, 0.16, 16, (0, 0, 2.32), brass, bevel_width=0.02)

    ground_all_objects()
    export_glb('/workspace/assets/models/fluid_tank.glb')


build_pedestal()
build_wind_turbine()
build_fluid_tank()
print('Generated pedestal.glb, wind_turbine.glb, fluid_tank.glb successfully.')

"""Sitzende Figur für die 3D-Probe P4, mit Blender (bpy) ohne Oberfläche gebaut.

    python sims/trailer-p4/figure.py   →  sims/trailer-p4/figure.glb

Koordinaten werden wie in der three.js-Szene geschrieben (x rechts, y oben,
z zur Kamera) und für Blender umgerechnet. Die Figur ist bewusst abstrakt:
kein Gesicht, keine Hautfarbe, Farben setzt die Szene über die Materialnamen.
"""
import os
import bpy  # zuerst: stellt bmesh und mathutils bereit
import bmesh
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'figure.glb')
FIG = (0.08, 1.5)  # x, z der Figur in der Szene
DESK = 0.75


def B(p):  # three (x, y, z) → Blender (x, -z, y)
    return Vector((p[0], -p[2], p[1]))


def mat(name):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    return m


def skin(name, pts, edges, radii, material, origin=None, level=2):
    """Punktkette mit Radien → weicher Körper (Skin + Subdivision), angewendet."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([B(p) for p in pts], edges, [])
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mod = obj.modifiers.new('skin', 'SKIN')
    mod.use_smooth_shade = True
    for i, r in enumerate(radii):
        v = mesh.skin_vertices[0].data[i]
        v.radius = (r, r)
        v.use_root = i == 0
    sub = obj.modifiers.new('sub', 'SUBSURF')
    sub.levels = level
    sub.render_levels = level
    dg = bpy.context.evaluated_depsgraph_get()
    done = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    obj.modifiers.clear()
    obj.data = done
    for poly in done.polygons:
        poly.use_smooth = True
    done.materials.append(mat(material))
    if origin is not None:
        o = B(origin)
        for v in done.vertices:
            v.co -= o
        obj.location = o
    return obj


def squash(obj, axis, factor, centre):
    """Körper in einer Achse flacher machen (Blender-Achsen)."""
    for v in obj.data.vertices:
        v.co[axis] = centre + (v.co[axis] - centre) * factor


bpy.ops.wm.read_factory_settings(use_empty=True)
fx, fz = FIG

# Rumpf: Becken → Brust, in der Tiefe flacher
torso = skin(
    'torso',
    [(fx, 0.7, fz), (fx, 0.9, fz - 0.005), (fx, 1.1, fz - 0.015), (fx, 1.25, fz - 0.02), (fx, 1.31, fz - 0.02)],
    [(0, 1), (1, 2), (2, 3), (3, 4)],
    [0.2, 0.185, 0.2, 0.19, 0.1],
    'cloth',
)
squash(torso, 1, 0.66, -(fz - 0.01))

# Schultern und Oberarme, linker Unterarm ruht auf dem Tisch
shR, elR = (fx + 0.215, 1.255, fz - 0.02), (fx + 0.4, 0.94, fz - 0.2)
shL, elL = (fx - 0.215, 1.255, fz - 0.02), (fx - 0.37, 0.93, fz - 0.2)
wrL = (fx - 0.23, DESK + 0.045, 1.07)
skin('upperR', [(fx + 0.1, 1.26, fz - 0.02), shR, elR], [(0, 1), (1, 2)], [0.085, 0.082, 0.062], 'cloth')
skin('armL', [(fx - 0.1, 1.26, fz - 0.02), shL, elL, wrL], [(0, 1), (1, 2), (2, 3)], [0.085, 0.082, 0.062, 0.046], 'cloth')
handL = skin(
    'handL',
    [wrL, (fx - 0.2, DESK + 0.03, 1.0), (fx - 0.175, DESK + 0.026, 0.93), (fx - 0.165, DESK + 0.022, 0.885), (fx - 0.15, DESK + 0.028, 0.985), (fx - 0.115, DESK + 0.022, 0.945)],
    [(0, 1), (1, 2), (2, 3), (1, 4), (4, 5)],
    [0.036, 0.042, 0.036, 0.024, 0.022, 0.016],
    'clay',
)
squash(handL, 2, 0.6, DESK)

# Rechter Unterarm mit Hand: eigener Körper, Ursprung im Ellbogen, zeigt nach +y
# (Szene dreht ihn zur Stiftspitze). Finger krümmen sich nach -z.
L = 0.34
skin('foreR', [(0, 0, 0), (0, L * 0.5, 0), (0, L, 0)], [(0, 1), (1, 2)], [0.062, 0.054, 0.044], 'cloth', origin=(0, 0, 0))
skin(
    'handR',
    [
        (0, L - 0.01, 0), (0, L + 0.05, -0.004), (0.004, L + 0.095, -0.02), (0.006, L + 0.118, -0.05), (0.004, L + 0.118, -0.078),
        (-0.03, L + 0.045, -0.02), (-0.03, L + 0.085, -0.05), (-0.012, L + 0.105, -0.07),
    ],
    [(0, 1), (1, 2), (2, 3), (3, 4), (1, 5), (5, 6), (6, 7)],
    [0.036, 0.043, 0.036, 0.027, 0.02, 0.024, 0.02, 0.015],
    'clay',
    origin=(0, 0, 0),
)

# Beine, unter dem Tisch
for s in (-1, 1):
    skin(
        'leg' + ('R' if s > 0 else 'L'),
        [(fx + s * 0.1, 0.68, fz), (fx + s * 0.12, 0.66, fz - 0.42), (fx + s * 0.12, 0.1, fz - 0.4), (fx + s * 0.12, 0.05, fz - 0.52)],
        [(0, 1), (1, 2), (2, 3)],
        [0.1, 0.075, 0.055, 0.05],
        'cloth2',
    )

# Hals und Kopf
skin('neck', [(fx, 1.3, fz - 0.02), (fx, 1.42, fz - 0.025)], [(0, 1)], [0.055, 0.05], 'clay')
head_c = (fx, 1.515, fz - 0.03)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1, location=B(head_c))
head = bpy.context.object
head.name = 'head'
head.scale = (0.106, 0.118, 0.128)  # Blender x, y (Tiefe), z (Höhe)
bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.shade_smooth()
head.data.materials.append(mat('clay'))
for s in (-1, 1):  # Ohren
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1, location=B((fx + s * 0.105, 1.5, fz - 0.03)))
    ear = bpy.context.object
    ear.name = 'ear' + ('R' if s > 0 else 'L')
    ear.scale = (0.014, 0.022, 0.03)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    ear.data.materials.append(mat('clay'))

# Haar: Kappe über dem Hinterkopf, vorn höher geschnitten
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1, location=B((head_c[0], head_c[1] + 0.006, head_c[2] + 0.008)))
hair = bpy.context.object
hair.name = 'hair'
hair.scale = (0.113, 0.126, 0.132)
bpy.ops.object.transform_apply(scale=True)
bm = bmesh.new()
bm.from_mesh(hair.data)
# Schnittebene: fällt nach hinten ab (hinten bis in den Nacken, vorn Stirn frei)
plane_co = Vector((0, 0.02, 0.0))
# Blender +y ist vorn (Gesicht zum Bildschirm), −z unten: vorn-unten fällt weg.
plane_no = Vector((0, 0.85, -1)).normalized()
geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
bmesh.ops.bisect_plane(bm, geom=geom, plane_co=plane_co, plane_no=plane_no, clear_outer=True)
bm.to_mesh(hair.data)
bm.free()
sol = hair.modifiers.new('sol', 'SOLIDIFY')
sol.thickness = 0.012
sol.offset = 1
bev = hair.modifiers.new('bev', 'BEVEL')
bev.width = 0.005
bev.segments = 3
dg = bpy.context.evaluated_depsgraph_get()
done = bpy.data.meshes.new_from_object(hair.evaluated_get(dg))
hair.modifiers.clear()
hair.data = done
for poly in done.polygons:
    poly.use_smooth = True
done.materials.append(mat('hair'))

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True)
print('→', OUT, [o.name for o in bpy.data.objects])

"""Quick Cycles renders, used to check geometry while modelling."""
import bpy, math, numpy as np
from mathutils import Vector
VIEWS = {  # camera position, target, focal length, groups/ids to hide
    'front34': ((6.8, 2.2, -5.2), (-1.2, 1.7, 0), 40, ''), 'side': ((-3, 1.9, -15), (-3, 1.9, 0), 45, ''), 'sideR': ((-3, 1.9, 15), (-3, 1.9, 0), 45, ''), 'front': ((9, 1.6, 0), (0, 1.6, 0), 50, ''), 'rear34': ((-12, 3.0, -5.5), (-4, 1.5, 0), 42, ''),
    'nose': ((3.6, 1.5, -2.2), (.7, 1.15, -.3), 45, ''), 'bayL': ((1.3, 2.6, -2.3), (-.1, 1.25, 0), 40, 'hood'), 'bayR': ((1.3, 2.6, 2.3), (-.1, 1.25, 0), 40, 'hood'), 'bayT': ((.05, 4.2, .01), (-.05, 1.2, 0), 45, 'hood'), 'bayF': ((3.0, 2.3, .3), (0, 1.25, 0), 45, 'hood'),
    'engL': ((-.1, 1.4, -2.6), (-.15, 1.2, 0), 45, 'hood,wheel,skirt,frame-rail'), 'engR': ((-.1, 1.4, 2.6), (-.15, 1.2, 0), 45, 'hood,wheel,skirt,frame-rail'), 'chas': ((-1, 4.2, -6.5), (-3.2, .7, 0), 38, 'hood,body,doorL,doorR,skirt,interior'), 'under': ((-3.2, -4.5, -2.5), (-3.2, .7, 0), 35, 'hood,body,doorL,doorR,skirt,interior'),
    'rearax': ((-9.2, 2.2, -3.0), (-5.9, .6, 0), 42, ''), 'wheelF': ((1.2, .9, -3.0), (0, .55, -1), 50, ''), 'wheelR': ((-4.6, .9, -3.6), (-5.6, .55, -1), 50, ''), 'cabin': ((-1.60, 2.12, -.52), (-.6, 1.75, -.35), 18, ''), 'cabin2': ((-2.6, 2.3, .1), (-.7, 1.7, -.1), 18, ''), 'sleep': ((-1.5, 2.3, -.2), (-3.4, 1.9, .1), 18, ''),
    'fifth': ((-4.4, 2.4, -1.6), (-5.8, 1.1, 0), 45, ''), 'catw': ((-6.0, 2.6, -2.4), (-4.2, 1.4, 0), 40, ''),
}
def render(path, views, w=1100, h=680, spp=20):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.resolution_x = w; sc.render.resolution_y = h
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.55, .58, .62, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .55
    for loc, e, s in (((6, 7, 9), 900, 5), ((-8, 5, 7), 600, 5), ((-3, -8, 8), 500, 6)):
        l = bpy.data.lights.new('k', 'AREA'); l.energy = e; l.size = s; o = bpy.data.objects.new('k', l); o.location = loc; o.rotation_euler = (Vector((-2, 0, 1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    me = bpy.data.meshes.new('g'); me.from_pydata([(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [], [(0, 1, 2, 3)]); g = bpy.data.objects.new('ground', me); bpy.context.collection.objects.link(g)
    import kit
    grp = {(p['id'] + ('#' + p['inst'] if p['inst'] else '')): p for p in kit.PARTS}
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); sc.camera = cam
    for i, v in enumerate(views):
        p, t, f, hide = VIEWS[v]; c = lambda q: Vector((q[0], -q[2], q[1])); cam.location = c(p); cam.data.lens = f; cam.rotation_euler = (c(t) - c(p)).to_track_quat('-Z', 'Y').to_euler(); hs = set(hide.split(','))
        g.hide_render = p[1] < 0
        for n, q in grp.items():
            o = bpy.data.objects.get(n)
            if o: o.hide_render = q['grp'] in hs or q['id'] in hs or q['internal']
        sc.render.filepath = path.replace('.png', f'_{v}.png'); bpy.ops.render.render(write_still=True)

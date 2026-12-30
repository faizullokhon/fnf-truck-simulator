"""Material library: name -> (base colour sRGB hex, metallic, roughness, extra).
The web app matches materials by NAME, so keep the names if you replace parts in Blender."""
import bpy
MATS = {
    'paint': ('#eceef0', .0, .30, {'coat': 1}), 'paint_in': ('#3c4045', .0, .75, {}), 'trim': ('#8c8a84', .0, .85, {}),
    'plastic': ('#1d1f22', .0, .62, {}), 'gloss': ('#0e0f11', .0, .22, {'coat': .6}), 'chrome': ('#dfe3e6', 1., .10, {}),
    'alu': ('#a9adb1', .9, .48, {}), 'alu_raw': ('#b9bcc0', .95, .36, {}), 'alu_polish': ('#d6d9dc', 1., .20, {}),
    'iron': ('#4b4f54', .55, .62, {}), 'detroit': ('#5d646b', .45, .55, {}), 'cover': ('#17191b', .0, .50, {}),
    'steel': ('#85898e', .95, .38, {}), 'zinc': ('#b7b6a9', .95, .34, {}), 'stainless': ('#c3c6c9', 1., .24, {}), 'machined': ('#c9ccd0', 1., .22, {}),
    'heat': ('#8d7a68', .9, .45, {}), 'heatshield': ('#b8bbbe', .95, .34, {}), 'rust': ('#6b4a3a', .4, .85, {}),
    'rubber': ('#18191b', .0, .85, {}), 'tire': ('#1b1c1e', .0, .90, {}), 'tire_text': ('#3a3c3f', .0, .85, {}), 'hose': ('#1c1d20', .0, .60, {}), 'hose_blue': ('#1f4f9c', .0, .55, {}),
    'belt': ('#151618', .0, .75, {}), 'loom': ('#232427', .0, .80, {}), 'conn': ('#2a2c30', .0, .5, {}), 'conn_lock': ('#c8742a', .0, .5, {}),
    'brass': ('#b08d45', 1., .34, {}), 'copper': ('#b4683f', 1., .32, {}), 'pulley': ('#2c2f33', .7, .42, {}),
    'glass': ('#9db4be', .0, .04, {'alpha': .22}), 'lens': ('#e9eef2', .0, .06, {'alpha': .16}), 'lens_red': ('#b3121a', .0, .18, {'alpha': .92}), 'lens_amber': ('#e08a12', .0, .18, {'alpha': .92}),
    'led': ('#ffffff', .0, .3, {}), 'reflector': ('#e6eaee', 1., .08, {}),
    'red': ('#b51d22', .0, .45, {}), 'blue': ('#1d56b0', .0, .45, {}), 'yellow': ('#e2b213', .0, .45, {}), 'green': ('#2f8a4a', .0, .5, {}), 'white': ('#dcdcd6', .0, .5, {}),
    'poly': ('#e4e2d2', .0, .42, {'alpha': .80}), 'frame': ('#1f2124', .25, .55, {}), 'core': ('#74787c', .7, .55, {}), 'mesh': ('#101113', .2, .6, {}),
    'fabric': ('#41454b', .0, .95, {}), 'vinyl': ('#2b2d31', .0, .60, {}), 'dash': ('#33363b', .0, .72, {}), 'dash_lt': ('#77756f', .0, .78, {}), 'screen': ('#0b0d10', .0, .12, {}), 'carpet': ('#222326', .0, 1., {}),
    'tape': ('#e8e8e8', .0, .35, {}), 'plate': ('#a9adb1', .9, .42, {}), 'batt': ('#22252a', .0, .5, {}), 'filter': ('#d8c79a', .0, .95, {}), 'ceramic': ('#c9c2b2', .0, .9, {}), 'ceramic_d': ('#8c8478', .0, .9, {}), 'ceramic_g': ('#b8b48c', .0, .9, {}),
    'friction': ('#5a5148', .1, .9, {}), 'grease': ('#3a3326', .1, .35, {}), 'gauge': ('#0b0d10', .0, .3, {}), 'cluster': ('#0b0d10', .0, .3, {}), 'eld': ('#0b0d10', .0, .15, {}),
}
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c]
def make():
    for n, (h, me, ro, ex) in MATS.items():
        m = bpy.data.materials.get(n) or bpy.data.materials.new(n)
        try: m.use_nodes = True
        except Exception: pass
        b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
        b.inputs['Base Color'].default_value = (*lin(h), 1); b.inputs['Metallic'].default_value = me; b.inputs['Roughness'].default_value = ro
        if 'coat' in ex: b.inputs['Coat Weight'].default_value = ex['coat']; b.inputs['Coat Roughness'].default_value = .05
        if 'alpha' in ex: b.inputs['Alpha'].default_value = ex['alpha']
        m.diffuse_color = (*lin(h), 1)

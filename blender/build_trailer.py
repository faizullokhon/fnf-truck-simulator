"""Build the trailer scene:  python3 build_trailer.py [--no-ao] [--preview /tmp/t.png 'a|b']   then   node scripts/pack-model.mjs trailer"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_argv = sys.argv; sys.argv = [_argv[0], '--import-only']
import build as B
import bpy, mats, trailer, preview
sys.argv = _argv
mats.make(); trailer.build(); items = B.prepare(list(B.PARTS))
if '--no-ao' not in _argv: B.ao_bake(items)
obs, meta, tris = B.to_scene(items); print('trailer', len(items), 'parts, tris', tris)
if '--preview' in _argv:
    preview.VIEWS.update({'t34': ((-18.2, 3.1, -8.6), (-4.6, 1.75, 0), 40, ''), 'tf34': ((13.5, 3.0, -9.0), (-1.5, 1.8, 0), 40, ''), 'tan': ((-4.4, 1.9, -4.6), (-7.5, .65, 0), 40, 'trailer-box,trailer-floor,trailer-skirt,trailer-tape'), 'tanw': ((-5.2, 1.9, -2.9), (-7.5, .75, 0), 34, 'trailer-box,trailer-floor,trailer-skirt,trailer-tape,wheel-L1o,wheel-L1i,wheel-L2o,wheel-L2i'),
        'tund': ((-5.6, -2.2, -1.6), (-7.3, .8, 0), 30, ''), 'trear': ((-16, 2.2, -3.2), (-11, 1.9, 0), 45, ''), 'tnose': ((9.0, 2.0, -2.6), (4.6, 1.6, 0), 45, ''), 'tleg': ((3.6, 1.2, -4.6), (.9, .7, -.6), 45, 'trailer-skirt')})
    i = _argv.index('--preview'); preview.render(_argv[i + 1], _argv[i + 2].split('|'))
else:
    bpy.ops.preferences.addon_enable(module='io_scene_gltf2'); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(B.HERE, 'trailer.blend'), compress=True); B.export(obs, meta, 'trailer')

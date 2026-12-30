"""Build every part, bake ambient occlusion into vertex colours and export the GLBs.

    python3 build.py                     all trucks              (pip install bpy embreex trimesh)
    python3 build.py --trucks vnl-2018   only the shared parts and the named bodies
    python3 build.py --no-ao --only body --preview /tmp/p.png 'front34|side'
    blender -b -P build.py               from a normal Blender install

Output: blender/raw/common.glb (chassis, engine, cab, cabin: the same for every truck) and one raw/<truck>.glb with the
hood, grille, lamps, bumper and roof of each truck, plus public/models/*.parts.json. Then run scripts/pack-model.mjs.
"""
import sys, os, json, time, math, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
import kit, mats
from kit import PARTS
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'public', 'models')
MODS = ['body', 'chassis', 'engine', 'cab']


def smooth_normals(m, ang):
    """Corner normals: smooth below `ang` degrees; curved panels use the normals of the uncut surface."""
    v = m.v; F = m.f; nl = sum(len(q) for q in F)
    fn = np.zeros((len(F), 3)); 
    for i, q in enumerate(F):
        p = v[list(q)]; n = np.zeros(3)
        for k in range(1, len(q) - 1): n += np.cross(p[k] - p[0], p[k + 1] - p[0])
        fn[i] = n
    ar = np.linalg.norm(fn, axis=1); un = fn / (ar[:, None] + 1e-15)
    byv = [[] for _ in range(len(v))]
    for i, q in enumerate(F):
        for a in q: byv[a].append(i)
    c = math.cos(math.radians(ang)); out = np.zeros((nl, 3)); k = 0
    for i, q in enumerate(F):
        for a in q:
            L = byv[a]
            if len(L) == 1: out[k] = un[i]
            else:
                U = un[L]; w = (U @ un[i]) > c; n = fn[L][w].sum(0); l = np.linalg.norm(n); out[k] = n / l if l > 1e-15 else un[i]
            k += 1
    if m.nref:
        k = 0; cache = {}
        for i, q in enumerate(F):
            for a in q:
                for ri, (bv, N, V, T) in enumerate(m.nref):
                    key = (a, ri)
                    if key not in cache: cache[key] = bv.find_nearest_range(kit.Vector(v[a]), .0012) or []
                    best = None
                    for (loc, no, fi, d) in cache[key]:
                        tq = T[fi]; w = np.array([1 / (np.linalg.norm(V[j] - v[a]) + 1e-6) for j in tq]); n = (N[list(tq)] * w[:, None]).sum(0); n /= np.linalg.norm(n) + 1e-12
                        s = float(n @ un[i])
                        if abs(s) > .80 and (best is None or abs(s) > best[0]): best = (abs(s), n if s > 0 else -n)
                    if best is not None: out[k] = best[1]; break
                k += 1
    return out


def box_uv(m, un):
    uv = []
    for i, q in enumerate(m.f):
        a = int(np.argmax(np.abs(un[i]))); ij = {0: (2, 1), 1: (0, 2), 2: (0, 1)}[a]
        for j in q:
            if m.uv is not None and not np.isnan(m.uv[j][0]): uv.append(m.uv[j])
            else: uv.append((m.v[j][list(ij)] + 8) / 16)  # box mapping: 16 m of world space fits into 0..1
    return np.array(uv)


def clean(m):
    f = []; ms = []
    for q, mm in zip(m.f, m.m):
        u = list(dict.fromkeys(q))
        if len(u) > 2: f.append(tuple(u)); ms.append(mm)
    o = kit.M(m.v, f, ms, m.uv); o.nref = m.nref; return o


def ao_bake(items, rays=28, targets=None):
    import trimesh, embreex  # noqa: F401
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    V = []; T = []; own = []; k = 0
    for it in items:
        m = it['mesh']; t = [(q[0], q[i], q[i + 1]) for q in m.f for i in range(1, len(q) - 1)]
        V.append(m.v); T.append(np.array(t) + k); k += len(m.v)
    g = np.array([[1, 0, 0]] * 4 + [[0, 1, 0]] * 4 + [[0, 0, 1]] * 4)  # noqa
    ground = np.array([[-30, 0, -30], [30, 0, -30], [30, 0, 30], [-30, 0, 30]], float)
    def scene(sel):
        vs = [V[i] for i in sel] + [ground]; off = np.cumsum([0] + [len(a) for a in vs]); ts = [T[i] - sum(len(V[j]) for j in range(i)) + off[n] for n, i in enumerate(sel)]
        ts.append(np.array([[0, 2, 1], [0, 3, 2]]) + off[-2]); return RayMeshIntersector(trimesh.Trimesh(np.concatenate(vs), np.concatenate(ts), process=False))
    rng = np.random.default_rng(7); u = rng.random((rays, 2)); ph = 2 * math.pi * u[:, 0]; r = np.sqrt(u[:, 1]); H = np.c_[r * np.cos(ph), r * np.sin(ph), np.sqrt(1 - u[:, 1])]
    hoodish = {i for i, it in enumerate(items) if it['grp'] == 'hood'}; glass = {i for i, it in enumerate(items) if set(it['mesh'].m) <= {'glass', 'lens'}}
    allp = [i for i in range(len(items)) if i not in glass]
    noh = scene([i for i in allp if i not in hoodish]); full = scene(allp)
    done = {}
    for i, it in enumerate(items):
        if targets is not None and it not in targets: continue
        if it['shared'] and it['shared'] in done: it['ao'] = done[it['shared']]; continue
        n = it['cn']; P0 = it['mesh'].v[it['lv']] + n * .0025; sc = full if (i in hoodish or it['grp'] == 'body') else noh
        key = np.round(np.c_[P0, n], 3); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); p, nn = P0[ix], n[ix]
        a = np.where(np.abs(nn[:, [0]]) < .9, [[1, 0, 0]], [[0, 1, 0]]); t = np.cross(nn, a); t /= np.linalg.norm(t, axis=1)[:, None]; b = np.cross(nn, t)
        occ = np.zeros(len(p)); far = np.array(.9 if it['grp'] != 'interior' else .5)
        for h in H:
            d = t * h[0] + b * h[1] + nn * h[2]; loc, ri, _ = sc.intersects_location(p, d, multiple_hits=False)
            if len(ri): dist = np.linalg.norm(loc - p[ri], axis=1); occ[ri] += np.clip(1 - dist / far, 0, 1) ** .6
        it['ao'] = (1 - occ / rays)[inv.ravel()]
        if it['shared']: done[it['shared']] = it['ao']


def prepare(parts):
    out = []
    for it in parts:
        m = it['mesh'] = clean(it['mesh']); it['cn'] = smooth_normals(m, it['ang']); it['lv'] = np.array([a for q in m.f for a in q])
        un = np.array([np.cross(m.v[q[1]] - m.v[q[0]], m.v[q[2]] - m.v[q[0]]) for q in m.f]); it['uvs'] = box_uv(m, un); out.append(it)
    return out


def split_axles():
    """Suspension hardware on both axle groups becomes separate front and rear pieces, so each end can be shown on its own."""
    for it in [i for i in PARTS if i['asm'] == 'suspension' and i['inst'] in ('', 'R', 'L') and i['mesh'].v[:, 0].max() > -3 > i['mesh'].v[:, 0].min()]:
        m = it['mesh']; front = [m.v[list(q), 0].mean() > -3 for q in m.f]
        for inst, want in (('f', True), ('r', False)):
            keep = [i for i, f in enumerate(front) if f == want]; use = sorted({a for i in keep for a in m.f[i]}); ix = {a: k for k, a in enumerate(use)}
            n = kit.M(m.v[use], [tuple(ix[a] for a in m.f[i]) for i in keep], [m.m[i] for i in keep]); n.nref = m.nref; PARTS.insert(PARTS.index(it), dict(it, mesh=n, inst=(it['inst'] or 'X') + inst))
        PARTS.remove(it)


def to_scene(items):
    """Create Blender objects (Z up) and return them with the parts list the app reads."""
    tris = 0; meta = []; names = set(); cache = {}; obs = []
    for it in items:
        m = it['mesh']; nm = it['id'] + ('#' + it['inst'] if it['inst'] else ''); assert nm not in names, nm; names.add(nm)
        o = np.array(it['pivot']) if it['pivot'] is not None else np.zeros(3); n = sum(len(f) - 2 for f in m.f); tris += n
        meta.append(dict(n=nm, id=it['id'], inst=it['inst'], grp=it['grp'], ex=[round(float(e), 3) for e in it['ex']], p=[round(float(e), 5) for e in o], asm=it['asm'], int=int(it['internal']), tri=n))
        me = cache.get(it['shared']) if it['shared'] else None
        if me is None:
            me = bpy.data.meshes.new(nm); q = np.round(m.v - o, 6); me.from_pydata(np.c_[q[:, 0], -q[:, 2], q[:, 1]].tolist(), [], m.f)
            used = list(dict.fromkeys(m.m))
            for u in used: me.materials.append(bpy.data.materials[u])
            me.polygons.foreach_set('material_index', [used.index(u) for u in m.m]); me.polygons.foreach_set('use_smooth', [True] * len(m.f))
            if m.uv is not None:  # only the drawn-on surfaces need UVs; everything else is textured from its position in the app
                uvl = me.uv_layers.new(name='UVMap'); uvl.data.foreach_set('uv', it['uvs'].astype('f').ravel())
            cn = it['cn']; me.normals_split_custom_set(np.c_[cn[:, 0], -cn[:, 2], cn[:, 1]].tolist())
            if 'ao' in it:
                ca = me.color_attributes.new('AO', 'BYTE_COLOR', 'CORNER'); a = it['ao']; ca.data.foreach_set('color', np.c_[a, a, a, np.ones(len(a))].astype('f').ravel())
            if it['shared']: cache[it['shared']] = me
        ob = bpy.data.objects.new(nm, me); bpy.context.collection.objects.link(ob); ob.location = (o[0], -o[2], o[1]); obs.append(ob)
    return obs, meta, tris


def export(obs, meta, name):
    for o in bpy.context.scene.objects: o.select_set(o in obs)
    os.makedirs(os.path.join(HERE, 'raw'), exist_ok=True); os.makedirs(OUT, exist_ok=True)
    json.dump(meta, open(os.path.join(OUT, name + '.parts.json'), 'w'), separators=(',', ':'))
    bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, 'raw', name + '.glb'), export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', export_apply=False)


def main():
    argv = sys.argv; t0 = time.time(); mats.make(); log = lambda *a: print(*a, f'{time.time() - t0:.0f}s', flush=True)
    import body, styles
    only = argv[argv.index('--only') + 1].split(',') if '--only' in argv else MODS; first = 'cascadia-2020'; ao = '--no-ao' not in argv
    trucks = argv[argv.index('--trucks') + 1].split(',') if '--trucks' in argv else list(styles.STYLES)
    for n in only: importlib.import_module(n).build(); log(n, 'parts', len(PARTS))
    split_axles(); items = prepare(list(PARTS))
    if ao: ao_bake(items)
    common = [i for i in items if not styles.varies(i)]; own = [i for i in items if styles.varies(i)]; log('shaded')
    if '--preview' in argv:
        to_scene(items); i = argv.index('--preview'); import preview; preview.render(argv[i + 1], argv[i + 2].split('|')); return
    bpy.ops.preferences.addon_enable(module='io_scene_gltf2')
    oc, mc, tc = to_scene(common); oo, mo, to = to_scene(own); print('common', len(common), 'tris', tc, '| body', len(own), 'tris', to)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'cascadia-2020.blend'), compress=True)
    export(oc, mc, 'common'); export(oo, mo, first); log('exported', first)
    for ob in oo: bpy.data.objects.remove(ob)
    ids = sorted(m['n'] for m in mo)
    for n in trucks:
        if n == first: continue
        PARTS.clear(); body.build(n); own = prepare([p for p in PARTS if styles.varies(p)])
        if ao: ao_bake(common + own, targets=own)
        oo, mo, to = to_scene(own); assert sorted(m['n'] for m in mo) == ids, n; export(oo, mo, n); log('exported', n, 'tris', to)
        for ob in oo: bpy.data.objects.remove(ob)


if '--import-only' not in sys.argv: main()

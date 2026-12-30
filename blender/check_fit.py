"""Fit check: parts that poke through the closed hood or the cab skin, and hood-vs-truck clearance while it tilts."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import mats; mats.make()
from kit import *
import body, chassis, engine, cab
import kit
STYLE = next((a for a in sys.argv[1:] if not a.startswith('-')), 'cascadia-2020')
body.build(STYLE)
for m in (chassis, engine, cab): m.build()
H = body.HB; bad = {}
cap = body.cap_grid(); lo = np.array([body.plan(y) for y in np.linspace(body.YB, body.YT, 20)])
CB = BVHTree.FromPolygons([Vector(p) for p in cap.reshape(-1, 3)], [(i * cap.shape[1] + j, (i + 1) * cap.shape[1] + j, (i + 1) * cap.shape[1] + j + 1, i * cap.shape[1] + j + 1) for i in range(cap.shape[0] - 1) for j in range(cap.shape[1] - 1)])
for p in kit.PARTS:
    v = p['mesh'].v
    if p['grp'] != 'hood' and p['id'] not in ('cab-shell', 'windshield', 'wiper', 'bumper', 'fog-light', 'hood-latch', 'sun-visor', 'door', 'mirror', 'marker-light', 'cab-floor', 'side-skirt'):
        q = v[(v[:, 0] > -.49) & (v[:, 0] < 1.2) & (v[:, 1] > .9)]
        for a in q[:: max(1, len(q) // 1500)]:
            h = H.ray_cast(Vector((a[0], 4, a[2])), Vector((0, -1, 0)))
            if h[0] and a[1] > h[0].y - .004: bad.setdefault(p['id'] + '#' + p['inst'], []).append((round(a[1] - h[0].y, 3), [round(float(c), 2) for c in a]))
            elif not h[0] and abs(a[2]) < 1.3 and p['id'] not in ('mirror',): bad.setdefault('outside ' + p['id'] + '#' + p['inst'], []).append((0, [round(float(c), 2) for c in a]))
    if p['asm'] == 'cabin' and p['id'] != 'apu':
        for a in v[:: max(1, len(v) // 2000)]:
            if a[1] > body.YT:
                h = CB.ray_cast(Vector((a[0], 6, a[2])), Vector((0, -1, 0)))
                if not h[0] or a[1] > h[0].y - .02: bad.setdefault('roof ' + p['id'], []).append((0, [round(float(c), 2) for c in a]))
            else:
                w, aa, n, xc = body.cabpar(a[1]); lim = w if a[0] < xc else w * max(0, 1 - min(1, (a[0] - xc) / aa) ** n) ** (1 / n)
                if abs(a[2]) > lim - .02: bad.setdefault('side ' + p['id'], []).append((0, [round(float(c), 2) for c in a]))
for k, q in bad.items(): print(k, len(q), max(q))
if '--quick' in sys.argv: sys.exit()
# hood tilt clearance against bumper, hinge and cooling package
hood = np.concatenate([p['mesh'].v for p in kit.PARTS if p['grp'] == 'hood' and p['id'] != 'hood-mirror']); hood = hood[::7]
import json; PV = np.array((1.238, .866)); fixed = [p for p in kit.PARTS if p['id'] in ('bumper', 'fog-light', 'radiator', 'charge-air-cooler', 'ac-condenser')]
trees = {p['id'] + p['inst']: BVHTree.FromPolygons([Vector(x) for x in p['mesh'].v], p['mesh'].f) for p in fixed}
for deg in (0, 5, 10, 20, 30, 40, 50, 58):
    a = math.radians(-deg); c, s = math.cos(a), math.sin(a); q = hood.copy(); dx, dy = hood[:, 0] - PV[0], hood[:, 1] - PV[1]; sl = 0
    q[:, 0] = PV[0] + dx * c - dy * s + sl; q[:, 1] = PV[1] + dx * s + dy * c; r = {}
    for k, t in trees.items():
        n = 0
        for x in q[(q[:, 0] > .75) & (q[:, 1] < 1.9)]:
            f = t.find_nearest(Vector(x), .004)
            n += f[0] is not None
        r[k] = n
    print(deg, r, 'max x', round(q[:, 0].max(), 2))

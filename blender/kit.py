"""Geometry kit for the FNF truck generator.

Coordinates used by every script here (glTF convention, metres):
    +X = forward (towards the bumper)   +Y = up   +Z = passenger side
    -Z = driver side.  X = 0 is the steer-axle centre, Y = 0 is the ground.
Left/right always means "seated driver looking forward".
"""
import math
import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

PI = math.pi
AX = {'x': 0, 'y': 1, 'z': 2}


class M:
    """Light mesh: vertices, faces, one material name per face, optional UVs and normals."""

    def __init__(s, v, f, m='steel', uv=None):
        s.v = np.asarray(v, float).reshape(-1, 3)
        s.f = [tuple(int(i) for i in q) for q in f]
        s.m = [m] * len(s.f) if isinstance(m, str) else list(m)
        s.uv = None if uv is None else np.asarray(uv, float)
        s.nref = None  # list of (BVHTree, smooth normals) used to keep curved panels smooth after cuts

    def copy(s):
        o = M(s.v.copy(), s.f, s.m, None if s.uv is None else s.uv.copy())
        o.nref = s.nref
        return o

    def t(s, x=0, y=0, z=0):
        o = s.copy(); o.v += (x, y, z); return o

    def r(s, axis, deg, about=(0, 0, 0)):
        o = s.copy(); a = math.radians(deg); c, n = math.cos(a), math.sin(a)
        R = {'x': [[1, 0, 0], [0, c, -n], [0, n, c]], 'y': [[c, 0, n], [0, 1, 0], [-n, 0, c]],
             'z': [[c, -n, 0], [n, c, 0], [0, 0, 1]]}[axis]
        o.v = (o.v - about) @ np.array(R).T + about
        return o

    def s(s, x=1, y=None, z=None):
        y = x if y is None else y; z = x if z is None else z
        o = s.copy(); o.v = o.v * (x, y, z)
        if x * y * z < 0:
            o.f = [q[::-1] for q in o.f]
        return o

    def mz(s):
        return s.s(1, 1, -1)

    def mat(s, m):
        o = s.copy(); o.m = [m] * len(o.f); return o

    def __add__(s, b):
        return J(s, b)

    @property
    def lo(s): return s.v.min(0)

    @property
    def hi(s): return s.v.max(0)


def J(*ms):
    out = []
    def flat(q):
        for a in q:
            if isinstance(a, (list, tuple)): flat(a)
            elif a is not None: out.append(a)
    flat(ms)
    if not out: return M(np.zeros((0, 3)), [])
    v = np.concatenate([a.v for a in out]); f = []; m = []; k = 0
    has = any(a.uv is not None for a in out); uv = [] if has else None
    refs = []
    for a in out:
        f += [tuple(i + k for i in q) for q in a.f]; m += a.m; k += len(a.v)
        if has: uv.append(a.uv if a.uv is not None else np.full((len(a.v), 2), np.nan))
        if a.nref: refs += a.nref
    o = M(v, f, m, np.concatenate(uv) if has else None)
    o.nref = refs or None
    return o


def both(m):
    """Mirror a part to the other side of the truck and keep both."""
    return J(m, m.mz())


def fix(m):
    """Flip a closed solid if its winding points inwards."""
    vol = 0.0
    for q in m.f:
        a = m.v[q[0]]
        for i in range(1, len(q) - 1):
            vol += np.dot(a, np.cross(m.v[q[i]], m.v[q[i + 1]]))
    if vol < 0: m.f = [q[::-1] for q in m.f]
    return m


# ---------------------------------------------------------------- primitives
def box(x, y, z, c=.004, m='steel'):
    """Box centred on the origin with a chamfer c on every edge."""
    h = np.array([x, y, z]) / 2; c = min(c, h.min() * .9); vs = []; idx = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for a in range(3):
                    p = np.array([sx, sy, sz]) * h
                    for b in range(3):
                        if b != a: p[b] -= np.sign(p[b]) * c
                    idx[(sx, sy, sz, a)] = len(vs); vs.append(p)
    f = []; S = (-1, 1)
    for a in range(3):
        b, d = [i for i in range(3) if i != a]
        for s in S:
            q = []
            for sb, sd in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                k = [0, 0, 0]; k[a] = s; k[b] = sb; k[d] = sd; q.append(idx[(*k, a)])
            f.append(q)
    for a in range(3):  # edges running along axis a
        b, d = [i for i in range(3) if i != a]
        for sb in S:
            for sd in S:
                q = []
                for sa, w in ((-1, b), (1, b), (1, d), (-1, d)):
                    k = [0, 0, 0]; k[a] = sa; k[b] = sb; k[d] = sd; q.append(idx[(*k, w)])
                f.append(q)
    for sx in S:
        for sy in S:
            for sz in S: f.append([idx[(sx, sy, sz, a)] for a in range(3)])
    vs = np.array(vs)
    out = []
    for q in f:
        p = vs[q]; n = np.cross(p[1] - p[0], p[2] - p[0])
        out.append(q if np.dot(n, p.mean(0)) > 0 else q[::-1])
    return M(vs, out, m)


def rbox(x, y, z, r=.02, k=3, m='steel'):
    """Rounded box (radius r, k segments per quarter turn)."""
    h = np.array([x, y, z]) / 2; r = min(r, h.min()); g = h - r
    th = []
    for q in range(4):
        th += [(q * 90 + 90 * i / k, q) for i in range(k + 1)]
    ph = [(-90 + 90 * i / k, -1) for i in range(k + 1)] + [(90 * i / k, 1) for i in range(k + 1)]
    v = []
    for p, sp in ph:
        for t, q in th:
            cp, sn = math.cos(math.radians(p)), math.sin(math.radians(p)); a = math.radians(t)
            sx = 1 if q in (0, 3) else -1; sz = 1 if q in (0, 1) else -1
            v.append((sx * g[0] + r * cp * math.cos(a), sp * g[1] + r * sn, sz * g[2] + r * cp * math.sin(a)))
    n = len(th); f = []
    for i in range(len(ph) - 1):
        for j in range(n):
            a, b = i * n + j, i * n + (j + 1) % n
            f.append((a, a + n, b + n, b))
    f.append([q * (k + 1) for q in range(4)]); t0 = (len(ph) - 1) * n
    f.append([t0 + q * (k + 1) for q in (3, 2, 1, 0)])
    return M(v, f, m)


def lathe(prof, n=28, axis='y', m='steel', loop=False, arc=360, mats=None):
    """Revolve [(radius, height), ...]. Heights should rise along the outside of the shape."""
    P = list(prof); full = arc >= 360; cols = n if full else n + 1
    v = []; rows = []
    for r, h in P:
        if abs(r) < 1e-7:
            rows.append([len(v)] * cols); v.append((0, 0, h))
        else:
            rows.append(list(range(len(v), len(v) + cols)))
            for j in range(cols):
                a = math.radians(arc) * j / n; v.append((r * math.cos(a), r * math.sin(a), h))
    f = []; ms = []; R = len(P); rng = range(R if loop else R - 1)
    for i in rng:
        a, b = rows[i], rows[(i + 1) % R]
        for j in range(n):
            j2 = (j + 1) % cols
            q = [a[j], a[j2], b[j2], b[j]]; u = []
            for w in q:
                if w not in u: u.append(w)
            if len(u) > 2: f.append(u); ms.append(mats[i] if mats else m)
    if loop and not full:
        f.append([rows[i][0] for i in range(R)]); ms.append(m)
        f.append([rows[i][n] for i in range(R)][::-1]); ms.append(m)
    v = np.array(v)
    v = {'z': v, 'x': v[:, [2, 0, 1]], 'y': v[:, [1, 2, 0]]}[axis]
    return M(v, f, ms)


def cyl(r, h, axis='y', n=24, c=.003, m='steel', r2=None):
    r2 = r if r2 is None else r2; c = min(c, h * .45, r * .9, r2 * .9)
    return lathe([(0, -h / 2), (r - c, -h / 2), (r, -h / 2 + c), (r2, h / 2 - c), (r2 - c, h / 2), (0, h / 2)], n, axis, m)


def ring(ro, ri, h, axis='y', n=32, c=.002, m='steel', arc=360):
    return lathe([(ri, -h / 2), (ro - c, -h / 2), (ro, -h / 2 + c), (ro, h / 2 - c), (ro - c, h / 2), (ri, h / 2)], n, axis, m, True, arc)


def torus(R, r, axis='y', n=32, k=10, m='rubber', arc=360):
    p = [(R + r * math.cos(a), r * math.sin(a)) for a in (2 * PI * i / k for i in range(k))]
    return lathe(p, n, axis, m, True, arc)


def ball(r, n=16, m='steel'):
    return lathe([(r * math.cos(a), r * math.sin(a)) for a in (-PI / 2 + PI * i / (n // 2) for i in range(n // 2 + 1))], n, 'y', m)


def crom(pts, step=.03, closed=False):
    """Centripetal Catmull-Rom curve resampled at roughly `step` metres."""
    P = np.asarray(pts, float)
    if len(P) == 2 and not closed: return P
    Q = np.vstack([P[-1], P, P[0], P[1]]) if closed else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(len(Q) - 3):
        a, b, c, d = Q[i:i + 4]; t = [0]
        for u, w in ((a, b), (b, c), (c, d)): t.append(t[-1] + max(np.linalg.norm(w - u), 1e-6) ** .5)
        k = max(2, int(math.ceil(np.linalg.norm(c - b) / step)))
        for s in np.linspace(t[1], t[2], k, endpoint=False):
            A1 = (t[1] - s) / (t[1] - t[0]) * a + (s - t[0]) / (t[1] - t[0]) * b
            A2 = (t[2] - s) / (t[2] - t[1]) * b + (s - t[1]) / (t[2] - t[1]) * c
            A3 = (t[3] - s) / (t[3] - t[2]) * c + (s - t[2]) / (t[3] - t[2]) * d
            B1 = (t[2] - s) / (t[2] - t[0]) * A1 + (s - t[0]) / (t[2] - t[0]) * A2
            B2 = (t[3] - s) / (t[3] - t[1]) * A2 + (s - t[1]) / (t[3] - t[1]) * A3
            out.append((t[2] - s) / (t[2] - t[1]) * B1 + (s - t[1]) / (t[2] - t[1]) * B2)
    if not closed: out.append(P[-1])
    return np.array(out)


def frames(p, closed=False, up=None):
    T = np.gradient(p, axis=0)
    if closed: T = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    N = np.zeros_like(p)
    if up is not None:
        for i in range(len(p)):
            n = np.array(up, float) - np.dot(up, T[i]) * T[i]; N[i] = n / (np.linalg.norm(n) + 1e-12)
    else:
        a = np.array([0, 1, 0]) if abs(T[0][1]) < .9 else np.array([1, 0, 0])
        n = a - np.dot(a, T[0]) * T[0]; N[0] = n / np.linalg.norm(n)
        for i in range(1, len(p)):
            n = N[i - 1] - np.dot(N[i - 1], T[i]) * T[i]; N[i] = n / (np.linalg.norm(n) + 1e-12)
    return T, N, np.cross(T, N)


def sweep(path, r=.01, n=10, m='rubber', step=.03, smooth=True, caps=True, closed=False, prof=None, up=None):
    """Sweep a circle (radius r, or function of 0..1) or a 2-D profile along a path."""
    p = crom(path, step, closed) if smooth else np.asarray(path, float)
    T, N, B = frames(p, closed, up); L = len(p); v = []
    for i in range(L):
        s = i / max(1, L - 1)
        if prof is None:
            rr = r(s) if callable(r) else r
            pts = [(rr * math.cos(2 * PI * j / n), rr * math.sin(2 * PI * j / n)) for j in range(n)]
        else: pts = prof(s) if callable(prof) else prof
        for a, b in pts: v.append(p[i] + a * N[i] + b * B[i])
    k = len(pts); f = []
    for i in range(L if closed else L - 1):
        i2 = (i + 1) % L
        for j in range(k): f.append((i * k + j, i * k + (j + 1) % k, i2 * k + (j + 1) % k, i2 * k + j))
    if caps and not closed:
        f.append(list(range(k))[::-1]); f.append([(L - 1) * k + j for j in range(k)])
    o = M(v, f, m)
    return fix(o) if prof is not None and (caps or closed) else o


def rect(w, h, c=0):
    a, b = w / 2, h / 2
    if not c: return [(-a, -b), (a, -b), (a, b), (-a, b)]
    return [(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)]


def rpoly(pts, r=.02, k=4):
    """Round the corners of a polygon. r may be a list with one radius per corner."""
    n = len(pts); P = [np.array(p, float) for p in pts]; out = []
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]; q = r[i] if isinstance(r, (list, tuple)) else r
        u = a - b; w = c - b; lu, lw = np.linalg.norm(u), np.linalg.norm(w); u /= lu; w /= lw
        ang = math.acos(max(-1, min(1, float(np.dot(u, w)))))
        if q <= 0 or ang > PI - .05: out.append(tuple(b)); continue
        d = min(q / math.tan(ang / 2), lu * .48, lw * .48)
        p0, p1 = b + u * d, b + w * d
        for j in range(k + 1):
            t = j / k; out.append(tuple((1 - t) ** 2 * p0 + 2 * t * (1 - t) * b + t * t * p1))
    return out


def area(p):
    p = np.asarray(p); x, y = p[:, 0], p[:, 1]
    return .5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))


def inset(poly, d):
    """Move a loop towards the material on its left by d (negative grows a CCW loop)."""
    P = np.asarray(poly, float); n = len(P); out = []
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]
        e1 = b - a; e2 = c - b; e1 /= np.linalg.norm(e1) + 1e-12; e2 /= np.linalg.norm(e2) + 1e-12
        n1 = np.array([-e1[1], e1[0]]); n2 = np.array([-e2[1], e2[0]]); q = n1 + n2
        out.append(b + q * d / max(.35, 1 + float(np.dot(n1, n2))))
    return np.array(out)


def ccw(p): return list(p) if area(p) > 0 else list(p)[::-1]


def circ(r, n=24, cx=0, cy=0): return [(cx + r * math.cos(2 * PI * i / n), cy + r * math.sin(2 * PI * i / n)) for i in range(n)]


def extr(poly, lo, hi, axis='z', c=.002, m='steel', holes=()):
    """Extrude a 2-D outline. axis z: (x,y)   axis x: (z,y)   axis y: (x,z)."""
    loops = [np.array(ccw(poly))] + [np.array(ccw(h)[::-1]) for h in holes]
    hh = ([lo, lo + c, hi - c, hi] if c > 0 else [lo, hi]); v = []; f = []; base = []
    for L in loops:
        k = len(L); I = inset(L, c) if c > 0 else L; b = len(v); base.append((b, k))
        for lv, h in enumerate(hh):
            for p in (I if c > 0 and lv in (0, 3) else L): v.append((p[0], p[1], h))
        for lv in range(len(hh) - 1):
            for j in range(k):
                j2 = (j + 1) % k; f.append((b + lv * k + j, b + lv * k + j2, b + (lv + 1) * k + j2, b + (lv + 1) * k + j))
    top = len(hh) - 1
    if len(loops) == 1:
        b, k = base[0]; f.append([b + j for j in range(k)][::-1]); f.append([b + top * k + j for j in range(k)])
    else:
        ids = []; ls = []
        for (b, k) in base:
            ids += [(b + j, b + top * k + j) for j in range(k)]; ls.append([Vector((v[b + j][0], v[b + j][1], 0)) for j in range(k)])
        for t in tessellate_polygon(ls):
            p = [v[ids[i][0]] for i in t]
            s = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])
            t = t if s > 0 else t[::-1]
            f.append([ids[i][1] for i in t]); f.append([ids[i][0] for i in t][::-1])
    v = np.array(v, float)
    v = {'z': v, 'x': v[:, [2, 1, 0]], 'y': v[:, [0, 2, 1]]}[axis]
    return fix(M(v, f, m))


# ---------------------------------------------------------------- hardware
def place(m, p, axis):
    """Turn a +Y part so that it points along `axis` (e.g. '+x', '-z') and move it to p."""
    s, a = (axis[0], axis[1]) if len(axis) == 2 else ('+', axis)
    o = {'+y': m, '-y': m.r('x', 180), '+x': m.r('z', -90), '-x': m.r('z', 90), '+z': m.r('x', 90), '-z': m.r('x', -90)}[s + a]
    return o.t(*p)


_bolt = {}


def bolt(p, axis='+y', r=.009, m='zinc', washer=True, h=None):
    k = (r, m, washer, h)
    if k not in _bolt:
        H = h or r * 1.1; q = []
        if washer: q.append(lathe([(r * 1.55, 0), (r * 1.55, r * .28), (0, r * .28)], 10, 'y', m))
        q.append(lathe([(r, r * .28), (r, H + r * .1), (r * .82, H + r * .28), (0, H + r * .28)], 6, 'y', m)); _bolt[k] = J(q)
    return place(_bolt[k], p, axis)


def bolts(pts, axis='+y', r=.009, m='zinc', washer=True): return J([bolt(p, axis, r, m, washer) for p in pts])


def bcirc(c, axis, R, n, r=.009, m='zinc', a0=0, washer=True):
    a = axis[1]; out = []
    for i in range(n):
        t = 2 * PI * i / n + a0; u, w = R * math.cos(t), R * math.sin(t)
        q = {'x': (0, u, w), 'y': (w, 0, u), 'z': (u, w, 0)}[a]
        out.append((c[0] + q[0], c[1] + q[1], c[2] + q[2]))
    return bolts(out, axis, r, m, washer)


def along(d, m):
    """Rotate a +Y part onto an arbitrary direction."""
    d = np.asarray(d, float); d = d / np.linalg.norm(d); y = np.array([0, 1, 0]); o = m.copy(); v = np.cross(y, d); c = float(np.dot(y, d))
    if c < -.9999: return m.r('x', 180)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); R = np.eye(3) + K + K @ K / (1 + c)
    o.v = o.v @ R.T; return o


def clamp(p, d, r, w=.013, m='stainless'):
    """Worm-drive hose clamp at p around a hose of radius r running along d."""
    a = ring(r + .0028, r + .0002, w, 'y', 22, .0006, m)
    a = a + box(.026, w * 1.05, .013, .002, m).t(0, 0, r + .008) + place(cyl(.0048, .036, 'y', 8, .001, m), (0, 0, r + .010), '+x')
    return along(d, a).t(*p)


def tbolt(p, d, r, w=.02, m='stainless'):
    a = ring(r + .0032, r + .0002, w, 'y', 24, .0008, m)
    for s in (-1, 1): a = a + place(cyl(.006, w, 'y', 8, .001, m), (s * .016, 0, r + .009), '+y')
    a = a + place(cyl(.0036, .062, 'y', 8, .001, m), (0, 0, r + .009), '+x') + place(cyl(.007, .008, 'y', 6, .001, m), (.028, 0, r + .009), '+x')
    return along(d, a).t(*p)


def hose(path, r, m='hose', clamps=(1, 1), n=14, step=.028, cl=clamp, inset_=.03):
    h = sweep(path, r, n, m, step); p = crom(path, step); out = [h]
    ends = ((p, clamps[0]), (p[::-1], clamps[1]))
    for q, on in ends:
        if not on: continue
        acc = 0; i = 0
        while i < len(q) - 2 and acc < inset_: acc += np.linalg.norm(q[i + 1] - q[i]); i += 1
        out.append(cl(q[i], q[i + 1] - q[i - 1] if i else q[1] - q[0], r))
    return J(out)


def loom(path, r=.009, m='loom', n=8, step=.03):
    return sweep(path, r, n, m, step)


def conn(p, axis='+y', s=1., m='conn'):
    """Sealed electrical connector with a short lead stub."""
    a = box(.026, .034, .018, .003, m).t(0, .017, 0) + box(.030, .008, .022, .002, m).t(0, .006, 0) + box(.010, .018, .006, .001, 'conn_lock').t(0, .02, .011)
    return place(a.s(s), p, axis)


def sensor(p, axis='+y', s=1.):
    a = lathe([(.013, 0), (.013, .012), (.009, .013), (.009, .03), (.011, .031), (.011, .05), (0, .05)], 6, 'y', 'brass') 
    return place((a + conn((0, .045, 0), '+y', .8)).s(s), p, axis)


def pulley(r, w=.03, ribs=8, hub=.02, m='pulley', spokes=0, axis='x'):
    pr = [(hub, -w * .2), (r * .72, -w * .2), (r * .78, -w / 2), (r + .004, -w / 2), (r + .004, -w / 2 + .002)]
    gw = (w - .005) / ribs
    for i in range(ribs):
        h = -w / 2 + .0025 + i * gw; pr += [(r, h), (r - gw * .55, h + gw / 2)]
    pr += [(r, w / 2 - .0025), (r + .004, w / 2 - .002), (r + .004, w / 2), (r * .78, w / 2), (r * .72, w * .12), (hub, w * .12)]
    return lathe(pr, 40, axis, m, True)


def hull(pts):
    P = sorted(set(map(tuple, pts)))
    def half(Q):
        h = []
        for p in Q:
            while len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0: h.pop()
            h.append(p)
        return h
    a, b = half(P), half(P[::-1]); return a[:-1] + b[:-1]


def belt(circles, x, w=.028, t=.005, m='belt'):
    """Belt around pulleys [(z, y, r)] at station x."""
    H = hull([p for (z, y, r) in circles for p in circ(r + .001, 40, z, y)]); H = np.array(H)
    seg = []
    for i in range(len(H)):
        a, b = H[i], H[(i + 1) % len(H)]; k = max(1, int(np.linalg.norm(b - a) / .04)); seg += [a + (b - a) * j / k for j in range(k)]
    H = np.array(seg); O = inset(H, -t); n = len(H); v = []
    for h in (-w / 2, w / 2):
        v += [(x + h, p[1], p[0]) for p in H] + [(x + h, p[1], p[0]) for p in O]
    f = []
    for j in range(n):
        k = (j + 1) % n; A, B, C, D = 0, n, 2 * n, 3 * n
        f += [(A + j, A + k, B + k, B + j), (C + j, D + j, D + k, C + k), (B + j, B + k, D + k, D + j), (A + j, C + j, C + k, A + k)]
    return fix(M(v, f, m))


def volute(R, r0, r1, m, turns=1.0, n=14, tail=.12, k=40):
    """Snail housing around the X axis: outlet leaves tangentially upwards on the +Z side at (0, tail, R)."""
    P = []; rad = []
    for i in range(k + 1):
        s = i / k; a = 2 * PI * turns * (s - 1); rr = r0 + (r1 - r0) * s
        P.append((0, (R) * math.sin(a), (R) * math.cos(a))); rad.append(rr)
    for i in range(1, 6): P.append((0, tail * i / 5, R)); rad.append(r1)
    rad = np.array(rad); L = len(P)
    return sweep(P, lambda s: float(np.interp(s * (L - 1), range(L), rad)), n, m, smooth=False)


# ---------------------------------------------------------------- curved panels and boolean cuts
def gnormals(G):
    du = np.gradient(G, axis=0); dv = np.gradient(G, axis=1); n = np.cross(du, dv); return n / (np.linalg.norm(n, axis=2)[..., None] + 1e-12)


def shell(G, t=.006, out=0., mo='paint', mi=None, flip=False):
    """Closed thin panel from a grid of points G[u][v]. `out` pushes the outer skin outwards."""
    G = np.asarray(G, float); N = gnormals(G); N = -N if flip else N; nu, nv = G.shape[:2]
    A = G + N * out; B = A - N * t; v = np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]); k = nu * nv; f = []; m = []; mi = mi or mo
    for i in range(nu - 1):
        for j in range(nv - 1):
            q = (i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1); q = q[::-1] if flip else q
            f.append(q); m.append(mo); f.append(tuple(a + k for a in q[::-1])); m.append(mi)
    rim = [(i, 0) for i in range(nu)] + [(nu - 1, j) for j in range(1, nv)] + [(i, nv - 1) for i in range(nu - 2, -1, -1)] + [(0, j) for j in range(nv - 2, 0, -1)]
    for a, b in zip(rim, rim[1:] + rim[:1]):
        i, j = a[0] * nv + a[1], b[0] * nv + b[1]; q = (i, i + k, j + k, j)
        f.append(q[::-1] if flip else q); m.append(mo)
    o = fix(M(v, f, m))
    tri = [tuple(q) for q in o.f]
    o.nref = [(BVHTree.FromPolygons([Vector(p) for p in v], tri), np.concatenate([N.reshape(-1, 3), -N.reshape(-1, 3)]), v, tri)]
    return o


def to_bm(m, mats):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in m.v]; bm.verts.ensure_lookup_table()
    for q, mm in zip(m.f, m.m):
        q = list(dict.fromkeys(q))
        if len(q) < 3: continue
        try: fc = bm.faces.new([vs[i] for i in q])
        except ValueError: continue
        if mm not in mats: mats.append(mm)
        fc.material_index = mats.index(mm)
    return bm


def boolean(a, cutters, op='DIFFERENCE', solver='EXACT', rim=None):
    """a (op) cutters. Cut walls take the material `rim` (default: the cutter's own)."""
    mats = []; me = bpy.data.meshes.new('a'); bm = to_bm(a, mats); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('a', me); bpy.context.collection.objects.link(ob); objs = [ob]
    for c in cutters if isinstance(cutters, (list, tuple)) else [cutters]:
        cc = c.mat(rim) if rim else c
        mc = bpy.data.meshes.new('c'); bm = to_bm(cc, mats); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(mc); bm.free()
        co = bpy.data.objects.new('c', mc); bpy.context.collection.objects.link(co); objs.append(co)
        md = ob.modifiers.new('b', 'BOOLEAN'); md.object = co; md.operation = op; md.solver = solver
        md.material_mode = 'TRANSFER'
    for i, o in enumerate(objs):
        idx = np.zeros(len(o.data.polygons), dtype=np.int32); o.data.polygons.foreach_get('material_index', idx)
        o.data.materials.clear()
        for k in mats: o.data.materials.append(bpy.data.materials.get(k) or bpy.data.materials.new(k))
        o.data.polygons.foreach_set('material_index', idx)
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); me2 = ev.to_mesh()
    v = np.array([p.co[:] for p in me2.vertices]) if len(me2.vertices) else np.zeros((0, 3))
    names = [s.material.name if s.material else mats[0] for s in ev.material_slots] or mats
    f = [tuple(p.vertices) for p in me2.polygons]; m = [names[p.material_index] if p.material_index < len(names) else mats[0] for p in me2.polygons]
    ev.to_mesh_clear()
    for o in objs:
        d = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(d)
    o = M(v, f, m); o.nref = a.nref
    if not len(v): print('WARNING: empty boolean', op)
    return o


def bspline(net, nu, nv):
    """Clamped bicubic B-spline surface through a control net[u][v]."""
    net = np.asarray(net, float)
    def basis(n, k):
        kn = [0] * 3 + list(np.linspace(0, 1, n - 2)) + [1] * 3; t = np.linspace(0, 1 - 1e-9, k); out = np.zeros((k, n))
        for a, u in enumerate(t):
            N = [1. if kn[i] <= u < kn[i + 1] else 0. for i in range(len(kn) - 1)]
            for p in range(1, 4):
                N = [((u - kn[i]) / (kn[i + p] - kn[i]) * N[i] if kn[i + p] > kn[i] else 0) +
                     ((kn[i + p + 1] - u) / (kn[i + p + 1] - kn[i + 1]) * N[i + 1] if kn[i + p + 1] > kn[i + 1] else 0) for i in range(len(N) - 1)]
            out[a] = N[:n]
        return out
    A, B = basis(net.shape[0], nu), basis(net.shape[1], nv)
    return np.einsum('ui,ijk,vj->uvk', A, net, B)


# ---------------------------------------------------------------- registry
PARTS = []


def P(pid, mesh, grp='chassis', inst='', ex=(0, 0, 0), asm='', internal=False, shared='', ang=33, pivot=None):
    """Register one selectable part.
    grp: what it moves with; ex: exploded-view offset (m); asm: assembly for the exploded view;
    internal: only drawn when a mode needs it; pivot: node origin."""
    if not len(mesh.f): print('EMPTY PART', pid, inst); return
    PARTS.append(dict(id=pid, mesh=mesh, grp=grp, inst=inst, ex=ex, asm=asm, internal=internal, shared=shared, ang=ang, pivot=pivot))

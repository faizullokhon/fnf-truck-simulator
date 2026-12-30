"""Exterior body: hood, cab, sleeper, fairings, lights, mirrors."""
from kit import *
from styles import STYLES

W = 1.13          # cab half width at the belt line
YB, YC, YT = 1.22, 1.98, 2.88   # cab bottom, cowl, roof joint
XR = -3.73        # back of sleeper


def cabpar(y):
    w = W if y < 2.0 else W - .035 * ((y - 2.0) / .88) ** 1.5
    a = float(np.interp(y, [YB, 1.5, YC, YT], [.30, .32, .50, .42])); n = float(np.interp(y, [YB, 1.55, 1.8, YC], [9, 8, 4.2, 2.6]))
    xf = float(np.interp(y, [YB, YC, 2.4, YT], [-.545, -.55, -.765, -1.07])); return w, a, n, xf - a


def plan(y, k=44):
    w, a, n, xc = cabpar(y); side = np.linspace(XR, xc, 30, endpoint=False); L = [(x, y, w) for x in side]; F = []
    for t in np.linspace(0, PI, k):
        c, s = math.cos(t), math.sin(t); F.append((xc + a * abs(s) ** (2 / n), y, math.copysign(w * abs(c) ** (2 / n), c)))
    return L + F + [(x, y, -w) for x in side[::-1]]


def cap_grid(nx=46, nt=56):
    w0, a, n, xc = cabpar(YT); x1, L = ST['roof']['front'], 1.68; xf = xc + a; G = []
    xs = np.concatenate([xf - .0005 - .42 * (np.linspace(0, 1, 16) ** 2), np.linspace(xf - .47, XR, nx - 16)])
    for x in xs:
        w = w0 if x <= xc else w0 * max(1e-4, 1 - ((x - xc) / a) ** n) ** (1 / n)
        t = max(0., (x - x1) / (xf - x1)); H = 1.03 * max(0., 1 - t ** ST['roof']['curve']) ** ST['roof']['fall'] + 1e-4
        m = 2.5 + 2.6 * (1 - t) ** .8; row = []
        for q in np.linspace(0, PI, nt):
            c, s = math.cos(q), math.sin(q); row.append((x, YT + H * abs(s) ** (2 / m), math.copysign(w * abs(c) ** (2 / m), c)))
        G.append(row)
    return np.array(G)


def hood_net():
    R = [
        [(-.50, 2.015, 0), (-.50, 2.005, .45), (-.50, 1.955, .84), (-.50, 1.80, .985), (-.50, 1.62, 1.06), (-.50, 1.48, 1.11), (-.50, 1.34, 1.145), (-.50, 1.1, 1.155), (-.50, .86, 1.155)],
        [(-.35, 1.985, 0), (-.35, 1.975, .44), (-.35, 1.925, .82), (-.35, 1.76, .955), (-.35, 1.57, 1.04), (-.35, 1.45, 1.115), (-.35, 1.32, 1.18), (-.35, 1.09, 1.19), (-.35, .86, 1.19)],
        [(-.15, 1.94, 0), (-.15, 1.93, .42), (-.15, 1.875, .79), (-.15, 1.70, .92), (-.15, 1.49, 1.01), (-.15, 1.405, 1.115), (-.15, 1.295, 1.205), (-.15, 1.07, 1.215), (-.15, .86, 1.215)],
        [(.15, 1.87, 0), (.15, 1.86, .40), (.15, 1.80, .75), (.15, 1.62, .88), (.15, 1.415, .985), (.15, 1.355, 1.105), (.15, 1.265, 1.205), (.15, 1.05, 1.215), (.15, .86, 1.215)],
        [(.50, 1.785, 0), (.50, 1.775, .37), (.50, 1.70, .70), (.50, 1.52, .83), (.50, 1.35, .95), (.50, 1.30, 1.07), (.50, 1.22, 1.175), (.50, 1.03, 1.195), (.50, .86, 1.195)],
        [(.82, 1.69, 0), (.82, 1.678, .35), (.82, 1.60, .65), (.81, 1.44, .78), (.80, 1.32, .90), (.79, 1.27, 1.01), (.78, 1.19, 1.11), (.78, 1.02, 1.14), (.78, .86, 1.14)],
        [(1.08, 1.60, 0), (1.07, 1.585, .33), (1.04, 1.51, .61), (1.0, 1.385, .75), (.97, 1.285, .87), (.95, 1.235, .96), (.94, 1.16, 1.04), (.95, 1.0, 1.075), (.95, .86, 1.075)],
        [(1.21, 1.52, 0), (1.20, 1.505, .32), (1.17, 1.43, .58), (1.13, 1.32, .72), (1.09, 1.24, .83), (1.06, 1.19, .91), (1.04, 1.12, .97), (1.04, .99, 1.0), (1.04, .86, 1.0)],
        [(1.25, 1.30, 0), (1.24, 1.29, .30), (1.21, 1.24, .54), (1.18, 1.17, .67), (1.15, 1.11, .77), (1.12, 1.07, .84), (1.10, 1.02, .90), (1.09, .94, .93), (1.085, .86, .94)],
        [(1.265, 1.06, 0), (1.255, 1.05, .29), (1.225, 1.03, .52), (1.20, 1.0, .645), (1.175, .98, .74), (1.15, .96, .81), (1.13, .94, .865), (1.112, .90, .90), (1.10, .86, .92)],
        [(1.27, .86, 0), (1.26, .86, .28), (1.235, .86, .50), (1.21, .86, .62), (1.19, .86, .71), (1.17, .86, .78), (1.15, .86, .83), (1.13, .86, .87), (1.11, .86, .90)]]
    h = ST['hood']; net = []
    for i, r in enumerate(R):
        r = np.array(r, float); k = np.interp(i, [3, 6, 8, 10], [0, .55, 1, 1]); top = np.array([1, 1, 1, .6, .25, 0, 0, 0, 0]) * np.interp(i, [2, 5, 7, 8, 9], [0, .7, 1, .5, 0])
        r[:, 0] += h['front'] * k * np.linspace(1, .5, 9); r[:, 1] += top * (h['lip'] * np.interp(i, [4, 6, 7], [0, .7, 1]) - h['drop'])
        r[:, 2] *= 1 + (h['narrow'] - 1) * np.interp(i, [1, 5], [0, 1]) * np.array([1, 1, 1, .8, .4, .1, 0, 0, 0])
        r[0, 1] += h['ridge'] * np.interp(i, [0, 3, 7, 8, 9], [0, 1, 1, .5, 0]); r = list(r); net.append([p * (1, 1, -1) for p in r[:0:-1]] + r)
    return np.array(net)


def hwidth(y, d=0.):
    """Half width of the grille opening at height y."""
    q = GR; m = 0.
    for i in range(len(q)):
        (a, b), (c, e) = q[i], q[(i + 1) % len(q)]
        if (b - y) * (e - y) <= 0 and b != e: m = max(m, abs(a + (c - a) * (y - b) / (e - b)))
    return m - d


def setup(name):
    """Choose the front-end style. Everything below reads these module globals."""
    global ST, HG, HB, GR, HL, GH
    ST = STYLES[name]; HG = bspline(hood_net(), 66, 89); HB = shell(HG, .006, flip=True).nref[0][0]
    g = ST['grille']; GH = (g[0][1], g[-1][1]); GR = rpoly([(-z, y) for z, y in g[:1]] + list(g) + [(-z, y) for z, y in g[:0:-1]], [ST['gr'][0]] + list(ST['gr']) + list(ST['gr'][:0:-1]), 6); HL = ST['lamp']


def hx(z, y):
    """X of the outer nose surface at (z, y)."""
    h = HB.ray_cast(Vector((2, y, z)), Vector((-1, 0, 0))); return h[0].x if h[0] else 1.0




def onnose(poly, off=0.):
    """Project a front-view outline [(z,y)] onto the nose."""
    out = []
    P0 = np.array(poly); n = len(P0)
    for i in range(n):
        a, b = P0[i], P0[(i + 1) % n]; k = max(1, int(np.linalg.norm(b - a) / .025))
        for j in range(k):
            z, y = a + (b - a) * j / k; out.append((hx(z, y) + off, y, z))
    return out


def build(name='cascadia-2020'):
    setup(name)
    # ------------------------------------------------------------ hood
    arch = extr(circ(.625, 64, 0, .50), .70, 1.5, 'z', 0)
    hl = extr(rpoly(HL, ST['lr'], 5), .55, 1.6, 'x', 0)
    hood = boolean(shell(HG, .007, 0, 'paint', 'paint_in', flip=True), [arch, arch.mz(), extr(GR, .95, 1.6, 'x', 0), hl, hl.mz()], rim='paint')
    # underside stiffeners and rear seal
    st = []
    under = lambda x, y, z: (x, min(y, (HB.ray_cast(Vector((x, 4, z)), Vector((0, -1, 0)))[0] or Vector((0, 9, 0))).y - .034), z)
    for z in (-.62, .62): st.append(sweep([under(*p) for p in ((-.40, 1.90 - .05, z * 1.10), (.2, 1.76, z * 1.02), (.7, 1.60, z * .88), (1.0, 1.42, z * .80))], .016, 8, 'paint_in'))
    seal = sweep([(-.505, y, z) for (_, y, z) in HG[0][12:77:4] * (1, .997, .997)], .011, 8, 'rubber')
    P('hood', J(hood, st, seal), 'hood', ex=(.6, 1.1, 0), asm='body')
    # fender lip and mud liner
    lip = []
    for a in np.linspace(-28, 157, 40):
        x, y = .632 * math.cos(math.radians(a)), .50 + .632 * math.sin(math.radians(a))
        if x > -.49 and y > .87: lip.append((x, y, None))
    pts = []
    for x, y, _ in lip:
        h = HB.ray_cast(Vector((x, y, 2)), Vector((0, 0, -1))); pts.append((x, y, h[0].z if h[0] else 1.2))
    lipm = sweep(pts, 0, 0, 'plastic', .03, prof=[(-.018, -.012), (.006, -.012), (.010, .010), (-.018, .010)], up=(0, 1, 0))
    liner = lathe([(.655, .62), (.655, 1.165)], 40, 'z', 'plastic', arc=140).r('z', 12).t(0, .50, 0)
    liner = J(liner, M(liner.v * (1, 1, 1), [q[::-1] for q in liner.f], 'plastic').t(0, .004, 0))
    liner = M(liner.v, [f for f in liner.f if liner.v[list(f)][:, 0].min() > -.49 and liner.v[list(f)][:, 1].min() > .86], 'plastic')
    for s, i in ((1, 'R'), (-1, 'L')): P('fender', J(lipm, liner).s(1, 1, s), 'hood', i, ex=(.4, .6, .5 * s), asm='body')
    # grille
    sm, sw = ST['surround']; ringp = onnose(GR, .004); sur = sweep(ringp, 0, 0, sm, smooth=False, closed=True, prof=[(-.016, -sw), (.016, -sw), (.012, sw * .86), (-.012, sw * .86)], up=(1, 0, 0))
    bars = []; y0, dy, th, kind = ST['bars']; bm = ST['barmat']; prof = {'bar': [(-.026, -th), (.020, -th * 1.18), (.030, 0), (.020, th * 1.18), (-.026, th)], 'slat': [(-.040, -th * .5), (.022, -th * 1.6), (.030, -th * .4), (.012, th), (-.040, th)], 'mesh': [(-.012, -th), (.010, -th), (.014, 0), (.010, th), (-.012, th)]}[kind]
    for y in np.arange(y0, GH[1] - dy * .35, dy):
        hw = hwidth(y, .010)
        if hw > .05: bars.append(sweep([(hx(z, y) - .022, y, z) for z in np.linspace(-hw, hw, 21)], 0, 0, bm, smooth=False, prof=prof, up=(1, 0, 0)))
    for z in ST['uprights']:
        ys = [y for y in np.linspace(GH[0] + .012, GH[1] - .012, 40) if hwidth(y, .012) > abs(z)]
        if len(ys) > 3: bars.append(sweep([(hx(z, y) - (.036 if kind != 'mesh' else .024), y, z) for y in np.linspace(ys[0], ys[-1], 9)], (.0055 if kind == 'mesh' else .009), 8, bm if kind == 'mesh' else 'plastic', smooth=False))
    sq = [(z * 1.02, y + (.004 if y > 1.2 else -.02)) for z, y in GR]; scr = extr(sq, 1.105, 1.110, 'x', 0, 'mesh')
    zb = hwidth(GH[0] + .02, .02); scr = J(scr, sweep([(hx(z, .91) - .05, .905, z) for z in np.linspace(-zb, zb, 9)], 0, 0, 'plastic', smooth=False, prof=rect(.10, .012, .002), up=(1, 0, 0)))
    P('grille', J(sur, bars, scr), 'hood', ex=(1.0, .35, 0), asm='body')
    # headlights
    HLr = rpoly(HL, ST['lr'], 5); thin = shell(HG, .004, .001, 'lens', flip=True); lens = boolean(thin, extr(np.array(inset(ccw(HLr), .003)), .55, 1.6, 'x', 0), 'INTERSECT', rim='lens')
    back = boolean(shell(HG, .004, -.085, 'gloss', flip=True), extr(np.array(inset(ccw(HLr), -.004)), .45, 1.6, 'x', 0), 'INTERSECT', rim='gloss')
    bez = []
    for z, y, r in ST['reflectors']:
        x = hx(z, y) - .035
        bez += [lathe([(.012, -.055), (r * .7, -.035), (r, 0), (r + .006, .001), (r + .006, -.004)], 28, 'x', 'reflector').t(x, y, z), ball(r * .55, 14, 'lens').s(.6, 1, 1).t(x - .02, y, z), cyl(.010, .004, 'x', 12, .001, 'led').t(x - .035, y, z)]
    line = lambda q, r, m, d: sweep([(hx(z, y) - d, y, z) for z, y in crom(np.array([(z, y, 0.) for z, y in q]), .02)[:, :2]] if len(q) > 2 else [(hx(z, y) - d, y, z) for z, y in np.linspace(q[0], q[1], 6)], r, 8, m, smooth=False)
    drl = line(ST['drl'], .008, 'led', .020); amb = line(ST['amber'], .013, 'lens_amber', .022)
    gask = sweep(onnose([p for p in HLr], .001), .004, 6, 'rubber', smooth=False, closed=True)
    L = J(lens, back, bez, drl, amb, gask)
    P('headlight', L, 'hood', 'R', ex=(.8, .5, .35), asm='body'); P('headlight', L.mz(), 'hood', 'L', ex=(.8, .5, -.35), asm='body')
    # hood-mounted mirrors, latches
    def hoodmir():
        a = sweep([(.42, 1.36, .93), (.50, 1.55, 1.02), (.54, 1.70, 1.10)], .013, 8, 'plastic'); return J(a, rbox(*ST['mirror'], .04, 4, 'gloss').r('y', 12).t(.56, 1.80, 1.12), rbox(.012, .20, .165, .005, 2, 'reflector').r('y', 12).t(.512, 1.80, 1.112), cyl(.026, .012, 'y', 14, .002, 'plastic').t(.42, 1.36, .93))
    # bumper
    BU = ST['bumper']; bx = lambda z: BU['x'] - BU['sweep'] * (abs(z) / 1.19) ** BU['power']; op = BU['opening']; both = lambda q, g=0.: [(-(q[0][0] + g), q[0][1] - g), (q[0][0] + g, q[0][1] - g), (q[1][0] + g, q[1][1] + g), (-(q[1][0] + g), q[1][1] + g)]
    path = [(x, z) for x, z in [(.70, 1.185), (.80, 1.18), (.88, 1.15)]] + [(bx(z), z) for z in np.linspace(1.10, 0, 26)]
    path = np.array(path + [(x, -z) for x, z in path[-2::-1]]); path = crom(np.c_[path[:, 0], np.zeros(len(path)), path[:, 1]], .03)
    prof = [(.842, -.085), (.85, -.03), (.83, .0), (.70, .012), (.60, .014), (.53, .010), (.50, .0), (.47, -.02), (.40, -.022), (.32, -.045), (.27, -.075)]
    T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.c_[-T[:, 2], 0 * T[:, 0], T[:, 0]]; N *= np.sign(N[len(N) // 2, 0])
    up = np.array([[p + n * o + (0, y, 0) for (y, o) in prof[:7]] for p, n in zip(path, N)]); lo_ = np.array([[p + n * o + (0, y, 0) for (y, o) in prof[6:]] for p, n in zip(path, N)])
    fog = extr(rpoly(BU['fog'], .03), .5, 1.6, 'x', 0); mid = extr(rpoly(both(op), .03), .9, 1.6, 'x', 0)
    b1 = boolean(shell(up, .006, 0, BU['skin'], 'plastic', flip=True), [fog, fog.mz(), mid], rim=BU['skin']); b2 = shell(lo_, .006, 0, 'plastic', flip=True)
    ins = extr(rpoly(both(op, .012), .03), BU['x'] - .080, BU['x'] - .074, 'x', 0, 'mesh'); slats = [sweep([(bx(z) - .012, y, z) for z in np.linspace(-1, 1, 13) * (np.interp(y, [op[0][1], op[1][1]], [op[0][0], op[1][0]]) + .008)], 0, 0, 'plastic', smooth=False, prof=rect(.03, .012, .003), up=(1, 0, 0)) for y in BU['slats']]
    hooks = [J(cyl(.03, .012, 'x', 18, .002, 'plastic').t(bx(max(.52, op[0][0] + .07)) + .01, .63, s * max(.52, op[0][0] + .07))) for s in (-1, 1)]
    brk = [box(.36, .16, .012, .003, 'frame').t(BU['x'] - .225, .66, s * .42) for s in (-1, 1)]
    P('bumper', J(b1, b2, ins, slats, hooks, brk), 'chassis', ex=(.9, -.05, 0), asm='body')
    yr = (op[0][1] + op[1][1]) / 2; P('radar-sensor', J(rbox(.040, .095, .115, .012, 3, 'gloss').t(BU['x'] - .016, yr, 0), box(.030, .115, .145, .006, 'plastic').t(BU['x'] - .045, yr, 0), box(.03, .06, .06, .004, 'frame').t(BU['x'] - .072, yr, 0)), 'chassis', ex=(1.25, -.05, 0), asm='body')
    def fogl():
        F = BU['fog']; zc = [sum(p[0] for p in F) / 4, sum(p[1] for p in F) / 4]; wz = max(p[0] for p in F) - min(p[0] for p in F); zz = [zc[0] - .06, zc[0] + .06] if wz > .19 else [zc[0]]
        back = extr(rpoly(inset(ccw(F), -.012), .03), bx(zc[0]) - .13, bx(zc[0]) - .12, 'x', 0, 'gloss')
        return J(back, *[J(lathe([(.02, -.035), (.036, -.01), (.043, 0), (.05, 0), (.05, -.006)], 24, 'x', 'reflector').t(x, zc[1], z), cyl(.044, .006, 'x', 24, .002, 'lens').t(x + .004, zc[1], z), cyl(.008, .004, 'x', 10, .001, 'led').t(x - .028, zc[1], z)) for z in zz for x in [bx(z) - .075]])
    P('fog-light', fogl(), 'chassis', 'R', ex=(1.1, -.05, .15), asm='body'); P('fog-light', fogl().mz(), 'chassis', 'L', ex=(1.1, -.05, -.15), asm='body')

    # ------------------------------------------------------------ cab and sleeper
    ys = np.concatenate([np.linspace(YB, YC, 9)[:-1], np.linspace(YC, YT, 14)]); G = np.array([plan(y) for y in ys]); base = shell(G, .028, 0, 'paint', 'trim', flip=True)
    if np.dot(gnormals(G)[4, 5], (0, 0, 1)) < 0: pass
    DP = [(-.93, 1.30), (-.93, 2.0), (-1.375, 2.80), (-1.90, 2.80), (-1.90, 1.30)]; DR = [.05, .10, .06, .05, .05]
    door = extr(rpoly(DP, DR, 5), .55, 1.6, 'z', 0); gap = extr(inset(ccw(rpoly(DP, DR, 5)), -.006), .55, 1.6, 'z', 0)
    WP = [(-1.045, 1.985), (-1.395, 2.665), (-1.835, 2.70), (-1.845, 1.90), (-1.30, 1.905)]; WR = [.05, .06, .06, .06, .20]; win = rpoly(WP, WR, 6)
    SW = rpoly([(-2.30, 2.12), (-2.95, 2.12), (-2.95, 2.50), (-2.36, 2.50)], .07, 6)
    WS = rpoly([(-.965, 2.035), (.965, 2.035), (.90, 2.80), (-.90, 2.80)], [.09, .09, .10, .10], 6)
    LD = rpoly([(-2.02, 1.30), (-2.62, 1.30), (-2.62, 1.86), (-2.02, 1.86)], .05, 5)
    cut = [gap, gap.mz(), extr(SW, .55, 1.6, 'z', 0), extr(SW, -1.6, -.55, 'z', 0), extr(WS, -1.45, .2, 'x', 0), extr(inset(ccw(LD), -.005), .55, 1.6, 'z', 0), extr(inset(ccw(LD), -.005), -1.6, -.55, 'z', 0), box(1.0, .72, .96, 0).t(-.5, 1.50, 0)]
    cab = boolean(base, cut, rim='paint')
    lug = [boolean(shell(G, .02, 0, 'paint', 'trim', flip=True), extr(LD, lo, hi, 'z', 0), 'INTERSECT', rim='paint') for lo, hi in ((.55, 1.6), (-1.6, -.55))]
    dog = J(box(.02, .60, .96, .004, 'paint_in').t(-.80, 1.52, 0), *[box(.27, .60, .02, .004, 'paint_in').t(-.675, 1.52, s * .48) for s in (-1, 1)], box(.27, .02, .96, .004, 'paint_in').t(-.675, 1.82, 0), rbox(.30, .10, .92, .03, 3, 'carpet').t(-.93, 1.265, 0))
    rear = np.array([p for p in cap_grid()[-1]]); poly = [(p[2] * .998, p[1] - .002) for p in rear] + [(-W * .998, YB), (W * .998, YB)]
    rw = extr(poly, XR - .012, XR + .02, 'x', .004, 'paint'); ribs = [box(.018, 2.2, .06, .006, 'paint').t(XR - .018, 2.4, z) for z in np.linspace(-.8, .8, 6)]
    grab = [sweep([(XR - .02, 1.7, z), (XR - .07, 1.72, z), (XR - .07, 2.28, z), (XR - .02, 2.30, z)], .012, 8, 'stainless') for z in (-.92,)]
    trim = boolean(boolean(shell(G, .012, -.024, 'dash', flip=True), extr(inset(ccw(WS), -.045), -1.45, .2, 'x', 0), 'INTERSECT', rim='dash'), extr(inset(ccw(WS), .010), -1.45, .3, 'x', 0), rim='dash')
    P('cab-shell', J(cab, lug, dog, rw, ribs, grab, trim), 'body', ex=(0, 1.6, 0), asm='body')
    flo = extr([(-.62, -1.06), (-.62, -.50), (-1.05, -.46), (-1.05, .46), (-.62, .50), (-.62, 1.06), (XR + .03, 1.10), (XR + .03, -1.10)], 1.20, 1.245, 'y', .003, 'carpet')
    P('cab-floor', flo, 'body', ex=(0, 1.6, 0), asm='body', internal=False)
    cap = shell(cap_grid(), .022, 0, 'paint', 'trim'); cg = cap_grid()
    if cap.nref[0][1][cg.shape[1] * 30 + 28][1] < 0: cap = shell(cap_grid(), .022, 0, 'paint', 'trim', flip=True)
    P('roof-fairing', cap, 'body', ex=(0, 2.1, 0), asm='body')
    # windshield glass, frit, wipers, visor
    ws = boolean(shell(G, .006, -.012, 'glass', flip=True), extr(inset(ccw(WS), -.012), -1.45, .2, 'x', 0), 'INTERSECT', rim='glass')
    fr = boolean(shell(G, .010, .003, 'gloss', flip=True), [extr(inset(ccw(WS), -.012), -1.45, .2, 'x', 0)], 'INTERSECT', rim='gloss'); fr = boolean(fr, extr(inset(ccw(WS), .022), -1.45, .3, 'x', 0), rim='gloss')
    CB = BVHTree.FromPolygons([Vector(p) for p in base.v], base.f)
    cx = lambda z, y: (CB.ray_cast(Vector((1, y, z)), Vector((-1, 0, 0)))[0] or Vector((-1, 0, 0))).x
    P('windshield', J(ws, fr), 'body', ex=(.5, 1.6, 0), asm='body')
    wip = []
    for z0, z1 in ((-.42, -.86), (.52, .06)):
        p = [(cx(z0, 2.01) + .03, 2.005, z0), (cx((z0 + z1) / 2, 2.05) + .028, 2.055, (z0 + z1) / 2), (cx(z1, 2.10) + .024, 2.10, z1)]
        wip += [sweep(p, .008, 6, 'plastic'), cyl(.02, .03, 'y', 12, .003, 'plastic').t(*p[0]), sweep([(cx(z, 2.052 + .11 * abs(z - z0) / .5) + .013, 2.052 + .11 * abs(z - z0) / .5, z) for z in np.linspace(z0 - .06 * np.sign(z0 - z1) * -1, z1 - .10, 10)], .006, 6, 'rubber')]
    cowl = shell(np.array([[(cx(z, 2.0) + d, y, z) for z in np.linspace(-.90, .90, 36)] for d, y in ((.004, 2.022), (.022, 2.012), (.034, 1.998), (.036, 1.975))]), .006, 0, 'plastic')
    P('wiper', J(wip, cowl), 'body', ex=(.6, 1.6, 0), asm='body')
    vd = 1. if ST['roof']['visor'] else .30
    vis = np.array([[(cx(z, 2.79) + .012 + (.075 * s - .02 * s * s) * vd, 2.905 - (.055 * s + .10 * s * s) * (1. if vd == 1. else .5), z) for z in np.linspace(-.93, .93, 30)] for s in np.linspace(0, 1, 6)])
    P('sun-visor', shell(vis, .005, 0, 'gloss'), 'body', ex=(.5, 1.9, 0), asm='body')
    # side glass in the sleeper
    for s, i in ((1, 'R'), (-1, 'L')):
        a = (.55, 1.6) if s > 0 else (-1.6, -.55)
        g = boolean(shell(G, .005, -.008, 'glass', flip=True), extr(inset(ccw(SW), -.01), *a, 'z', 0), 'INTERSECT', rim='glass')
        fr = boolean(boolean(shell(G, .008, .004, 'rubber', flip=True), extr(inset(ccw(SW), -.014), *a, 'z', 0), 'INTERSECT', rim='rubber'), extr(inset(ccw(SW), .012), *a, 'z', 0), rim='rubber')
        P('sleeper-window', J(g, fr), 'body', i, ex=(0, 1.6, .5 * s), asm='body')
        # doors
        a_ = extr(rpoly(DP, DR, 5), *a, 'z', 0)
        d = boolean(boolean(shell(G, .045, .0, 'paint', 'dash_lt', flip=True), a_, 'INTERSECT', rim='paint'), extr(win, *a, 'z', 0), rim='gloss')
        gl = boolean(shell(G, .005, -.014, 'glass', flip=True), extr(inset(ccw(win), -.012), *a, 'z', 0), 'INTERSECT', rim='glass')
        fm = boolean(boolean(shell(G, .009, .003, 'gloss', flip=True), extr(inset(ccw(win), -.014), *a, 'z', 0), 'INTERSECT', rim='gloss'), extr(inset(ccw(win), .014), *a, 'z', 0), rim='gloss')
        div = box(.022, .70, .02, .003, 'gloss').r('z', 27).t(-1.33, 2.27, 1.095)
        hd = J(rbox(.17, .035, .03, .012, 3, 'gloss').t(-1.77, 1.76, 1.147), box(.20, .06, .008, .003, 'plastic').t(-1.77, 1.765, 1.131))
        inn = J(rbox(.62, .07, .06, .02, 3, 'dash').t(-1.45, 1.70, 1.055), rbox(.55, .16, .05, .02, 3, 'dash').t(-1.45, 1.42, 1.06), rbox(.13, .03, .025, .008, 2, 'chrome').t(-1.20, 1.80, 1.065), sweep([(-1.05, 2.05, 1.06), (-1.10, 2.10, 1.02), (-1.30, 2.45, 1.02), (-1.36, 2.56, 1.045)], .013, 8, 'dash'))
        k = J(div, hd, inn).s(1, 1, s)
        P('door', J(d, gl, fm, k), 'door' + i, i, ex=(0, 1.2, 1.0 * s), asm='body', pivot=(-.955, 1.6, s * 1.10))
        # mirrors (mounted at the front of the door)
        mr = J(sweep([(-1.02, 2.02, 1.12), (-.96, 2.06, 1.22), (-.93, 2.12, 1.32)], .022, 10, 'gloss'), sweep([(-1.17, 2.52, 1.10), (-1.0, 2.56, 1.24), (-.94, 2.54, 1.33)], .016, 10, 'gloss'),
               rbox(.13, .62, .24, .055, 5, 'gloss').r('y', -9).t(-.92, 2.33, 1.38), rbox(.010, .36, .185, .004, 2, 'reflector').r('y', -9).t(-.987, 2.42, 1.385), rbox(.010, .16, .185, .004, 2, 'reflector').r('y', -9).t(-.987, 2.13, 1.385))
        P('mirror', mr.s(1, 1, s), 'door' + i, i, ex=(.3, 1.3, 1.3 * s), asm='body', pivot=(-.955, 1.6, s * 1.10))
        P('hood-mirror', hoodmir().s(1, 1, s), 'hood', i, ex=(.5, .9, .5 * s), asm='body')
        lat = J(rbox(.05, .11, .02, .008, 2, 'rubber').t(-.50, 1.30, 1.160), box(.03, .03, .02, .004, 'zinc').t(-.535, 1.25, 1.15))
        P('hood-latch', lat.s(1, 1, s), 'body', i, ex=(0, .3, .5 * s), asm='body')
        # side extender behind the sleeper
        e = np.array([[(x, y, 1.125 - .03 * ((XR - x) / .5) - .55 * max(0, (y - 3.35) / .55) ** 2.4) for y in np.linspace(1.28, 3.72, 26)] for x in np.linspace(XR + .005, XR - .46 , 8)])
        ex_ = J(shell(e, .02, 0, 'paint'), sweep([(XR - .47, y, 1.082 - .55 * max(0, (y - 3.35) / .55) ** 2.4) for y in np.linspace(1.28, 3.72, 14)], .013, 8, 'rubber'))
        P('side-extender', ex_.s(1, 1, s), 'body', i, ex=(-.5, .9, .6 * s), asm='body')
        # chassis side fairings
        def sk(x0, x1, y0=.36, y1=1.235, nx=14, m='paint', out=0, t=.008):
            return shell(np.array([[(x, y, 1.158 - .055 * ((y - .85) / .5) ** 2 * (1.0 if y < .85 else .5)) for y in np.linspace(y0, y1, 14)] for x in np.linspace(x0, x1, nx)]), t, out, m, 'plastic', flip=True)
        steps = [extr(rpoly([(-.99, y0), (-1.80, y0), (-1.80, y1), (-.99, y1)], .04, 4), .9, 1.4, 'z', 0) for y0, y1 in ((.47, .70), (.83, 1.07))]
        A = boolean(sk(-.50, -1.915), [arch] + steps, rim='plastic'); arL = []
        B = boolean(sk(-1.93, -3.62), [extr(rpoly([(-2.02, .80), (-2.24, .80), (-2.24, 1.02), (-2.02, 1.02)], .03), .9, 1.4, 'z', 0)] if s < 0 else [], rim='plastic') if s < 0 else sk(-1.93, -3.62)
        C = boolean(sk(-3.635, -4.52), extr(circ(.66, 48, -5.25, .5), .9, 1.4, 'z', 0), rim='plastic')
        flare = [sweep([(x0, .355, 1.103), (x1, .355, 1.103)], 0, 0, 'rubber', smooth=False, prof=rect(.012, .13, .003), up=(0, 0, 1)) for x0, x1 in ((-.68, -1.91), (-1.935, -3.615), (-3.64, -4.50))]
        brks = [J(box(.03, .05, .52, .004, 'frame').t(x, y, .88), box(.03, .5, .03, .003, 'frame').t(x, .85, 1.12)) for x in (-1.95, -2.75, -3.62, -4.3) for y in (1.16,)]
        P('side-skirt', J(A, B, C, flare, brks).s(1, 1, s), 'skirt', i, ex=(0, -.05, .9 * s), asm='body')
        tr = []
        for y, z0 in ((.47, 1.05), (.83, 1.03)):
            tr += [box(.80, .022, .20, .004, 'plate').t(-1.395, y + .012, z0)] + [cyl(.010, .007, 'y', 6, .002, 'plate').t(-1.395 + a, y + .026, z0 + b) for a in np.linspace(-.36, .36, 10) for b in (-.06, 0, .06)] + [box(.80, .22, .012, .003, 'plastic').t(-1.395, y + .12, z0 - .10)]
        P('step', J(tr).s(1, 1, s), 'chassis', i, ex=(0, -.05, .7 * s), asm='body')
        # marker and clearance lights
        P('marker-light', J(rbox(.10, .03, .016, .008, 2, 'lens_amber').t(-3.72 + .25, 1.29, 1.137), rbox(.10, .03, .016, .008, 2, 'lens_amber').t(-.80, 1.17, 1.150)).s(1, 1, s), 'body', i, ex=(0, 1.6, .7 * s), asm='body')
    ml = []
    for z in (-.62, -.17, 0, .17, .62):
        G2 = cap_grid(); q = CB; bv = BVHTree.FromPolygons([Vector(p) for p in cap.v], cap.f); h = bv.ray_cast(Vector((0, 3.22, z)), Vector((-1, 0, 0)))
        ml.append(rbox(.05, .035, .10, .014, 3, 'lens_amber').r('z', 38).t(h[0].x + .005, 3.22, z))
    P('marker-light', J(ml), 'body', 'roof', ex=(.3, 2.2, 0), asm='body')
    ant = J(sweep([(-1.10, 2.30, -1.38), (-1.12, 3.2, -1.40)], .004, 6, 'plastic'), cyl(.012, .07, 'y', 10, .003, 'plastic').t(-1.10, 2.68, -1.38))
    tape = [box(.008, .05, .30, .001, 'tape').t(XR - .03, 3.70, s * .72) for s in (-1, 1)] + [box(.008, .30, .05, .001, 'tape').t(XR - .03, 3.57, s * .85) for s in (-1, 1)]
    P('reflective-tape', J(tape, box(.004, .05, .55, .001, 'tape').t(-7.395, .92, 0)), 'chassis', ex=(-.6, .2, 0), asm='body')

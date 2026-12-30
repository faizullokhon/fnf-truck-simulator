"""Driver's cabin and sleeper. The gauge faces share one texture ('cluster') that the app draws live."""
from kit import *

ZD = -.50     # driver centre line
CW, CH = .50, .20   # cluster size


def quad(u0, v0, u1, v1, m='cluster', d=0.):
    """Rectangle in cluster space; UVs address the shared cluster texture."""
    p = [(d, (v - .5) * CH, (u - .5) * CW) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
    return M(p, [(0, 1, 2, 3)], m, [(u, v) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])


def disc(cu, cv, r, m='cluster', d=0., n=40):
    v = [(d, (cv - .5) * CH, (cu - .5) * CW)]; uv = [(cu, cv)]; f = []
    for i in range(n):
        a = 2 * PI * i / n; y, z = r * math.sin(a), r * math.cos(a); v.append((d, (cv - .5) * CH + y, (cu - .5) * CW + z)); uv.append((cu + z / CW, cv + y / CH)); f.append((0, 1 + i, 1 + (i + 1) % n))
    return M(v, f, m, uv)


def dash_loft(prof, inset=.045, n=33):
    """Dash section swept across the cab. Every point is pulled inside the curved cab skin, so the corners follow the windshield."""
    from body import cabpar
    pr = np.array(rpoly(prof, .025, 4)); k = len(pr); v = []; f = []
    for z in np.linspace(-1.055, 1.055, n):
        for x, y in pr:
            w, a, e, xc = cabpar(y); w -= inset; a -= inset; px, pz = x, z
            r = (max(0., (px - xc) / a) ** e + (abs(pz) / w) ** e) ** (1 / e)
            if r > 1: px = xc + (px - xc) / r if px > xc else px; pz /= r
            v.append((px, y, pz))
    for i in range(n - 1):
        for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; f.append((a, a + k, b + k, b))
    f += [tuple(range(k)), tuple(range((n - 1) * k, n * k))[::-1]]
    m = M(v, f, 'dash'); c = np.array(v).mean(0); p0 = m.v[list(f[k // 2])]; nn = np.cross(p0[1] - p0[0], p0[2] - p0[0])
    if nn @ (p0.mean(0) - np.array([c[0], c[1], p0[0][2]])) < 0: m = M(v, [q[::-1] for q in f], 'dash')
    return m


def on_dash(m): return m.r('z', -20).t(-.885, 1.925, ZD)


def build():
    g = 'body'; I = dict(asm='cabin')
    def prof(k):  # dash section, k = 1 for the driver binnacle
        return [(-.60, 1.40), (-.60, 1.97), (-.70, 2.005), (-.80, 2.01), (-.90 - .03 * k, 1.985), (-.93 - .03 * k, 1.955), (-.90, 1.78), (-.93, 1.70), (-.90, 1.52), (-.78, 1.40)]
    well = on_dash(box(.16, CH + .012, CW + .012, .004, 'gloss').t(-.08, 0, 0)); d = [boolean(dash_loft(prof(0)), well, rim='gloss')]
    bz = boolean(extr(rpoly([(-.72, 1.80), (-.72, 2.055), (-.86, 2.075), (-.985, 2.045), (-.935, 1.80)], .03, 4), ZD - .305, ZD + .305, 'z', .015, 'dash'), on_dash(box(.16, CH + .012, CW + .012, .004, 'gloss').t(-.08, 0, 0)), rim='gloss'); d.append(bz)
    d += [J(rbox(.10, .40, .40, .03, 4, 'dash').r('y', -14).t(-.915, 1.80, .02), rbox(.012, .13, .26, .008, 2, 'screen').r('y', -14).r('z', 0).t(-.972, 1.90, .035)), rbox(.03, .26, .46, .02, 3, 'dash_lt').t(-.925, 1.62, .62), rbox(.05, .02, .30, .008, 2, 'dash').t(-.945, 1.74, .62), rbox(.02, .10, .60, .02, 3, 'dash_lt').t(-.945, 1.87, .62)]
    for z, y in ((-.92, 1.90), (-.07, 2.0 - .005), (.14, 2.0 - .005), (.95, 1.90)): d.append(J(ring(.045, .036, .02, 'x', 28, .003, 'gloss'), *[box(.012, .005, .075, .001, 'plastic').t(-.002, a, 0) for a in (-.018, 0, .018)]).r('z', 0).t(-.955 if y < 1.95 else -.950, y - .015, z))
    d += [box(.02, .55, .50, .01, 'dash').r('z', 12).t(-.70, 1.50, ZD), rbox(.40, .10, .16, .03, 3, 'dash').t(-1.0, 1.30, .02), rbox(.10, .12, .13, .02, 3, 'dash').t(-1.18, 1.32, .02)]
    d = J(d)
    P('dashboard', d, g, ex=(0, 1.55, 0), **I)
    # instrument cluster: bezel plate plus one selectable face per gauge
    bz = on_dash(J(box(.012, CH, CW, .003, 'gloss').t(.010, 0, 0), *[ring(r + .005, r, .010, 'x', 40, .002, 'chrome').t(-.002, (v - .5) * CH, (u - .5) * CW) for u, v, r in ((.27, .50, .062), (.73, .50, .062), (.085, .72, .031), (.085, .27, .031), (.915, .72, .031), (.915, .27, .031))], disc(.27, .50, .062), disc(.73, .50, .062), quad(.415, .40, .585, .86), box(.004, CH, CW, .001, 'lens').t(-.022, 0, 0))); P('instrument-cluster', bz, g, ex=(-.25, 1.55, 0), **I)
    P('air-pressure-gauge', on_dash(J(disc(.085, .72, .031, d=-.004), disc(.085, .27, .031, d=-.004))), g, ex=(-.32, 1.55, 0), **I); P('coolant-temp-gauge', on_dash(disc(.915, .72, .031, d=-.004)), g, ex=(-.32, 1.55, 0), **I); P('oil-pressure-gauge', on_dash(disc(.915, .27, .031, d=-.004)), g, ex=(-.32, 1.55, 0), **I)
    P('fuel-gauge', on_dash(quad(.415, .07, .495, .37, d=-.002)), g, ex=(-.32, 1.55, 0), **I); P('def-gauge', on_dash(quad(.505, .07, .585, .37, d=-.002)), g, ex=(-.32, 1.55, 0), **I); P('warning-lights', on_dash(quad(.15, .885, .85, .985, d=-.002)), g, ex=(-.32, 1.55, 0), **I)
    # steering wheel and column
    C = np.array((-1.115, 1.865, ZD)); ax = np.array((-.62, .78, 0)); ax = ax / np.linalg.norm(ax)
    w = J(torus(.222, .0165, 'y', 56, 12, 'vinyl'), *[J(sweep([(math.cos(a) * .06, -.03, math.sin(a) * .06), (math.cos(a) * .14, -.022, math.sin(a) * .14), (math.cos(a) * .218, 0, math.sin(a) * .218)], 0, 0, 'vinyl', prof=rect(.016, .045, .005), up=(0, 1, 0))) for a in (math.radians(t) for t in (8, 172, 235, 305))], rbox(.20, .06, .17, .028, 4, 'vinyl').t(0, -.02, 0), *[rbox(.06, .018, .07, .008, 2, 'gloss').t(.0, .0, s * .115) for s in (-1, 1)], *[cyl(.006, .006, 'y', 10, .001, 'dash_lt').t(x, .010, s * z) for s in (-1, 1) for x in (-.016, .016) for z in (.10, .125)]); P('steering-wheel', along(ax, w).t(*C), g, ex=(-.35, 1.65, 0), **I)
    P('steering-column', J(sweep([C - ax * .04, C - ax * .30, (-.72, 1.42, ZD)], .030, 18, 'dash', smooth=False), along(ax, rbox(.12, .20, .13, .03, 3, 'dash')).t(*(C - ax * .17)), along(ax, J(sweep([(0, 0, -.06), (-.01, .01, -.14), (-.02, .012, -.215)], .009, 10, 'dash'), cyl(.011, .05, 'z', 12, .003, 'gloss').t(-.022, .012, -.235))).t(*(C - ax * .13))), g, ex=(0, 1.55, 0), **I)
    P('shift-stalk', along(ax, J(sweep([(0, 0, .06), (-.01, .008, .13), (-.02, .012, .20)], .0095, 12, 'dash'), rbox(.030, .026, .085, .010, 3, 'gloss').t(-.024, .014, .235), cyl(.0125, .018, 'z', 18, .002, 'chrome').t(-.024, .014, .285))).t(*(C - ax * .13)), g, ex=(-.2, 1.55, .3), **I)
    # dash valves and switches
    def knob(p, poly, m): return J(extr(rpoly([(z, y) for z, y in poly], .004, 2), -.012, .012, 'x', .005, m).t(-.040, 0, 0), cyl(.007, .05, 'x', 12, .001, 'chrome').t(-.012, 0, 0), ring(.016, .008, .006, 'x', 22, .001, 'gloss')).t(*p)
    dia = [(0, -.034), (.034, 0), (0, .034), (-.034, 0)]; oc = [(.031 * math.cos(PI / 8 + PI * i / 4), .031 * math.sin(PI / 8 + PI * i / 4)) for i in range(8)]
    P('parking-brake', knob((-.965, 1.700, -.095), dia, 'yellow'), g, ex=(-.25, 1.55, 0), **I); P('trailer-air-supply', knob((-.968, 1.700, -.005), oc, 'red'), g, ex=(-.25, 1.55, 0), **I)
    def rocker(z, y, x, m='gloss'): return J(box(.012, .040, .026, .003, 'plastic'), box(.010, .032, .019, .003, m).r('z', 8).t(-.006, 0, 0), box(.002, .003, .010, .0005, 'green').t(-.012, .010, 0)).t(x, y, z)
    P('diff-lock-switch', J(rocker(-.115, 1.775, -.962), rocker(-.084, 1.775, -.964)), g, ex=(-.25, 1.60, 0), **I); P('engine-brake-switch', J(rocker(-.050, 1.775, -.967), rocker(-.019, 1.775, -.969)), g, ex=(-.25, 1.60, 0), **I); P('fifth-wheel-switch', J(rocker(.012, 1.775, -.972), box(.004, .012, .024, .001, 'red').t(-.985, 1.802, .012), rocker(.043, 1.775, -.975)), g, ex=(-.25, 1.60, 0), **I)
    P('hvac-control', J(rbox(.014, .062, .20, .006, 2, 'gloss').r('y', -14).t(-.972, 1.625, .055), *[cyl(.019, .022, 'x', 24, .003, 'dash_lt').r('y', -14).t(-.985 + z * -.0, 1.625, z) for z in (-.01, .055, .12)]), g, ex=(-.25, 1.50, .1), **I)
    P('pedals', J(*[J(rbox(.020, h, wd, .006, 2, 'rubber').r('z', -28).t(-.80, y, ZD + z), sweep([(-.78, y + .05, ZD + z), (-.70, 1.62, ZD + z)], .008, 8, 'steel', smooth=False)) for z, y, h, wd in ((.02, 1.40, .10, .10), (.155, 1.38, .19, .065))], rbox(.02, .12, .10, .005, 2, 'rubber').r('z', -35).t(-.77, 1.34, ZD - .20)), g, ex=(0, 1.40, 0), **I)
    # ELD tablet and dash camera
    P('eld', J(rbox(.014, .155, .225, .010, 3, 'cover'), M([(-.0075, y, z) for y, z in ((-.066, -.10), (-.066, .10), (.066, .10), (.066, -.10))], [(0, 1, 2, 3)], 'eld', [(0, 0), (1, 0), (1, 1), (0, 1)])).r('z', -16).r('y', -18).t(-.965, 2.135, -.02) + sweep([(-.90, 2.0, .0), (-.93, 2.06, -.01), (-.955, 2.12, -.02)], .011, 10, 'cover'), g, ex=(-.25, 1.75, 0), **I)
    P('front-camera', J(rbox(.055, .050, .095, .012, 3, 'cover').t(-1.072, 2.692, -.075), cyl(.013, .016, 'x', 20, .003, 'gloss').t(-1.040, 2.690, -.075), cyl(.008, .010, 'x', 16, .002, 'lens').t(-1.032, 2.690, -.075), box(.05, .02, .07, .004, 'cover').t(-1.055, 2.724, -.075)), g, ex=(0, 1.75, -.1), **I)
    P('dash-camera', J(rbox(.06, .055, .13, .014, 3, 'cover').t(-1.075, 2.685, .10), cyl(.017, .02, 'x', 22, .003, 'gloss').t(-1.040, 2.685, .075), cyl(.010, .012, 'x', 18, .002, 'lens').t(-1.032, 2.685, .075), cyl(.013, .012, 'x', 18, .002, 'gloss').t(-1.108, 2.685, .13), box(.05, .02, .05, .004, 'cover').t(-1.055, 2.722, .10), sweep([(-1.07, 2.71, .14), (-1.10, 2.76, .30), (-1.12, 2.79, .60)], .003, 6, 'cover')), g, ex=(0, 1.75, .1), **I)
    P('overhead-console', J(rbox(.36, .12, 1.7, .04, 4, 'dash_lt').t(-1.36, 2.835, 0), *[rbox(.02, .075, .40, .012, 3, 'dash').t(-1.543, 2.83, z) for z in (-.55, 0, .55)], rbox(.10, .05, .18, .008, 2, 'cover').t(-1.52, 2.765, -.30), J(cyl(.028, .05, 'y', 16, .008, 'cover'), sweep([(0, -.02, 0), (.02, -.10, .02), (.04, -.04, .05)], .0035, 6, 'cover')).t(-1.50, 2.70, -.22)), g, ex=(0, 1.85, 0), **I)
    # seats
    def seat():
        cu = rbox(.50, .13, .52, .055, 5, 'fabric').t(0, .40, 0); bk = J(rbox(.13, .66, .50, .055, 5, 'fabric').t(0, .36, 0), *[rbox(.09, .60, .09, .04, 4, 'vinyl').t(.045, .34, s * .215) for s in (-1, 1)], rbox(.10, .20, .30, .045, 4, 'fabric').t(-.005, .79, 0)).r('z', 12).t(-.235, .42, 0)
        return J(cu, *[rbox(.44, .10, .08, .035, 4, 'vinyl').t(.01, .42, s * .235) for s in (-1, 1)], bk, *[rbox(.30, .045, .06, .02, 3, 'vinyl').t(-.03, .66, s * .285) for s in (-1, 1)], rbox(.44, .09, .46, .02, 3, 'plastic').t(-.02, .30, 0), *[rbox(.40 - .012 * i, .035, .40 - .012 * i, .012, 2, 'rubber').t(-.02, .235 - .036 * i, 0) for i in range(5)], box(.46, .03, .44, .006, 'frame').t(-.02, .035, 0), sweep([(-.31, 1.12, .27), (-.20, .80, .10), (-.10, .52, -.22)], 0, 0, 'cover', prof=rect(.003, .045), up=(1, 0, 0)))
    P('seat', seat().t(-1.60, 1.245, ZD), g, 'L', ex=(0, 1.55, -.5), **I); P('seat', seat().t(-1.60, 1.245, -ZD), g, 'R', ex=(0, 1.55, .5), **I)
    # sleeper
    P('sleeper-berth', J(rbox(1.00, .16, 2.10, .05, 4, 'fabric').t(-3.18, 1.78, 0), rbox(1.02, .40, 2.12, .015, 3, 'dash_lt').t(-3.18, 1.47, 0), rbox(.32, .10, .55, .045, 4, 'dash_lt').t(-3.50, 1.90, -.65), rbox(.80, .10, 1.96, .035, 4, 'fabric').r('z', 0).t(-3.30, 2.80, 0), rbox(.84, .03, 2.0, .01, 2, 'dash_lt').t(-3.30, 2.735, 0), *[sweep([(-2.92, 2.73, s * .90), (-2.80, 3.30, s * .93)], .004, 6, 'zinc', smooth=False) for s in (-1, 1)]), g, ex=(0, 1.45, 0), **I)
    P('cabinet', J(*[rbox(.55, .62, .36, .02, 3, 'dash_lt').t(-2.36, 3.16, s * .80) for s in (-1, 1)], *[J(rbox(.48, .42, .34, .02, 3, 'dash_lt').t(-2.30, 1.47, s * .86), rbox(.42, .32, .012, .008, 2, 'dash').t(-2.30, 1.47, s * .68), box(.10, .012, .01, .002, 'chrome').t(-2.30, 1.60, s * .672)) for s in (-1, 1)], *[rbox(.46, .24, .014, .010, 2, 'dash').t(-2.36, y, s * .615) for y in (3.03, 3.30) for s in (-1, 1)]), g, ex=(0, 1.60, 0), **I)
    P('bunk-heater', J(rbox(.32, .13, .13, .02, 3, 'cover').t(-2.90, 1.36, .35), *[ring(.034, .030, .03, 'x', 24, .002, 'plastic').t(-2.90 + a, 1.36, .35) for a in (-.17, .17)], hose([(-2.72, 1.36, .35), (-2.62, 1.38, .30), (-2.60, 1.42, .10)], .032, 'plastic', (1, 0), 16), sweep([(-2.92, 1.29, .33), (-2.92, 1.15, .33), (-2.98, 1.08, .35)], .012, 10, 'stainless'), sweep([(-2.88, 1.29, .37), (-2.88, 1.15, .38), (-2.82, 1.10, .40)], .013, 10, 'plastic'), box(.10, .055, .012, .003, 'gloss').t(-2.70, 2.05, 1.035)), g, ex=(0, 1.10, .3), **I)
    P('apu', J(rbox(.16, .52, .78, .03, 3, 'cover').t(-3.835, 2.62, .0), *[J(ring(.17, .155, .02, 'x', 40, .003, 'plastic'), *[box(.006, .32, .004, .001, 'plastic').r('x', 30 * i) for i in range(6)], *[ring(.16 - .035 * i, .156 - .035 * i, .006, 'x', 36, .001, 'plastic') for i in range(4)]).t(-3.918, 2.62, z) for z in (-.19, .19)], *[hose([(-3.80, 2.36, z), (-3.80, 2.10, z), (-3.79, 1.60, z + .05), (-3.78, 1.25, z + .1)], .011, 'hose', (0, 0)) for z in (-.32, -.28)]), g, ex=(-.55, 1.70, 0), asm='cabin')
    P('ssam', J(box(.05, .20, .26, .006, 'cover').t(-.67, 1.58, .72), *[box(.03, .03, .06, .003, 'conn').t(-.70, 1.51, z) for z in (.64, .72, .80)], box(.04, .13, .17, .005, 'alu').t(-.67, 1.79, .72), *[box(.03, .025, .06, .003, 'conn').t(-.70, 1.75, z) for z in (.68, .76)]), g, ex=(-.2, 1.75, .5), asm='electrical', internal=True)

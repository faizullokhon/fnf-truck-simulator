"""53 ft dry van trailer with a sliding spring-ride tandem (two axles), standing on its landing gear.

Same coordinates as the truck: +X forward, Y up, Z to the passenger side, Y = 0 is the ground. The trailer is a scene of its own,
so it is centred on the floor instead of behind the truck. Typical shapes and sizes, no maker's drawing: representative.
"""
from kit import *
from chassis import tyre, tread, rim, sidetext, brg, chamber, WY

X0, X1 = -11.10, 5.05     # rear and front of the box: 53 ft
KP = X1 - .914            # kingpin 36 in behind the front wall
XT = (-6.82, -8.065)      # front and rear axle, 49 in apart
XM = sum(XT) / 2          # centre hanger with the equalizer
W2, YF, YR = 1.298, 1.215, 4.09   # half width, floor, roof
ZS, RA = .485, .0635      # spring centre line, axle tube radius
SY = WY + RA + .055       # spring seat on top of the axle


def S2(f):
    """Build for both sides: f(sign, 'R' | 'L')."""
    for s, S in ((1, 'R'), (-1, 'L')): f(s, S)


def body():
    r = .16; k = 6
    arc = [(X1 - r + r * math.sin(a), W2 - r + r * math.cos(a)) for a in np.linspace(0, PI / 2, k + 1)]
    half = [(x, W2) for x in np.linspace(X0 + .12, X1 - r - .01, 14)] + arc
    path = np.array(half + [(X1, z) for z in (.6, 0, -.6)] + [(x, -z) for x, z in half[::-1]])
    G = np.array([[(x, y, z) for y in (YF - .02, 1.6, 2.6, 3.6, YR - .03)] for x, z in path]); w = shell(G, .02, 0, 'paint', 'trim')
    if gnormals(G)[2, 1][2] < 0: w = shell(G, .02, 0, 'paint', 'trim', flip=True)
    seams = [box(.006, YR - YF - .20, .004, .001, 'plate').t(x, (YR + YF) / 2 + .01, s * (W2 + .001)) for x in np.arange(X0 + 1.22, X1 - .4, 1.22) for s in (-1, 1)]
    riv = [box(.030, YR - YF - .20, .003, .001, 'paint').t(x, (YR + YF) / 2 + .01, s * (W2 + .0005)) for x in np.arange(X0 + 1.22, X1 - .4, 1.22) for s in (-1, 1)]
    top = [sweep([(X0 + .10, YR - .035, s * (W2 + .002)), (X1 - r, YR - .035, s * (W2 + .002))], 0, 0, 'alu', smooth=False, prof=rect(.09, .022, .006), up=(0, 1, 0)) for s in (-1, 1)]
    bot = [sweep([(X0 + .10, YF - .035, s * (W2 + .004)), (X1 - r, YF - .035, s * (W2 + .004))], 0, 0, 'alu', smooth=False, prof=rect(.15, .028, .006), up=(0, 1, 0)) for s in (-1, 1)]
    nose = [sweep([(X1 + .006, y, -W2 + r), (X1 + .006, y, W2 - r)], 0, 0, 'alu', smooth=False, prof=rect(h, .022, .006), up=(0, 1, 0)) for y, h in ((YR - .035, .09), (YF - .035, .15))]
    corner = [sweep([(X1 - r + (r + .008) * math.sin(a), y, s * (W2 - r + (r + .008) * math.cos(a))) for a in np.linspace(0, PI / 2, 8)], 0, 0, 'alu', smooth=False, prof=rect(h, .018, .005), up=(0, 1, 0)) for y, h in ((YR - .035, .09), (YF - .035, .15)) for s in (-1, 1)]
    rg = np.array([[(x, YR + .02 * (1 - (z / W2) ** 2) - (.02 if x > X1 - .1 else 0), z) for z in np.linspace(-W2 + .01, W2 - .01, 9)] for x in (X0 + .1, -6, 0, X1 - .15, X1 - .02)]); roof = shell(rg, .006, 0, 'paint', 'trim')
    P('trailer-box', J(w, seams, riv, top, bot, nose, corner, roof), 'trailer', ex=(0, 1.9, 0), asm='tr-body')
    # floor: hardwood on I-beam crossmembers, 12 in apart
    xm = [box(X1 - X0 - .30, .030, 2 * W2 - .08, .002, 'trim').t((X0 + X1) / 2, YF - .005, 0)]
    for x in np.arange(X0 + .35, X1 - 2.0, .305): xm += [box(.006, .095, 2 * W2 - .06, .001, 'frame').t(x, YF - .070, 0), box(.055, .006, 2 * W2 - .06, .001, 'frame').t(x, YF - .115, 0)]
    P('trailer-floor', J(xm), 'trailer', ex=(0, .85, 0), asm='tr-body')
    pl = [box(2.0, .012, 2 * W2 - .10, .003, 'frame').t(X1 - 1.05, YF - .118, 0), *[box(1.95, .09, .008, .001, 'frame').t(X1 - 1.05, YF - .068, z) for z in (-.9, -.45, 0, .45, .9)], *[box(.008, .09, 2.4, .001, 'frame').t(X1 - .1 - .47 * i, YF - .068, 0) for i in range(5)]]
    T = YF - .124; kp = lathe([(0, T - .085), (.0355, T - .085), (.0355, T - .068), (.0254, T - .062), (.0254, T - .034), (.0355, T - .028), (.0355, T + .002), (0, T + .002)], 28, 'y', 'steel').t(KP, 0, 0)
    P('trailer-coupler', J(pl, kp), 'trailer', ex=(0, -.45, 0), asm='tr-body')
    # front wall: two glad hands, the 7-way socket, the lamp of the tire inflation system
    gl = lambda m: J(lathe([(0, 0), (.032, 0), (.036, .006), (.036, .018), (.026, .022), (.018, .022), (.018, .018), (0, .018)], 24, 'y', m), torus(.024, .005, 'y', 20, 8, 'rubber').t(0, .022, 0), box(.075, .012, .034, .004, m).t(.035, .006, 0), box(.028, .020, .030, .004, m).t(-.040, .012, 0), cyl(.013, .05, 'x', 10, .002, 'brass').t(-.07, .010, 0))
    n = [box(.02, .24, .80, .004, 'alu').t(X1 + .012, 1.72, 0)] + [J(gl(m).r('z', -90).r('x', 0).t(X1 + .075, 1.71, z), cyl(.016, .06, 'x', 12, .002, 'brass').t(X1 + .04, 1.76, z)) for z, m in ((-.26, 'red'), (.26, 'blue'))]
    n += [cyl(.040, .07, 'x', 24, .005, 'plastic').t(X1 + .055, 1.72, 0), cyl(.044, .012, 'x', 24, .003, 'alu_raw').t(X1 + .03, 1.72, 0), box(.012, .075, .09, .004, 'plastic').t(X1 + .098, 1.735, 0), bolts([(X1 + .022, 1.72 + a, b) for a in (-.09, .09) for b in (-.36, .36)], '+x', .007)]
    P('trailer-nose', J(n), 'trailer', ex=(.6, 0, 0), asm='tr-body')


def rear():
    fr = [box(.12, YR - YF + .10, .07, .006, 'stainless').t(X0 + .06, (YR + YF) / 2, s * (W2 - .035)) for s in (-1, 1)] + [box(.12, .16, 2 * W2, .008, 'stainless').t(X0 + .06, YR - .08, 0), box(.12, .17, 2 * W2, .008, 'stainless').t(X0 + .06, YF - .09, 0)]
    for s, S in ((1, 'R'), (-1, 'L')):
        d = [box(.045, YR - YF - .19, W2 - .085, .005, 'paint').t(X0 + .02, (YR + YF) / 2 - .02, s * (W2 / 2 - .032)), box(.012, YR - YF - .20, .02, .003, 'rubber').t(X0 - .006, (YR + YF) / 2 - .02, s * .012)]
        for z in (.30, .92): # lock rods with cams, brackets and handles
            d += [cyl(.0135, YR - YF - .06, 'y', 14, .002, 'zinc').t(X0 - .035, (YR + YF) / 2 - .02, s * z)] + [box(.03, .05, .07, .004, 'zinc').t(X0 - .018, y, s * z) for y in (1.55, 2.1, 2.7, 3.3, 3.75)] + [box(.045, .05, .05, .006, 'steel').t(X0 - .03, y, s * z) for y in (YF + .02, YR - .10)]
            d += [sweep([(X0 - .04, 1.62, s * z), (X0 - .055, 1.60, s * (z - .10)), (X0 - .055, 1.58, s * (z - .34))], .011, 8, 'zinc'), box(.02, .07, .06, .004, 'zinc').t(X0 - .02, 1.58, s * (z - .33))]
        d += [box(.05, .055, .20, .005, 'steel').t(X0 - .012, y, s * (W2 - .11)) for y in (1.42, 2.05, 2.68, 3.30, 3.85)]
        P('trailer-door', J(d, fr if s > 0 else None), 'trailer', S, ex=(-.9, .4, .25 * s), asm='tr-body')
    # rear impact guard (ICC bumper): lower edge 22 in or less above the ground
    g = [box(.09, .10, 2.36, .008, 'red').t(X0 + .05, .57, 0)] + [box(.09, YF - .74, .09, .006, 'frame').t(X0 + .06, (YF + .47) / 2, s * z) for s in (-1, 1) for z in (.48, .98)] + [sweep([(X0 + .10, .64, s * .48), (X0 + .75, 1.06, s * .48)], .024, 10, 'frame', smooth=False) for s in (-1, 1)]
    g += [box(.004, .06, .285, .001, 'tape' if i % 2 else 'red').t(X0 + .003, .57, -1.03 + .294 * i) for i in range(8)]
    P('rear-guard', J(g), 'trailer', ex=(-.8, -.1, 0), asm='tr-body')
    def lamp(p, ax, m, rr=.052): return place(J(lathe([(rr, 0), (rr, .012), (rr * .85, .019), (0, .021)], 22, 'y', m), ring(rr + .008, rr - .004, .014, 'y', 22, .003, 'rubber')), p, ax)
    def mark(p, ax, m): return place(J(rbox(.05, .024, .10, .010, 3, m), box(.055, .008, .115, .003, 'cover')), p, ax)
    L = [lamp((X0 - .002, YF - .09, s * z), '-x', 'lens_red') for s in (-1, 1) for z in (1.10, .96)] + [lamp((X0 - .002, YF - .09, s * .82), '-x', 'lens_red') for s in (-1, 1)] + [mark((X0 - .006, YR - .08, z), '-x', 'lens_red') for z in (-1.18, -.17, 0, .17, 1.18)]
    L += [mark((x, y, s * (W2 + .022)), '+z' if s > 0 else '-z', m) for s in (-1, 1) for x, y, m in ((X1 - .30, YR - .035, 'lens_amber'), (X1 - .30, YF - .035, 'lens_amber'), (-3.05, YF - .035, 'lens_amber'), (X0 + .28, YF - .035, 'lens_red'))] + [mark((X1 + .02, YR - .035, s * .95), '+x', 'lens_amber') for s in (-1, 1)]
    L += [box(.004, .15, .30, .001, 'white').t(X0 - .008, YF - .10, -.40)]
    P('trailer-light', J(L), 'trailer', ex=(-.6, .1, 0), asm='tr-body')
    P('trailer-abs-light', mark((X0 + .62, YF - .035, -(W2 + .022)), '-z', 'lens_amber'), 'trailer', ex=(0, 0, -.5), asm='tr-brake')
    # red and white reflective tape along the sides, the lower rear sill and the upper corners
    tp = [box(.29 if i % 2 else .18, .05, .003, .0005, 'tape' if i % 2 else 'red').t(X0 + .55 + .235 * i + (.0 if i % 2 else 0), YF - .078 + .018, s * (W2 + .0195)) for s in (-1, 1) for i in range(64) if i % 8 < 4]
    tp += [box(.003, .05, .20, .0005, 'tape' if i % 2 else 'red').t(X0 - .0015, YF - .162, -1.1 + .2 * i) for i in range(12)] + [box(.003, .05, .30, .0005, 'tape').t(X0 - .0045 - .001, YR - .185, s * 1.10) for s in (-1, 1)] + [box(.003, .30, .05, .0005, 'tape').t(X0 - .0045 - .001, YR - .32, s * 1.235) for s in (-1, 1)]
    P('trailer-tape', J(tp), 'trailer', ex=(0, .1, 0), asm='tr-body')
    for s, S in ((1, 'R'), (-1, 'L')):
        P('trailer-flap', J(box(.012, .70, .62, .003, 'rubber').t(XT[1] - .80, .54, s * .92), sweep([(XT[1] - .80, .91, s * .44), (XT[1] - .80, .91, s * 1.22)], .016, 10, 'zinc', smooth=False), bolts([(XT[1] - .80 - .010, .86, s * (.70 + .11 * i)) for i in range(5)], '-x', .007)), 'trailer', S, ex=(-.5, 0, .2 * s), asm='tr-body')


def legs():
    xl = 1.15; m = []
    for s in (-1, 1):
        z = s * .86; m += [box(.13, .72, .13, .008, 'frame').t(xl, .76, z), box(.105, .60, .105, .006, 'zinc').t(xl, .33, z), box(.28, .028, .28, .006, 'frame').t(xl, .030, z), box(.10, .10, .13, .006, 'frame').t(xl, .085, z), box(.36, .16, .02, .004, 'frame').t(xl, 1.04, s * .785)]
        m += [sweep([(xl, .55, z), (xl - .78, 1.08, z)], 0, 0, 'frame', smooth=False, prof=rect(.05, .05, .004), up=(0, 1, 0)), bolts([(xl + a, y, s * .772) for a in (-.13, .13) for y in (.99, 1.08)], '-z' if s > 0 else '+z', .010)]
    m += [cyl(.016, 1.60, 'z', 12, .002, 'zinc').t(xl, .98, 0), sweep([(xl - .02, .62, -.80), (xl - .02, .62, .80)], 0, 0, 'frame', smooth=False, prof=rect(.05, .05, .004), up=(0, 1, 0)), box(.16, .20, .09, .012, 'frame').t(xl, .98, -.965)]
    P('landing-gear', J(m), 'trailer', ex=(0, -.25, 0), asm='tr-legs')
    P('landing-crank', J(cyl(.013, .22, 'z', 12, .002, 'zinc').t(xl, .98, -1.10), sweep([(xl, .98, -1.20), (xl, .90, -1.21), (xl, .70, -1.21)], .011, 10, 'zinc'), cyl(.016, .13, 'z', 14, .004, 'rubber').t(xl, .70, -1.26)), 'trailer', ex=(0, .1, -.5), asm='tr-legs')
    for s, S in ((1, 'R'), (-1, 'L')):
        a, b = XT[0] + .95, xl - .55; pan = box(b - a, .76, .012, .004, 'paint').t((a + b) / 2, .70, s * 1.245); st = [box(.03, .70, .025, .003, 'plastic').t(x, .74, s * 1.225) for x in np.arange(a + .3, b, .75)] + [sweep([(x, .52, s * 1.22), (x, 1.06, s * .86)], .012, 8, 'zinc', smooth=False) for x in np.arange(a + .3, b, 1.5)]
        P('trailer-skirt', J(pan, box(b - a, .05, .016, .004, 'rubber').t((a + b) / 2, .31, s * 1.245), st), 'trailer', S, ex=(0, -.15, .8 * s), asm='tr-body')


def tandem():
    # slide rails under the floor with a hole every 6 in; the slider frame runs between them
    ra, rb = X0 + .30, XT[0] + 1.75
    for s, S in ((1, 'R'), (-1, 'L')):
        hx = np.arange(ra + .10, rb - .05, .1524); rail = extr([(ra, .93), (rb, .93), (rb, YF - .12), (ra, YF - .12)], s * .575 - .005, s * .575 + .005, 'z', 0, 'frame', [circ(.021, 12, x, .985) for x in hx])
        fl = [box(rb - ra, .008, .07, .001, 'frame').t((ra + rb) / 2, .93, s * .612), box(rb - ra, .008, .07, .001, 'frame').t((ra + rb) / 2, YF - .124, s * .612)]
        P('slide-rail', J(rail, fl), 'trailer', S, ex=(0, .45, 0), asm='tr-susp')
    a, b = XT[1] - .86, XT[0] + .86; f = []
    for s in (-1, 1): f += [extr([(a, .860), (b, .860), (b, 1.050), (a, 1.050)], s * .545 - .004, s * .545 + .004, 'z', .001, 'frame'), box(b - a, .008, .10, .001, 'frame').t((a + b) / 2, .862, s * .50), box(b - a, .008, .10, .001, 'frame').t((a + b) / 2, 1.048, s * .50), *[box(.18, .012, .07, .003, 'poly').t(x, 1.058, s * .50) for x in (a + .15, XM, b - .15)]]
    for x in (a + .10, XT[1] + .28, XM, XT[0] - .28, b - .10): f += [box(.008, .15, 1.06, .001, 'frame').t(x, .955, 0), box(.07, .008, 1.06, .001, 'frame').t(x + .03, .880, 0), box(.07, .008, 1.06, .001, 'frame').t(x + .03, 1.03, 0)]
    P('slider', J(f), 'trailer', ex=(0, .22, 0), asm='tr-susp')
    pin = []
    for x in (b - .32, a + .32):
        pin += [J(cyl(.019, .20, 'z', 18, .004, 'zinc').t(x, .985, s * .545), helix_(x, .985, s * .42, 's'), cyl(.011, .24, 'z', 12, .002, 'zinc').t(x, .985, s * .36)) for s in (-1, 1)]; pin += [box(.012, .10, .05, .003, 'zinc').t(x, .985, 0), cyl(.012, .5, 'z', 10, .002, 'zinc').t(x, .985, 0)]
    pin += [sweep([(b - .32, .96, 0), (a + .32, .96, 0)], .010, 10, 'zinc', smooth=False)]
    P('slider-pin', J(pin), 'trailer', ex=(0, .22, 0), asm='tr-susp')
    xh = b + .18; P('slider-handle', J(sweep([(b - .32, .94, -.05), (xh, .90, -.40), (xh, .90, -1.16)], .010, 10, 'zinc'), sweep([(xh, .90, -1.16), (xh, .90, -1.25), (xh - .06, .90, -1.27), (xh - .11, .90, -1.25), (xh - .11, .90, -1.17)], .011, 10, 'yellow'), box(.03, .22, .012, .003, 'frame').t(xh, .99, -1.13)), 'trailer', ex=(0, .1, -.5), asm='tr-susp')
    # two axles
    for i, xa in enumerate(XT):
        n = str(i + 1); tb = J(lathe([(0, -.82), (.046, -.82), (.046, -.72), (RA, -.70), (RA, .70), (.046, .72), (.046, .82), (0, .82)], 32, 'z', 'frame'), *[J(box(.17, .055, .12, .008, 'iron').t(0, RA + .022, s * ZS), box(.16, .045, .115, .008, 'iron').t(0, -RA - .016, s * ZS)) for s in (-1, 1)])
        P('trailer-axle', tb.t(xa, WY, 0), 'trailer', n, ex=(0, -.30, 0), asm='tr-susp')
    for s, S in ((1, 'R'), (-1, 'L')):
        z = s * ZS; hg = []
        def hang(x, w, y0, y1):
            q = rpoly([(x - w / 2, y1), (x + w / 2, y1), (x + w * .36, y0), (x - w * .36, y0)], .02); return [extr(q, z - .062, z - .053, 'z', .001, 'iron'), extr(q, z + .053, z + .062, 'z', .001, 'iron'), box(w * .9, .012, .115, .002, 'iron').t(x, y1 - .004, z)]
        xf, xr = XT[0] + .62, XT[1] - .62
        hg += hang(xf, .20, .50, .862) + hang(xr, .20, .60, .862) + hang(XM, .26, .50, .862)
        hg += [box(.10, .016, .10, .003, 'steel').t(xf, SY + .075, z), box(.10, .016, .10, .003, 'steel').t(xr, SY + .075, z)] + [cyl(.012, .15, 'z', 12, .002, 'zinc').t(x, y, z) for x, y in ((xf, .585), (xr, .635))]
        P('spring-hanger', J(hg), 'trailer', S, ex=(0, .02, .42 * s), asm='tr-susp')
        eq = J(extr(rpoly([(-.200, -.012), (-.085, -.050), (.085, -.050), (.200, -.012), (.195, .030), (.06, .062), (-.06, .062), (-.195, .030)], .02), -.046, .046, 'z', .005, 'iron'), cyl(.040, .100, 'z', 22, .004, 'iron'), cyl(.020, .160, 'z', 6, .003, 'zinc'), ring(.031, .021, .104, 'z', 20, .001, 'rubber'))
        P('equalizer', eq.t(XM, SY + .062, z), 'trailer', S, ex=(0, .30, .30 * s), asm='tr-susp', pivot=(XM, SY + .062, z))
        bu = []
        for i, xa in enumerate(XT):
            x0, x1 = (xf - .03, XM + .155) if i == 0 else (XM - .155, xr + .03); L = x0 - x1; lv = []
            for j, (k, dy) in enumerate(((1, 0), (.80, -.021), (.56, -.042))):
                c = xa; pts = [(c + (x0 - c) * k * u if u > 0 else c + (c - x1) * k * u, SY + .030 + dy + (.055 * abs(u) ** 1.7 * k), z) for u in (1, .75, .5, .25, 0, -.25, -.5, -.75, -1)]; lv.append(sweep(pts, 0, 0, 'frame', .05, prof=rect(.018, .076, .002), up=(0, 1, 0)))
            lv += [box(.022, .075, .084, .003, 'frame').t(xa + a, SY + .022, z) for a in (-.24, .24)]
            P('trailer-spring', J(lv), 'trailer', S + str(i + 1), ex=(0, .12, .20 * s), asm='tr-susp')
            hx, hy = (xf, .555) if i == 0 else (XM, .545); ax_ = (xa + .11, WY - .035); d = np.array([hx - ax_[0], hy - ax_[1], 0]); u = d / np.linalg.norm(d); A = np.array([ax_[0], ax_[1], z]); B = np.array([hx, hy, z])
            eye = lambda q: J(ring(.034, .015, .062, 'z', 20, .003, 'iron'), ring(.016, .009, .070, 'z', 14, .001, 'rubber'), cyl(.0095, .135, 'z', 6, .002, 'zinc')).t(*q)
            rd = [sweep([A + u * .03, B - u * .03], .0145, 12, 'iron', smooth=False), eye(A), eye(B)]
            if s > 0: rd += [along(d, J(cyl(.021, .13, 'y', 6, .003, 'zinc'), *[ring(.026, .021, .022, 'y', 16, .002, 'zinc').t(0, y, 0) for y in (-.05, .05)])).t(*(A + d * .55))]  # the adjustable side
            P('radius-rod', J(rd), 'trailer', S + str(i + 1), ex=(0, -.16, .12 * s), asm='tr-susp'); bu += [ring(.0335, .010, .058, 'z', 18, .001, 'rubber').t(*q) for q in (A, B)]
            ub = []
            for a in (-.062, .062): ub += [sweep([(xa + a, WY - .13, z - .052), (xa + a, SY + .045, z - .052), (xa + a, SY + .062, z - .040), (xa + a, SY + .062, z + .040), (xa + a, SY + .045, z + .052), (xa + a, WY - .13, z + .052)], .0095, 10, 'zinc', smooth=False), bolts([(xa + a, WY - .108, z + b) for b in (-.052, .052)], '-y', .014)]
            P('trailer-u-bolt', J(ub, box(.18, .018, .10, .004, 'iron').t(xa, SY + .050, z), box(.19, .016, .145, .004, 'iron').t(xa, WY - .098, z)), 'trailer', S + str(i + 1), ex=(0, .22, .08 * s), asm='tr-susp')
        P('trailer-bushing', J(bu, ring(.0395, .021, .096, 'z', 20, .001, 'rubber').t(XM, SY + .062, z)), 'trailer', S, ex=(0, -.05, .55 * s), asm='tr-susp', internal=True)


def helix_(x, y, z, ax, c=9, L=.09):
    p = [(x + .026 * math.cos(2 * PI * i / 12), y + .026 * math.sin(2 * PI * i / 12), z - L / 2 + L * i / (12 * c)) for i in range(12 * c + 1)]; return sweep(p, .0028, 6, 'zinc', smooth=False)


def ends():
    """Wheel ends and drum brakes: the same layout as the drive axles, but on a dead axle with the chambers further inside."""
    T = J(tyre(), tread('steer')); Tx = lambda s: J(T, sidetext(s)); RM = rim(); RMi = RM.r('y', 180); zm = .920; tires = {1: Tx(1), -1: Tx(-1)}
    nut = J(lathe([(.0235, 0), (.0235, .005), (.0165, .006), (.0165, .028), (.013, .033), (.0112, .033), (.0112, .026), (0, .026)], 6, 'z', 'chrome'), lathe([(.0245, 0), (.0245, .005), (.0, .005)], 14, 'z', 'chrome'))
    ringn = lambda m, z: J([m.t(.143 * math.cos(2 * PI * i / 10 + .16), .143 * math.sin(2 * PI * i / 10 + .16), z) for i in range(10)])
    for ai, xa in enumerate(XT):
        for s, S in ((1, 'R'), (-1, 'L')):
            k = S + str(ai + 1); sg = lambda m: (m if s > 0 else m.mz()).t(xa, WY, 0)
            for c, w, nm in ((1.085, (RMi if s > 0 else RM), 'o'), (.755, (RM if s > 0 else RMi), 'i')):
                piv = (xa, WY, s * c); g = 'wheel-' + k + nm; e = (1.25 if nm == 'o' else .62) * s
                P('trailer-tire', (tires[s] if nm == 'o' else T).t(*piv), g, k + nm, ex=(0, 0, e), asm='tr-wheel', shared='ttyre' + (S if nm == 'o' else ''), pivot=piv)
                pm = (xa, WY, s * zm); P('trailer-wheel', w.t(*pm), g, k + nm, ex=(0, 0, e + (.2 if nm == 'o' else .12) * s), asm='tr-wheel', shared='trim' + ('R' if (nm == 'i') == (s > 0) else 'L'), pivot=pm)
            P('trailer-lug-nut', sg(J(ringn(nut, zm + .022), ringn(cyl(.011, .10, 'z', 12, .002, 'zinc'), zm - .01))), 'wheel-' + k + 'o', k, ex=(0, 0, 1.75 * s), asm='tr-wheel')
            hub = lathe([(.058, -.24), (.092, -.24), (.100, -.21), (.098, -.07), (.166, -.026), (.168, -.02), (.168, 0), (.109, 0), (.106, .05), (.086, .075), (.084, .13), (.058, .13)], 36, 'z', 'iron', True)
            cap = J(lathe([(.092, .130), (.094, .134), (.094, .142), (.074, .146), (.070, .190), (.062, .196), (0, .196)], 32, 'z', 'alu_raw'), ring(.056, .046, .006, 'z', 28, .001, 'chrome').t(0, 0, .198), cyl(.046, .004, 'z', 24, .001, 'lens').t(0, 0, .198), cyl(.012, .012, 'z', 12, .002, 'red').t(0, 0, .203), bcirc((0, 0, .142), '+z', .083, 6, .0055))
            P('trailer-hub', sg(J(hub, cap).t(0, 0, zm)), 'trailer', k, ex=(0, 0, .30 * s), asm='tr-wheel')
            P('trailer-bearing', sg(J(brg(.086, .052, .042, -.19), brg(.072, .042, .036, .09)).t(0, 0, zm)), 'trailer', k, ex=(0, 0, .16 * s), asm='tr-wheel', internal=True)
            P('trailer-seal', sg(J(ring(.092, .058, .018, 'z', 36, .003, 'rubber'), ring(.094, .084, .020, 'z', 36, .002, 'zinc')).t(0, 0, zm - .235)), 'trailer', k, ex=(0, 0, .04 * s), asm='tr-wheel', internal=True)
            P('trailer-drum', sg(lathe([(.2095, .675), (.228, .675), (.234, .682), (.234, .695), (.226, .702), (.226, .80), (.230, .81), (.226, .82), (.222, .885), (.210, .900), (.170, .902), (.112, .902), (.112, .892), (.190, .890), (.2095, .870)], 56, 'z', 'iron', True)), 'trailer', k, ex=(0, 0, .48 * s), asm='tr-brake')
            so = []
            for q in (0, 180):
                web = lathe([(.150, .735), (.188, .735), (.188, .743), (.150, .743)], 22, 'z', 'steel', True, 112)
                so.append(J(lathe([(.188, .690), (.2070, .690), (.2070, .866), (.188, .866)], 22, 'z', 'friction', True, 108).r('z', 2), web, web.t(0, 0, .07), lathe([(.182, .690), (.188, .690), (.188, .866), (.182, .866)], 22, 'z', 'steel', True, 112)).r('z', 36 + q))
            so += [cyl(.014, .15, 'z', 12, .002, 'steel').t(.165, 0, .775), sweep([(-.12, .045, .775), (-.12, -.045, .775)], .010, 8, 'zinc')]; P('trailer-shoe', sg(J(so)), 'trailer', k, ex=(0, 0, .22 * s), asm='tr-brake', internal=True)
            pts = []
            for i in range(28): a = 2 * PI * i / 28; r = .018 + .020 * ((a % PI) / PI); pts.append((-.150 + r * math.cos(a), r * math.sin(a)))
            zb = .330; P('trailer-cam', sg(J(extr(pts, .745, .805, 'z', .002, 'steel'), cyl(.0195, .47, 'z', 16, .002, 'steel').t(-.150, 0, .515), cyl(.030, .05, 'z', 16, .003, 'iron').t(-.150, 0, .600), box(.16, .10, .012, .004, 'iron').t(-.10, 0, .405), ring(.034, .020, .03, 'z', 18, .003, 'iron').t(-.150, 0, .405), extr(rpoly([(-.20, -.06), (0, -.10), (.19, -.05), (.19, .05), (0, .10), (-.20, .06)], .03), .640, .664, 'z', .004, 'iron'))), 'trailer', k, ex=(-.1, 0, .10 * s), asm='tr-brake')
            P('trailer-slack', sg(J(extr(rpoly([(-.185, -.045), (-.115, -.045), (-.114, .03), (-.136, .165), (-.164, .165), (-.186, .03)], .014), zb - .015, zb + .015, 'z', .004, 'zinc'), cyl(.016, .045, 'x', 6, .002, 'steel').t(-.150, -.03, zb), cyl(.009, .05, 'z', 10, .002, 'steel').t(-.150, .150, zb))), 'trailer', k, ex=(-.32, .12, 0), asm='tr-brake')
            ch = J(place(chamber(.082, .10), (0, 0, 0), '+x'), sweep([(-.052, 0, 0), (-.15, 0, 0)], .0085, 10, 'zinc', smooth=False), box(.04, .03, .036, .003, 'zinc').t(-.148, 0, 0), place(chamber(.086, .125, True), (.118, 0, 0), '+x'), box(.02, .20, .10, .004, 'iron').t(-.058, -.06, 0)).t(.005, .150, zb)
            P('trailer-chamber', sg(ch), 'trailer', k, ex=(.10, .34, 0), asm='tr-brake')
        # ABS wheel speed sensors sit on one axle of a common 2S1M system
    ab = [J(sweep([(XT[1] + .09, WY + .08, s * .665), (XT[1] + .12, WY + .13, s * .56), (XT[1] + .30, .80, s * .30), (XM - .05, .90, s * .10)], .0045, 6, 'loom'), cyl(.009, .05, 'z', 10, .001, 'steel').t(XT[1] + .09, WY + .08, s * .685)) for s in (-1, 1)]
    ab += [box(.16, .11, .15, .010, 'alu').t(XM - .02, .83, 0), box(.12, .05, .13, .008, 'plastic').t(XM - .02, .91, 0), *[conn((XM + .065, .85, z), '+x') for z in (-.04, .04)], *[cyl(.014, .03, 'x', 8, .002, 'brass').t(XM - .115, .83, z) for z in (-.045, .045)]]
    P('trailer-abs', J(ab), 'trailer', ex=(0, .55, 0), asm='tr-brake')


def air():
    x = XT[0] + 1.32; L = 1.0; r = .125; e = [(0, 0), (.05, .004), (.095, .018), (.115, .042), (r, .06), (r, L - .06), (.115, L - .042), (.095, L - .018), (.05, L - .004), (0, L)]
    P('trailer-tank', J(lathe(e, 32, 'z', 'frame').t(x, .80, -L / 2), *[J(ring(r + .004, r, .035, 'z', 32, .001, 'zinc'), box(.05, .16, .035, .003, 'frame').t(0, r + .07, 0)).t(x, .80, z) for z in (-.32, .32)], cyl(.012, .03, 'y', 8, .002, 'brass').t(x, .80 - r - .008, -.1), sweep([(x, .665, -.10), (x, .645, -.30), (x, .66, -.60)], .0015, 5, 'steel')), 'trailer', ex=(.2, -.35, 0), asm='tr-brake')
    y = 1.005; q = []
    for z, m in ((-.10, 'red'), (.10, 'blue')): q.append(sweep([(X1 - .02, 1.60, z * 2.6), (X1 - .10, 1.12, z * 2.6), (X1 - 2.2, 1.055, z), (1.2, 1.055, z), (-3.0, 1.055, z), (x + .5, 1.04, z), (x + .12, .93, z), (XM + .30, .905, z * .6), (XM + .06, .85, z * .45)], .0085, 8, m, .12))
    q.append(sweep([(X1 - .02, 1.70, 0), (X1 - .10, 1.12, 0), (X1 - 2.2, 1.05, .02), (-3.0, 1.05, .02), (X0 + 1.0, 1.05, .02), (X0 + .2, 1.09, .10)], .009, 8, 'loom', .14))
    for xa in XT:
        for s in (-1, 1): q += [sweep([(XM - .12, .83, s * .045), (xa + (.32 if xa > XM else .25), .86, s * .16), (xa + .02, .80, s * .26), (xa + .0, .735, s * .33)], .0065, 7, 'blue'), sweep([(XM - .12, .86, s * .03), (xa + .34, .90, s * .20), (xa + .20, .84, s * .30), (xa + .13, .74, s * .33)], .0065, 7, 'red')]
    P('trailer-air-line', J(q), 'trailer', ex=(0, .75, 0), asm='tr-brake')
    ti = [box(.20, .15, .09, .010, 'plastic').t(x - .42, .97, -.42), cyl(.012, .02, 'x', 10, .002, 'brass').t(x - .30, .95, -.42), rbox(.05, .05, .09, .010, 3, 'cover').t(X1 + .012, 1.72 + .28, -W2 + .26), rbox(.03, .03, .06, .008, 3, 'lens_amber').t(X1 + .036, 2.0, -W2 + .26)]
    for xa in XT:
        for s in (-1, 1): zc = s * (.920 + .205); ti += [cyl(.020, .025, 'z', 14, .003, 'brass').t(xa, WY, zc), *[sweep([(xa, WY, zc), (xa + a * .06, WY + b * .02, zc + s * .03), (xa + a * .17, WY + b * .10, zc - s * .02), (xa + a * .25, WY + b * .13, zc - s * .07)], .005, 7, 'hose') for a, b in ((1, 1), (-1, -1))]]
    P('tire-inflation', J(ti), 'trailer', ex=(0, .15, 0), asm='tr-wheel')


def build(): body(); rear(); legs(); tandem(); ends(); air()

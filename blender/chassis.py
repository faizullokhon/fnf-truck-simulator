"""Frame, wheel ends, suspension, brakes, driveline, tanks, aftertreatment, fifth wheel."""
from kit import *

RT = .512          # tyre radius (295/75R22.5 is about 40 in tall)
WY = .505          # axle centre height, loaded
XD = (-5.25, -6.57)  # forward and rear drive axle


# ------------------------------------------------------------------ tyres and wheels
def tyre():
    o = [(.287, -.106), (.296, -.116), (.312, -.121), (.330, -.124), (.334, -.128), (.340, -.127), (.37, -.137), (.405, -.142), (.44, -.139), (.468, -.130), (.486, -.119), (.493, -.110)]
    p = o + [(r, -h) for r, h in o[::-1]] + [(.300, .094), (.36, .117), (.42, .118), (.465, .100), (.476, .05), (.476, -.05), (.465, -.100), (.42, -.118), (.36, -.117), (.300, -.094)]
    return lathe(p, 64, 'z', 'tire', True)


def tread(kind):
    N, gap, rows = (60, .0022, 5) if kind == 'steer' else (42, .014, 5)
    e = [-.114, -.072, -.0245, .0245, .072, .114] if kind == 'steer' else [-.116, -.070, -.0235, .0235, .070, .116]; g = .0052; v = []; f = []
    for i in range(rows):
        z0, z1 = e[i] + (g if i else 0), e[i + 1] - (g if i < rows - 1 else 0)
        for k in range(N):
            off = (.5 if i % 2 else 0) if kind != 'steer' else .13 * i
            sk = (.006 if kind != 'steer' else 0) * (1 if i % 2 else -1); a0 = 2 * PI * (k + off) / N; a1 = 2 * PI * (k + off + 1) / N - gap / RT; b = len(v)
            for rr, d in ((.489, 0), (RT, .0022)):
                for a, z, s in ((a0, z0, 1), (a1, z0, -1), (a1, z1, -1), (a0, z1, 1)):
                    zz = z + (d if z == z0 else -d); r = rr - (.35 * zz * zz if rr == RT else 0); aa = a + s * d / RT + (sk / RT if z == z1 else 0); v.append((r * math.cos(aa), r * math.sin(aa), zz))
            f += [(b + 4, b + 5, b + 6, b + 7)] + [(b + j, b + (j + 1) % 4, b + 4 + (j + 1) % 4, b + 4 + j) for j in range(4)]
    return M(v, f, 'tire')


def sidetext(out=1):
    n = 72; v = []; uv = []; f = []
    for i in range(n + 1):
        a = 2 * PI * i / n
        for j, (r, z) in enumerate(((.352, .1325), (.378, .1405), (.405, .1435), (.432, .1417))):
            v.append((r * math.cos(a), r * math.sin(a), z)); uv.append((1 - i / n if out > 0 else i / n, j / 3))
    for i in range(n):
        for j in range(3): f.append((i * 4 + j, i * 4 + j + 1, i * 4 + 5 + j, i * 4 + 4 + j))
    m = M(v, f, 'tire_text', uv)
    if out < 0: m = m.s(1, 1, -1)
    return m


def rim():
    bp = [(.303, -.272), (.306, -.268), (.300, -.262), (.288, -.258), (.286, -.235), (.272, -.222), (.262, -.19), (.262, -.15), (.272, -.115), (.286, -.100), (.288, -.070), (.300, -.064), (.306, -.060), (.303, -.056)]
    br = lathe(bp + [(.292, -.056), (.280, -.066), (.277, -.10), (.262, -.118), (.253, -.15), (.253, -.19), (.263, -.225), (.277, -.238), (.280, -.262), (.292, -.272)], 56, 'z', 'alu_polish', True)
    R = np.array([.111, .118, .150, .166, .176, .190, .206, .222, .236, .248, .258, .264]); Zp = np.array([0, 0, 0, 0, -.002, -.010, -.022, -.036, -.050, -.064, -.080, -.100])
    G = np.array([[(r * math.cos(a), r * math.sin(a), z) for r, z in zip(R, Zp)] for a in np.linspace(0, 2 * PI, 61)]); d = shell(G, .02, .02, 'alu_polish')
    if gnormals(G)[0, 0][2] < 0: d = shell(G, .02, .02, 'alu_polish', flip=True)
    cut = [extr(circ(.026, 14, .208 * math.cos(a), .208 * math.sin(a)), -.12, .10, 'z', 0) for a in (2 * PI * (i + .5) / 10 for i in range(10))]
    return J(boolean(d, cut, rim='alu_polish'), br)


def wheel_ends():
    T, TS, TD, RM = tyre(), tread('steer'), tread('drive'), rim()
    RMi = RM.r('y', 180)
    nut = J(lathe([(.0235, 0), (.0235, .005), (.0165, .006), (.0165, .028), (.013, .033), (.0112, .033), (.0112, .026), (0, .026)], 6, 'z', 'chrome'), lathe([(.0245, 0), (.0245, .005), (.0, .005)], 14, 'z', 'chrome'))
    stud = lathe([(.0110, 0), (.0110, .052), (.0085, .056), (0, .056)], 12, 'z', 'zinc')
    ringn = lambda m, z: J([m.t(.143 * math.cos(2 * PI * i / 10 + .16), .143 * math.sin(2 * PI * i / 10 + .16), z) for i in range(10)])
    vst = lambda: J(sweep([(0, 0, 0), (.004, 0, .02), (.004, 0, .055)], .0042, 8, 'brass', .01), cyl(.0062, .012, 'z', 10, .001, 'zinc').t(.004, 0, .058))
    for s, S in ((1, 'R'), (-1, 'L')):
        zm = 1.195; piv = (0, WY, s * (zm - .165)); g = 'wheel-' + S + '1'
        P('steer-tire', T.t(*piv), g, S, ex=(0, 0, .75 * s), asm='wheel-end', shared='tyre', pivot=piv); P('tire-tread', TS.t(*piv), g, 'steer' + S, ex=(0, 0, .75 * s), asm='wheel-end', shared='tread-s', pivot=piv)
        P('tire-sidewall', sidetext(s).t(*piv), g, 'steer' + S, ex=(0, 0, .75 * s), asm='wheel-end', shared='side' + S, pivot=piv)
        w = RM if s > 0 else RMi; pm = (0, WY, s * zm); P('wheel-rim', w.t(*pm), g, 'steer' + S, ex=(0, 0, .95 * s), asm='wheel-end', shared='rim' + S, pivot=pm)
        n = ringn(nut, zm + .022); n = n if s > 0 else n.mz(); P('lug-nut', n.t(0, WY, 0), g, 'steer' + S, ex=(0, 0, 1.25 * s), asm='wheel-end')
        st = ringn(stud, zm); st = st if s > 0 else st.mz(); P('wheel-stud', st.t(0, WY, 0), 'chassis', 'steer' + S, ex=(0, 0, .30 * s), asm='wheel-end')
        vs = vst().t(.292, 0, zm - .045); vs = vs if s > 0 else vs.mz(); P('valve-stem', vs.t(0, WY, 0), g, 'steer' + S, ex=(0, 0, .95 * s), asm='wheel-end')
        # steer hub, bearings, seal
        hub = lathe([(.060, -.27), (.088, -.27), (.095, -.24), (.095, -.19), (.082, -.17), (.080, -.09), (.088, -.05), (.165, -.022), (.168, -.018), (.168, 0), (.109, 0), (.108, .03), (.082, .036), (.078, .05), (.060, .05)], 36, 'z', 'iron', True)
        cap = J(lathe([(.082, .036), (.084, .040), (.084, .048), (.062, .052), (.058, .10), (.050, .106), (0, .106)], 32, 'z', 'alu_raw'), ring(.050, .040, .006, 'z', 28, .001, 'chrome').t(0, 0, .108), cyl(.040, .004, 'z', 24, .001, 'lens').t(0, 0, .108), bcirc((0, 0, .046), '+z', .073, 6, .0055))
        h = J(hub, cap).t(0, WY, zm); P('wheel-hub', h if s > 0 else h.mz(), 'chassis', 'steer' + S, ex=(0, 0, .30 * s), asm='wheel-end')
        be = J(brg(.082, .050, .042, -.225), brg(.066, .036, .034, .022)).t(0, WY, zm); P('wheel-bearing', be if s > 0 else be.mz(), 'chassis', 'steer' + S, ex=(0, 0, .16 * s), asm='wheel-end', internal=True)
        se = J(ring(.088, .056, .016, 'z', 36, .003, 'rubber'), ring(.090, .080, .018, 'z', 36, .002, 'zinc')).t(0, WY, zm - .268); P('wheel-seal', se if s > 0 else se.mz(), 'chassis', 'steer' + S, ex=(0, 0, .04 * s), asm='wheel-end', internal=True)
        # air disc brake
        ro = [ring(.216, .120, .016, 'z', 56, .002, 'machined').t(0, 0, d) for d in (-.0145, .0145)]; ro += [box(.075, .005, .014, .001, 'iron').t(.170, 0, 0).r('z', 360 * i / 36) for i in range(36)]
        ro = J(ro, lathe([(.122, .018), (.108, .03), (.100, .075), (.095, .075), (.095, .02), (.112, .008)], 36, 'z', 'iron', True)).t(0, WY, .915); P('brake-rotor', ro if s > 0 else ro.mz(), 'chassis', 'steer' + S, ex=(0, 0, .20 * s), asm='brake')
        c = extr(rpoly([(-.09, -.15), (.09, -.15), (.115, 0), (.09, .15), (-.09, .15), (-.06, 0)], .025), -.105, .075, 'z', .008, 'iron'); win_ = box(.22, .20, .062, .004)
        cal = J(boolean(c, win_, rim='iron'), box(.05, .33, .03, .008, 'iron').t(-.07, 0, -.05), bolts([(-.07, a, -.068) for a in (-.13, -.05, .05, .13)], '-z', .010), cyl(.03, .03, 'z', 16, .004, 'cover').t(.02, .08, -.115), cyl(.03, .03, 'z', 16, .004, 'cover').t(.02, -.08, -.115)).t(.168, 0, 0).r('z', 205).t(0, WY, .915)
        P('brake-caliper', cal if s > 0 else cal.mz(), 'chassis', 'steer' + S, ex=(-.18, 0, .12 * s), asm='brake')
        pad = lambda d: J(extr(rpoly([(-.045, -.105), (.035, -.115), (.05, 0), (.035, .115), (-.045, .105), (-.030, 0)], .012), d - .008 * np.sign(d) - .009, d - .008 * np.sign(d) + .009, 'z', .001, 'friction'), extr(rpoly([(-.05, -.11), (.04, -.12), (.055, 0), (.04, .12), (-.05, .11), (-.033, 0)], .012), d + .006 * np.sign(d) - .004, d + .006 * np.sign(d) + .004, 'z', .001, 'steel'))
        pd = J(pad(.041), pad(-.041)).t(.165, 0, 0).r('z', 205).t(0, WY, .915); P('brake-pad', pd if s > 0 else pd.mz(), 'chassis', 'steer' + S, ex=(-.34, 0, .16 * s), asm='brake')
        ch = J(chamber(.082, .105)).r('x', 90).t(0, 0, -.125 - .13).t(.150, .03, 0).r('z', 205).t(0, WY, .915); P('brake-chamber', ch if s > 0 else ch.mz(), 'chassis', 'steer' + S, ex=(-.30, .1, -.10 * s), asm='brake')
        ab = J(sweep([(.10, .13, .84), (.05, .16, .80), (.0, .24, .70), (-.1, .32, .60)], .0045, 6, 'loom'), cyl(.009, .05, 'z', 10, .001, 'steel').t(.10, .13, .865)).t(0, WY, 0); P('abs-sensor', ab if s > 0 else ab.mz(), 'chassis', 'steer' + S, ex=(.1, .2, 0), asm='brake')

    for ai, xa in enumerate(XD):
        for s, S in ((1, 'R'), (-1, 'L')):
            k = S + str(ai + 2); sg = lambda m: (m if s > 0 else m.mz()).t(xa, WY, 0); zm = .920
            for d, (c, w, nm) in enumerate(((1.085, (RMi if s > 0 else RM), 'o'), (.755, (RM if s > 0 else RMi), 'i'))):
                piv = (xa, WY, s * c); g = 'wheel-' + k + nm; e = (0, 0, (1.25 if nm == 'o' else .62) * s)
                P('drive-tire', T.t(*piv), g, k + nm, ex=e, asm='wheel-end', shared='tyre', pivot=piv); P('tire-tread', TD.t(*piv), g, k + nm, ex=e, asm='wheel-end', shared='tread-d', pivot=piv)
                if nm == 'o': P('tire-sidewall', sidetext(s).t(*piv), g, k + nm, ex=e, asm='wheel-end', shared='side' + S, pivot=piv)
                pm = (xa, WY, s * zm); P('wheel-rim', w.t(*pm), g, k + nm, ex=(0, 0, e[2] + (.2 if nm == 'o' else .12) * s), asm='wheel-end', shared='rim' + ('R' if (nm == 'i') == (s > 0) else 'L'), pivot=pm)
            P('lug-nut', sg(ringn(nut, zm + .022)), 'wheel-' + k + 'o', k, ex=(0, 0, 1.75 * s), asm='wheel-end'); P('wheel-stud', sg(ringn(stud.s(1, 1, 1.35), zm - .02)), 'chassis', k, ex=(0, 0, .30 * s), asm='wheel-end')
            P('valve-stem', sg(vst().s(1, 1, 1.4).t(.285, 0, zm + .055)), 'wheel-' + k + 'o', k, ex=(0, 0, 1.45 * s), asm='wheel-end')
            hub = J(lathe([(.062, -.19), (.095, -.19), (.100, -.17), (.100, -.05), (.166, -.024), (.168, -.02), (.168, 0), (.109, 0), (.108, .05), (.100, .08), (.098, .20), (.108, .215), (.108, .232), (.062, .232)], 36, 'z', 'iron', True).t(0, 0, zm))
            P('wheel-hub', sg(hub), 'chassis', k, ex=(0, 0, .30 * s), asm='wheel-end')
            sh = J(lathe([(0, .2345), (.108, .2345), (.108, .246), (.060, .252), (.050, .262), (0, .262)], 32, 'z', 'steel').t(0, 0, zm), bcirc((0, 0, zm + .246), '+z', .088, 8, .009), cyl(.026, .90, 'z', 18, .003, 'steel').t(0, 0, .72), cyl(.029, .10, 'z', 24, .002, 'machined').t(0, 0, .25)); P('axle-shaft', sg(sh), 'chassis', k, ex=(0, 0, .55 * s), asm='wheel-end')
            P('wheel-bearing', sg(J(brg(.086, .056, .040, -.145), brg(.080, .052, .036, .185)).t(0, 0, zm)), 'chassis', k, ex=(0, 0, .16 * s), asm='wheel-end', internal=True)
            P('wheel-seal', sg(J(ring(.094, .060, .018, 'z', 36, .003, 'rubber'), ring(.096, .086, .020, 'z', 36, .002, 'zinc')).t(0, 0, zm - .185)), 'chassis', k, ex=(0, 0, .04 * s), asm='wheel-end', internal=True)
            dr = lathe([(.2095, .675), (.228, .675), (.234, .682), (.234, .695), (.226, .702), (.226, .80), (.230, .81), (.226, .82), (.222, .885), (.210, .900), (.170, .902), (.112, .902), (.112, .892), (.190, .890), (.2095, .870)], 56, 'z', 'iron', True); P('brake-drum', sg(dr), 'chassis', k, ex=(0, 0, .48 * s), asm='brake')
            so = []
            for q in (0, 180):
                arcm = lathe([(.188, .690), (.2070, .690), (.2070, .866), (.188, .866)], 22, 'z', 'friction', True, 108); web = lathe([(.150, .735), (.188, .735), (.188, .743), (.150, .743)], 22, 'z', 'steel', True, 112); web2 = web.t(0, 0, .07); tab = lathe([(.182, .690), (.188, .690), (.188, .866), (.182, .866)], 22, 'z', 'steel', True, 112)
                so.append(J(arcm.r('z', 2), web, web2, tab).r('z', 36 + q))
            so += [cyl(.014, .15, 'z', 12, .002, 'steel').t(.165, 0, .775), cyl(.010, .10, 'z', 10, .001, 'steel').t(-.125, .05, .775), cyl(.010, .10, 'z', 10, .001, 'steel').t(-.125, -.05, .775), sweep([(-.12, .045, .775), (-.12, -.045, .775)], .010, 8, 'zinc')]
            P('brake-shoe', sg(J(so)), 'chassis', k, ex=(0, 0, .22 * s), asm='brake', internal=True)
            cam = []; pts = []
            for i in range(28):
                a = 2 * PI * i / 28; r = .018 + .020 * ((a % PI) / PI); pts.append((-.150 + r * math.cos(a), r * math.sin(a)))
            P('s-cam', sg(J(extr(pts, .745, .805, 'z', .002, 'steel'), cyl(.0195, .30, 'z', 16, .002, 'steel').t(-.150, 0, .60), cyl(.030, .12, 'z', 16, .003, 'iron').t(-.150, 0, .585))), 'chassis', k, ex=(-.1, 0, .10 * s), asm='brake')
            sp = J(extr(rpoly([(-.20, -.06), (0, -.10), (.19, -.05), (.19, .05), (0, .10), (-.20, .06)], .03), .640, .664, 'z', .004, 'iron'), ring(.095, .070, .06, 'z', 28, .004, 'iron').t(0, 0, .640)); P('brake-spider', sg(sp), 'chassis', k, ex=(0, 0, .06 * s), asm='brake')
            sl = J(extr(rpoly([(-.150 - .035, -.045), (-.150 + .035, -.045), (-.150 + .036, .03), (-.150 + .014, .155), (-.150 - .014, .155), (-.150 - .036, .03)], .014), .468, .498, 'z', .004, 'zinc'), cyl(.016, .045, 'x', 6, .002, 'steel').t(-.150, -.03, .483), cyl(.009, .05, 'z', 10, .002, 'steel').t(-.150, .14, .483)); P('slack-adjuster', sg(sl), 'chassis', k, ex=(-.32, .12, 0), asm='brake')
            b = place(chamber(.082, .10), (0, 0, 0), '+x'); fr = J(b, sweep([(-.052, 0, 0), (-.16, 0, 0)], .0085, 10, 'zinc', smooth=False), box(.04, .03, .036, .003, 'zinc').t(-.155, 0, 0)).t(.010, .14, .483)
            P('brake-chamber', sg(fr), 'chassis', k, ex=(-.10, .28, 0), asm='brake'); sb = place(chamber(.086, .125, True), (.128, .14, .483), '+x'); P('spring-brake', sg(sb), 'chassis', k, ex=(.18, .30, 0), asm='brake')
            P('abs-sensor', sg(J(sweep([(.09, .08, .665), (.10, .12, .60), (.05, .16, .50), (0, .2, .42)], .0045, 6, 'loom'), cyl(.009, .05, 'z', 10, .001, 'steel').t(.09, .08, .685))), 'chassis', k, ex=(.1, .2, 0), asm='brake')


def brg(ro, ri, w, z):
    r = (ro + ri) / 2; q = [ring(ro, ro - .007, w, 'z', 36, .001, 'machined'), ring(ri + .008, ri, w * 1.1, 'z', 36, .001, 'machined')]; d = (ro - ri - .015)
    q += [cyl(d / 2, w * .86, 'z', 10, .001, 'chrome').t(r, 0, 0).r('z', 360 * i / 20) for i in range(16)]; return J(q).t(0, 0, z)


def chamber(r, h, spring=False):
    a = lathe([(0, -h / 2), (r * .86, -h / 2), (r, -h * .36), (r, h * .36), (r * .86, h / 2), (0, h / 2)], 30, 'y', 'cover' if spring else 'iron')
    c = J(ring(r + .009, r - .002, .018, 'y', 30, .003, 'zinc'), box(.03, .022, .024, .003, 'zinc').t(r + .012, 0, 0), place(cyl(.005, .06, 'y', 8, .001, 'zinc'), (r + .016, 0, 0), '+z'), cyl(.010, .022, 'y', 6, .002, 'brass').r('z', -90).t(r + .006, -h * .25, .03))
    q = [a, c]
    if spring: q += [cyl(.014, .02, 'y', 12, .003, 'rubber').t(0, h / 2 + .006, 0)]
    return J(q)


def ujoint(p, d, r=.052):
    cr = J(cyl(.015, .13, 'x', 14, .002, 'steel'), cyl(.015, .13, 'z', 14, .002, 'steel'), *[place(cyl(.021, .022, 'y', 14, .003, 'zinc'), q, a) for q, a in (((.057, 0, 0), '+x'), ((-.057, 0, 0), '-x'), ((0, 0, .057), '+z'), ((0, 0, -.057), '-z'))])
    y1 = J(*[box(.018, .075, .045, .006, 'iron').t(s * .062, -.03, 0) for s in (-1, 1)], cyl(.066, .024, 'y', 24, .004, 'iron').t(0, -.074, 0)); y2 = J(*[box(.045, .075, .018, .006, 'iron').t(0, .03, s * .062) for s in (-1, 1)], cyl(.066, .024, 'y', 24, .004, 'iron').t(0, .074, 0))
    return along(d, J(cr, y1, y2)).t(*p)


# ------------------------------------------------------------------ frame, axles, suspension
def frame():
    c = [(.430, .73), (.430, 1.0), (.342, 1.0), (.342, .991), (.421, .991), (.421, .739), (.342, .739), (.342, .73)]
    for s, S in ((1, 'R'), (-1, 'L')):
        r = J(extr(c, -7.36, .79, 'x', .0015, 'frame'), extr(rpoly([(.50, .745), (.79, .742), (1.12, .735), (1.12, .625), (.92, .615), (.62, .69), (.50, .73)], .02), .405, .421, 'z', .003, 'frame'), extr(rpoly([(.56, .74), (.79, .74), (.79, .96), (.70, .96)], .02), .405, .421, 'z', .002, 'frame')); hd = []
        for x in np.arange(-7.2, .9, .40): hd += [(x, .80, .430), (x, .93, .430)]
        for x in (-4.78, -4.70, -6.10, -6.02, -2.5, -4.0, .55, .70): hd += [(x, .78, .430), (x, .865, .430), (x, .95, .430)]
        P('frame-rail', J(r, bolts(hd, '+z', .010)).s(1, 1, s), 'chassis', S, ex=(0, -.1, .15 * s), asm='chassis')
    xm = []
    for x, h, y in ((.97, .10, .68), (-2.35, .20, .865), (-3.55, .12, .955), (-4.68, .22, .865), (-5.92, .24, .865), (-7.25, .22, .865)):
        xm.append(extr([(-.045, y - h / 2), (.045, y - h / 2), (.045, y - h / 2 + .008), (-.037, y - h / 2 + .008), (-.037, y + h / 2 - .008), (.045, y + h / 2 - .008), (.045, y + h / 2), (-.045, y + h / 2)], -.42, .42, 'z', .001, 'frame').t(x, 0, 0))
        for s in (-1, 1): xm += [box(.13, min(h + .02, .235), .01, .003, 'frame').t(x, y, s * .414), bolts([(x + a, y + b, s * .409) for a in (-.045, .045) for b in (-h * .28, h * .28)], '-z' if s > 0 else '+z', .009)]
    P('crossmember', J(xm), 'chassis', ex=(0, -.35, 0), asm='chassis')
    # steer axle
    def isec(s):
        w = .045; return [(-.034, -w), (-.022, -w), (-.016, -.012), (.016, -.012), (.022, -w), (.034, -w), (.034, w), (.022, w), (.016, .012), (-.016, .012), (-.022, w), (-.034, w)]
    zz = [(0, .47, -.80), (0, .455, -.72), (0, .37, -.56), (0, .345, -.44), (0, .345, 0), (0, .345, .44), (0, .37, .56), (0, .455, .72), (0, .47, .80)]
    beam = sweep(zz, 0, 0, 'iron', .04, prof=[(a * 1.35, b * 1.0) for a, b in isec(0)], up=(0, 1, 0)); pads = [box(.17, .03, .10, .006, 'iron').t(0, .395, s * .44) for s in (-1, 1)]; ends = [cyl(.045, .13, 'y', 20, .006, 'iron').t(0, .475, s * .82) for s in (-1, 1)]
    P('steer-axle', J(beam, pads, ends), 'chassis', ex=(0, -.35, 0), asm='suspension')
    for s, S in ((1, 'R'), (-1, 'L')):
        kn = J(cyl(.040, .05, 'y', 18, .006, 'iron').t(0, .575, .82), cyl(.040, .05, 'y', 18, .006, 'iron').t(0, .375, .82), cyl(.022, .28, 'y', 16, .003, 'steel').t(0, .475, .82), extr(rpoly([(.79, .35), (.875, .37), (.892, .505), (.875, .60), (.79, .60), (.865, .55), (.865, .40)], .012), -.055, .055, 'x', .006, 'iron'), cyl(.115, .022, 'z', 32, .004, 'iron').t(0, .505, .885), lathe([(.050, .89), (.046, .99), (.036, 1.0), (.036, 1.22), (.026, 1.225), (.026, 1.25), (0, 1.25)], 24, 'z', 'steel').t(0, .505, 0),
               sweep([(-.02, .40, .82), (-.12, .39, .80), (-.215, .40, .77)], .021, 12, 'iron'), cyl(.028, .05, 'y', 14, .005, 'iron').t(-.215, .40, .77), bolts([(0, .603, .82)], '+y', .012))
        if s < 0: kn = J(kn, sweep([(.03, .585, .82), (.12, .66, .76), (.16, .69, .67)], .021, 12, 'iron'), cyl(.028, .05, 'y', 14, .005, 'iron').t(.16, .69, .67))
        P('steering-knuckle', kn.s(1, 1, s), 'chassis', S, ex=(0, 0, -.12 * s), asm='steering')
        # taper-leaf front spring
        L = [sweep([(.72, .640, .44), (.36, .585, .44), (0, .565, .44), (-.36, .60, .44), (-.72, .69, .44)], 0, 0, 'frame', .05, prof=lambda q: rect(.020 - .008 * abs(2 * q - 1), .078, .002), up=(0, 1, 0)), sweep([(.66, .608, .44), (.33, .558, .44), (0, .540, .44), (-.33, .574, .44), (-.64, .650, .44)], 0, 0, 'frame', .05, prof=lambda q: rect(.020 - .008 * abs(2 * q - 1), .078, .002), up=(0, 1, 0)), ring(.030, .018, .08, 'z', 18, .002, 'frame').t(.735, .645, .44), ring(.030, .018, .08, 'z', 18, .002, 'frame').t(-.735, .70, .44)]
        P('leaf-spring', J(L).s(1, 1, s), 'chassis', S, ex=(0, -.22, .30 * s), asm='suspension')
        br = [extr(rpoly([(.66, .62), (.80, .62), (.84, .80), (.80, .96), (.62, .96), (.64, .80)], .02), .431, .449, 'z', .003, 'iron'), *[extr(rpoly([(.70, .61), (.77, .61), (.80, .75), (.67, .75)], .02), z - .008, z + .008, 'z', .003, 'iron') for z in (.39, .49)], cyl(.016, .13, 'z', 14, .002, 'zinc').t(.735, .645, .44), extr(rpoly([(-.86, .77), (-.64, .77), (-.66, .96), (-.84, .96)], .02), .431, .449, 'z', .003, 'iron'), *[extr(rpoly([(-.71, .68), (-.77, .68), (-.80, .83), (-.74, .84)], .015), z - .007, z + .007, 'z', .003, 'iron') for z in (.388, .492)], cyl(.014, .13, 'z', 14, .002, 'zinc').t(-.735, .70, .44), cyl(.014, .13, 'z', 14, .002, 'zinc').t(-.77, .82, .44)]
        fub = []
        for xx in (-.055, .055): fub += [sweep([(xx, .335, .388), (xx, .575, .388), (xx, .600, .400), (xx, .600, .480), (xx, .575, .492), (xx, .335, .492)], .0095, 10, 'zinc', .03, smooth=False), bolts([(xx, .345, .388), (xx, .345, .492)], '-y', .014)]
        ub = [J(fub, box(.17, .03, .13, .006, 'iron').t(0, .588, .44)).s(1, 1, s)]
        bus = [J(ring(.0175, .0145, .084, 'z', 18, .001, 'rubber').t(.735, .645, .44), ring(.0175, .0145, .084, 'z', 18, .001, 'rubber').t(-.735, .70, .44)).s(1, 1, s)]
        sk = [shock((.17, .91, .475), (.075, .43, .52)).s(1, 1, s)]
        for ai, xa in enumerate(XD):
            arm = sweep([(xa + .56, .545, .43), (xa + .30, .60, .43), (xa + .08, .615, .43), (xa - .10, .60, .43), (xa - .27, .47, .43), (xa - .55, .43, .43)], 0, 0, 'frame', .05, prof=lambda q: rect(.034, .078, .004), up=(0, 1, 0))
            br += [extr(rpoly([(xa + .47, .49), (xa + .63, .49), (xa + .70, .74), (xa + .68, .97), (xa + .46, .97), (xa + .44, .74)], .025), .431, .447, 'z', .003, 'iron'), *[extr(rpoly([(xa + .50, .50), (xa + .62, .50), (xa + .65, .74), (xa + .46, .74)], .02), z - .007, z + .007, 'z', .003, 'iron') for z in (.383, .477)], cyl(.017, .13, 'z', 14, .002, 'zinc').t(xa + .56, .545, .43), box(.16, .010, .12, .003, 'iron').t(xa - .46, .729, .43), bolts([(xa - .46 + a, .74, .43) for a in (-.05, .05)], '+y', .009), box(.20, .014, .11, .003, 'iron').t(xa - .46, .456, .43)]
            P('trailing-arm', arm.s(1, 1, s), 'chassis', S + str(ai + 2), ex=(0, -.25, .15 * s), asm='suspension')
            abg = J(lathe([(0, .470), (.075, .470), (.088, .485), (.112, .505), (.127, .535), (.129, .575), (.118, .600), (.108, .608), (.118, .616), (.131, .642), (.129, .682), (.112, .706), (.085, .716), (0, .716)], 36, 'y', 'rubber'), cyl(.092, .012, 'y', 32, .003, 'zinc').t(0, .7215, 0), cyl(.080, .012, 'y', 32, .003, 'cover').t(0, .468, 0), ring(.114, .102, .010, 'y', 32, .003, 'steel').t(0, .608, 0)).t(xa - .46, 0, .43)
            P('air-spring', abg.s(1, 1, s), 'chassis', S + str(ai + 2), ex=(-.12, -.12, .26 * s), asm='suspension'); sk.append(shock((xa - .22, .93, .475), (xa - .115, .44, .50)).s(1, 1, s)); fub = []
            for xx in (-.10, .10): fub += [sweep([(xa + xx, .385, .388), (xa + xx, .628, .388), (xa + xx, .650, .400), (xa + xx, .650, .460), (xa + xx, .628, .472), (xa + xx, .385, .472)], .010, 10, 'zinc', smooth=False), bolts([(xa + xx, .398, .388), (xa + xx, .398, .472)], '-y', .015)]
            ub.append(J(fub, box(.25, .022, .12, .005, 'iron').t(xa, .640, .43), box(.25, .026, .12, .005, 'iron').t(xa, .412, .43)).s(1, 1, s)); bus.append(ring(.032, .017, .076, 'z', 20, .002, 'rubber').t(xa + .56, .545, s * .43))
        P('suspension-bracket', J(br, bolts([(xa + a, b, .447) for xa in XD for a in (.50, .64) for b in (.80, .90)] + [(.68, .85, .449), (.78, .85, .449), (.70, .92, .449), (-.70, .90, .449), (-.80, .90, .449)], '+z', .011)).s(1, 1, s), 'chassis', S, ex=(0, 0, .42 * s), asm='suspension')
        P('u-bolt', J(ub), 'chassis', S, ex=(0, .20, .22 * s), asm='suspension'); P('bushing', J(bus), 'chassis', S, ex=(.05, 0, .50 * s), asm='suspension'); P('shock-absorber', J(sk), 'chassis', S, ex=(0, .05, .55 * s), asm='suspension')
    # drive axles
    for ai, xa in enumerate(XD):
        ban = lathe([(0, -.135), (.13, -.130), (.195, -.10), (.215, -.05), (.215, .05), (.195, .10), (.13, .130), (0, .135)], 36, 'x', 'iron').s(1, 1, 1.05); tub = [lathe([(.115, .16), (.088, .28), (.074, .38), (.070, .60), (.070, .66), (.062, .665), (.062, .88), (0, .88)], 28, 'z', 'iron')]
        tub = J(tub, tub[0].mz(), J(box(.12, .13, .10, .008, 'iron').t(0, 0, .43), box(.12, .13, .10, .008, 'iron').t(0, 0, -.43))); P('axle-housing', J(ban, tub, bcirc((-.131, 0, 0), '-x', .17, 12, .008)).t(xa, WY, 0), 'chassis', str(ai + 2), ex=(0, -.15, 0), asm='driveline')
        car = J(lathe([(.205, .06), (.205, .10), (.17, .13), (.12, .20), (.105, .28), (.075, .315), (0, .315)], 32, 'x', 'iron'), bcirc((.100, 0, 0), '+x', .19, 14, .008), *[box(.15, .02, .012, .003, 'iron').t(.17, .14, 0).r('x', a) for a in range(0, 360, 45)])
        P('differential', car.t(xa, WY + .035, 0), 'chassis', str(ai + 2), ex=(.40, .10, 0), asm='driveline')
        rg = J(lathe([(.09, -.012), (.155, -.030), (.168, -.012), (.120, .020), (.09, .020)], 44, 'z', 'machined', True), *[box(.016, .045, .010, .002, 'machined').r('x', 18).t(0, .142, -.020).r('z', 360 * i / 40) for i in range(40)], cyl(.10, .20, 'z', 28, .01, 'steel').t(0, 0, .02), bcirc((0, 0, .022), '+z', .105, 12, .007)).t(0, 0, .055)
        pin = J(lathe([(.030, .03), (.030, .20), (.062, .115), (.040, .055), (0, .055)][::-1], 24, 'x', 'machined'), cyl(.028, .26, 'x', 18, .003, 'steel').t(.21, 0, 0)); sg = [lathe([(.012, .0), (.045, .0), (.030, .028), (.012, .028)], 16, 'y', 'machined', True).t(0, -.060, .055), lathe([(.012, .0), (.045, .0), (.030, .028), (.012, .028)], 16, 'y', 'machined', True).r('x', 180).t(0, .060, .055)]
        P('diff-gears', J(rg, pin, sg).t(xa, WY, 0), 'chassis', str(ai + 2), ex=(.18, .55, 0), asm='driveline', internal=True)
    pdv = J(lathe([(.105, .28), (.125, .30), (.125, .40), (.105, .43), (.060, .445), (0, .445)], 28, 'x', 'iron'), box(.12, .13, .12, .015, 'iron').t(.36, .11, .03), cyl(.03, .09, 'x', 14, .004, 'alu').t(.36, .13, .11), bcirc((.40, 0, 0), '+x', .11, 8, .007)).t(XD[0], WY + .035, 0); P('power-divider', pdv, 'chassis', ex=(.85, .15, 0), asm='driveline')
    tr = []
    for xa in XD:
        for s in (-1, 1): tr += [rod((xa + .02, .745, s * .05), (xa - .02 + (-.60 if xa < -6 else .60), .84, s * .33), .019)]
        tr.append(box(.14, .05, .16, .008, 'iron').t(xa + .01, .715, 0))
    P('torque-rod', J(tr), 'chassis', ex=(0, .45, 0), asm='suspension')
    hv = J(box(.06, .07, .035, .005, 'alu').t(-6.05, .80, -.30), cyl(.012, .05, 'z', 10, .002, 'zinc').t(-6.05, .80, -.265), sweep([(-6.05, .80, -.245), (-6.24, .79, -.245)], .006, 8, 'zinc'), sweep([(-6.24, .79, -.245), (-6.42, .60, -.25)], .005, 8, 'zinc'), sweep([(-6.05, .835, -.30), (-6.02, .92, -.32), (-5.80, .95, -.34)], .005, 8, 'red'), sweep([(-6.05, .765, -.31), (-6.15, .70, -.36), (-5.72, .73, -.38)], .005, 8, 'loom')); P('height-control-valve', hv, 'chassis', ex=(0, .55, -.35), asm='suspension')


def shock(a, b):
    a, b = np.array(a), np.array(b); d = a - b; L = np.linalg.norm(d)
    m = J(lathe([(0, .0), (.012, .0), (.012, .03), (.030, .035), (.030, L * .56), (.0, L * .56)], 20, 'y', 'frame'), lathe([(.036, L * .47), (.036, L - .04), (.030, L - .03), (0, L - .03)], 20, 'y', 'frame'), cyl(.010, .06, 'y', 10, .001, 'zinc').t(0, L - .01, 0), ring(.024, .010, .035, 'z', 16, .002, 'rubber').t(0, L + .01, 0), ring(.024, .010, .035, 'z', 16, .002, 'rubber'))
    return along(d, m).t(*b)


def rod(a, b, r, m='iron'):
    a, b = np.array(a, float), np.array(b, float); e = J(ring(.036, .016, .055, 'z', 20, .004, m), ring(.017, .009, .066, 'z', 14, .001, 'rubber'))
    return J(sweep([a, b], r, 14, m, smooth=False), e.t(*a), e.t(*b))


def steering():
    g = J(rbox(.17, .24, .13, .03, 3, 'iron').t(.60, .90, -.515), lathe([(.045, 0), (.045, .10), (.030, .12), (0, .12)], 20, 'y', 'iron').r('z', -20).t(.625, 1.0, -.515), box(.03, .30, .02, .004, 'iron').t(.52, .87, -.44), box(.03, .30, .02, .004, 'iron').t(.68, .87, -.44), bolts([(.52, .75, -.452), (.52, .99, -.452), (.68, .75, -.452), (.68, .99, -.452)], '-z', .011), cyl(.050, .05, 'z', 24, .005, 'iron').t(.60, .86, -.60), bcirc((.60, .86, -.622), '-z', .038, 4, .006))
    P('steering-gearbox', g, 'chassis', ex=(.25, .1, -.55), asm='steering')
    pa = J(extr(rpoly([(.575, .89), (.625, .89), (.622, .68), (.578, .68)], .018), -.660, -.628, 'z', .005, 'iron'), cyl(.040, .045, 'z', 20, .004, 'iron').t(.60, .86, -.644), bolts([(.60, .86, -.664)], '-z', .020), cyl(.026, .05, 'z', 14, .005, 'iron').t(.60, .69, -.665)); P('pitman-arm', pa, 'chassis', ex=(.20, 0, -.85), asm='steering')
    def bj(p): return J(ball(.028, 14, 'iron').t(*p), cyl(.012, .06, 'y', 10, .001, 'zinc').t(*p), cyl(.022, .012, 'y', 14, .003, 'rubber').t(p[0], p[1] + .022, p[2]))
    P('drag-link', J(sweep([(.60, .69, -.700), (.38, .675, -.700), (.16, .665, -.672)], .0165, 12, 'iron'), bj((.60, .69, -.700)), bj((.16, .665, -.672))), 'chassis', ex=(0, .15, -.95), asm='steering')
    P('tie-rod', J(sweep([(-.215, .365, -.77), (-.215, .365, .77)], .019, 14, 'iron', smooth=False), bj((-.215, .372, -.77)), bj((-.215, .372, .77)), *[J(ring(.026, .018, .05, 'z', 16, .002, 'zinc'), box(.03, .012, .05, .002, 'zinc').t(0, -.026, 0)).t(-.215, .365, s * .66) for s in (-1, 1)]), 'chassis', ex=(-.35, -.15, 0), asm='steering')
    p0, p1, p2 = (-.56, 1.40, -.545), (.02, 1.18, -.60), (.60, 1.12, -.535)
    a = np.array; sh = J(sweep([p0, p1], .013, 12, 'steel', smooth=False), sweep([a(p1) * .72 + a(p0) * .28, p1], .018, 12, 'zinc', smooth=False), sweep([p1, p2], .013, 12, 'steel', smooth=False), ujoint(p1, a(p1) - a(p0), .03).s(1).t(0, 0, 0) if 0 else ball(.026, 12, 'iron').t(*p1), ball(.026, 12, 'iron').t(*p2), ball(.026, 12, 'iron').t(*p0), box(.05, .10, .03, .004, 'frame').t(.02, 1.13, -.60), box(.05, .03, .16, .004, 'frame').t(.02, 1.09, -.53), sweep([p2, (.625, 1.10, -.515)], .014, 10, 'steel', smooth=False)); P('steering-shaft', sh, 'chassis', ex=(0, .45, -.35), asm='steering')


# ------------------------------------------------------------------ driveline
def driveline():
    t0, cb, p1 = np.array((-2.13, .905, 0)), np.array((-3.50, .875, 0)), np.array((XD[0] + .545, WY + .035, 0))
    def tube(a, b, r=.057): d = (b - a) / np.linalg.norm(b - a); return J(sweep([a + d * .10, b - d * .10], r, 26, 'steel', smooth=False), sweep([a + d * .085, a + d * .125], r + .006, 26, 'iron', smooth=False), sweep([b - d * .125, b - d * .085], r + .006, 26, 'iron', smooth=False), box(.05, .012, .03, .001, 'zinc').t(*(a + d * .5 + (0, r + .002, 0))))
    d1 = cb - t0; d2 = p1 - cb; i0, i1 = np.array((XD[0] - .30, WY + .06, 0)), np.array((XD[1] + .43, WY + .035, 0))
    P('driveshaft', J(tube(t0, cb), tube(cb + (-.10, 0, 0), p1)), 'chassis', ex=(0, -.35, 0), asm='driveline')
    P('u-joint', J(ujoint(t0, d1), ujoint(cb + (-.14, -.004, 0), d2), ujoint(p1, d2), ujoint(i0, i1 - i0), ujoint(i1, i1 - i0)), 'chassis', ex=(0, -.65, 0), asm='driveline')
    P('carrier-bearing', J(ring(.095, .052, .045, 'x', 32, .004, 'rubber'), ring(.054, .038, .030, 'x', 28, .002, 'machined'), ring(.102, .094, .05, 'x', 32, .002, 'frame'), box(.05, .02, .30, .004, 'frame').t(0, .108, 0), bolts([(0, .118, -.12), (0, .118, .12)], '+y', .011)).t(*cb), 'chassis', ex=(0, .45, 0), asm='driveline')
    P('interaxle-shaft', J(tube(i0, i1, .050), cyl(.045, .10, 'x', 20, .004, 'iron').t(XD[0] - .19, WY + .06, 0)), 'chassis', ex=(0, -.35, 0), asm='driveline')


# ------------------------------------------------------------------ air system on the chassis
def air():
    ad = J(lathe([(0, 0), (.062, 0), (.070, .012), (.070, .17), (.060, .185), (0, .185)], 28, 'y', 'cover').t(0, .02, 0), lathe([(0, -.13), (.045, -.13), (.066, -.10), (.076, -.02), (.076, .015), (.05, .02), (0, .02)], 28, 'y', 'alu'), box(.10, .05, .06, .006, 'alu').t(.03, -.05, .06), cyl(.020, .05, 'y', 14, .004, 'alu').t(0, -.15, 0), box(.02, .22, .10, .004, 'frame').t(0, -.02, .085), conn((-.07, -.06, 0), '-x'), bcirc((0, .015, 0), '+y', .080, 6, .005)).t(-.98, .86, -.545); P('air-dryer', ad, 'chassis', ex=(0, .25, -.55), asm='air')
    def tank(x0, x1, y, z): 
        L = x1 - x0; r = .112; e = [(0, 0), (.05, .004), (.09, .018), (.108, .042), (r, .06), (r, L - .06), (.108, L - .042), (.09, L - .018), (.05, L - .004), (0, L)]
        return J(lathe(e, 32, 'x', 'frame').t(x0, y, z), *[J(ring(r + .004, r, .035, 'x', 32, .001, 'zinc'), box(.035, .02, .05, .003, 'frame').t(0, r + .010, 0)).t(x, y, z) for x in (x0 + .10, x1 - .10)], cyl(.011, .03, 'y', 8, .002, 'brass').t(x0 + .06, y - r - .008, z), sweep([(x0 + .06, y - r - .02, z), (x0 + .06, y - r - .05, z + .02)], .0015, 5, 'steel', smooth=False), *[cyl(.012, .025, 'x', 8, .002, 'brass').t(q, y + .03, z) for q in (x0 - .005, x1 + .005)])
    for i, (a, b, y, z, e) in {'primary': (-4.66, -4.12, .60, -.60, -.6), 'secondary': (-4.66, -4.12, .50, .60, .6), 'supply': (-4.66, -4.12, .765, .60, .6)}.items(): P('air-tank', J(tank(a, b, y, z), box(.03, .30, .02, .003, 'frame').t(-4.22, .84, np.sign(z) * .445), box(.03, .30, .02, .003, 'frame').t(-4.56, .84, np.sign(z) * .445)), 'chassis', i, ex=(0, -.2, e), asm='air')
    L = []
    for i, (y, m) in enumerate(((.955, 'green'), (.935, 'red'), (.915, 'loom'), (.895, 'blue'))):
        z = -.405 + .012 * (i % 2); L.append(sweep([(-1.05, .92, -.46), (-1.35, y, z), (-2.6, y, z), (-3.9, y, z), (-4.4, y - .02, z + .01), (-5.0, y - .03, z + .02), (-5.8, y - .02, z + .02)], .0055, 7, m, .10))
    L += [sweep([(-4.12, .63, -.60), (-4.02, .70, -.56), (-4.02, .90, -.46), (-4.2, .93, -.41)], .006, 7, 'green'), sweep([(-4.12, .53, .60), (-4.03, .62, .56), (-4.02, .88, .46), (-4.10, .955, .30), (-4.12, .96, -.30)], .006, 7, 'red'), sweep([(-4.12, .795, .60), (-4.02, .84, .54), (-4.05, .95, .30), (-4.08, .975, -.32)], .006, 7, 'loom')]
    for xa in XD:
        for s in (-1, 1): L += [sweep([(-5.86, .87, s * .16), (-5.86 + (xa + 5.9) * .3, .92, s * .28), (xa + .12, .84, s * .34), (xa + .03, .70, s * .42), (xa + .0, .655, s * .47)], .0065, 7, 'loom'), sweep([(-5.80, .93, s * .30), (xa + .2, .90, s * .335), (xa + .16, .78, s * .40), (xa + .16, .73, s * .45)], .0055, 7, 'red')]
    for s in (-1, 1): L.append(sweep([(-1.05, .93, s * .39), (-.55, .93, s * .39), (-.36, .80, s * .52), (-.22, .66, s * .60), (-.20, .56, s * .68)], .0065, 7, 'loom'))
    P('air-line', J(L), 'chassis', ex=(0, .55, 0), asm='air')
    for s, S in ((1, 'R'), (-1, 'L')): P('abs-modulator', J(box(.09, .10, .08, .008, 'alu'), cyl(.030, .05, 'y', 16, .004, 'cover').t(-.015, .07, 0), conn((.045, .02, 0), '+x'), cyl(.014, .03, 'z', 8, .002, 'brass').t(0, -.01, s * .05)).t(-5.86, .87, s * .12), 'chassis', S, ex=(0, .60, .15 * s), asm='air')
    P('tractor-protection-valve', J(box(.10, .08, .09, .010, 'alu'), cyl(.028, .05, 'y', 16, .004, 'alu').t(0, .06, 0), *[place(cyl(.012, .035, 'y', 8, .002, 'brass'), p, a) for p, a in (((.06, 0, .02), '+x'), ((.06, 0, -.02), '+x'), ((-.06, 0, .02), '-x'), ((-.06, 0, -.02), '-x'))]).t(-3.98, .93, -.20), 'chassis', ex=(0, .75, 0), asm='air')
    # back-of-cab connections
    xb = -3.80; bar = J(sweep([(xb + .02, 1.62, -.42), (xb - .10, 1.66, -.42), (xb - .10, 1.66, .30), (xb + .02, 1.62, .30)], .011, 10, 'zinc'), box(.02, .16, .62, .004, 'frame').t(xb + .03, 1.38, -.06))
    def glad(m): return J(lathe([(.0, 0), (.032, 0), (.036, .006), (.036, .018), (.026, .022), (.018, .022), (.018, .018), (0, .018)], 24, 'y', m), torus(.024, .005, 'y', 20, 8, 'rubber').t(0, .022, 0), box(.075, .012, .034, .004, m).t(.035, .006, 0), box(.028, .020, .030, .004, m).t(-.040, .012, 0), cyl(.013, .035, 'x', 10, .002, 'brass').t(-.066, .010, 0))
    def coil(z, x0, y0, m, k=11, r=.036):
        p = [(x0, y0, z)] ; n = 16
        for i in range(k * n + 1): a = 2 * PI * i / n; p.append((x0 - .06 + r * math.cos(a), y0 - .05 - .30 * i / (k * n), z + r * math.sin(a)))
        return p
    for i, (z, m) in enumerate(((-.22, 'red'), (.02, 'blue'))):
        c = coil(z, xb - .01, 1.52, m); end = c[-1]; gp = (xb - .125, 1.70, z)
        ln = J(sweep([(xb + .02, 1.40, z), (xb - .02, 1.41, z), (xb - .05, 1.45, z)] + c[1:] + [(xb - .13, 1.16, z + .03), (xb - .19, 1.25, z + .02), (xb - .20, 1.50, z), (xb - .185, 1.63, z)], .0068, 8, m, .035), cyl(.014, .03, 'x', 8, .002, 'brass').t(xb + .01, 1.40, z), sweep([(xb - .192, 1.56, z), (xb - .183, 1.65, z)], .013, 10, m, smooth=False))
        P('emergency-line' if m == 'red' else 'service-line', ln, 'chassis', ex=(-.35, .35, .12 * (i * 2 - 1)), asm='fifth')
        P('glad-hand', glad(m).r('z', 90).t(xb - .15, 1.705, z), 'chassis', m, ex=(-.55, .55, .12 * (i * 2 - 1)), asm='fifth')
    c = coil(.26, xb - .01, 1.52, 'loom', 9, .042); P('electrical-pigtail', J(sweep([(xb + .02, 1.40, .26), (xb - .03, 1.42, .26)] + c[1:] + [(xb - .13, 1.16, .28), (xb - .19, 1.28, .27), (xb - .20, 1.50, .26), (xb - .185, 1.60, .26)], .0085, 8, 'green', .035), cyl(.024, .10, 'y', 18, .004, 'plastic').t(xb - .185, 1.64, .26), cyl(.030, .02, 'y', 18, .003, 'alu_raw').t(xb - .185, 1.69, .26), cyl(.030, .05, 'x', 18, .004, 'plastic').t(xb + .0, 1.40, .26), bar), 'chassis', ex=(-.35, .35, .35), asm='fifth')


# ------------------------------------------------------------------ fuel, DEF, batteries, aftertreatment
def tanks():
    def ft(x0, x1, s):
        r = .305; L = x1 - x0; y, z = .665, .775; pr = [(0, 0), (r - .05, .002), (r - .018, .012), (r - .004, .028), (r, .045), (r, L - .045), (r - .004, L - .028), (r - .018, L - .012), (r - .05, L - .002), (0, L)]
        b = lathe(pr, 48, 'x', 'plate').t(x0, y, z); st = []
        for x in (x0 + .22, (x0 + x1) / 2, x1 - .22):
            arc_ = lathe([(r + .003, -.028), (r + .006, -.028), (r + .006, .028), (r + .003, .028)], 36, 'x', 'stainless', True, 250); rb = lathe([(r + .0005, -.034), (r + .003, -.034), (r + .003, .034), (r + .0005, .034)], 36, 'x', 'rubber', True, 250)
            st += [J(arc_, rb).r('x', -65).t(x, y, z), extr(rpoly([(.452, .98), (.500, .98), (.500, .62), (.56, .40), (.70, .345), (.70, .325), (.52, .36), (.452, .60)], .02), x - .035, x + .035, 'x', .004, 'frame'), bolts([(x, .93, .462), (x, .80, .462)], '-z', .011), sweep([(x, .985, .56), (x, 1.03, .50)], .008, 8, 'zinc', smooth=False)]
        cp = J(lathe([(.052, 0), (.052, .03), (.045, .034), (.045, .02), (0, .02)], 28, 'y', 'alu_raw').r('x', 38).t(x1 - .20, y + .245, z + .180), lathe([(.056, .0), (.060, .004), (.060, .026), (.052, .034), (0, .036)], 24, 'y', 'zinc').r('x', 38).t(x1 - .20, y + .268, z + .198), box(.09, .016, .016, .004, 'zinc').r('x', 38).t(x1 - .20, y + .300, z + .223))
        sn = J(cyl(.034, .010, 'y', 20, .002, 'alu_raw'), cyl(.028, .018, 'y', 18, .003, 'cover').t(0, .012, 0), bcirc((0, .005, 0), '+y', .029, 5, .004), conn((0, .02, 0), '+y', .8), sweep([(0, -.01, 0), (0, -.52, 0)], .006, 8, 'steel', smooth=False), box(.03, .05, .03, .005, 'plastic').t(0, -.30, 0)).t((x0 + x1) / 2 - .16, y + r - .004, z)
        return b, st, cp, sn
    for s, S, x0 in ((1, 'R', -4.02), (-1, 'L', -4.02)):
        b, st, cp, sn = ft(x0, -2.42 if s > 0 else -2.52, s); P('fuel-tank', J(b, cp).s(1, 1, s), 'chassis', S, ex=(0, -.05, .65 * s), asm='fuel'); P('tank-strap', J(st).s(1, 1, s), 'chassis', S, ex=(0, .05, .30 * s), asm='fuel'); P('fuel-level-sensor', J(sn).s(1, 1, s), 'chassis', S, ex=(0, .45, .65 * s), asm='fuel')
    fl = [sweep([(-3.05, .99, -.72), (-3.05, 1.02, -.60), (-2.9, .97, -.46), (-2.0, .97, -.455), (-1.45, .955, -.46), (-1.30, .90, -.50)], .0085, 8, 'loom'), sweep([(-1.20, .90, -.50), (-.95, .97, -.455), (-.60, 1.02, -.44), (-.32, 1.10, -.42), (-.20, 1.16, -.40)], .0085, 8, 'loom'), sweep([(-.30, 1.08, -.40), (-.62, 1.0, -.46), (-1.0, .985, -.47), (-2.0, .985, -.47), (-3.1, .985, -.47), (-3.2, 1.01, -.60), (-3.2, .985, -.70)], .0075, 8, 'loom'), sweep([(-3.35, .99, -.70), (-3.42, 1.02, -.50), (-3.45, .955, -.25), (-3.45, .955, .25), (-3.42, 1.02, .50), (-3.35, .99, .70)], .0085, 8, 'loom')]
    P('fuel-line', J(fl), 'chassis', ex=(0, .5, -.2), asm='fuel')
    fw = J(lathe([(0, 0), (.052, 0), (.060, .012), (.060, .13), (.066, .135), (.066, .155), (0, .155)], 26, 'y', 'lens').t(0, -.17, 0), lathe([(.040, .02), (.040, .12), (0, .12)], 24, 'y', 'filter').t(0, -.17, 0), lathe([(0, 0), (.068, 0), (.072, .01), (.072, .05), (.04, .07), (0, .07)], 26, 'y', 'alu').t(0, -.015, 0), box(.02, .16, .09, .004, 'frame').t(0, .0, .09), cyl(.012, .03, 'y', 10, .002, 'yellow').t(0, -.185, 0), *[cyl(.013, .03, 'x', 8, .002, 'brass').t(a, .02, 0) for a in (-.08, .08)]).t(-1.25, .88, -.545); P('fuel-water-separator', fw, 'chassis', ex=(0, .1, -.55), asm='fuel')
    # DEF
    d = J(rbox(.46, .50, .42, .05, 4, 'plastic').t(-2.20, .69, -.765), *[box(.03, .012, .44, .002, 'stainless').t(-2.20 + a, .945, -.765) for a in (-.13, .13)], *[box(.03, .52, .012, .002, 'stainless').t(-2.20 + a, .69, -.98) for a in (-.13, .13)], box(.46, .03, .50, .005, 'frame').t(-2.20, .425, -.72), box(.05, .5, .02, .004, 'frame').t(-2.05, .70, -.455), box(.05, .5, .02, .004, 'frame').t(-2.35, .70, -.455), sweep([(-2.13, .82, -.93), (-2.13, .90, -.985), (-2.13, .92, -1.02)], .034, 16, 'plastic'), place(J(cyl(.044, .032, 'y', 22, .005, 'hose_blue'), box(.075, .014, .014, .003, 'hose_blue').t(0, .02, 0)), (-2.13, .935, -1.045), '-z').r('x', 30, (-2.13, .935, -1.045))); P('def-tank', d, 'chassis', ex=(0, -.05, -.65), asm='aftertreatment')
    pu = J(rbox(.17, .20, .12, .02, 3, 'cover'), box(.10, .06, .02, .004, 'alu').t(0, .04, -.065), cyl(.04, .03, 'z', 20, .004, 'cover').t(0, -.05, -.07), conn((.05, .10, 0), '+y'), *[cyl(.008, .04, 'y', 8, .001, 'blue').t(-.05 + .035 * i, .115, .02) for i in range(2)]).t(-1.90, .86, -.545); P('def-pump', pu, 'chassis', ex=(0, .35, -.45), asm='aftertreatment')
    dl = sweep([(-1.95, .99, -.53), (-1.95, 1.02, -.40), (-1.93, 1.03, 0), (-1.95, 1.03, .36), (-1.98, 1.05, .46), (-2.02, .985, .56)], .0072, 8, 'hose_blue'); P('def-line', J(dl, dl.t(.018, .004, 0), sweep([(-2.02, .96, -.70), (-1.98, 1.02, -.62), (-1.93, .985, -.55)], .008, 8, 'hose_blue')), 'chassis', ex=(0, .4, 0), asm='aftertreatment')
    # batteries under the driver-side step
    bt = []; tm = []; 
    for i in range(4):
        x = -1.125 - .182 * i; c = (x, .60, -.755); bt += [J(rbox(.172, .20, .325, .010, 2, 'batt'), rbox(.172, .035, .325, .008, 2, 'cover').t(0, .115, 0), box(.10, .001, .16, 0.0002, 'green').t(0, .1332, .0)).t(*c)]
        for z, m in ((-.115, 'red'), (.115, 'cover')): tm.append(J(lathe([(.017, 0), (.017, .010), (.0050, .010), (.0050, .032), (0, .032)], 14, 'y', 'alu_raw'), cyl(.0095, .009, 'y', 6, .001, 'zinc').t(0, .021, 0), ring(.014, .005, .004, 'y', 14, .0005, 'copper').t(0, .0125, 0)).t(x, .60 + .132, -.755 + z)) 
    P('battery', J(bt), 'chassis', ex=(0, .12, -.70), asm='electrical'); P('battery-terminal', J(tm), 'chassis', ex=(0, .45, -.70), asm='electrical')
    bb = J(box(.80, .012, .42, .003, 'frame').t(-1.40, .486, -.755), box(.80, .14, .012, .003, 'frame').t(-1.40, .55, -.548), box(.80, .10, .012, .003, 'frame').t(-1.40, .535, -.962), box(.012, .14, .42, .003, 'frame').t(-1.006, .55, -.755), box(.012, .14, .42, .003, 'frame').t(-1.794, .55, -.755), box(.76, .022, .05, .004, 'plastic').t(-1.40, .748, -.755), *[cyl(.005, .26, 'y', 8, .001, 'zinc').t(x, .62, -.755) for x in (-1.015, -1.785)], *[extr(rpoly([(-.435, .96), (-.50, .96), (-.50, .60), (-.60, .47), (-.95, .47), (-.95, .44), (-.55, .42), (-.435, .58)], .02), x - .02, x + .02, 'x', .003, 'frame') for x in (-1.10, -1.70)]); P('battery-box', bb, 'chassis', ex=(0, -.12, -.50), asm='electrical')
    cb = []; zp, zn = -.755 - .115, -.755 + .115
    for i in range(3):
        x = -1.125 - .182 * i
        for z, m in ((zp, 'red'), (zn, 'cover')): cb.append(sweep([(x, .749, z), (x - .05, .775, z), (x - .13, .775, z), (x - .182, .749, z)], .0095, 10, m, .02))
    cb += [sweep([(-1.125, .749, zp), (-1.10, .80, -.80), (-1.03, .84, -.62), (-.99, .93, -.47), (-.80, 1.02, -.40), (-.76, .90, -.25), (-.76, .72, 0), (-.72, .78, .24), (-.70, .93, .335)], .0105, 10, 'red'), sweep([(-1.125, .749, zn), (-1.09, .80, -.60), (-1.03, .86, -.48), (-1.0, .89, -.437)], .0105, 10, 'cover'), sweep([(-1.307, .749, zp), (-1.25, .82, -.70), (-1.02, 1.0, -.60), (-.80, 1.18, -.72), (-.60, 1.35, -.82), (-.53, 1.42, -.86)], .0085, 10, 'red')]; P('battery-cable', J(cb), 'chassis', ex=(0, .75, -.45), asm='electrical')
    # 1-Box aftertreatment, passenger side under the cab
    x0, x1, y0, y1, z0, z1 = -2.30, -1.00, .40, 1.04, .475, .945; sec = rpoly([(z0, y0), (z1, y0), (z1, y1), (z0, y1)], [.10, .16, .16, .10], 7); sh = extr(sec, x0, x1, 'x', .02, 'heatshield')
    bead = [extr(inset(ccw(sec), -.008), x - .012, x + .012, 'x', .005, 'heatshield') for x in (x0 + .16, x0 + .52, x0 + .56, x1 - .36, x1 - .12)]; bk = [extr(rpoly([(.436, .97), (.50, .97), (.50, .55), (.62, .385), (.90, .385), (.90, .36), (.58, .355), (.436, .52)], .02), x - .025, x + .025, 'x', .003, 'frame') for x in (-1.22, -2.05)]
    P('aftertreatment', J(sh, bead, bk, box(.30, .20, .05, .012, 'cover').t(-1.45, .84, .962), bolts([(-1.32, .92, .987), (-1.58, .92, .987), (-1.32, .76, .987), (-1.58, .76, .987)], '+z', .006)), 'chassis', ex=(0, 0, .75), asm='aftertreatment')
    ya, yb, zc = .865, .565, .71
    def brick(x0, x1, y, r, m, face): return J(lathe([(0, 0), (r, 0), (r, x1 - x0), (0, x1 - x0)], 36, 'x', m, mats=[face, m, face]).t(x0, y, zc), *[ring(r + .006, r, .02, 'x', 36, .002, 'stainless').t(x, y, zc) for x in (x0 + .02, x1 - .02)])
    P('doc', brick(-1.26, -1.12, ya, .145, 'ceramic', 'ceramic'), 'chassis', ex=(.10, .55, .75), asm='aftertreatment', internal=True); P('dpf', brick(-1.72, -1.32, ya, .145, 'ceramic_d', 'ceramic_d'), 'chassis', ex=(-.05, .55, .75), asm='aftertreatment', internal=True); P('scr', J(brick(-1.62, -1.34, yb, .135, 'ceramic_g', 'ceramic_g'), brick(-1.98, -1.70, yb, .135, 'ceramic_g', 'ceramic_g')), 'chassis', ex=(0, -.30, .85), asm='aftertreatment', internal=True)
    dz = J(cyl(.035, .05, 'y', 18, .005, 'alu').t(0, .02, 0), box(.07, .05, .06, .008, 'alu').t(0, .06, 0), conn((.035, .06, 0), '+x'), cyl(.010, .06, 'y', 10, .002, 'stainless').t(0, -.02, 0), bcirc((0, .035, 0), '+y', .030, 3, .005)).t(-2.05, 1.035, .60); P('def-doser', dz, 'chassis', ex=(0, .40, .55), asm='aftertreatment')
    def sens(p, a, m='loom'): return J(place(J(cyl(.011, .02, 'y', 6, .001, 'stainless'), cyl(.007, .045, 'y', 10, .001, 'stainless').t(0, .03, 0)), p, a), sweep([p, tuple(np.array(p) + {'+z': (.0, .02, .05), '+y': (0, .06, 0)}[a]), (p[0] - .05, p[1] + .08, p[2] + (.05 if a == '+z' else 0)), (-1.45 + (p[0] + 1.6) * .2, .90, .985)], .004, 6, m))
    P('nox-sensor', J(sens((-1.05, .70, .945), '+z'), sens((-2.22, .66, .945), '+z'), *[J(box(.09, .07, .03, .006, 'cover'), conn((0, -.035, 0), '-y', .8)).t(x, .60, .975) for x in (-1.32, -1.50)]), 'chassis', ex=(0, .05, 1.15), asm='aftertreatment'); P('exhaust-temp-sensor', J(sens((-1.09, .95, .92), '+z'), sens((-1.29, .97, .93), '+z'), sens((-1.80, .95, .92), '+z')), 'chassis', ex=(0, .20, 1.20), asm='aftertreatment')
    P('dpf-pressure-sensor', J(box(.07, .05, .035, .006, 'cover').t(-1.45, .84, 1.005), *[sweep([(-1.45 + a, .865, 1.005), (-1.45 + a * 2, .95, 1.0), (x, 1.0, .93), (x, .99, .90)], .005, 8, 'stainless') for a, x in ((.02, -1.30), (-.02, -1.75))], conn((-1.45, .815, 1.01), '-y', .8)), 'chassis', ex=(0, .35, 1.10), asm='aftertreatment')
    tp = J(hose([(-2.28, .60, .70), (-2.36, .60, .70), (-2.40, .56, .70), (-2.40, .42, .70), (-2.40, .30, .71)], .062, 'stainless', (0, 0), 22), tbolt((-2.325, .60, .70), (1, 0, 0), .063, .03), ring(.068, .058, .02, 'y', 24, .003, 'stainless').t(-2.40, .31, .71)); P('tailpipe', tp, 'chassis', ex=(-.25, -.15, .75), asm='aftertreatment')


# ------------------------------------------------------------------ fifth wheel, deck, rear end
def coupling():
    xc = -5.82; T = 1.205
    out = [(xc + .47, -.20), (xc + .47, .20), (xc + .38, .37), (xc + .18, .455), (xc - .20, .455), (xc - .47, .33), (xc - .52, .235), (xc - .52, .17), (xc - .16, .052), (xc - .02, .032), (xc + .012, 0), (xc - .02, -.032), (xc - .16, -.052), (xc - .52, -.17), (xc - .52, -.235), (xc - .47, -.33), (xc - .20, -.455), (xc + .18, -.455), (xc + .38, -.37)]
    r = [.10, .10, .10, .10, .10, .06, .03, .03, .05, .02, .02, .02, .05, .03, .03, .06, .10, .10, .10]; pl = extr(rpoly(out, r, 5), T - .032, T, 'y', .005, 'machined'); drop = pl.v[:, 0] < xc - .20; pl.v[drop, 1] -= (.045 * ((xc - .20 - pl.v[drop, 0]) / .32) ** 1.5)
    rib = [box(.02, .06, .70, .004, 'iron').t(xc + a, T - .060, 0) for a in (.30, .16)] + [box(.80, .06, .02, .004, 'iron').t(xc + .02, T - .060, z) for z in (-.40, -.22, .22, .40)]
    gr = [torus(.24, .004, 'y', 40, 6, 'grease', 150).r('y', a).t(xc, T - .0015, 0) for a in (-75, 105)] + [ring(.16, .150, .003, 'y', 40, .0005, 'grease', 200).r('y', -100).t(xc + .02, T, 0)]
    P('fifth-wheel', J(pl, rib, gr), 'chassis', ex=(0, .55, 0), asm='fifth')
    jaw = extr(rpoly([(xc + .035, .03), (xc + .055, .10), (xc - .02, .125), (xc - .10, .10), (xc - .085, .036), (xc - .03, .027), (xc + .012, .012), (xc + .02, 0)][::-1], .008), T - .075, T - .040, 'y', .003, 'steel'); P('locking-jaw', J(jaw, jaw.mz(), box(.03, .03, .26, .004, 'steel').t(xc + .075, T - .058, 0), cyl(.014, .06, 'y', 12, .002, 'zinc').t(xc - .02, T - .06, .10), cyl(.014, .06, 'y', 12, .002, 'zinc').t(xc - .02, T - .06, -.10)), 'chassis', ex=(0, .22, 0), asm='fifth')
    rh = J(sweep([(xc + .075, T - .085, -.05), (xc + .10, T - .09, -.30), (xc + .11, T - .10, -.55), (xc + .11, T - .10, -.70)], .009, 10, 'zinc'), sweep([(xc + .11, T - .10, -.70), (xc + .11, T - .10, -.76), (xc + .07, T - .10, -.78), (xc + .03, T - .10, -.76), (xc + .03, T - .10, -.70)], .010, 10, 'yellow'), helix((xc + .092, T - .088, -.22), .016, .10, 9, 'zinc')); P('release-handle', rh, 'chassis', ex=(0, .22, -.45), asm='fifth')
    mb = []
    for s in (-1, 1): mb += [extr(rpoly([(xc - .17, 1.075), (xc + .17, 1.075), (xc + .06, 1.175), (xc - .06, 1.175)], .02), s * .395 - .012, s * .395 + .012, 'z', .004, 'iron'), extr(rpoly([(xc - .17, 1.075), (xc + .17, 1.075), (xc + .06, 1.175), (xc - .06, 1.175)], .02), s * .335 - .012, s * .335 + .012, 'z', .004, 'iron'), cyl(.022, .16, 'z', 18, .003, 'steel').t(xc, 1.150, s * .365), ring(.040, .022, .05, 'z', 20, .003, 'rubber').t(xc, 1.150, s * .365), box(.42, .025, .13, .005, 'iron').t(xc, 1.065, s * .365), bolts([(xc + a, 1.078, s * .365 + b) for a in (-.17, .17) for b in (-.04, .04)], '+y', .010)]
    P('fifth-wheel-bracket', J(mb), 'chassis', ex=(0, .05, 0), asm='fifth')
    sl = []
    for s in (-1, 1): sl += [box(1.30, .040, .10, .006, 'iron').t(xc - .02, 1.022, s * .375), *[box(.032, .022, .030, .003, 'iron').t(xc - .60 + .066 * i, 1.030, s * .312) for i in range(18)], extr(rpoly([(xc - .66, .82), (xc + .62, .82), (xc + .62, 1.002), (xc - .66, 1.002)], .02), s * .438 - .006, s * .438 + .006, 'z', .002, 'iron'), bolts([(xc - .55 + .22 * i, y, s * .444) for i in range(6) for y in (.86, .95)], '+z' if s > 0 else '-z', .010)]
    sl += [cyl(.032, .20, 'z', 18, .004, 'alu').t(xc + .02, 1.050, 0), cyl(.014, .60, 'z', 12, .002, 'zinc').t(xc + .02, 1.050, 0), *[box(.06, .034, .05, .005, 'steel').t(xc + .02, 1.048, s * .285) for s in (-1, 1)], sweep([(xc + .02, 1.07, .06), (xc + .25, 1.06, .10), (xc + .60, 1.0, .20)], .005, 7, 'loom')]; P('fifth-wheel-slide', J(sl), 'chassis', ex=(0, -.12, 0), asm='fifth')
    P('kingpin', J(lathe([(0, T - .085), (.0355, T - .085), (.0355, T - .068), (.0254, T - .062), (.0254, T - .034), (.0355, T - .028), (.0355, T + .002), (.09, T + .004), (.09, T + .018), (0, T + .018)], 28, 'y', 'steel').t(xc + .040 - .066, 0, 0)), 'chassis', ex=(0, 1.15, 0), asm='fifth', internal=True)
    # catwalk
    dk = box(.80, .012, .84, .002, 'plate').t(-4.24, 1.022, 0); bm = [box(.030, .005, .008, .0015, 'plate').r('y', 45 if (i + j) % 2 else -45).t(-4.60 + .055 * i, 1.0305, -.38 + .0585 * j) for i in range(14) for j in range(14)]; P('catwalk', J(dk, bm, *[box(.80, .03, .02, .004, 'frame').t(-4.24, 1.005, z) for z in (-.38, .38)]), 'chassis', ex=(0, .35, 0), asm='fifth')
    # mud flaps, rear lights
    for s, S in ((1, 'R'), (-1, 'L')):
        P('mud-flap', J(box(.012, .72, .60, .003, 'rubber').t(-7.22, .56, s * .92), sweep([(-7.22, .93, s * .44), (-7.22, .93, s * 1.20)], .014, 10, 'zinc', smooth=False), box(.014, .05, .60, .003, 'stainless').t(-7.213, .90, s * .92), bolts([(-7.205, .90, s * (.70 + .11 * i)) for i in range(5)], '+x', .007)), 'chassis', S, ex=(-.45, 0, .25 * s), asm='body')
    def lamp(z, m): return J(place(J(lathe([(.060, 0), (.060, .014), (.052, .020), (0, .022)], 26, 'y', m), ring(.068, .056, .016, 'y', 26, .003, 'rubber')), (-7.395, .82, z), '-x'))
    P('rear-light', J(box(.03, .16, 1.02, .006, 'frame').t(-7.38, .82, 0), *[lamp(s * z, m) for s in (-1, 1) for z, m in ((.43, 'lens_red'), (.28, 'lens_red'), (.13, 'lens'))], box(.01, .11, .02, .002, 'white').t(-7.396, .70, 0), box(.004, .15, .30, .001, 'white').t(-7.40, .655, 0)), 'chassis', ex=(-.6, 0, 0), asm='body')


def helix(c, r, h, k, m, w=.0022, axis='z'):
    p = []; n = 12
    for i in range(k * n + 1): a = 2 * PI * i / n; p.append((r * math.cos(a), r * math.sin(a), h * (i / (k * n) - .5)))
    return sweep(p, w, 6, m, smooth=False).t(*c)


def build():
    frame(); wheel_ends(); steering(); driveline(); air(); tanks(); coupling()

"""Front-end and roof styles for the other trucks. Every truck shares one chassis, engine, cab shell and cabin.

These are representative training bodies: the general layout of each generation (grille proportion, headlight shape,
hood line, roof line), drawn from scratch without badges, logos or lettering. All outlines are front views in metres:
(z, y) with z to the passenger side. Half outlines are mirrored where noted.

Keys
  grille   half outline from the bottom centre to the top centre, corner radius
  bars     (first y, spacing, thickness, 'bar' | 'mesh' | 'slat'), uprights: z positions
  surround material and width of the grille frame
  lamp     outline of the passenger-side headlight; reflectors [(z, y, r)]; drl polyline; amber polyline
  hood     front: how far the nose moves (m); drop: lower the nose; ridge: raised centre line; narrow: scale of the centre section
  bumper   depth, sweep, power, opening half outline, fog lamp outline, skin material
  roof     front: x where the roof starts to fall; bulge: exponent of the front curve; visor
"""

BASE = dict(
    grille=[(.40, .905), (.545, 1.30), (.49, 1.455)], gr=[.05, .09, .06], bars=(.965, .058, .011, 'bar'), uprights=(-.27, 0, .27), surround=('chrome', .014), barmat='gloss',
    lamp=[(.615, 1.075), (.655, 1.255), (.80, 1.262), (1.12, 1.175), (1.16, 1.02), (.98, .955), (.80, .985)], lr=.035, reflectors=[(.735, 1.105, .052), (.875, 1.10, .052)],
    drl=[(.655, 1.225), (.80, 1.225), (1.075, 1.175)], amber=[(.99, 1.02), (1.085, 1.02)],
    hood=dict(front=0, drop=0, ridge=0, narrow=1, lip=0, crease=0),
    bumper=dict(x=1.345, sweep=.40, power=3.2, opening=[(.40, .56), (.43, .70)], fog=[(.70, .56), (.94, .575), (.96, .69), (.70, .70)], skin='paint', slats=(.59, .63, .67)),
    roof=dict(front=-2.75, curve=1.75, fall=.82, visor=True), mirror=(.09, .24, .20))


def S(**k):
    d = {a: (dict(b) if isinstance(b, dict) else b) for a, b in BASE.items()}
    for a, b in k.items(): d[a] = {**d[a], **b} if isinstance(b, dict) else b
    return d


STYLES = {
    # 2018-2025 New Cascadia, the truck everything else was built around
    'cascadia-2020': S(),
    # 2008-2018 Cascadia / Evolution: wide flat grille with a few heavy bars, tall lamps, two-stage bumper
    'cascadia-classic': S(
        grille=[(.50, .905), (.575, 1.13), (.50, 1.42)], gr=[.06, .06, .10], bars=(.985, .092, .020, 'bar'), uprights=(0,), surround=('chrome', .024), barmat='chrome',
        lamp=[(.655, 1.02), (.665, 1.285), (.83, 1.30), (1.07, 1.22), (1.135, 1.05), (1.02, .945), (.80, .945)], lr=.05, reflectors=[(.775, 1.13, .066), (.925, 1.10, .058)],
        drl=[(.70, 1.262), (.86, 1.262)], amber=[(.99, 1.00), (1.075, 1.03)], hood=dict(front=-.03, narrow=1.05, lip=.02),
        bumper=dict(x=1.31, sweep=.33, power=2.7, opening=[(.30, .55), (.30, .68)], fog=[(.60, .55), (.90, .56), (.92, .68), (.60, .69)], skin='paint', slats=(.585, .645)), roof=dict(front=-2.85, curve=1.6, fall=.86, visor=True)),
    # 2026-on fifth generation: bigger lower grille, slim lamps, air curtains in the bumper corners
    'cascadia-2026': S(
        grille=[(.44, .885), (.575, 1.23), (.47, 1.475)], gr=[.05, .10, .07], bars=(.94, .044, .008, 'slat'), uprights=(-.19, .19), surround=('gloss', .020), barmat='gloss',
        lamp=[(.63, 1.12), (.665, 1.262), (.84, 1.262), (1.125, 1.185), (1.155, 1.085), (.93, 1.035), (.74, 1.055)], lr=.03, reflectors=[(.76, 1.145, .040), (.865, 1.14, .040), (.965, 1.13, .036)],
        drl=[(.665, 1.238), (.84, 1.238), (1.105, 1.165)], amber=[(1.0, 1.075), (1.10, 1.105)], hood=dict(front=.03, drop=.012, lip=.015),
        bumper=dict(x=1.385, sweep=.46, power=3.0, opening=[(.50, .52), (.54, .73)], fog=[(.90, .50), (.99, .51), (1.0, .74), (.91, .75)], skin='paint', slats=(.56, .60, .64, .68)), roof=dict(front=-2.55, curve=1.85, fall=.80, visor=True)),
    # Volvo VNL up to about 2017
    'vnl-2004': S(
        grille=[(.33, .93), (.43, 1.18), (.40, 1.43)], gr=[.08, .10, .09], bars=(.965, .036, .006, 'mesh'), uprights=(-.28, -.14, 0, .14, .28), surround=('chrome', .022), barmat='plastic',
        lamp=[(.555, 1.06), (.60, 1.262), (.78, 1.30), (1.06, 1.215), (1.13, 1.06), (.96, .965), (.72, .975)], lr=.055, reflectors=[(.70, 1.12, .062), (.865, 1.12, .058)],
        drl=[(.62, 1.03), (.80, 1.0)], amber=[(1.0, 1.03), (1.085, 1.09)], hood=dict(front=-.02, ridge=.012, narrow=.99, lip=.008),
        bumper=dict(x=1.30, sweep=.36, power=2.4, opening=[(.36, .55), (.42, .68)], fog=[(.66, .55), (.90, .56), (.90, .67), (.68, .68)], skin='paint', slats=(.59, .64)), roof=dict(front=-2.80, curve=1.60, fall=.88, visor=True)),
    # Volvo VNL 2018-2024: six-sided grille, raised centre line, V-shaped lamps
    'vnl-2018': S(
        grille=[(.30, .895), (.52, 1.17), (.43, 1.47)], gr=[.04, .05, .05], bars=(.935, .034, .0055, 'mesh'), uprights=(-.40, -.30, -.20, -.10, 0, .10, .20, .30, .40), surround=('chrome', .024), barmat='gloss',
        lamp=[(.585, .985), (.62, 1.245), (.765, 1.312), (1.09, 1.222), (1.15, 1.10), (.90, 1.07), (.765, .965)], lr=.028, reflectors=[(.725, 1.185, .046), (.85, 1.18, .046)],
        drl=[(1.12, 1.125), (.88, 1.105), (.765, 1.01), (.625, 1.03)], amber=[(1.0, 1.205), (1.095, 1.17)], hood=dict(front=0, ridge=.028, lip=.015),
        bumper=dict(x=1.335, sweep=.42, power=2.8, opening=[(.48, .55), (.40, .71)], fog=[(.68, .56), (.96, .60), (.94, .69), (.70, .71)], skin='paint', slats=(.58, .62, .66)), roof=dict(front=-2.80, curve=1.65, fall=.86, visor=True)),
    # Volvo VNL from the 2024 redesign (model year 2025): wedge nose, thin lamps, no visor
    'vnl-2025': S(
        grille=[(.34, .885), (.50, 1.12), (.40, 1.36)], gr=[.04, .05, .06], bars=(.92, .030, .005, 'mesh'), uprights=(-.36, -.24, -.12, 0, .12, .24, .36), surround=('gloss', .030), barmat='gloss',
        lamp=[(.545, 1.125), (.60, 1.262), (.83, 1.272), (1.125, 1.195), (1.115, 1.13), (.83, 1.145), (.66, 1.065)], lr=.022, reflectors=[(.70, 1.185, .034), (.79, 1.195, .034), (.88, 1.19, .032)],
        drl=[(1.09, 1.145), (.83, 1.168), (.665, 1.09), (.575, 1.135)], amber=[(1.0, 1.205), (1.085, 1.185)], hood=dict(front=.05, drop=.012, ridge=.022, narrow=.98),
        bumper=dict(x=1.40, sweep=.52, power=2.5, opening=[(.56, .50), (.50, .74)], fog=[(.84, .52), (.98, .53), (.97, .72), (.86, .74)], skin='paint', slats=(.54, .58, .62, .66, .70)), roof=dict(front=-2.45, curve=1.95, fall=.78, visor=False)),
    # International ProStar up to 2017
    'prostar': S(
        grille=[(.30, .90), (.40, 1.10), (.47, 1.44)], gr=[.05, .10, .08], bars=(.955, .072, .014, 'bar'), uprights=(), surround=('chrome', .020), barmat='chrome',
        lamp=[(.60, 1.03), (.60, 1.235), (.80, 1.300), (1.09, 1.205), (1.15, 1.03), (.93, .95), (.72, .96)], lr=.045, reflectors=[(.735, 1.125, .060), (.90, 1.10, .056)],
        drl=[(.63, 1.215), (.80, 1.268)], amber=[(1.02, 1.01), (1.10, 1.06)], hood=dict(front=-.02, ridge=.010, lip=.01),
        bumper=dict(x=1.32, sweep=.38, power=3.0, opening=[(.34, .56), (.34, .68)], fog=[(.62, .56), (.88, .57), (.90, .68), (.62, .69)], skin='paint', slats=(.59, .65)), roof=dict(front=-2.85, curve=1.62, fall=.88, visor=True)),
    # International LT 2018-2023
    'lt-2018': S(
        grille=[(.36, .895), (.44, 1.12), (.51, 1.45)], gr=[.04, .10, .06], bars=(.945, .062, .012, 'bar'), uprights=(0,), surround=('chrome', .018), barmat='gloss',
        lamp=[(.605, 1.055), (.625, 1.262), (.80, 1.302), (1.10, 1.205), (1.155, 1.06), (.92, 1.00), (.735, .985)], lr=.032, reflectors=[(.735, 1.155, .050), (.875, 1.145, .050)],
        drl=[(.65, 1.24), (.80, 1.275), (1.08, 1.185)], amber=[(.97, 1.03), (1.105, 1.07)], hood=dict(front=0, ridge=.014, lip=.01),
        bumper=dict(x=1.34, sweep=.40, power=3.0, opening=[(.44, .55), (.40, .70)], fog=[(.68, .55), (.93, .57), (.94, .69), (.70, .70)], skin='paint', slats=(.58, .63, .68)), roof=dict(front=-2.80, curve=1.70, fall=.85, visor=True)),
    # International LT from the 2022 update
    'lt-2024': S(
        grille=[(.40, .885), (.52, 1.16), (.50, 1.465)], gr=[.04, .08, .06], bars=(.935, .050, .010, 'slat'), uprights=(), surround=('gloss', .026), barmat='gloss',
        lamp=[(.605, 1.055), (.625, 1.262), (.80, 1.302), (1.10, 1.205), (1.155, 1.06), (.92, 1.00), (.735, .985)], lr=.032, reflectors=[(.735, 1.155, .046), (.875, 1.145, .046)],
        drl=[(.65, 1.24), (.80, 1.275), (1.08, 1.185)], amber=[(.97, 1.03), (1.105, 1.07)], hood=dict(front=.02, ridge=.014, lip=.01),
        bumper=dict(x=1.385, sweep=.46, power=2.8, opening=[(.54, .51), (.48, .73)], fog=[(.78, .53), (.97, .54), (.97, .69), (.80, .71)], skin='paint', slats=(.55, .60, .65, .70)), roof=dict(front=-2.65, curve=1.80, fall=.82, visor=True)),
    # Kenworth T680 up to 2021: tall upright grille in a bright frame
    't680-2013': S(
        grille=[(.35, .885), (.43, 1.26), (.38, 1.495)], gr=[.05, .12, .07], bars=(.93, .046, .0075, 'bar'), uprights=(-.22, 0, .22), surround=('chrome', .034), barmat='chrome',
        lamp=[(.555, 1.02), (.585, 1.245), (.76, 1.305), (1.09, 1.215), (1.155, 1.07), (.94, .985), (.70, .965)], lr=.040, reflectors=[(.70, 1.13, .056), (.85, 1.13, .054)],
        drl=[(.60, 1.03), (.72, .99), (.94, 1.01), (1.12, 1.075)], amber=[(1.02, 1.17), (1.10, 1.14)], hood=dict(front=-.01, narrow=1.02, lip=.045),
        bumper=dict(x=1.33, sweep=.40, power=2.8, opening=[(.38, .55), (.44, .69)], fog=[(.68, .55), (.92, .565), (.92, .68), (.70, .69)], skin='paint', slats=(.585, .64)), roof=dict(front=-2.90, curve=1.62, fall=.86, visor=True)),
    # Kenworth T680 Next Generation, model year 2022 on: narrower hood, long thin lamps
    't680-2022': S(
        grille=[(.31, .875), (.40, 1.24), (.33, 1.50)], gr=[.05, .12, .08], bars=(.915, .038, .006, 'slat'), uprights=(0,), surround=('chrome', .026), barmat='gloss',
        lamp=[(.50, 1.13), (.55, 1.262), (.80, 1.312), (1.115, 1.222), (1.13, 1.145), (.84, 1.165), (.62, 1.045)], lr=.022, reflectors=[(.665, 1.185, .036), (.765, 1.205, .036), (.865, 1.215, .034)],
        drl=[(.54, 1.145), (.64, 1.075), (.84, 1.188), (1.10, 1.165)], amber=[(1.0, 1.225), (1.09, 1.20)], hood=dict(front=.03, narrow=.90, lip=.05),
        bumper=dict(x=1.385, sweep=.50, power=2.5, opening=[(.46, .51), (.52, .72)], fog=[(.80, .52), (.97, .53), (.96, .70), (.82, .72)], skin='paint', slats=(.55, .59, .63, .67)), roof=dict(front=-2.75, curve=1.72, fall=.84, visor=True)),
    # Peterbilt 579 up to 2021: shield-shaped grille with a centre bar, rounded lamps
    '579-2013': S(
        grille=[(.27, .885), (.43, 1.06), (.44, 1.34), (.31, 1.495)], gr=[.05, .10, .10, .06], bars=(.925, .040, .006, 'mesh'), uprights=(-.30, -.20, -.10, 0, .10, .20, .30), surround=('chrome', .036), barmat='chrome',
        lamp=[(.62, 1.02), (.62, 1.235), (.80, 1.300), (1.05, 1.215), (1.115, 1.06), (.95, .965), (.76, .96)], lr=.075, reflectors=[(.755, 1.135, .062), (.915, 1.105, .056)],
        drl=[(.66, 1.215), (.80, 1.262), (.98, 1.21)], amber=[(.99, 1.03), (1.07, 1.075)], hood=dict(front=-.01, narrow=.98, lip=.045),
        bumper=dict(x=1.32, sweep=.38, power=2.6, opening=[(.32, .56), (.32, .68)], fog=[(.60, .56), (.88, .57), (.88, .68), (.62, .69)], skin='paint', slats=(.59, .65)), roof=dict(front=-2.90, curve=1.60, fall=.88, visor=True)),
    # Peterbilt 579 from the 2021 redesign, model year 2022 on
    '579-2022': S(
        grille=[(.25, .875), (.40, 1.03), (.41, 1.33), (.27, 1.505)], gr=[.05, .09, .10, .06], bars=(.91, .036, .0055, 'mesh'), uprights=(-.24, -.12, 0, .12, .24), surround=('chrome', .030), barmat='gloss',
        lamp=[(.535, 1.09), (.575, 1.262), (.80, 1.312), (1.10, 1.222), (1.135, 1.11), (.90, 1.09), (.69, 1.015)], lr=.028, reflectors=[(.69, 1.165, .042), (.80, 1.185, .042), (.905, 1.18, .038)],
        drl=[(.575, 1.10), (.70, 1.045), (.90, 1.115), (1.11, 1.13)], amber=[(1.0, 1.215), (1.085, 1.185)], hood=dict(front=.03, narrow=.91, lip=.05),
        bumper=dict(x=1.375, sweep=.48, power=2.5, opening=[(.44, .52), (.48, .71)], fog=[(.78, .53), (.96, .54), (.95, .70), (.80, .72)], skin='paint', slats=(.56, .60, .64, .68)), roof=dict(front=-2.75, curve=1.72, fall=.84, visor=True)),
}
VARIES = {'hood', 'fender', 'grille', 'headlight', 'bumper', 'fog-light', 'hood-mirror', 'roof-fairing', 'sun-visor', 'radar-sensor'}


def varies(p): return p['id'] in VARIES or (p['id'] == 'marker-light' and p['inst'] == 'roof')

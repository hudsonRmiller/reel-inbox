"""Murph the crossing guard gets three reels across the desk.
~/.venvs/bpy/bin/python murph_crossing.py OUT.png [--draft] [--only 1]   (--only 1 = Murph portrait)"""
import os, random
base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'murph_reel.py')).read().split("scene = [(", 1)[0]; exec(base)
M.update(lime=mat('hi-vis', '#C3DC3A', .8, .45, 80), limed=mat('hi-vis dark', '#A9C22C', .8, .45, 80), silver=mat('reflective', '#E9ECEA', .3), navy=mat('navy', '#2C3A57', .9, .5, 70),
         road=mat('road mat', '#6A6E77', .95, .5, 60), lav=mat('lavender', '#A98FD0', .65, .2, 30), butter=mat('butter', '#F0C766', .65, .2, 30), teal=mat('teal', '#3E9C98', .6, .2, 30),
         mud=mat('mud', '#6B4A32', .95, .8, 40), pink=mat('pink', '#EFA7A7', .6), flour=mat('flour', '#FFFDF6', .95, .5, 60), helm=mat('helmet', '#E8523A', .3, coat=.5))
F = -.2; Z = 1.2
def smile(x, y, z, r, m='black'):
    v = [(x, y, z)]+[(x+r*cos(pi*i/24), y, z-r*.92*sin(pi*i/24)) for i in range(25)]
    o = mesh('mouth', v, [(0, i, i+1) for i in range(1, 25)], m, False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
def reel(col, up=1, look=.03):
    """one walking reel; up=1 right arm up, 0 both swinging"""
    box('body', (0, 0, Z), (.98, .4, 1.5), col, .17)
    for k in (-1, 1): ball('eye', (k*.2, F-.005, Z+.28), (.085, .05, .115), 'black'); ball('glint', (k*.2+look, F-.05, Z+.325), .024, 'white')
    tri((.015, F-.01, Z-.03), .14, 'white'); smile(0, F-.012, Z-.27, .13)
    tube('legF', [(.2, 0, .5), (.36, -.02, .34), (.5, -.04, .2)], .085, col); ball('footF', (.6, -.1, .16), (.2, .17, .11), 'boot', (0, radians(-18), 0))
    tube('legB', [(-.2, 0, .5), (-.3, .02, .32), (-.42, .04, .16)], .085, col); ball('footB', (-.4, .0, .11), (.2, .17, .11), 'boot', (0, radians(14), 0))
    L = [(-.46, 0, 1.12), (-.68, -.04, .98), (-.74, -.12, .78)]; R = [(.46, 0, 1.12), (.72, -.06, 1.16), (.82, -.12, 1.46)] if up else [(.46, 0, 1.12), (.68, -.08, 1.0), (.78, -.2, .86)]
    for n, P in (('L', L), ('R', R)): tube('arm'+n, P, .075, col); ball('hand'+n, P[-1], .115, col)
def r_bike():
    reel('teal'); random.seed(4)
    o = lathe('helmet', [(.6*cos(a), .42*sin(a)) for a in [pi/2*i/24 for i in range(25)]], 'helm', loc=(0, .0, Z+.6)); o.scale = (1, .74, 1)
    for x in (-.36, -.18, 0, .18, .36):
        q = (1-(x/.6)**2)**.5; ball('vent', (x, -.314*q-.0, Z+.6+.297*q), (.05, .035, .13), 'black', (radians(-48), 0, 0))
    box('visor', (0, -.56, Z+.67), (.8, .36, .045), 'black', .02, (radians(-14), 0, 0))
    for k in (-1, 1): tube('chin', [(k*.505, -.12, Z+.62), (k*.515, -.14, Z+.1), (k*.5, -.16, Z-.5)], .02, 'black')
    for x, z, s in ((-.34, .62, .1), (-.2, .54, .055), (.33, .7, .075), (.12, .58, .05), (.38, 1.0, .05), (-.38, .95, .06), (-.4, .78, .035), (.26, .56, .04)): ball('mud', (x, F-.002, z), (s, .018, s*.85), 'mud')
def r_cat():
    reel('lav', 0)
    for k in (-1, 1):
        for m, s, y in (('lav', 1, 0), ('pink', .58, -.075)):
            v = [(-.17*s, y-.06, 0), (.17*s, y-.06, 0), (k*.05*s, y-.06, .33*s), (-.17*s, y+.06, 0), (.17*s, y+.06, 0), (k*.05*s, y+.06, .33*s)]
            o = mesh('ear', v, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], m); o.location = (k*.29, 0, Z+.71); b = o.modifiers.new('b', 'BEVEL'); b.width = .035*s; b.segments = 5
        for q in (-1, 0, 1): tube('wh', [(k*.2, F-.02, Z-.13+q*.02), (k*.33, F-.05, Z-.13+q*.05), (k*.45, F-.06, Z-.13+q*.09)], .009, 'white')
    tube('tail', [(-.4, .12, .62), (-.8, .2, .55), (-.95, .2, .95), (-.78, .2, 1.3)], .065, 'lav')
def r_chef():
    reel('butter')
    lathe('hatband', [(.001, 0), (.4, 0), (.4, .24), (.001, .24)], 'flour', loc=(0, 0, Z+.7)).scale = (1, .7, 1)
    for x, y, z, s in ((-.27, 0, 1.0, .24), (.27, 0, 1.0, .24), (0, -.08, 1.08, .3), (0, .12, 1.06, .28)): ball('puff', (x, y, Z+z), (s, s*.85, s*.8), 'flour')
    for x, z, s in ((-.36, 1.3, .075), (.36, 1.18, .06), (.3, .62, .09), (-.28, .66, .06), (-.4, 1.12, .04), (.1, .57, .05)): ball('fl', (x, F-.002, z), (s, .016, s*.8), 'flour')
def guard():
    rf = interp([(.4, .2), (.56, .42), (.6, .7), (.54, 1.05), (.47, 1.35), (.45, 1.62), (.36, 1.88), (.02, 2.02)])
    body('murph', rf, .2, 2.02, 'skin'); body('trousers', lambda z: rf(z)+.015, .2, .52, 'navy'); body('vest', lambda z: rf(z)+.03, .5, 1.17, 'lime')
    lathe('collar', [(rf(1.17)-.03, -.03), (rf(1.17)+.04, -.02), (rf(1.17)+.04, .02), (rf(1.17)-.03, .03)], 'limed', loc=(0, 0, 1.17), closed=True)
    for z in (.6, .8): body('band', lambda q: rf(q)+.042, z, z+.085, 'silver', 6)
    for k in (-1, 1): tube('stripe', [surf(rf, k*.62, .84+.32*i/4, .03) for i in range(5)], .036, 'silver')
    badge(rf, 1.02, .24, .085, .04)
    for k in (-1, 1):
        ball('eye', surf(rf, k*.36, 1.53, .005), (.075, .05, .105), 'black', (0, 0, k*.36)); ball('glint', surf(rf, k*.36+.06, 1.572, .05), .022, 'white')
        ball('cheek', surf(rf, k*.72, 1.38, -.005), (.07, .025, .05), 'pink', (0, 0, k*.72))
        tube('brow', [surf(rf, k*.2, 1.69, .02), surf(rf, k*.36, 1.725, .02), surf(rf, k*.52, 1.69, .02)], .022, 'hair')
        lathe('leg', [(.17, .08), (.19, .1), (.2, .34)], 'navy', loc=(k*.22, 0, 0)); ball('foot', (k*.24, -.1, .1), (.18, .26, .11), 'black')
    smile(0, -rf(1.38)-.012, 1.42, .1)
    dome('cap', (.485, .34, 2.4), 'lime', (0, 0, 1.84)); lathe('capband', [(.47, 0), (.497, 0), (.497, .07), (.47, .07)], 'silver', loc=(0, 0, 1.85), closed=True)
    ball('peak', (0, -.45, 1.86), (.34, .27, .03), 'limed', (radians(10), 0, 0)); ball('capbtn', (0, 0, 2.185), .035, 'limed')
    tube('armR', [(.5, 0, 1.05), (.8, -.06, .98), (.95, -.14, 1.2), (.93, -.18, 1.45)], .1, 'skin'); ball('handR', (.93, -.19, 1.5), .13, 'skin')
    tube('pole', [(.93, -.2, 1.25), (.93, -.2, 1.6), (.93, -.2, 2.1)], .032, 'white')
    for R, m, w in ((.4, 'white', .05), (.355, 'moss', .066)): lathe('paddle', [(.001, -w/2), (R, -w/2), (R, w/2), (.001, w/2)], m, loc=(.93, -.2, 2.42), rot=(pi/2, 0, 0), seg=8 if 0 else 96)
    tri((.955, -.24, 2.42), .17, 'white', .03)
    tube('armL', [(-.5, 0, 1.05), (-.78, -.1, 1.1), (-.95, -.3, 1.12)], .1, 'skin'); ball('handL', (-1.0, -.35, 1.12), .13, 'skin')
def crossing():
    box('mat', (0, .1, .015), (5.7, 3.3, .03), 'road', .012)
    for i in range(7): box('stripe', (-2.4+.8*i, -.55, .033), (.42, 1.5, .012), 'white', .004)
if only: scene = [(guard, 0, 0, 0, 6, 1)]
else: scene = [(bigphone, -4.4, .5, 0, 20, 1), (laptop, 3.95, .7, 0, -16, .9), (crossing, -.55, 0, 0, 0, 1), (guard, -.05, .75, .03, 4, 1.12),
               (r_chef, -2.85, -.55, .04, 10, .74), (r_cat, -1.45, -.75, .04, 10, .74), (r_bike, 1.45, -.6, .04, 10, .74)]
exec("""
for i, (fn, x, y, z, r, s) in enumerate(scene, 1):
    ROOT = None; e = bpy.data.objects.new(f'g{i}', None); COL.objects.link(e); ROOT = e; fn(); e.location = (x, y, z); e.rotation_euler = (0, 0, radians(r)); e.scale = (s,)*3
"""+tail[tail.index("ROOT = None\nprof"):].replace("24 if draft else 160", "20 if draft else 72").replace("else -15, ", "else -20.5, ").replace("else 3.2)", "else 5.2)").replace("620,", "620 if only else 950,").replace("330,", "330 if only else 520,").replace("170,", "170 if only else 300,"))

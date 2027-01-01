"""Murph IS the reel: a little video with legs. ~/.venvs/bpy/bin/python murph_reel.py OUT.png [--draft] [--only 1]
default = story shot (phone -> Murph -> laptop); --only 1 = portrait"""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'murph.py')).read()
head, tail = src.split("for i, (fn, x) in enumerate(", 1); exec(head)
M.update(clay=mat('clay orange', '#EE7440', .6, .2, 30), limb=mat('limb', '#D9602F', .65, .2, 30), pale=mat('pale', '#F4EAD8', .6), slot=mat('slot', '#D8CBB4', .8),
         alu=mat('alu', '#C9C5BD', .4), dark=mat('dark', '#26272C', .35))
def tri(loc, s, m, d=.07):
    pts = [(-.8*s, -s), (-.8*s, s), (1.0*s, 0)]
    v = [(x, y, z) for y in (-d/2, d/2) for x, z in pts]
    o = mesh('play', v, [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], m); o.location = loc
    b = o.modifiers.new('b', 'BEVEL'); b.width = .055*s/.2; b.segments = 6; b.limit_method = 'NONE'
def murph(walk=False):
    Z = 1.2; F = -.2
    box('body', (0, 0, Z), (.98, .4, 1.56), 'clay', .17)
    for k in (-1, 1):
        ball('eye', (k*.2, F-.005, Z+.33), (.085, .05, .115), 'black'); ball('glint', (k*.2+.03, F-.05, Z+.375), .024, 'white')
    tri((.015, F-.01, Z+.0), .15, 'white')
    a = [pi*i/24 for i in range(25)]; v = [(0, F-.012, Z-.26)]+[(.13*cos(t), F-.012, Z-.26-.12*sin(t)) for t in a]
    o = mesh('mouth', v, [(0, i, i+1) for i in range(1, 25)], 'black', False); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .02
    if walk:
        tube('legF', [(.2, 0, .5), (.36, -.02, .34), (.5, -.04, .2)], .085, 'limb'); ball('footF', (.6, -.1, .16), (.2, .17, .11), 'boot', (0, radians(-18), 0))
        tube('legB', [(-.2, 0, .5), (-.3, .02, .32), (-.42, .04, .16)], .085, 'limb'); ball('footB', (-.4, .0, .11), (.2, .17, .11), 'boot', (0, radians(14), 0))
        L = [(-.46, 0, 1.12), (-.68, -.04, .98), (-.76, -.12, .78)]; R = [(.46, 0, 1.12), (.74, -.06, 1.16), (.88, -.12, 1.44)]
    else:
        for k in (-1, 1): tube('leg', [(k*.22, 0, .5), (k*.22, 0, .3), (k*.22, 0, .12)], .085, 'limb'); ball('foot', (k*.24, -.08, .1), (.17, .23, .11), 'boot')
        L = [(-.46, 0, 1.12), (-.68, -.04, .98), (-.72, -.1, .76)]; R = [(.46, 0, 1.12), (.74, -.06, 1.16), (.86, -.12, 1.46)]
    tube('armL', L, .075, 'limb'); ball('handL', L[-1], .115, 'clay'); tube('armR', R, .075, 'limb'); ball('handR', (R[-1][0], R[-1][1], R[-1][2]+.06), .115, 'clay')
def bigphone():
    box('ph', (0, 0, 1.3), (1.3, .13, 2.6), 'dark', .06); box('sc', (0, -.06, 1.3), (1.18, .03, 2.46), 'pale', .012)
    box('gap', (0, -.078, 1.42), (.94, .012, 1.52), 'slot', .005)
    for k, w in ((0, .7), (1, .45)): box('ln', (-.47+w/2, -.078, .5-.14*k), (w, .012, .07), 'slot', .005)
def laptop():
    box('base', (0, -.75, .06), (2.7, 1.7, .1), 'alu', .04); box('keys', (0, -.6, .112), (2.3, .8, .012), 'dark', .005); box('pad', (0, -1.27, .112), (.8, .42, .012), 'slot', .005)
    t = radians(-10); c = lambda y, z: (0, .1+y*cos(t)-z*sin(t), .1+z*cos(t)+y*sin(t))
    box('lid', c(0, .88), (2.7, .08, 1.76), 'alu', .035, (t, 0, 0)); box('ls', c(-.04, .88), (2.54, .02, 1.6), 'dark', .008, (t, 0, 0))
    box('gap', c(-.054, .9), (.8, .012, 1.3), 'slot', .005, (t, 0, 0))
    for k, w in enumerate((.6, .42, .52)): box('ln', (-1.12+w/2,)+c(-.054, 1.4-.17*k)[1:], (w, .012, .06), 'clay' if k == 0 else 'slot', .005, (t, 0, 0))
scene = [(murph, 0, 0, 8)] if only else [(bigphone, -2.75, .5, 16), (lambda: murph(True), -.75, -.35, 10), (laptop, 2.15, .4, -14)]
loop = """
for i, (fn, x, y, r) in enumerate(scene, 1):
    ROOT = None; e = bpy.data.objects.new(f'g{i}', None); COL.objects.link(e); ROOT = e; fn(); e.location = (x, y, 0); e.rotation_euler = (0, 0, radians(r))
"""
exec(loop+tail[tail.index("ROOT = None\nprof"):].replace("24 if draft else 160", "24 if draft else 72"))

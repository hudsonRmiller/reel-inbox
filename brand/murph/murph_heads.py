"""Object-head Murphs: same guy, three heads. ~/.venvs/bpy/bin/python murph_heads.py OUT.png [--draft] [--only 1|2|3]"""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'murph.py')).read()
head, tail = src.split("for i, (fn, x) in enumerate(", 1); exec(head)
HX = pi/2; HZ = 1.77
def guy():
    rf = interp([(.36, .2), (.54, .4), (.56, .65), (.48, .95), (.34, 1.16), (.02, 1.26)])
    body('shirt', rf, .2, 1.26, 'shirt'); body('overalls', interp([(.375, .2), (.555, .4), (.575, .65), (.55, .78)]), .2, .78, 'blue')
    for k in (-1, 1):
        lathe('leg', [(.2, .1), (.22, .12), (.23, .28), (.24, .4)], 'blue', loc=(k*.22, 0, 0)); lathe('cuff', [(.21, .1), (.245, .11), (.245, .18), (.21, .19)], 'blue2', loc=(k*.22, 0, 0))
        ball('shoulder', (k*.4, 0, 1.02), .11, 'shirt'); tube('arm', [(k*.4, 0, 1.02), (k*.72, -.06, .96), (k*.92, -.16, 1.16), (k*.9, -.24, 1.42)], .1, 'shirt')
        ball('hand', (k*.9, -.25, 1.5), .13, 'skin'); ball('thumb', (k*.8, -.31, 1.57), (.05, .05, .09), 'skin', (0, k*-.5, 0))
    patch('bib', rf, .62, .7, 1.02, 'blue', .012, .03, .3); straps(rf, 1.12, .97, .5); badge(rf, .86, .3, .08); boots(x=.22, s=.85)
def face(y, s=1, z=HZ):
    """big low eyes, open happy mouth"""
    for k in (-1, 1): ball('eye', (k*.145*s, y, z+.02*s), (.075*s, .05*s, .1*s), 'black'); ball('glint', (k*.145*s+.025*s, y-.045*s, z+.06*s), .02*s, 'white')
    v = [(0, y-.012, z-.115*s)]+[(.085*s*cos(a), y-.012, z-.115*s-.085*s*sin(a)) for a in [pi*i/24 for i in range(25)]]
    o = mesh('mouth', v, [(0, i, i+1) for i in range(1, 25)], 'black', False); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .02
def plate(R, y, m): lathe('plate', [(.001, 0), (R, 0), (R, .02), (.001, .02)], m, loc=(0, y, HZ), rot=(HX, 0, 0))
def strip(R, w, m, a0=-.1, curl=1.15, L=.5):
    v, f = [], []; n = 36
    for i in range(n+1):
        t = i/n; a = a0+min(t/.3, 1)*.45; q = max(0, (t-.3)/.7)*L; r = R+.006*min(t/.05, 1)
        v += [(r*sin(a)+q*cos(a), y, HZ+r*cos(a)-q*sin(a)+curl*q*q) for y in (-w/2, w/2)]
    for i in range(n): f.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    o = mesh('strip', v, f, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .014; s.offset = 1
def h_tape():
    guy(); roll((0, 0, HZ), .62, .4, .46, (HX, 0, 0)); plate(.39, .04, 'shirt'); face(-.03); strip(.62, .42, 'tape')
def h_reel():
    """a film reel: he is literally the reel guy"""
    guy()
    for y in (-.17, .17): lathe('flange', [(.33, -.03), (.67, -.03), (.7, 0), (.67, .03), (.33, .03)], 'tape', loc=(0, y, HZ), rot=(HX, 0, 0), closed=True)
    lathe('film', [(.33, -.14), (.58, -.14), (.58, .14), (.33, .14)], 'black', loc=(0, 0, HZ), rot=(HX, 0, 0), closed=True)
    for i in range(5):
        a = 2*pi*i/5; o = lathe('hole', [(.001, 0), (.098, 0), (.098, .006), (.001, .006)], 'black', loc=(.52*sin(a), -.2, HZ+.52*cos(a)), rot=(HX, 0, 0))
        for p in o.data.polygons: p.use_smooth = False
    lathe('hub', [(.33, -.2), (.37, -.225), (.385, -.2), (.36, -.17)], 'brass', loc=(0, 0, HZ), rot=(HX, 0, 0), closed=True).scale = (1, 1, -1)
    lathe('hubf', [(.33, 0), (.36, -.01), (.385, .015), (.36, .04), (.33, .04)], 'brass', loc=(0, -.19, HZ), rot=(HX, 0, 0), closed=True)
    plate(.345, -.12, 'shirt'); face(-.16, .95); strip(.7, .2, 'black', L=.5)
def h_tube():
    """the end of a delivery tube, hatch open; the reel lights him up from inside"""
    guy(); lathe('tube', [(.44, -.5), (.56, -.5), (.56, .22), (.44, .22)], 'tape', loc=(0, 0, HZ), rot=(HX, 0, 0), closed=True)
    lathe('collar', [(.43, .17), (.6, .17), (.64, .2), (.64, .29), (.6, .32), (.46, .32), (.43, .29)], 'brass', loc=(0, 0, HZ), rot=(HX, 0, 0), closed=True)
    lathe('band', [(.55, -.28), (.585, -.27), (.585, -.2), (.55, -.19)], 'brass', loc=(0, 0, HZ), rot=(HX, 0, 0), closed=True)
    plate(.445, .06, 'shirt'); face(-.02, 1.12)
    t = radians(-38); lathe('hatch', [(.001, -.03), (.43, -.03), (.47, 0), (.43, .03), (.001, .03)], 'tape', loc=(0, -.3-.42*cos(t), HZ+.66-.42*sin(t)), rot=(t, 0, 0)); box('hinge', (0, -.27, HZ+.64), (.24, .12, .1), 'brass', .02)
    l = bpy.data.lights.new('glow', 'POINT'); l.energy = 9; l.color = lin('#FFB070')[:3]; l.shadow_soft_size = .1; o = bpy.data.objects.new('glow', l); COL.objects.link(o); o.parent = ROOT; o.location = (0, -.34, HZ-.3)
tail = tail.replace("(v1, -2.35), (v2, 0), (v3, 2.35)", "(h_tape, -2.35), (h_reel, 0), (h_tube, 2.35)").replace("24 if draft else 160", "24 if draft else 72").replace("3.2)", "3.2)")
exec("for i, (fn, x) in enumerate("+tail)

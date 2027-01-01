"""Murph character studies. Usage: ~/.venvs/bpy/bin/python murph.py OUT.png [--draft] [--only 1|2|3]"""
import bpy, sys, math
from math import sin, cos, pi, radians
out = sys.argv[1]; draft = '--draft' in sys.argv
only = int(sys.argv[sys.argv.index('--only')+1]) if '--only' in sys.argv else 0
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; COL = S.collection
def lin(h):
    h = h.lstrip('#'); f = lambda c: c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2], 16)/255) for i in (0, 2, 4)) + (1,)
def mat(name, color, rough=.7, bump=0, scale=60, wood=False, emit=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = lin(color); b.inputs['Emission Strength'].default_value = emit
    co = nt.nodes.new('ShaderNodeTexCoord')
    if wood:
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (5, 5, .35)
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 2
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .2; r.color_ramp.elements[1].position = .62
        r.color_ramp.elements[0].color = lin('#CFA06C'); r.color_ramp.elements[1].color = lin(color)
        nt.links.new(co.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector'])
        nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 5
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        nt.links.new(co.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
M = dict(blue=mat('coverall', '#2B5C9E', .9, .55, 70), blue2=mat('coverall dark', '#214A82', .9, .55, 70),
    tape=mat('painters tape', '#2F86D6', .55, .25, 110), core=mat('cardboard', '#B58A5C', .9, .3, 50),
    shirt=mat('shirt', '#EFE3CB', .9, .5, 60), skin=mat('clay', '#E2A47C', .6, .18, 25), nose=mat('nose', '#D98A66', .55, .15, 25),
    black=mat('ink', '#1B1A1D', .25, coat=.5), hair=mat('stache', '#4A2F22', .85, .7, 45), boot=mat('boot', '#5A3B28', .55, .3, 40),
    wood=mat('wood', '#E3BC88', .5, .08, 30, wood=True), brass=mat('brass', '#D9A83A', .3), cap=mat('cap', '#E0A526', .9, .55, 70), ink=mat('badge ink', '#1F3F70', .6), tweed=mat('tweed', '#7C7568', .95, .9, 90), canvas=mat('canvas', '#C79A5F', .9, .6, 80), canvas2=mat('canvas dark', '#A97E48', .9, .6, 80), slate=mat('slate', '#3C4048', .9, .5, 70), grey=mat('brow', '#EDE6DA', .9, .8, 45), lead=mat('pencil', '#F0B92E', .45),
    moss=mat('moss knit', '#4E7F62', .95, .8, 80), white=mat('white', '#FBF7EE', .4), phone=mat('phone', '#17181C', .2, coat=.6), screen=mat('screen', '#FF9B54', .4, emit=.9),
    screen2=mat('hill', '#2E7D5B', .5, emit=.5), bg=mat('paper', '#E9DCC3', .95, .1, 8))
M['brass'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .9
ROOT = None
def put(ob, m=None, smooth=True):
    if ob.name not in COL.objects: COL.objects.link(ob)
    if m: ob.data.materials.append(M[m])
    if smooth and ob.type == 'MESH':
        for p in ob.data.polygons: p.use_smooth = True
    if ROOT: ob.parent = ROOT
    return ob
def mesh(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); return put(bpy.data.objects.new(name, me), m, smooth)
def interp(pts):
    def r(z):
        if z <= pts[0][1]: return pts[0][0]
        for i in range(len(pts)-1):
            (r0, z0), (r1, z1) = pts[i], pts[i+1]
            if z <= z1:
                t = (z-z0)/(z1-z0); ra = pts[i-1][0] if i else r0; za = pts[i-1][1] if i else z0-1e-6
                rb, zb = pts[i+2] if i+2 < len(pts) else (r1, z1+1e-6)
                h = z1-z0; m0 = (r1-ra)/(z1-za)*h if i else 0; m1 = (rb-r0)/(zb-z0)*h if i+2 < len(pts) else (r1-r0)
                return max(0, (2*t**3-3*t*t+1)*r0+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*r1+(t**3-t*t)*m1)
        return pts[-1][0]
    return r
def lathe(name, prof, m, seg=96, loc=(0, 0, 0), rot=(0, 0, 0), closed=False):
    v, f = [], []; n = len(prof)
    for r, z in prof:
        for i in range(seg): a = 2*pi*i/seg; v.append((r*sin(a), -r*cos(a), z))
    for j in range(n if closed else n-1):
        k = (j+1) % n
        for i in range(seg): i2 = (i+1) % seg; f.append((j*seg+i, j*seg+i2, k*seg+i2, k*seg+i))
    if not closed: f += [tuple(range(seg))[::-1], tuple((n-1)*seg+i for i in range(seg))]
    o = mesh(name, v, f, m); o.location = loc; o.rotation_euler = rot; return o
def body(name, rf, z0, z1, m, n=60):
    return lathe(name, [(max(rf(z0+(z1-z0)*i/n), .001), z0+(z1-z0)*i/n) for i in range(n+1)], m)
def ball(name, loc, s, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32); o = bpy.context.object; o.name = name
    o.scale = s if hasattr(s, '__len__') else (s,)*3; o.location = loc; o.rotation_euler = rot; return put(o, m)
def box(name, loc, s, m, bev=.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.location = loc; o.rotation_euler = rot; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; return put(o, m)
def tube(name, pts, r, m):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True; c.resolution_u = 24
    s = c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_endpoint_u = True; s.order_u = min(4, len(pts)); return put(bpy.data.objects.new(name, c), m)
def surf(rf, th, z, off=0): r = rf(z)+off; return (r*sin(th), -r*cos(th), z)
def patch(name, rf, th, z0, z1, m, off=.012, thick=.03, corner=.25, n=28):
    """a cloth panel that follows the body; superellipse outline"""
    v, f = [], []; zc = (z0+z1)/2; hz = (z1-z0)/2; e = 2/corner if corner else 99
    for j in range(n+1):
        for i in range(n+1):
            a, b = 2*i/n-1, 2*j/n-1; k = max(abs(a), abs(b)); d = (abs(a)**e+abs(b)**e)**(1/e); s = k/d if d else 1
            v.append(surf(rf, a*s*th, zc+b*s*hz, off))
    for j in range(n):
        for i in range(n): q = j*(n+1)+i; f.append((q, q+1, q+n+2, q+n+1))
    o = mesh(name, v, f, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = 1
    b = o.modifiers.new('b', 'BEVEL'); b.width = .01; b.segments = 3; return o
def text(s, loc, size, m, rot=(pi/2, 0, 0), ext=.012):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.size = size; c.extrude = ext; c.bevel_depth = .003; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = put(bpy.data.objects.new(s, c), m); o.location = loc; o.rotation_euler = rot; return o
def dome(name, pts, m, loc, rot=(0, 0, 0), n=40):
    """smooth cap: pts are (height, radius) going up, sampled along a superellipse"""
    R, H, e = pts; pr = [(R*max(1-(i/n)**e, 0)**(1/e), H*i/n) for i in range(n)]+[(.001, H)]
    return lathe(name, pr, m, loc=loc, rot=rot)
def roll(loc, R, r, w, rot, tape='tape'):
    k = R*.09
    lathe('tape', [(r+.02, -w/2), (R-k, -w/2), (R, -w/2+k), (R, w/2-k), (R-k, w/2), (r+.02, w/2)], tape, loc=loc, rot=rot, closed=True)
    lathe('core', [(r-.012, -w/2-.006), (r+.03, -w/2-.006), (r+.03, w/2+.006), (r-.012, w/2+.006)], 'core', loc=loc, rot=rot, closed=True)
def phone(loc, rot, s=1):
    e = bpy.data.objects.new('phone', None); COL.objects.link(e); e.parent = ROOT; e.location = loc; e.rotation_euler = rot; e.scale = (s,)*3
    for o in (box('ph', (0, 0, 0), (.42, .06, .78), 'phone', .05), box('sc', (0, -.028, 0), (.37, .014, .72), 'screen', .035),
              box('hl', (0, -.034, -.21), (.37, .008, .3), 'screen2', .03)): o.parent = e
    c = bpy.data.curves.new('play', 'CURVE'); bpy.data.curves.remove(c)
    t = mesh('play', [(-.06, -.045, -.0), (-.06, -.045, .16), (.08, -.045, .08)], [(0, 2, 1)], 'white', False); t.parent = e
def boots(y=-.06, x=.27, s=1):
    for k in (-1, 1): ball('boot', (k*x, y-.08*s, .13*s), (.22*s, .32*s, .15*s), 'boot'); lathe('sole', [(.2*s, 0), (.225*s, .01), (.225*s, .05), (.2*s, .06)], 'black', loc=(k*x, y-.08*s, 0)).scale = (1, 1.42, 1)
def straps(rf, zt, zb, th=.42):
    for k in (-1, 1):
        tube('strap', [surf(rf, k*th*.95, zb, .02), surf(rf, k*th, (zb+zt)/2, .025), surf(rf, k*th*1.25, zt, .02), surf(rf, k*th*2.6, zt+.03, .0)], .045, 'blue')
        ball('button', surf(rf, k*th*.95, zb, .05), (.055, .03, .055), 'brass', (0, 0, k*th))
def badge(rf, z, th=.25, sz=.088, off=.045):
    patch('badge', rf, th, z-.075, z+.075, 'white', off, .015, 1.0); text('Murph', surf(rf, 0, z, off+.024), sz, 'ink', ext=.006)

def v1():
    """the workshop guy: flat cap, big brows, canvas apron, pencil behind the ear"""
    rf = interp([(.42, .2), (.7, .45), (.74, .75), (.62, 1.1), (.44, 1.38), (.02, 1.52)])
    body('shirt', rf, .4, 1.52, 'blue'); body('trousers', interp([(.40, .2), (.69, .43), (.73, .62)]), .2, .62, 'slate')
    for k in (-1, 1): lathe('leg', [(.24, .1), (.27, .12), (.28, .3), (.3, .45)], 'slate', loc=(k*.27, 0, 0))
    patch('apron', rf, .95, .34, .98, 'canvas', .012, .03, .3); patch('bib', rf, .52, .86, 1.3, 'canvas', .016, .03, .3)
    patch('pocketL', rf, .34, .5, .76, 'canvas2', .042, .025, .3)
    for k in (-1, 1): tube('strap', [surf(rf, k*.46, 1.26, .03), surf(rf, k*.6, 1.36, .03), surf(rf, k*1.1, 1.45, .03)], .035, 'canvas2'); ball('rivet', surf(rf, k*.44, 1.23, .06), (.035, .02, .035), 'brass', (0, 0, k*.44))
    badge(rf, 1.1, off=.05)
    ball('head', (0, -.03, 1.79), (.44, .41, .4), 'skin')
    for k in (-1, 1):
        ball('eye', (k*.145, -.41, 1.79), (.04, .025, .052), 'black'); ball('ear', (k*.44, .02, 1.75), (.07, .06, .1), 'skin')
        ball('brow', (k*.155, -.42, 1.895), (.125, .05, .045), 'grey', (0, k*.16, k*.22)); ball('sideburn', (k*.4, -.06, 1.85), (.06, .13, .1), 'grey')
    ball('nose', (0, -.48, 1.69), (.12, .1, .1), 'nose')
    ball('capbody', (0, .0, 2.04), (.51, .52, .235), 'tweed', (radians(12), 0, 0)); ball('capbrim', (0, -.42, 1.985), (.32, .2, .04), 'tweed', (radians(16), 0, 0)); ball('capbutton', (0, -.05, 2.275), .035, 'tweed')
    o = lathe('pencil', [(.001, 0), (.022, .05), (.022, .4), (.001, .4)], 'lead', seg=6, loc=(.47, -.26, 1.84), rot=(radians(-78), 0, radians(6)))
    ball('shoulder', (-0.5, 0, 1.27), 0.125, 'blue'); tube('armL', [(-.5, 0, 1.27), (-.88, -.08, 1.08), (-.98, -.36, .98), (-.84, -.66, 1.08)], .125, 'blue'); ball('handL', (-.82, -.7, 1.12), .15, 'skin')
    ball('shoulder', (0.5, 0, 1.27), 0.125, 'blue'); tube('armR', [(.5, 0, 1.27), (.9, 0, 1.12), (.98, -.05, .8), (.92, -.12, .58)], .125, 'blue'); ball('handR', (.91, -.14, .5), .15, 'skin')
    roll((.945, -.09, .7), .27, .15, .15, (radians(12), radians(6), 0)); phone((-.84, -.84, 1.36), (radians(-8), radians(-10), radians(-10)), .82); boots()
def v2():
    """the peg guy: one turned piece of wood, painted overalls"""
    rf = interp([(.5, 0), (.6, .1), (.64, .5), (.6, 1.0), (.47, 1.3), (.42, 1.4)])
    body('peg', interp([(.49, 0), (.59, .1), (.63, .5), (.59, 1.0), (.46, 1.3), (.4, 1.4)]), 0, 1.4, 'wood'); body('paint', rf, 0, .86, 'blue', 40)
    ball('head', (0, 0, 1.72), (.5, .5, .47), 'wood'); patch('bib', rf, .6, .8, 1.16, 'blue', .003, .02, .3); patch('pocket', rf, .3, .5, .74, 'blue2', .006, .022, .3)
    straps(rf, 1.3, 1.11, .5); badge(rf, .99)
    for k in (-1, 1): ball('eye', (k*.17, -.475, 1.74), (.05, .022, .066), 'black')
    dome('beanietop', (.515, .52, 2.3), 'moss', (0, .02, 1.88), (radians(-9), 0, 0))
    lathe('beanieband', [(.5, 0)]+[(.515+.05*sin(pi*q/12), .16*q/12) for q in range(13)]+[(.5, .16)], 'moss', loc=(0, .02, 1.84), rot=(radians(-9), 0, 0))
    ball('pom', (0, .1, 2.44), .11, 'shirt')
    tube('armL', [(-.52, -.05, 1.12), (-.82, -.2, .98), (-.88, -.48, .98), (-.76, -.68, 1.06)], .1, 'wood'); ball('handL', (-.74, -.71, 1.1), .135, 'wood')
    tube('armR', [(.52, -.02, 1.12), (.8, -.05, 1.02), (.88, -.1, .78), (.84, -.14, .56)], .1, 'wood'); ball('handR', (.83, -.15, .5), .135, 'wood')
    roll((.865, -.12, .7), .26, .13, .15, (radians(8), radians(8), 0)); phone((-.77, -.84, 1.34), (radians(-8), radians(-8), radians(-12)), .82)
def v3():
    """the tape guy: his head is the roll"""
    rf = interp([(.36, .2), (.54, .4), (.56, .65), (.48, .95), (.34, 1.16), (.25, 1.24)])
    body('shirt', interp([(.35, .2), (.53, .4), (.55, .65), (.47, .95), (.33, 1.16), (.02, 1.26)]), .2, 1.26, 'shirt'); body('overalls', rf, .2, .76, 'blue')
    for k in (-1, 1): lathe('leg', [(.2, .1), (.22, .12), (.23, .28), (.24, .4)], 'blue', loc=(k*.22, 0, 0)); lathe('cuff', [(.21, .1), (.245, .11), (.245, .18), (.21, .19)], 'blue2', loc=(k*.22, 0, 0))
    patch('bib', rf, .62, .7, 1.02, 'blue', .008, .03, .3); straps(rf, 1.12, .97, .5); badge(rf, .86, .3, .08)
    roll((0, 0, 1.79), .62, .37, .46, (pi/2, 0, 0)); 
    o = lathe('back', [(.001, 0), (.36, 0), (.36, .02), (.001, .02)], 'shirt', loc=(0, .06, 1.79), rot=(pi/2, 0, 0))
    for k in (-1, 1): ball('eye', (k*.135, -.03, 1.81), (.062, .05, .085), 'black'); ball('glint', (k*.135+.02, -.078, 1.84), .015, 'white')
    v, f = [], []; n = 30; R = .624; a0 = -.25
    for i in range(n+1):
        t = i/n
        if t < .35: a = a0+t/.35*.5; x, z = R*sin(a), R*cos(a)
        else: q = (t-.35)/.65*.52; a = a0+.5; x = R*sin(a)+q*cos(a)+.5*q*q*sin(a); z = R*cos(a)-q*sin(a)+1.15*q*q
        for y in (-.225, .225): v.append((x, y, 1.79+z))
    for i in range(n): f.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    o = mesh('flap', v, f, 'tape'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .014
    ball('shoulder', (-0.4, 0, 1.03), 0.1, 'shirt'); tube('armL', [(-.4, 0, 1.03), (-.74, -.08, .88), (-.86, -.32, .82), (-.74, -.56, .92)], .1, 'shirt'); ball('handL', (-.72, -.6, .95), .13, 'skin')
    ball('shoulder', (0.4, 0, 1.03), 0.1, 'shirt'); tube('armR', [(.4, 0, 1.03), (.76, .0, 1.02), (.92, -.12, 1.2), (.9, -.2, 1.42)], .1, 'shirt'); ball('handR', (.9, -.21, 1.5), .13, 'skin'); ball('thumb', (.83, -.27, 1.62), (.048, .048, .1), 'skin')
    phone((-.75, -.72, 1.18), (radians(-8), radians(-8), radians(-12)), .74); boots(x=.22, s=.85)
for i, (fn, x) in enumerate(((v1, -2.35), (v2, 0), (v3, 2.35)), 1):
    if only and i != only: continue
    ROOT = None; e = bpy.data.objects.new(f'Murph {i}', None); COL.objects.link(e); ROOT = e; fn(); e.location = (0 if only else x, 0, 0); e.rotation_euler = (0, 0, radians(8))
ROOT = None
prof = [(-6, 0)] + [(3.2+1.6*sin(a), 1.6-1.6*cos(a)) for a in [pi/2*i/20 for i in range(21)]] + [(4.8, 9)]
mesh('cyc', [(x, y, z) for y, z in prof for x in (-14, 14)], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(prof)-1)], 'bg')
def area(loc, tgt, size, power, col):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = lin(col)[:3]; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.location = loc
    from mathutils import Vector; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-4.5, -5, 6), (0, 0, 1), 3, 620, '#FFE9CC'); area((6, -4, 3), (0, 0, 1), 4, 170, '#D6E6FF'); area((2, 3, 6), (0, 0, 1.4), 2.5, 330, '#FFF1DD')
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#FFF3E0'); w.node_tree.nodes['Background'].inputs[1].default_value = .35
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); COL.objects.link(cam); S.camera = cam; cam.data.lens = 70
from mathutils import Vector
cam.location = (0, -9.2 if only else -15, 2.6 if only else 3.2); cam.rotation_euler = (Vector((0, 0, 1.18))-cam.location).to_track_quat('-Z', 'Y').to_euler()
S.render.engine = 'CYCLES'
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; S.cycles.device = 'GPU'
except Exception as ex: print('CPU render:', ex)
S.cycles.samples = 24 if draft else 160; S.cycles.use_denoising = True; S.cycles.max_bounces = 6
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .25
S.render.resolution_x, S.render.resolution_y = (1200, 1350) if only else (1800, 900); S.render.resolution_percentage = 60 if draft else 100
S.render.filepath = out; bpy.ops.render.render(write_still=True)

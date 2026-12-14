"""Speedy metal card for the web: front and back, baked bead-blast textures, exported as GLB.
Runs in a fresh Blender (bpy) or inside an open Blender session (the scene is cleared, not reset).
Set CARD_OUT and FONT_DIR before exec, or pass them as argv: python card3.py <out_dir> <font_dir>"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Euler

g = globals()
OUT = g.get('CARD_OUT') or (sys.argv[1] if len(sys.argv) > 1 else '/tmp/kk/card3d/glb')
FONT_DIR = g.get('FONT_DIR') or (sys.argv[2] if len(sys.argv) > 2 else '/usr/share/fonts/opentype/inter')
BAKE = int(g.get('BAKE_W', 2048))
os.makedirs(OUT, exist_ok=True)
W, H, T, R = 8.56, 5.398, 0.08, 0.318

def font(weight):
    name = weight if '-' in weight else 'Inter-' + weight      # 'Bold' means Inter Bold; 'CourierPrime-Bold' is a file name
    for ext in ('otf', 'ttf'):
        p = os.path.join(FONT_DIR, '%s.%s' % (name, ext))
        if os.path.exists(p): return bpy.data.fonts.load(p, check_existing=True)
    raise FileNotFoundError(weight)

# ---------------------------------------------------------------- clear the scene (keeps the UI)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.images, bpy.data.lights, bpy.data.cameras, bpy.data.fonts):
    for x in list(coll):
        try: coll.remove(x)
        except Exception: pass
sc = bpy.context.scene

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1.0,)

def link(ob): sc.collection.objects.link(ob); return ob

def prism(name, pts, z0, z1):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z0)) for x, y in pts]
    f = bm.faces.new(vs); ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=[e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return link(bpy.data.objects.new(name, me))

def rrect(w, h, r, seg=16, cx=0, cy=0):
    pts = []
    for ox, oy, a0 in ((w/2 - r, h/2 - r, 0), (-w/2 + r, h/2 - r, 90), (-w/2 + r, -h/2 + r, 180), (w/2 - r, -h/2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg); pts.append((cx + ox + r * math.cos(a), cy + oy + r * math.sin(a)))
    return pts

def F(fx, fy): return (-W / 2 + fx * W, H / 2 - fy * H)    # front, from the top-left as you look at it
def B(fx, fy): return (W / 2 - fx * W, H / 2 - fy * H)     # back, from the top-left once the card is turned over

def simple(name, col, metal=1.0, rough=.2):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    return m

# ---------------------------------------------------------------- the bead-blast material, in UV space so it bakes flat
def blasted(name, base=('#6c9aa2', '#24505a'), rough=.5, metal=.92):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; Lk = nt.links; b = N['Principled BSDF']
    b.inputs['Metallic'].default_value = metal
    tc = N.new('ShaderNodeTexCoord')
    toobj = N.new('ShaderNodeMapping'); toobj.inputs['Scale'].default_value = (W, H, 1); toobj.inputs['Location'].default_value = (-W / 2, -H / 2, 0)
    Lk.new(tc.outputs['UV'], toobj.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 48; nz.inputs['Detail'].default_value = 4; nz.inputs['Roughness'].default_value = .75
    Lk.new(toobj.outputs['Vector'], nz.inputs['Vector'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = .38; rr.inputs['From Max'].default_value = .62
    rr.inputs['To Min'].default_value = rough - .12; rr.inputs['To Max'].default_value = rough + .12
    Lk.new(nz.outputs['Fac'], rr.inputs['Value']); Lk.new(rr.outputs['Result'], b.inputs['Roughness'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .45; bump.inputs['Distance'].default_value = .003
    Lk.new(nz.outputs['Fac'], bump.inputs['Height']); Lk.new(bump.outputs['Normal'], b.inputs['Normal'])
    mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(32)); mp.inputs['Scale'].default_value = (1 / W * .8, 1 / H * .8, 1); mp.inputs['Location'].default_value = (.5, .5, 0)
    gr = N.new('ShaderNodeTexGradient'); ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .15; ramp.color_ramp.elements[0].color = lin(base[0])
    ramp.color_ramp.elements[1].position = .9; ramp.color_ramp.elements[1].color = lin(base[1])
    Lk.new(toobj.outputs['Vector'], mp.inputs['Vector']); Lk.new(mp.outputs['Vector'], gr.inputs['Vector']); Lk.new(gr.outputs['Fac'], ramp.inputs['Fac'])
    gm = N.new('ShaderNodeMapRange'); gm.inputs['From Min'].default_value = .38; gm.inputs['From Max'].default_value = .62; gm.inputs['To Min'].default_value = .84; gm.inputs['To Max'].default_value = 1.14
    Lk.new(nz.outputs['Fac'], gm.inputs['Value'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1.0
    Lk.new(ramp.outputs['Color'], mx.inputs[6]); Lk.new(gm.outputs['Result'], mx.inputs[7]); Lk.new(mx.outputs[2], b.inputs['Base Color'])
    return m

# ---------------------------------------------------------------- bake the face to three maps
plane = prism('BakePlane', [(-W / 2, -H / 2), (W / 2, -H / 2), (W / 2, H / 2), (-W / 2, H / 2)], 0, 0.0001)
bm = bmesh.new(); bm.from_mesh(plane.data)
for f in list(bm.faces):
    if f.normal.z < .5: bm.faces.remove(f)
bm.to_mesh(plane.data); bm.free()
plane.data.uv_layers.new(name='UVMap')
for loop in plane.data.loops:
    co = plane.data.vertices[loop.vertex_index].co
    plane.data.uv_layers['UVMap'].data[loop.index].uv = ((co.x + W / 2) / W, (co.y + H / 2) / H)
bake_m = blasted('BakeSource', metal=0.0); plane.data.materials.append(bake_m)   # the diffuse pass drops the colour of metal, so bake it as a dielectric
BH = round(BAKE * H / W)
imgs = {}
for key, cs in (('color', 'sRGB'), ('rough', 'Non-Color'), ('normal', 'Non-Color')):
    im = bpy.data.images.new('speedy-' + key, BAKE, BH, alpha=False, float_buffer=False); im.colorspace_settings.name = cs; imgs[key] = im
tex = bake_m.node_tree.nodes.new('ShaderNodeTexImage')
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
for o in sc.objects:
    if o is not plane: o.select_set(False)
plane.select_set(True); bpy.context.view_layer.objects.active = plane
sc.render.bake.margin = 8
for key, btype, samples in (('color', 'DIFFUSE', 1), ('rough', 'ROUGHNESS', 1), ('normal', 'NORMAL', 4)):
    tex.image = imgs[key]; bake_m.node_tree.nodes.active = tex; sc.cycles.samples = samples
    if btype == 'DIFFUSE':
        sc.render.bake.use_pass_direct = False; sc.render.bake.use_pass_indirect = False; sc.render.bake.use_pass_color = True
    bpy.ops.object.bake(type=btype)
    imgs[key].filepath_raw = os.path.join(OUT, 'speedy-%s.png' % key); imgs[key].file_format = 'PNG'; imgs[key].save()
bpy.data.objects.remove(plane, do_unlink=True); bpy.data.materials.remove(bake_m)

# ---------------------------------------------------------------- materials the card wears (these go into the GLB)
face_m = bpy.data.materials.new('Face'); face_m.use_nodes = True; nt = face_m.node_tree; b = nt.nodes['Principled BSDF']
b.inputs['Metallic'].default_value = .92
def imnode(key):
    n = nt.nodes.new('ShaderNodeTexImage'); n.image = imgs[key]; return n
nt.links.new(imnode('color').outputs['Color'], b.inputs['Base Color'])
nt.links.new(imnode('rough').outputs['Color'], b.inputs['Roughness'])
nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(imnode('normal').outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
edge_m = simple('Edge', '#9fb9bd', 1.0, .22)            # bare metal round the edge
gold_m = simple('Gold', '#e8c983', 1.0, .2)
groove_m = simple('Groove', '#4a3816', .6, .55)
etch_m = simple('Etch', '#e9f2f3', .3, .34)             # laser-etched type: frosted, so it reads at every angle
dim_m = simple('EtchDim', '#c3d6d9', .25, .42)
stripe_m = simple('Stripe', '#08161a', .5, .32)          # magnetic stripe
panel_m = simple('Panel', '#b4c6c9', .45, .55)           # signature panel

# ---------------------------------------------------------------- the card body
card = prism('SpeedyCard', rrect(W, H, R), 0, T)
me = card.data; me.materials.append(face_m); me.materials.append(edge_m)
uv = me.uv_layers.new(name='UVMap')
for p in me.polygons:
    p.material_index = 0 if abs(p.normal.z) > .5 else 1
    for li in p.loop_indices:
        co = me.vertices[me.loops[li].vertex_index].co
        u, v = (co.x + W / 2) / W, (co.y + H / 2) / H
        if p.normal.z < -.5: u = 1 - u                     # the back reads the right way round once turned over
        uv.data[li].uv = (u, v) if abs(p.normal.z) > .5 else (0.0, 0.0)
bev = card.modifiers.new('bevel', 'BEVEL'); bev.width = .014; bev.segments = 3; bev.limit_method = 'ANGLE'; bev.angle_limit = math.radians(35)

parts = []
def child(ob): ob.parent = card; parts.append(ob); return ob

def text(body, weight, size, pos, align, m, back=False, depth=.0012, spacing=1.0):
    cu = bpy.data.curves.new(body, 'FONT'); cu.body = body; cu.font = font(weight)
    cu.size = size; cu.extrude = depth; cu.align_x = align; cu.space_character = spacing; cu.resolution_u = 3
    ob = link(bpy.data.objects.new('t_' + body[:12], cu)); ob.data.materials.append(m)
    x, y = pos; ob.location = (x, y, -depth if back else T + depth)
    if back: ob.rotation_euler = (0, math.pi, 0)
    return child(ob)

# front, laid out like the live card in the case study: chip top-left with the contactless mark beside it,
# wordmark top-right, the number across the middle, holder and expiry along the bottom
CHIP = (.107, .1505); cx, cy = F(*CHIP); cw, ch = .1 * W, .117 * H
chip = child(prism('Chip', rrect(cw, ch, .11, 10, cx, cy), T - .002, T + .012)); chip.data.materials.append(gold_m)
cb = chip.modifiers.new('b', 'BEVEL'); cb.width = .02; cb.segments = 3
def bar(x, y, w, h):
    o = prism('Groove', rrect(w * cw, h * ch, min(w * cw, h * ch) / 2.2, 4, cx + (x - .5) * cw, cy - (y - .5) * ch), T + .011, T + .0135)
    o.data.materials.append(groove_m); child(o)
for yy in (.34, .66): bar(.5, yy, .96, .04)
bar(.33, .5, .04, .3); bar(.67, .5, .04, .3); bar(.5, .18, .04, .32); bar(.5, .82, .04, .32)
for i, r in enumerate((.1, .16, .22, .28)):
    pts = [(math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r) for a in range(-38, 39, 4)]
    cu = bpy.data.curves.new('nfc%d' % i, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts): p.co = (x, y, 0, 1)
    cu.bevel_depth = .015; cu.bevel_resolution = 1; cu.use_fill_caps = True
    o = link(bpy.data.objects.new('Contactless%d' % i, cu)); x, y = F(.19, .1505); o.location = (x, y, T + .001); o.scale = (1, 1, .08)
    o.data.materials.append(dim_m); child(o)
text('speedy', 'Bold', .5, F(.945, .205), 'RIGHT', etch_m, spacing=.97)

# the number: twelve etched dots in three groups, then 4821 in Courier, as on the live card
NUM_SIZE, NUM_BASE = .52, .555
adv = NUM_SIZE * .6                                         # Courier's advance is 0.6 em
x0 = -W / 2 + .066 * W; ybase = H / 2 - NUM_BASE * H
for gi in range(3):
    for k in range(4):
        dx = x0 + (gi * 5.6 + k + .5) * adv
        dot = child(prism('Dot', rrect(.16, .16, .08, 6, dx, ybase + .15), T, T + .0024)); dot.data.materials.append(etch_m)
text('4821', 'CourierPrime-Bold', NUM_SIZE, (x0 + 16.8 * adv, ybase), 'LEFT', etch_m)
text('CARD HOLDER', 'Medium', .19, F(.06, .795), 'LEFT', dim_m, spacing=1.1)
text('SANI A.', 'Bold', .3, F(.06, .885), 'LEFT', etch_m, spacing=1.04)
text('EXPIRES', 'Medium', .19, F(.94, .795), 'RIGHT', dim_m, spacing=1.1)
text('08/28', 'Bold', .3, F(.94, .885), 'RIGHT', etch_m, spacing=1.04)

# back: just the magnetic stripe, the signature panel and the wordmark
stripe = child(prism('Stripe', [(-W / 2 + .004, -.085 * H), (W / 2 - .004, -.085 * H), (W / 2 - .004, .085 * H), (-W / 2 + .004, .085 * H)], -.0025, .0002))
stripe.location = (0, H / 2 - .2 * H, 0); stripe.data.materials.append(stripe_m)
px, py = B(.06, .385); panel = child(prism('Panel', rrect(.56 * W, .12 * H, .03, 4, px - .28 * W, py - .06 * H), -.002, .0002)); panel.data.materials.append(panel_m)
text('speedy', 'Bold', .36, B(.94, .48), 'RIGHT', etch_m, back=True, spacing=.97)

# curves and type become plain meshes, so the GLB carries them exactly as modelled
dg = bpy.context.evaluated_depsgraph_get()
for ob in list(parts):
    if ob.type in ('FONT', 'CURVE'):
        ev = ob.evaluated_get(dg); m = bpy.data.meshes.new_from_object(ev)
        mo = link(bpy.data.objects.new(ob.name, m)); mo.matrix_world = ob.matrix_world.copy(); mo.parent = card; mo.matrix_parent_inverse = card.matrix_world.inverted()
        bpy.data.objects.remove(ob, do_unlink=True)

# ---------------------------------------------------------------- export
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'speedy-card.glb'), export_format='GLB', export_apply=True,
                          export_image_format='NONE', export_yup=True, export_cameras=False, export_lights=False, use_selection=False)

# ---------------------------------------------------------------- a look-dev setup so the card reads well in the viewport
world = sc.world or bpy.data.worlds.new('World'); sc.world = world; world.use_nodes = True
bgn = world.node_tree.nodes.get('Background')
if bgn: bgn.inputs['Color'].default_value = lin('#3a4244'); bgn.inputs['Strength'].default_value = .6
def area(name, loc, size, power, color='#ffffff'):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = power; ld.size = size; ld.color = lin(color)[:3]
    lo = link(bpy.data.objects.new(name, ld)); lo.location = loc
    lo.rotation_euler = (Vector((0, 0, 0)) - lo.location).to_track_quat('-Z', 'Y').to_euler(); return lo
area('Key', (-9, -7, 12), 9, 2600, '#fff4ea'); area('Rim', (10, 6, 8), 5, 1200, '#dff3ff'); area('Fill', (6, -10, 4), 6, 500, '#ffe9d6')
cam = link(bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera'))); sc.camera = cam
cam.location = (0, -20, 13); cam.data.lens = 70; cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
card.rotation_euler = (math.radians(58), math.radians(-14), math.radians(-8))
sc.view_settings.view_transform = 'AgX'
result = {'out': OUT, 'files': sorted(os.listdir(OUT)), 'glb_kb': round(os.path.getsize(os.path.join(OUT, 'speedy-card.glb')) / 1024)}
print(result)

import bpy,sys,math
from mathutils import Vector
what=sys.argv[1]; frames=eval(sys.argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=28; S.cycles.use_denoising=True; S.render.threads_mode='FIXED'; S.render.threads=2
S.render.film_transparent=True; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - High Contrast'
def mat(n,c,m=0,r=.3,e=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=m; b.inputs['Roughness'].default_value=r
    if e: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e
    return M
gold=mat('g',(1,.56,.09),1,.2); gold2=mat('g2',(1,.68,.2),1,.1); red=mat('r',(.32,.002,.012),0,.38); red.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.35
glow=mat('gl',(1,.75,.25),0,.5,14)
def cube(loc,dim,m,bv=.06,par=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.scale=dim; bpy.ops.object.transform_apply(scale=True,location=False)
    if bv: b=o.modifiers.new('b','BEVEL'); b.width=bv; b.segments=5; bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if par: o.parent=par; o.matrix_parent_inverse=par.matrix_world.inverted()
    return o
def text(t,size,loc,rot,m,ex=.05,par=None):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=bpy.data.fonts.load('//anton.ttf' if 0 else sys.argv[3]); c.size=size; c.extrude=ex; c.bevel_depth=.015; c.bevel_resolution=3; c.align_x='CENTER'; c.align_y='CENTER'
    o=bpy.data.objects.new('t',c); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; c.materials.append(m)
    if par: o.parent=par
    return o
def area(loc,to,p,s,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=p; l.size=s; l.color=c; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; nt=W.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); wv=nt.nodes.new('ShaderNodeTexGradient'); rp=nt.nodes.new('ShaderNodeValToRGB'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,math.radians(90),0); mp.inputs['Location'].default_value=(.5,0,0)
nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],wv.inputs[0]); nt.links.new(wv.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0])
rp.color_ramp.elements[0].color=(.05,.02,.02,1); rp.color_ramp.elements[1].color=(1,.9,.75,1); bg.inputs[1].default_value=.7
cam=bpy.data.cameras.new('c'); C=bpy.data.objects.new('c',cam); S.collection.objects.link(C); S.camera=C
def look(loc,to,lens): C.location=loc; C.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cam.lens=lens
if what=='box':
    S.render.resolution_x,S.render.resolution_y=640,760
    w=2.4;d=1.9;h=1.5;t=.12
    cube((0,-d/2,h/2),(w,t,h),gold); cube((0,d/2,h/2),(w,t,h),gold); cube((-w/2,0,h/2),(t,d,h),gold); cube((w/2,0,h/2),(t,d,h),gold); cube((0,0,.06),(w,d,t),gold)
    cube((0,0,.95),(w-.25,d-.25,.04),glow,0)
    for x in (-.92,.92): cube((x,-d/2-.05,h/2),(.2,.08,h+.02),red,.02)
    for x in (-1.2,1.2):
        for z in (.1,1.4): bpy.ops.mesh.primitive_uv_sphere_add(radius=.11,location=(x,-d/2-.05,z)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(gold2)
    text('?',1.35,(0,-d/2-.1,.74),(math.pi/2,0,0),red,.06)
    piv=bpy.data.objects.new('p',None); S.collection.objects.link(piv); piv.location=(0,d/2,h); bpy.context.view_layer.update()
    cube((0,0,h+.17),(w+.22,d+.22,.34),gold,.1,piv)
    for x in (-.92,.92): cube((x,0,h+.18),(.2,d+.28,.37),red,.03,piv)
    cube((0,-d/2-.13,h+.05),(.42,.1,.34),gold2,.05,piv)
    area((-4,-5,5),(0,0,.8),620,2.5); area((0,-7,.6),(0,0,.7),260,4,(1,.9,.7)); area((4,-3,2.5),(0,0,.8),260,1.5,(1,.8,.55)); area((0,4,4),(0,0,1),500,3,(1,.7,.4))
    look((1.3,-7.4,3.3),(0,0,1.45),58)
    def pose(f): k=min(1,f/14); e=1-(1-k)**3; b=math.sin(k*math.pi)*.12; piv.rotation_euler=(-math.radians(112)*(e+b),0,0)
elif what[:4]=='flag':
    S.render.resolution_x,S.render.resolution_y=420,300
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=120,y_subdivisions=60,size=1,rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(3,2,1); bpy.ops.object.transform_apply(scale=True,rotation=True); bpy.ops.object.shade_smooth()
    M=mat('f',(1,1,1),0,.45); n=M.node_tree; tx=n.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(sys.argv[4]+'/'+what+'_t.png'); n.links.new(tx.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']); n.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.3; o.data.materials.append(M)
    sd=o.modifiers.new('s','SOLIDIFY'); sd.thickness=.02
    base=[v.co.copy() for v in o.data.vertices]
    area((-3,-5,4),(0,0,0),520,2); area((4,-3,0),(0,0,0),90,2)
    look((0,-8,.4),(0,0,0),76)
    def pose(f):
        p=f/12*2*math.pi
        for v,b in zip(o.data.vertices,base): a=.1+.13*(b.x+1.5)/3*1.4; v.co=(b.x,b.y+a*math.sin(b.x*2.6-p+b.z*.5),b.z+.05*math.sin(b.x*2.1-p))
        o.data.update()
elif what in('lock','pin'):
    S.render.resolution_x=S.render.resolution_y=200
    if what=='lock':
        cube((0,0,-.45),(1.5,.7,1.2),gold,.16); st=mat('st',(.75,.77,.8),1,.18)
        c=bpy.data.curves.new('b','CURVE'); c.dimensions='3D'; c.bevel_depth=.13; c.bevel_resolution=8; sp=c.splines.new('POLY'); P=[(-.45,0,-.1),(-.45,0,.5)]+[(-.45*math.cos(i*math.pi/20),0,.5+.45*math.sin(i*math.pi/20)) for i in range(21)]+[(.45,0,.5),(.45,0,.05)]; sp.points.add(len(P)-1)
        for q,x in zip(sp.points,P): q.co=(*x,1)
        sh=bpy.data.objects.new('sh',c); S.collection.objects.link(sh); c.materials.append(st)
        kh=mat('kh',(.02,.01,.01),0,.5); bpy.ops.mesh.primitive_cylinder_add(radius=.15,depth=.06,rotation=(math.pi/2,0,0),location=(0,-.36,-.35)); bpy.context.object.data.materials.append(kh); cube((0,-.36,-.62),(.12,.06,.4),kh,.01)
        def pose(f): sh.location=(0,0,.34*f); sh.rotation_euler=(0,0,-.5*f)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.72,location=(0,0,.45),segments=64,ring_count=32); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(red)
        bpy.ops.mesh.primitive_cone_add(radius1=0,radius2=.66,depth=1.4,location=(0,0,-.52),vertices=64); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(red)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.3,location=(0,-.55,.5)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(mat('w',(.95,.93,.9),0,.3))
        def pose(f): pass
    area((-3,-4,4),(0,0,0),420,2); area((3,-3,-1),(0,0,0),160,2,(1,.75,.5)); look((1,-7,.8),(0,0,0),82)
else:
    S.render.resolution_x=S.render.resolution_y=420
    R=bpy.data.objects.new('R',None); S.collection.objects.link(R)
    bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=1,depth=.2,rotation=(math.pi/2,0,0)); o=bpy.context.object; b=o.modifiers.new('b','BEVEL'); b.width=.04; b.segments=4; bpy.ops.object.shade_smooth(); o.data.materials.append(gold); o.parent=R
    for y in (-.1,.1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.92,minor_radius=.055,major_segments=128,rotation=(math.pi/2,0,0),location=(0,y,0)); q=bpy.context.object; bpy.ops.object.shade_smooth(); q.data.materials.append(gold2); q.parent=R
    dk=mat('dk',(.2,.02,.03),.3,.35)
    if what=='coin':
        text('2€',1.25,(0,-.12,0),(math.pi/2,0,0),dk,.05,R); text('2€',1.25,(0,.12,0),(math.pi/2,0,math.pi),dk,.05,R)
    else:
        v=[(math.sin(i*math.pi/5)*(.62 if i%2==0 else .27),0,math.cos(i*math.pi/5)*(.62 if i%2==0 else .27)) for i in range(10)]
        me=bpy.data.meshes.new('s'); me.from_pydata(v,[],[list(range(10))]); q=bpy.data.objects.new('s',me); S.collection.objects.link(q); q.location=(0,-.1,0); sm=q.modifiers.new('s','SOLIDIFY'); sm.thickness=.12; sm.offset=0; bb=q.modifiers.new('b','BEVEL'); bb.width=.02; bb.segments=3; me.materials.append(red); q.parent=R
    area((-3,-4,4),(0,0,0),420,2); area((3,-3,-1),(0,0,0),140,2,(1,.75,.5)); area((0,-5,1),(0,0,0),120,3)
    look((0,-6,.25),(0,0,0),85)
    def pose(f): R.rotation_euler=(math.radians(6),0,f/24*2*math.pi+(-.25 if what=='star' else 0))
for f in frames:
    pose(f); S.render.filepath=f'{sys.argv[4]}/{what}{f:02d}.png'; bpy.ops.render.render(write_still=True)

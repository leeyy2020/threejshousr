"""Build the editable house from the unbatched Three.js geometry in metres."""
import bpy, json, math, random, os, sys
from mathutils import Matrix, Vector
from math import sin,cos,pi
from pathlib import Path
BASE=Path(__file__).resolve().parents[1]
data=json.loads((BASE/'.work/model.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.name='A宅 · 采光井下'
s.unit_settings.system='METRIC'
s.render.engine='CYCLES'
s.cycles.samples=64
s.cycles.use_denoising=True
s.cycles.max_bounces=9
s.cycles.diffuse_bounces=5
s.cycles.transparent_max_bounces=18
s.cycles.sample_clamp_indirect=6
s.render.resolution_x=1080
s.render.resolution_y=1620
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.filepath='//renders/'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-1.26
s.world=bpy.data.worlds.new('日光')
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.55,.76,1,1)
bg.inputs[1].default_value=2.35
random.seed(802)
def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def material(k,h):
    m=bpy.data.materials.new(k)
    m.use_nodes=True
    m.diffuse_color=rgb(h)
    tree=m.node_tree
    def node(t,x,y):
        n=tree.nodes.new('ShaderNode'+t); n.location=x,y;return n
    def link(a,b):tree.links.new(a,b)
    bs=tree.nodes.get('Principled BSDF')
    bs.location=(200,200)
    out=tree.nodes.get('Material Output');out.location=(810,200)
    p=bs.inputs
    p['Base Color'].default_value=rgb(h)
    p['Roughness'].default_value={'quartz':.26,'tile':.35,'porcelain':.21,'screen':.14,'metal':.24,'mirror':.014,'brass':.21,'lacquer':.39,'black':.34,'windowDark':.18,'bathTile':.36,'frame':.39}.get(k,.65)
    p['Metallic'].default_value={'metal':.91,'brass':.83,'frame':.38,'mirror':1,'screen':.26,'windowDark':.45}.get(k,0)
    if k in ('ember','whiteLight','shade','lightline','lens'):
        p['Emission Color'].default_value=rgb(h)
        p['Emission Strength'].default_value={'ember':6,'whiteLight':8,'shade':1.25,'lightline':8,'lens':5}[k]
    if k in ('glass','railGlass','sheer','frosted','veil'):
        tr=node('BsdfTransparent',200,-420)
        tr.inputs[0].default_value=(.97,.992,.99,1)
        mix=node('MixShader',580,60)
        link(tr.outputs[0],mix.inputs[1]);link(bs.outputs[0],mix.inputs[2])
        if k in ('glass','railGlass'):
            
            mix.inputs[0].default_value=.032 if k=='glass' else .072;p['Metallic'].default_value=1;p['Roughness'].default_value=.035
        else:mix.inputs[0].default_value={'sheer':.63,'frosted':.48,'veil':.36}[k]
        link(mix.outputs[0],out.inputs[0]);m.diffuse_color=(*rgb(h)[:3],.14)
    wood=k in ('honey','deck','oak','darkOak','walnut','plank','bark')
    cloth=k in ('rug','ivory','duvet','stoneFabric','linen','sage','stripe','canopy','canopyAlt')
    floor=k in ('tile','terrace','bathTile','pavement','plank')
    picture=k.startswith(('landscapes','art'))
    if wood or cloth or floor or picture or k in ('wetStone','bathStone','quartz','plaster','exterior','marble'):
        geo=node('NewGeometry',-1500,280)
        coord=geo.outputs['Position']
        mul=node('VectorMath',-1260,240);mul.operation='MULTIPLY'
        mul.inputs[1].default_value=((34,2,37) if k in ('honey','plank') else (2,28,38)) if wood else ((2,3,2) if not cloth else (120,120,120))
        link(coord,mul.inputs[0])
        noise=node('TexNoise',-1030,210);link(mul.outputs[0],noise.inputs[0])
        noise.inputs['Scale'].default_value=1.8 if not picture else 1.1
        noise.inputs['Detail'].default_value=4
        noise.inputs['Distortion'].default_value=.32
        ramp=node('ValToRGB',-740,205);link(noise.outputs[0],ramp.inputs[0])
        r=ramp.color_ramp; a,b=r.elements
        strength=.32 if wood else .18 if cloth else .055 if k in ('plaster','exterior') else .12
        a.color=tuple(c*(1-strength) for c in rgb(h)[:3])+(1,)
        b.color=tuple(c*(1+strength*.62) for c in rgb(h)[:3])+(1,)
        a.position=.24;b.position=.77
        if k=='stripe':
            mul.inputs[1].default_value=(10,1,3);a.position=.485;b.position=.505;a.color=rgb('211814')
        if picture:
            mul.inputs[1].default_value=(2,2,6);r.interpolation='CONSTANT'
            a.position=.2;b.position=.60
            a.color=rgb('33322b');b.color=rgb('c2cfd1')
            for t,col in [(.415,'906747'),(.48,'535d61'),(.55,'e1cba5')]:r.elements.new(t).color=rgb(col)
        if k=='marble':
            a.position=.33;b.position=.37;a.color=rgb('d3c9bf')
        value=ramp.outputs[0];height=noise.outputs[0]
        if floor:
            brick=node('TexBrick',-385,640)
            link(coord,brick.inputs['Vector']);link(value,brick.inputs['Color1']);link(value,brick.inputs['Color2'])
            brick.inputs['Mortar'].default_value=rgb('928779' if wood else '9c9992')
            brick.inputs['Scale'].default_value=1
            brick.inputs['Mortar Size'].default_value=.001 if wood else .00155
            brick.inputs['Mortar Smooth'].default_value=.3
            brick.inputs['Brick Width'].default_value=1.6 if wood else .9
            brick.inputs['Row Height'].default_value=.165 if wood else .9
            brick.offset=0.41 if wood else 0
            value=brick.outputs[0];height=brick.outputs[1]
        link(value,p['Base Color'])
        bump=node('Bump',-100,-205);link(height,bump.inputs['Height']);link(bump.outputs[0],p['Normal'])
        bump.invert=floor
        bump.inputs['Strength'].default_value=.38 if cloth else .23
        bump.inputs['Distance'].default_value=.004 if cloth or floor else .0018
        if cloth:p['Sheen Weight'].default_value=.17
    return m
colors=data['palette']
colors.update(plaster='f6f4ef',exterior='eae6dd',tile='e1dfda',ivory='efe2cd',rug='d6c6b3',stoneFabric='c8bbad',darkOak='42302a',deck='c98c56',honey='dd9e59',walnut='805842',frame='212124',glass='fcffff',railGlass='f4ffff',glassEdge='80a2a2',mirror='f7f9f9',whiteLight='fff2d7',ember='ffbf67',shade='ffcd86',marble='eee8df',veil='fff7ec',lightline='ffca7c',lens='d5ebff',leaves0='425c22',leaves1='638530',leaves2='89a83d',leaves3='aac84d',yellow='f5cc68',frosted='c9cfcd',bathStone='c3ad9e',bathTile='d5c9bd',plank='deba88',screen='16171b',coral='b84e2b',blue='82a6cb')
mats={k:material(k,h) for k,h in colors.items()}
B,M,G,U,Y,N,R,L,C='01 地下 · 挑空客厅','02 夹层 · 书房','03 一层 · 餐厨','04 二层 · 套房','05 后院','06 街景','07 屋顶','08 布光','09 原片机位'
groups={'ground':G,'mezz':M,'lower':B,'upper':U,'30 平后院':Y,'后院自动移门':Y,'街坊背景':N,'宅旁步道':N,'灰瓦屋面':R,'客厅至书房梯段':B,'书房至一层折返梯':M,'一层至二层折返梯':G}
directions={'front':'前墙','rear':'后墙','east':'东墙','west':'西墙'}
collections={}
def col(layer,part=None):
    if layer not in collections:
        c=collections[layer]=bpy.data.collections.new(layer);s.collection.children.link(c)
    if not part:return collections[layer]
    if (layer,part) not in collections:
        c=collections[layer,part]=bpy.data.collections.new(layer[:2]+' · '+part);collections[layer].children.link(c)
    return collections[layer,part]
for layer in (B,M,G,U,Y,N,R,L,C):col(layer)
def v(x,z,h):return Vector((x,-z,h))
T=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
def transform(a):return T @ Matrix([a[i:i+4] for i in range(0,16,4)]).transposed()
def obj(name,mesh,collection):
    o=bpy.data.objects.new(name,mesh);collection.objects.link(o);return o
def mesh(name,verts,faces,k,c,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    if smooth:me.shade_smooth()
    me.materials.append(mats[k])
    return obj(name,me,c)
def cube(name,k,c,w,d,h,r=0):
    vs=[(i*w/2,j*d/2,l*h/2) for l in [-1,1] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    o=mesh(name,vs,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],k,c)
    if r:
        b=o.modifiers.new('圆角','BEVEL');b.width=min(r,min(w,h,d)*.49);b.segments=5 if r>.024 else 3;b.harden_normals=True
    return o
def box(c,n,k,x,z,h,w,d,t,r=0):
    o=cube(n,k,c,w,d,t,r);o.location=v(x,z,h);return o
def import_model():
    for it in data['objects']:
        path=it['path'];layer=groups[path[0]];k=it['k']
        part=' · '.join(directions.get(t,t) for t in path[1:]) or path[0]
        A=transform(it['matrix'])
        x,ny,h=A.translation;z=-ny
        # Replace the modular sofa, relocate the piano, update the study desk and close the bath blinds.
        if layer==B and part=='室内陈设' and 1.38<x<5.49 and 4.05<z<5.18:continue
        if '电钢琴' in part:A.translation+=v(-.24,-.68,0)
        if '木吉他' in part:A.translation+=v(-.65,-.28,0)
        if layer==M and .70<x<4.68 and 1.95<z<2.8 and k not in ('glassEdge','railGlass'):A.translation+=v(.22,.54,0)
        if layer==U and k=='mirror' and it['kind']=='ShapeGeometry':A.translation+=v(.017,.084,0)
        if layer==U and k=='linen' and z<.16:continue
        if layer==U and k=='ivory' and abs(x-1.26)<.01:continue
        if layer==U and x<4.45 and z>8 and k=='duvet':continue
        if layer==G and k=='white' and '弯管龙头' in part and z<1:A.translation+=v(.243,.023,0)
        if layer==G and part=='室内陈设' and k=='quartz' and abs(x-2.6075)<.01 and abs(h-.8925)<.002:
            it['box']=[2.507,.133,1.222,.012];A.translation+=v(.041,0,-.04)
        if layer==M and k=='glassEdge' and z<4.01 and x<4.0: continue
        
        if layer==G and '餐椅' in part and k=='walnut':k='metal'
        if layer==G and k=='line' and x<.82 and .18<z<5:k='walnut'
        if layer==G and part=='室内陈设' and k=='metal' and 2.32<x<2.36 and z<1:continue
        if layer==G and part=='室内陈设' and k=='quartz' and 2.32<x<2.36 and z<1:continue
        if layer==B and 6.1<z<7 and k in ('linen','yellow'):A.translation+=v(-1.10,-.09,0)
        if layer==B and k=='screen':k='coal'
        if layer==B and part=='室内陈设':
            part='储物架' if z<3.17 else '相墙与边柜' if z<3.9 else '地毯与花垫' if z>5.18 else '陈设'
        if layer==G and part=='室内陈设':part='玄关及健身区' if z>7 else '餐厨及岛台'
        if layer==U and part=='室内陈设':part='客房' if z>7 and x>5 else '主卧' if z>7 else '主卫' if z<3.56 and x<4.56 else '衣帽间及家政'
        c=col(layer,part)
        name=part.split(' · ')[-1]+' / '+k
        if it.get('box'):
            w,t,d,r=it['box']
            if not r and min(w,t,d)>.018 and k not in ('plaster','cut','exterior','grass','glass','railGlass','line','neighbor'):r=.002
            o=cube(name,k,c,w,d,t,r)
            o.matrix_world=A @ T.inverted()
        else:
            o=mesh(name,it['v'],it['f'],k,c,it['kind'] in ('SphereGeometry','LatheGeometry','TubeGeometry','TorusGeometry','CylinderGeometry','BufferGeometry','PlaneGeometry'))
            o.matrix_world=A
            if it['kind']=='CylinderGeometry':
                for f in o.data.polygons:
                    if abs(f.normal.y)>.97:f.use_smooth=False
import_model()
def foliage():
    # Folded lanceolate leaves with stochastic colour, distributed through the original crown volumes.
    rng=random.Random(41);u=rng.uniform
    for layer in (Y,N):
        vs=[];fs=[];indices=[]
        for it in data['crowns']:
            if groups[it['path'][0]]!=layer:continue
            A=transform(it['matrix']);sx,sy,sz=A.to_scale()
            for i in range(int(66+230*sx)):
                a=u(0,2*pi);b=u(-1,1);rad=u(.44,2.14);rr=rad*math.sqrt(1-b*b)
                p=A@Vector((rr*cos(a),b*rad,rr*sin(a)))
                a+=u(-1.35,1.35)
                length=u(.054,.12) if layer==Y else u(.089,.208)
                e=Vector((cos(a),sin(a),u(-.75,.61)))*length
                side=Vector((-sin(a),cos(a),u(-.5,.5)))*length*.235
                mid=p+.48*e;tip=p+e;mid.z+=length*.115
                j=len(vs);vs.extend([p,mid-side,tip,mid+side,mid+Vector((0,0,.078*length))])
                for l in range(4):fs.append((j+l,j+(l+1)%4,j+4))
                indices.extend([max(0,min(3,int(1.7+b+u(-1.55,1.55))))]*4)
        o=mesh('柊木 · 树冠',vs,fs,'leaves0',col(layer,'树冠'))
        for i in range(1,4):o.data.materials.append(mats['leaves'+str(i)])
        o.data.polygons.foreach_set('material_index',indices)
foliage()
def curve(c,n,k,pts,r=.004,cyclic=False):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3
    sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for a,b in zip(sp.points,pts):a.co=(*b,1)
    sp.use_cyclic_u=cyclic;cu.materials.append(mats[k]);return obj(n,cu,c)
def oval(c,n,k,x,z,h,w,d,t,p=.6):
    def power(x):return math.copysign(abs(x)**p,x)
    vs=[];fs=[];N=56;H=32
    for j in range(1,H):
        b=pi*(j/H-.5)
        for i in range(N):
            a=2*pi*i/N
            vs.append((w*.5*power(cos(b)*cos(a)),d*.5*power(cos(b)*sin(a)),t*.5*power(sin(b))))
            q=(j-1)*N+i;u=(j-1)*N+(i+1)%N
            if j>1:fs.append((q-N,u-N,u,q))
    vs.extend([(0,0,-t/2),(0,0,t/2)])
    for i in range(N):
        a=(H-2)*N+i;b=(H-2)*N+(i+1)%N
        fs.extend([(len(vs)-2,(i+1)%N,i),(len(vs)-1,a,b)])
    o=mesh(n,vs,fs,k,c,True);o.location=v(x,z,h);return o
def run(name):
    path=BASE/'scripts'/name
    exec(compile(path.read_text(),str(path),'exec'),globals())
run('detail.py')
run('lighting.py')
run('cameras.py')
for ob in s.objects:
    if ob.type=='MESH' and ob.active_material and ob.active_material.name in {'glass','railGlass','frosted'}:ob.display_type='WIRE'
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            sp=a.spaces.active;sp.overlay.show_overlays=False
            sp.clip_start=.02;sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=1
            sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.shading.cavity_type='BOTH'
            sp.shading.show_object_outline=False;sp.shading.show_backface_culling=False
s.render.fps=1
s.render.use_persistent_data=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'A宅.blend'),compress=True)
if os.getenv('SHOTS'):run('render.py')

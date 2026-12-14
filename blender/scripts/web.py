"""Read the .blend without saving changes. Bake static diffuse light and export browser geometry."""
import bpy, os, math, json, time, gzip, base64, struct
import numpy as np
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
base=Path(bpy.data.filepath).parent
work=base/'.work'/os.getenv('EXPORT_DIR','.')
work.mkdir(exist_ok=True)
s=bpy.context.scene
S=int(os.getenv('SIZE','2048'))
bake=[]
tiles=[]
items=[]
transparent={'glass','railGlass','sheer','veil','frosted'}
emit={'lightline','whiteLight','lens','ember','shade'}
skip=transparent|emit|{'glassEdge','mirror','metal','brass','black','frame','coal','screen','windowDark','grass','cut','line','roof','roofRib'}
def log(*args):print(*args,flush=True)
# Reduce botanical details for the web while keeping the silhouettes of larger furnishings.
for ob in list(s.objects):
    if ob.type not in {'CURVE','MESH'}:continue
    k=ob.active_material.name
    if ob.type=='CURVE':
        ob.data.bevel_resolution=0
    if ob.type=='MESH' and len(ob.data.polygons)>800 and max(ob.dimensions)<.32:
        md=ob.modifiers.new('LOD','DECIMATE');md.ratio=.062
    if '树冠' in ob.name:
        md=ob.modifiers.new('Leaf','DECIMATE');md.ratio=.52
    for m in ob.modifiers:
        if m.type=='BEVEL':m.segments=min(3,m.segments)
deps=bpy.context.evaluated_depsgraph_get()
for ob in list(s.objects):
    if ob.type not in {'CURVE','MESH'}:continue
    group=ob.users_collection[0].name
    level=int(group[:2])
    k=ob.active_material.name
    dims=sorted(ob.dimensions)
    if level==6 and (dims[-1]<.045 or k=='roofRib'):continue
    geo=bpy.data.meshes.new_from_object(ob.evaluated_get(deps))
    geo.transform(ob.matrix_world)
    geo.update()
    if not geo.polygons:continue
    items.append((group,geo,k))
    if level>5 or '自动移门' in group or k in skip or k.startswith('leaves') or dims[1]*dims[2]<.064:continue
    # Per-object box projection: separate the six normal directions, retaining curved edges.
    uv=geo.uv_layers.new(name='Light')
    islands=defaultdict(list)
    for p in geo.polygons:
        a=max(range(3),key=lambda j:abs(p.normal[j]))
        islands[(a,p.normal[a]>0)].extend(p.loop_indices)
    for (axis,sign),ids in islands.items():
        xy=np.array([(geo.vertices[geo.loops[i].vertex_index].co[(axis+1)%3],geo.vertices[geo.loops[i].vertex_index].co[(axis+2)%3]) for i in ids])
        xy-=xy.min(axis=0)
        wh=xy.max(axis=0)
        weight=1.
        if level==5:weight=.76
        if k=='plaster' and dims[0]<.042 and dims[1]>1 and axis==2 and sign:weight=.12
        if k in {'tile','plank','bathTile','rug','honey','stripe'} or k.startswith('landscapes'):weight=1.75
        if k in {'plaster','exterior'} and axis!=2 and (xy.max()>5):weight=.84
        tiles.append((uv,ids,xy/np.maximum(wh,.00001),wh*weight))
    bake.append((ob,geo))
def pack(density):
    parts=[]
    for i,(_,_,_,wh) in enumerate(tiles):
        w,h=np.maximum(3,np.ceil(wh*density).astype(int))
        parts.append((min(w,h)+6,max(w,h)+6,i,w<h))
    rect=[None]*len(parts);x=y=row=0
    for h,w,i,flip in sorted(parts,reverse=True):
        if w>S:return None
        if x+w>S:y+=row;x=row=0
        if y+h>S:return None
        rect[i]=(x+3,y+3,w-6,h-6,flip)
        row=max(h,row);x+=w
    return rect
density=100
while not (rect:=pack(density)):
    density-=1
    if density<=0:raise ValueError('Atlas is too small')
log('Meshes, baked objects, UV charts, pixels per metre:',len(items),len(bake),len(tiles),density)
for (uv,ids,xy,_),(x,y,w,h,flip) in zip(tiles,rect):
    if flip:xy=xy[:,::-1]
    coords=((x+.42,y+.42)+xy*(w-.84,h-.84))/S
    for i,pt in zip(ids,coords):uv.data[i].uv=pt
if not os.getenv('NOBAKE'):
    # One bake operation over all the reconstructed objects. Leave glass and small props in place for shadows.
    bpy.ops.object.select_all(action='DESELECT')
    for ob,geo in bake:
        ob.hide_render=True
        replica=bpy.data.objects.new('Bake',geo.copy())
        s.collection.objects.link(replica)
        replica.select_set(True)
    bpy.context.view_layer.objects.active=replica
    bpy.ops.object.join()
    im=bpy.data.images.new('Light',S,S,alpha=False,float_buffer=True)
    for mat in replica.data.materials:
        t=mat.node_tree
        n=t.nodes.new('ShaderNodeTexImage');n.image=im;t.nodes.active=n
    s.cycles.samples=int(os.getenv('SPP','10'))
    s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4
    s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False
    s.cycles.sample_clamp_indirect=3
    log('Starting Cycles diffuse bake',time.ctime())
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'},margin=3,margin_type='EXTEND',use_clear=True)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.color_depth='8'
    im.save_render(str(work/'light.png'),scene=s)
    log('Light saved',time.ctime())
if (base/'scripts/pack.py').exists():exec((base/'scripts/pack.py').read_text())

# Called by web.py. Store indexed mm geometry with split normals, material IDs, and baked UVs.
def attr(prop,seq,dim,dtype=np.float32):
    arr=np.empty(len(seq)*dim,dtype)
    seq.foreach_get(prop,arr)
    return arr.reshape(-1,dim)
materials={m.name:i for i,m in enumerate(bpy.data.materials) if m.node_tree}
palette=[(k,list(bpy.data.materials[k].diffuse_color[:3])) for k in materials]
groups=defaultdict(list)
for group,geo,k in items:
    key='gate' if '自动移门' in group else 'glass' if k in transparent else 'inside'
    if key=='inside' and group.startswith('06'):key='street'
    pos=attr('co',geo.vertices,3)
    pos=pos[:,[0,2,1]]*(1,1,-1)
    loops=geo.loops
    vid=attr('vertex_index',loops,1,np.int32).ravel()
    normals=attr('vector',geo.corner_normals,3)[:,[0,2,1]]*(1,1,-1)
    mi=np.full((len(loops),1),materials[k],np.uint8)
    if len(geo.materials)>1:
        mm=np.array([materials[t.name] for t in geo.materials])
        mid=attr('material_index',geo.polygons,1,np.int32).ravel()
        mi[:,0]=np.repeat(mm[mid],attr('loop_total',geo.polygons,1,np.int32).ravel())
    uv=geo.uv_layers.get('Light')
    uv=attr('uv',uv.data,2) if uv else np.zeros((len(loops),2))
    vertex=np.column_stack((np.rint((pos[vid]+[30,8,30])*820).astype('<u2').view('u1'),np.rint(normals*127).astype('i1').view('u1'),mi,np.rint(uv*65535).astype('<u2').view('u1')))
    ix=attr('loops',geo.loop_triangles,3,np.int32).ravel()
    groups[key].append(vertex[ix])
chunks=[];info=[]
for key,verts in groups.items():
    buf=np.concatenate(verts)
    unique,ix=np.unique(buf.view('V14').ravel(),return_inverse=True)
    info.append([key,len(unique),len(ix)])
    chunks.extend([unique.tobytes(),ix.astype('<u4').tobytes()])
cams=[]
for marker in sorted(s.timeline_markers,key=lambda a:a.frame):
    o=marker.camera
    x,y,z=o.location
    dx,dy,dz=o.rotation_euler.to_matrix() @ Vector((0,0,-1))
    cams.append(dict(name=o.name.split()[-1],pos=[x,z,-y],dir=[dx,dz,-dy],fov=math.degrees(o.data.angle)))
payload=gzip.compress(b''.join(chunks),compresslevel=5,mtime=0)
(work/'model.gz').write_bytes(payload)
(work/'manifest.json').write_text(json.dumps(dict(groups=info,palette=palette,shots=cams),ensure_ascii=False))
log(info,len(payload))

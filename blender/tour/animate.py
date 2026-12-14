"""Use the same measured camera poses in the editable Cycles master and the film."""
from pathlib import Path
import bpy,json,math
from mathutils import Vector,Euler
base=Path(bpy.data.filepath).parent
tour=base/'tour'
data=json.loads((tour/'route.json').read_text())
s=bpy.context.scene
s.name='采光井下 · 全屋漫游'
s.timeline_markers.clear()
s.render.fps=24;s.render.fps_base=1;s.frame_start=1;s.frame_end=len(data['frames'])
s.render.resolution_x=1080;s.render.resolution_y=1920;s.render.resolution_percentage=100
s.render.filepath='//frames/';s.render.image_settings.file_format='PNG'
s.cycles.samples=24;s.cycles.use_denoising=True;s.render.use_persistent_data=True
collection=bpy.data.collections.new('00 · 漫游摄影机');s.collection.children.link(collection)
# Check each camera against actual rendered surfaces, including underside of stairs.
deps=bpy.context.evaluated_depsgraph_get()
mins=[]
for index,shot in enumerate(data['cuts']):
    name=f"{index+1:02}  {shot['floor']}  /  {shot['room']}"
    lens=bpy.data.cameras.new(name);lens.sensor_fit='VERTICAL';lens.sensor_height=36
    lens.lens=18/math.tan(math.radians(data['frames'][shot['start']][6])/2)
    lens.clip_start=.046;lens.display_size=.11
    cam=bpy.data.objects.new(name,lens);collection.objects.link(cam)
    s.timeline_markers.new(name,frame=shot['start']+1).camera=cam
    e=None;closest=10;where=0;part='';rate=0
    for i in range(shot['start'],shot['end']):
        x,h,z,X,H,Z,fov=data['frames'][i]
        pos=Vector((x,-z,h));direction=Vector((X,-Z,H))-pos
        q=direction.to_track_quat('-Z','Y')
        if e is not None:
            rate=max(rate,math.degrees(q.rotation_difference(e.to_quaternion()).angle)*24 if q.dot(e.to_quaternion())>0 else 0)
        e=q.to_euler('XYZ',e) if e else q.to_euler()
        cam.location=pos;cam.rotation_euler=e
        if (i-shot['start'])%4==0 or i==shot['end']-1:
            cam.keyframe_insert(data_path='location',frame=i+1)
            cam.keyframe_insert(data_path='rotation_euler',frame=i+1)
        for axis in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
            hit,pt,_,_,ob,_=s.ray_cast(deps,pos,Vector(axis),distance=.55)
            if hit and (pt-pos).length<closest:closest=(pt-pos).length;where=i+1;part=ob.name
    print(name,round(closest,3),where,part,'turn',round(rate,1),flush=True)
    if not index:first=cam
s.camera=first;s.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.camera=first;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(tour/'采光井下 · 全屋漫游.blend'),compress=True)

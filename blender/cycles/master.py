"""Create a dedicated, editable, offline Cycles production scene. The old movie and source stay intact."""
from pathlib import Path
import bpy,math,json
from mathutils import Vector
base=Path(bpy.data.filepath).parent.parent
out=base/'cycles'
s=bpy.context.scene
s.name='采光井下 · Cycles'
s.render.engine='CYCLES'
# Match the sofa shot with the original 16.2 mm still, retaining the requested portrait gate.
shot=next(m.camera for m in s.timeline_markers if m.frame==1369)
original=next(o for o in s.objects if o.type=='CAMERA' and o.name.startswith('01  00.34'))
s.frame_set(1540)
anchor=1540
d=original.location-shot.location
q=original.rotation_euler.to_quaternion() @ shot.rotation_euler.to_quaternion().inverted()
shot.data.sensor_fit='VERTICAL'
shot.data.sensor_height=36
shot.data.lens=original.data.lens
poses=[]
for f in range(1369,1585):
    s.frame_set(f)
    # Smoothly approach the reference composition with no jump at the anchor.
    t=min(1,max(0,(f-1369)/(anchor-1369)))
    w=t*t*(3-2*t)
    now=shot.rotation_euler.to_quaternion()
    poses.append((f,shot.location.copy()+d*w,now.slerp(q@now,w).to_euler('XYZ',shot.rotation_euler)))
shot.animation_data_clear()
for f,p,e in poses:
    if (f-1369)%3 and f not in (anchor,1584):continue
    shot.location=p;shot.rotation_euler=e
    for path in ('location','rotation_euler'):shot.keyframe_insert(data_path=path,frame=f)
lights=bpy.data.collections.new('10 · 辅助空间补光');s.collection.children.link(lights)
def fill(name,pt,aim,energy,w,h):
    ld=bpy.data.lights.new(name,'AREA');ld.shape='RECTANGLE';ld.size=w;ld.size_y=h
    ld.energy=energy;ld.color=(1,.882,.748)
    ob=bpy.data.objects.new(name,ld);lights.objects.link(ob);ob.visible_glossy=False
    ob.location=pt;ob.rotation_euler=(Vector(aim)-Vector(pt)).to_track_quat('-Z','Y').to_euler()
fill('客卫 · 洗墙',(1.01,-9.17,2.69),(.56,-8.75,.73),55,.91,.63)
fill('储物间 · 柔光',(5.24,-1.55,-3.36),(5.4,-.53,-4.93),58,1.35,.61)
fill('家政间 · 顶灯',(5.39,-1.78,5.84),(5.49,-.53,3.87),52,.71,1.22)
s.cycles.samples=32;s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_min_samples=24;s.cycles.adaptive_threshold=.024
s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
s.cycles.use_animated_seed=False;s.cycles.seed=0
s.render.use_persistent_data=True;s.render.use_motion_blur=True
s.render.motion_blur_shutter=.32
s.render.resolution_x=1080;s.render.resolution_y=1920;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.render.image_settings.color_depth='8';s.render.image_settings.compression=18
s.render.filepath='//frames/';s.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'采光井下-Cycles.blend'),compress=True)
s.frame_set(anchor)
print('Anchor check:',s.camera.name,(s.camera.location-original.location).length,math.degrees(s.camera.rotation_euler.to_quaternion().rotation_difference(original.rotation_euler.to_quaternion()).angle))

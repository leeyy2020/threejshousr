import bpy,os,time
from pathlib import Path
base=Path(bpy.data.filepath).parent
s=bpy.context.scene
pref=bpy.context.preferences.addons['cycles'].preferences
if os.getenv('GPU') and 'METAL' in [t[0] for t in pref.get_device_types(bpy.context)]:
    pref.compute_device_type='METAL';pref.refresh_devices()
    for dev in pref.devices:dev.use=dev.type=='METAL'
    if any(dev.use for dev in pref.devices):s.cycles.device='GPU'
s.cycles.samples=int(os.getenv('SPP','5'))
s.render.resolution_x=int(os.getenv('WIDTH','360'));s.render.resolution_y=s.render.resolution_x*3//2
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
for i in map(int,os.environ['SHOTS'].split(',')):
    start=time.time()
    s.frame_set(i)
    s.camera=next(m.camera for m in s.timeline_markers if m.frame==i)
    name=f'{i:02}.jpg'
    s.render.filepath=str(base/os.getenv('DEST','.work')/name)
    bpy.ops.render.render(write_still=True)
    print('FINISHED',i,s.camera.name,time.time()-start,flush=True)

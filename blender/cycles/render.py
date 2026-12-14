"""Cycles only. Frames are committed atomically, with a fixed sampling seed across shots."""
import json,os,time,shutil,subprocess,struct
from pathlib import Path
import bpy
home=Path(__file__).resolve().parent
s=bpy.context.scene
assert s.render.engine=='CYCLES' and s.frame_end==2880 and s.render.resolution_x==1080 and s.render.resolution_y==1920
dest=home/'frames';dest.mkdir(exist_ok=True)
shots=json.loads((home.parent/'tour/route.json').read_text())['cuts']
def log(msg):
    print(time.strftime('%F %T'),msg,flush=True)
def note(msg):
    tmp=home/'status.new'
    tmp.write_text('《采光井下》   Blender Cycles   /   1080 × 1920   /   24 fps\n'+time.strftime('%F %T')+'\n'+msg+'\n',encoding='utf-8')
    tmp.replace(home/'进度.txt')
def duration(seconds):
    return f'{int(seconds//3600)} 小时 {int(seconds//60)%60} 分钟'
def valid(p):
    if not p.exists() or p.stat().st_size<6000:return False
    with p.open('rb') as f:
        head=f.read(24);f.seek(-8,2)
        return head[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',head[16:])==(1080,1920) and f.read()==b'IEND\xaeB`\x82'
def dst(i):return dest/f'{i:04}.png'
done={i for i in range(1,2881) if valid(dst(i))}
force_cpu=os.getenv('CYCLES_CPU_ONLY')
p=bpy.context.preferences.addons['cycles'].preferences
s.cycles.device='CPU'
if not force_cpu:
    p.compute_device_type='METAL';p.refresh_devices()
    for d in p.devices:d.use=d.type=='METAL'
    if any(d.use for d in p.devices):s.cycles.device='GPU'
device='Metal GPU' if s.cycles.device=='GPU' else 'CPU'
s.render.use_persistent_data=True;s.render.threads_mode='FIXED';s.render.threads=7
log(f'{device}, {s.cycles.samples} samples, {s.cycles.max_bounces} bounces, {s.view_settings.view_transform}, {s.view_settings.exposure:.2f} EV, {len(done)} already rendered')
timings=[]
def update(task):
    eta=''
    if len(timings)>=3:
        avg=sum(timings[-96:])/len(timings[-96:])
        eta=f'\n近期每帧平均 {avg:.1f} 秒，按此速度还需约 {duration((2880-len(done))*avg)}。不同房间的耗时会变化。'
    note(f'已完成 {len(done)} / 2880 帧   ({len(done)/28.8:.2f}%)   ·   {device}\n'+task+eta+'\n\n成片完成后会出现在当前目录。分镜和样片位于「片段」文件夹。')
def render(i):
    if i in done:return
    if (home/'PAUSE').exists():raise RuntimeError('User requested pause')
    if shutil.disk_usage(home).free<6*1024**3:raise RuntimeError('Free disk space below 6 GiB')
    start=time.monotonic()
    s.frame_set(i)
    update(f'正在渲染第 {i} 帧 · {s.camera.name}')
    tmp=dest/f'partial-{i:04}.png'
    s.render.filepath=str(tmp)
    result=bpy.ops.render.render(write_still=True)
    if 'FINISHED' not in result or not valid(tmp):raise RuntimeError(f'Invalid frame {i}')
    tmp.replace(dst(i));done.add(i)
    elapsed=time.monotonic()-start
    timings.append(elapsed)
    log(f'{len(done)}/2880 frame={i} sec={elapsed:.2f}')
    update(f'已保存第 {i} 帧 · {s.camera.name}')
def mux(mode,*args):
    subprocess.run([str(home/'mux.sh'),mode,*map(str,args)],cwd=home,check=True)
# Render the original composition first, then complete the living-room sequence and the remaining rooms.
priority=[1540]+list(range(1541,1564))+list(range(1564,1585))+list(range(1539,1368,-1))
for i in priority:
    render(i)
    if i in (1563,1584,1513,1441):
        lo=1540 if i>=1563 else i
        hi=1563 if i==1563 else 1584
        mux('clip',lo,hi,'客厅试映')
for j in [11]+[n for n in range(len(shots)) if n!=11]:
    c=shots[j]
    for i in range(c['start']+1,c['end']+1):render(i)
    mux('clip',c['start']+1,c['end'],f"{j+1:02}-{c['room']}")
assert all(valid(dst(i)) for i in range(1,2881))
note('2,880 帧渲染完成，正在合成视频并逐帧解码检查。')
mux('final')
note('渲染和解码检查已完成。\n采光井下-Cycles.mp4 为配乐版，采光井下-Cycles-纯画面.mp4 为纯画面版。')

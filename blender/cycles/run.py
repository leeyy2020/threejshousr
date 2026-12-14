"""One local background job; exits and releases idle-sleep assertion after verification."""
import bpy,os,sys,subprocess,fcntl,time,shutil
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
lock=open('.job.lock','w')
try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
except BlockingIOError:sys.exit(0)
Path('job.pid').write_text(str(os.getpid()))
log=open('运行日志.txt','a',buffering=1)
def status(msg):
    Path('进度.txt').write_text(time.strftime('%F %T')+'\n'+msg+'\n')
    print(time.strftime('%F %T'),msg,file=log)
def count():return len(list(Path('frames').glob('[0-9][0-9][0-9][0-9].png')))
def work():
    status('正在准备 Cycles 渲染，首次加载 Metal 着色器可能需要几分钟。')
    env=dict(os.environ)
    fail=0
    while fail<4:
        if Path('PAUSE').exists():return status('已暂停，保留了 '+str(count())+' 帧。')
        if shutil.disk_usage(root).free<6*1024**3:return status('磁盘可用空间不足 6 GB，暂停渲染。')
        if fail>=2:env['CYCLES_CPU_ONLY']='1'
        start=count()
        args=[bpy.app.binary_path,'--background',str(root/'采光井下-Cycles.blend'),'--python-exit-code','1','-P',str(root/'render.py')]
        with subprocess.Popen(args,cwd=root,stdout=log,stderr=subprocess.STDOUT,env=env) as child:
            Path('blender.pid').write_text(str(child.pid))
            last=time.monotonic();stamp=0
            while child.poll() is None:
                now=Path('进度.txt').stat().st_mtime_ns
                if now!=stamp:last=time.monotonic();stamp=now
                if time.monotonic()-last>1800:
                    status('当前帧 30 分钟没有进展，重试。')
                    child.terminate()
                    try:child.wait(30)
                    except subprocess.TimeoutExpired:child.kill()
                    break
                time.sleep(3)
        Path('blender.pid').unlink(missing_ok=True)
        if child.returncode==0 and count()==2880 and Path('采光井下-Cycles.mp4').exists():return
        if Path('PAUSE').exists():return status('已暂停，保留了 '+str(count())+' 帧。')
        fail=fail+1 if count()-start<3 else 1
        if fail<4:
            status('已保存 '+str(count())+' 帧，正在恢复渲染。')
            time.sleep(7)
    status('任务中止。已保存 '+str(count())+' 帧，请查看运行日志。')
hold=subprocess.Popen(['/usr/bin/caffeinate','-i','-w',str(os.getpid())])
try:work()
except Exception as exc:
    status('任务异常。'+str(exc))
    raise
finally:
    hold.terminate()
    Path('job.pid').unlink(missing_ok=True)
    log.close()

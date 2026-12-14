"""Original 40-bar cue for the tour. Modal piano, bass, soft pads and room response."""
import numpy as np,wave
from pathlib import Path
from functools import lru_cache
sr=44100
N=120*sr
a=np.zeros((2,N),np.float32)
rng=np.random.default_rng(141)
pi=np.pi
def add(t,y,amp,pan):
    i=round(t*sr)
    if i>=N:return
    n=min(N-i,len(y))
    for ch,weight in enumerate([1-pan,1+pan]):
        a[ch,i:i+n]+=amp*weight**.5*y[:n]
@lru_cache(None)
def tone(note,voice):
    f=440*2**((note-69)/12)
    t=np.arange(5*sr,dtype=np.float32)/sr
    y=np.zeros_like(t)
    if voice=='felt':
        dec=1.31*(260/f)**.36
        for j,v in enumerate([1,.38,.16,.11,.063,.02,.016],1):
            phase=2*pi*j*f*(1+.000079*j*j)**.5*t
            y+=v*(np.sin(phase+.12*j)+.59*np.sin(phase*1.00152+.023*j))*np.exp(-t*(j**.62)/dec)
        y*=.61*(1-np.exp(-t/.005))*(.60+.4*np.exp(-t*6.4))
    if voice=='bass':
        phase=2*pi*f*t
        y=(np.sin(phase)+.24*np.sin(2*phase)+.058*np.sin(3*phase))*(1-np.exp(-t*10))*np.exp(-t*.94)
    if voice=='air':
        phase=2*pi*f*t
        y=(.45*np.sin(.9988*phase)+.42*np.sin(phase*1.0021+.26)+.13*np.sin(phase*2.0004))*np.sin(pi*t/5)**2
    y*=np.minimum(1,(5-t)*6)
    return y.astype(np.float32)
chords={
'D':[38,50,57,61,64,66],'G':[43,50,55,59,62,66],
'B':[35,47,54,57,62,66],'A':[40,52,57,59,62,64],
'F':[42,49,54,57,61,64],'E':[40,47,55,59,62,66],
'C':[37,49,57,61,64,69],'S':[33,52,57,59,61,64],
'H':[38,50,55,59,62,69]}
bars='D C B G D F G A E G F B G E S A D C B G D A G H B F G A E F G A D C B G E S H D'.split()
motif=[
 [(0,69),(1.5,73),(2,74),(3,76)],[(.5,73),(2,69)],[(0,66),(1,69),(2.5,71)],[(0,69),(2,66),(3,62)],
 [(.5,64),(1.5,66),(2,69)],[(.5,73),(2.5,69)],[(.5,71),(1.5,69),(2,66),(3.5,64)],[(0,62),(2,64)],
 [(0,67),(1.5,71),(2.5,74)],[(1,78),(2.5,74)],[(0,73),(1,69),(2,66)],[(0,71),(1.5,69),(2.5,66)],
 [(0,62),(2,67),(3,71)],[(0,76),(2,74)],[(.5,73),(1.5,69),(3,64)],[(0,62),(2,64)],
 [(0,69),(1,73),(1.5,74),(2.5,76)],[(0,81),(2,76),(3,73)],[(0,74),(1.5,71),(2.5,69)],[(0,67),(2,66)],
 [(0,64),(1,66),(1.5,69),(2.5,73)],[(0,71),(2,69)],[(0,74),(1.5,78),(3,76)],[(0,74),(2,69)],
 [(0,66),(1.5,69),(2,71)],[(0,73),(2,69)],[(0,67),(1.5,66),(3,62)],[(.5,64),(2.5,69)],
 [(0,71),(1,67),(2.5,64)],[(0,66),(2,69)],[(0,74),(1.5,71),(2.5,67)],[(0,64),(2,61)],
 [(0,69),(1.5,73),(2,74),(3,76)],[(.5,73),(2,69)],[(0,66),(1,69),(2.5,71)],[(0,69),(2,66)],
 [(0,67),(1,71),(2.5,74)],[(0,73),(1.5,69),(2.5,64)],[(0,62),(1.5,66),(2,69)],[(0,74)]]
for i,k in enumerate(bars):
    time=.1+i*3
    c=chords[k]
    add(time,tone(c[0],'bass'),.105,0)
    arps=[[1,3,4,2,5],[1,2,4,3,2],[1,3,4,5,3],[1,2,3,4,2]][i%4]
    for j,ix in enumerate(arps):
        if (j==3 and i%2==0) or (i==39 and j>1):continue
        add(time+.75*[0,.507,1.51,2.50,3.49][j]+rng.uniform(0,.019),tone(c[ix],'felt'),.082 if j==0 else .052+rng.uniform(-.007,.006),-.29+.097*j)
    for j,ix in enumerate([2,3,4]):
        add(time-.04,tone(c[ix],'air'),.023 if 14<=i<=27 else .013,.46*(j-1))
    for beat,n in motif[i]:
        add(time+.75*beat+rng.uniform(.005,.024),tone(n,'felt'),rng.uniform(.091,.122),.17)
        if 16<=i<=23 and beat==0:add(time+.014,tone(n-12,'felt'),.046,-.21)
# Stereo early reflections plus a diffuse tail, independent on each channel.
for ch in range(2):
    for delay,amount in [(.083,.11),(.374,.088),(.562,.079)]:
        j=int((delay+.007*ch)*sr)
        a[ch,j:]+=a[1-ch,:-j]*amount
    t=np.arange(sr*3)/sr
    ir=rng.normal(size=len(t))*np.exp(-2.74*t)*(1-np.exp(-24*t))
    ir=np.convolve(ir,[.18,.64,.18],'same')
    ir*=.235/np.linalg.norm(ir)
    size=2**23
    a[ch]+=(np.fft.irfft(np.fft.rfft(a[ch],size)*np.fft.rfft(ir,size),size)[:N]).astype(np.float32)
a*=np.minimum(1.,np.arange(N)[::-1]/(sr*2.45))**1.3
a=np.tanh(a*1.65)
with wave.open(str(Path(__file__).resolve().parents[1]/'.work/score.wav'),'wb') as f:
    f.setparams((2,2,sr,N,'NONE',''))
    f.writeframes((a.T*31500).astype('<i2').tobytes())

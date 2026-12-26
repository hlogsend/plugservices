# checks words, and how alive each take is (pitch movement, loudness movement, pace)
import glob,numpy as np,wave
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
def f0(x,r):
    o=[]
    for i in range(0,len(x)-1600,320):
        w=x[i:i+1600]
        if np.sqrt((w*w).mean())<.02: continue
        w=w-w.mean();a=np.correlate(w,w,'full')[1599:];l0,l1=r//450,r//70;p=l0+a[l0:l1].argmax()
        if a[p]>.45*a[0]:o.append(r/p)
    return np.array(o)
for f in sorted(glob.glob('vn/*.wav')):
    if 'tmp' in f:continue
    w=wave.open(f);r=w.getframerate();x=np.frombuffer(w.readframes(1<<30),'<i2')/32768;x=np.interp(np.arange(int(len(x)*16000/r))*r/16000,np.arange(len(x)),x);p=f0(x,16000)
    s,i=m.transcribe(f,language=f[3:5]);t=' '.join(q.text.strip() for q in s)
    print(f[3:-4],round(len(x)/16000,1),'s f0',int(np.median(p)) if len(p) else 0,'semitone spread',round(12*np.std(np.log2(p)),1) if len(p) else 0,'|',t,flush=True)

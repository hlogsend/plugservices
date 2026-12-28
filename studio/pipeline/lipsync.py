# lip sync with MuseTalk 1.5 on CPU: mt.py clip wav offset_seconds out.avi [chin_margin]
import torch,sys,cv2,wave,json,math,time,os,numpy as np
from diffusers import UNet2DConditionModel,AutoencoderKL
from transformers import WhisperModel,WhisperFeatureExtractor
torch.set_num_threads(4);torch.set_grad_enabled(False);DT=torch.bfloat16
M='/tmp/mt/' if os.path.exists('/tmp/mt/ok') else 'mt/'
u=UNet2DConditionModel(**json.load(open(M+'unet.json'))).eval();u.load_state_dict(torch.load(M+'unet.pth',map_location='cpu',mmap=True));u=u.to(DT)
v=AutoencoderKL.from_pretrained(M+'vae').eval();sf=v.config.scaling_factor
wm=WhisperModel.from_pretrained(M+'whisper').eval();fe=WhisperFeatureExtractor.from_pretrained(M+'whisper')
pe=torch.zeros(1,50,384);p=torch.arange(50.)[:,None];d=torch.exp(torch.arange(0,384,2).float()*(-math.log(1e4)/384));pe[0,:,0::2]=torch.sin(p*d);pe[0,:,1::2]=torch.cos(p*d)
OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
def job(clip,wav,off,out,minf=0,mg=8):
    c=cv2.VideoCapture(f'w/{clip}.avi');F=[]
    while 1:
        o,f=c.read()
        if not o:break
        F.append(f)
    L=np.load(f'w/{clip}.npy');k=np.array([1,2,3,2,1.])/9;n=len(F)
    S=np.stack([np.convolve(np.pad(L[:,i,j],2,'edge'),k,'valid') for i in range(L.shape[1]) for j in(0,1)],1).reshape(n,-1,2)
    w=wave.open(wav);x=np.frombuffer(w.readframes(1<<30),'<i2')/32768;r0=w.getframerate();N=int(len(x)*16000/r0);x=np.interp(np.arange(N)*r0/16000,np.arange(len(x)),x)
    z=np.zeros(int(n/24*16000)+1600);i=int(off*16000);z[i:i+N]=x[:len(z)-i]
    A=torch.stack(wm.encoder(fe(z.astype(np.float32),sampling_rate=16000,return_tensors='pt').input_features,output_hidden_states=True).hidden_states,2)[:,:int(len(z)/320)]
    A=torch.cat([torch.zeros_like(A[:,:6]),A,torch.zeros_like(A[:,:18])],1)
    o=cv2.VideoWriter(out+'.tmp.avi',cv2.VideoWriter_fourcc(*'MJPG'),24,(F[0].shape[1],F[0].shape[0]));o.set(cv2.VIDEOWRITER_PROP_QUALITY,98);t0=time.time()
    a0,a1=max(minf,int(off*24)-2),int((off+N/16000)*24)+3
    for q,f in enumerate(F):
        if not a0<=q<=a1: o.write(f);continue
        l=S[q];mid=l[5,1]*.5+l[195,1]*.5;y2=l[152,1]+mg;y1=mid-(l[152,1]-mid);x1,x2=l[:,0].min(),l[:,0].max();x1,y1,x2,y2=[int(round(t)) for t in(max(0,x1),max(0,y1),min(f.shape[1],x2),min(f.shape[0],y2))]
        cr=cv2.resize(f[y1:y2,x1:x2],(256,256),interpolation=4);t=torch.from_numpy(cr[:,:,::-1].copy()).float().permute(2,0,1)[None]/127.5-1;m=t.clone();m[:,:,128:]=-1
        # masked half is black (0 before normalisation)
        e=v.encode(torch.cat([m,t])).latent_dist.mode()*sf;lat=torch.cat([e[:1],e[1:]],1)
        b=int(q*50/24);au=A[:,b+2:b+12].permute(0,1,2,3).reshape(1,50,384)
        y=u(lat.to(DT),torch.tensor([0]),encoder_hidden_states=(au+pe).to(DT)).sample.float()
        im=((v.decode(y/sf).sample[0]/2+.5).clamp(0,1)*255).permute(1,2,0).numpy()[:,:,::-1]
        im=cv2.resize(im,(x2-x1,y2-y1),interpolation=4)
        K=np.zeros(f.shape[:2],np.float32);cv2.fillPoly(K,[l[OVAL].astype(np.int32)],1);H=y2-y1;K[:y1+int(H*.50)]=0;s=max(3,H*.035);K=cv2.erode(K,np.ones((int(s),int(s))));K=cv2.GaussianBlur(K,(0,0),s)[y1:y2,x1:x2,None]
        f=f.copy();f[y1:y2,x1:x2]=np.uint8(np.clip(f[y1:y2,x1:x2]*(1-K)+im*K,0,255));o.write(f)
        if q%10==0: print(out,q,round(time.time()-t0),flush=True)
    o.release();os.rename(out+'.tmp.avi',out);print('LIPS',out,round(time.time()-t0),flush=True)
if __name__=='__main__':
    for j in sys.argv[1:]:
        c,w,off,out,mf=j.split(',')
        if not os.path.exists(out): job(c,w,float(off),out,int(mf))

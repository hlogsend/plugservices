# makes a lip-synced clip match the filmed skin: same colour, same skin texture, softer in/out. tone.py k lang  (reads a/k_l.avi + w/k.avi, writes a/k_l.fix.avi)
import cv2,sys,numpy as np,os,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
LIP=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185];INN=[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191]
OV=[356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,195]
def rd(p):
    c=cv2.VideoCapture(p);F=[]
    while 1:
        o,f=c.read()
        if not o:return F
        F.append(f)
poly=lambda s,p,b:cv2.GaussianBlur(cv2.fillPoly(np.zeros(s,np.float32),[p.astype(np.int32)],1),(0,0),b)
for j in sys.argv[1:]:
    k,l=j.split('_');A=rd(f'w/{k}.avi');B=rd(f'a/{j}.avi');L=np.load(f'w/{k}.npy');D=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path='mt/face.task'),num_faces=1,min_face_detection_confidence=.3))
    h,w=A[0].shape[:2];mk=lambda i:cv2.fillPoly(np.zeros((h,w),np.uint8),[L[i][OV].astype(np.int32)],1)>0;ch=[i for i in range(len(A)) if np.abs(A[i].astype(int)-B[i])[mk(i)].mean()>3];a0,a1=ch[0],ch[-1];o=cv2.VideoWriter(f'a/{j}.fix.avi',cv2.VideoWriter_fourcc(*'MJPG'),24,(w,h));o.set(1,98);cs=0
    for i,(a,b) in enumerate(zip(A,B)):
        if a0<=i<=a1:
            r=D.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(b,4))).face_landmarks
            q=np.array([[p.x*w,p.y*h] for p in r[0]]) if r else L[i]
            hull=lambda t:cv2.convexHull(t.astype(np.float32))[:,0];ma=cv2.dilate(cv2.fillPoly(np.zeros((h,w),np.uint8),[hull(np.vstack([q[LIP],L[i][LIP]])).astype(np.int32)],1),np.ones((13,13)))
            f=poly((h,w),L[i][OV],3);sk=f*(1-cv2.GaussianBlur(ma.astype(np.float32),(0,0),4))
            la,lb=[cv2.cvtColor(x.astype(np.float32)/255,cv2.COLOR_BGR2LAB) for x in(a,b)];m=sk>.6;d=np.median(la[m]-lb[m],0) if m.sum()>50 else 0
            ob=cv2.GaussianBlur(la-lb,(0,0),9);  # slow light and colour difference on the skin
            lb=lb+(d*f[...,None]*(1-sk[...,None])+ob*sk[...,None])
            la_l=cv2.GaussianBlur(la[...,0],(0,0),2.2);lb_l=cv2.GaussianBlur(lb[...,0],(0,0),2.2);lb[...,0]+=((la[...,0]-la_l)-(lb[...,0]-lb_l))*sk
            # lip colour from the filmed lips
            la_m=cv2.fillPoly(np.zeros((h,w),np.uint8),[L[0][LIP].astype(np.int32)],1)>0;l0=cv2.cvtColor(A[0].astype(np.float32)/255,cv2.COLOR_BGR2LAB);t=np.median(l0[la_m],0);lp=np.clip(poly((h,w),q[LIP],1.2)-poly((h,w),q[INN],1),0,1);n=lp>.6
            if n.sum()>30 and k!='i1':
                e=t-np.median(lb[n],0);e[0]=np.clip(e[0],-8,8);cs=e if i==a0 else .7*cs+.3*e;lb+=cs*.75*lp[...,None]
            y=np.clip(cv2.cvtColor(lb.astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255)
            g=min(1,(i-a0+1)/4,(a1-i+1)/4);b=np.uint8(y*g+a*(1-g))
        o.write(b)
    o.release();print(j,a0,a1)

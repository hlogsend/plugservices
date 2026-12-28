# face landmarks for every frame: lm.py clip...  -> w/<k>.npy
import cv2,sys,numpy as np,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
for k in sys.argv[1:]:
    D=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path='mt/face.task'),num_faces=1,min_face_detection_confidence=.3))
    c=cv2.VideoCapture(f'w/{k}.avi');R=[]
    while 1:
        o,f=c.read()
        if not o:break
        h,w=f.shape[:2];r=D.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,4))).face_landmarks
        R.append(np.array([[p.x*w,p.y*h] for p in r[0]]) if r else (R[-1] if R else None))
    n=[i for i,x in enumerate(R) if x is not None];R=[R[n[0]] if x is None else x for x in R];np.save(f'w/{k}.npy',np.array(R));print('lm',k,len(R),'found from',n[0])

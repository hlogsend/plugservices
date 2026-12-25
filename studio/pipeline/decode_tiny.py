import torch,sys,time,cv2,numpy as np
from taehv import TAEHV
torch.set_num_threads(4);torch.set_grad_enabled(False);import json
m=TAEHV('taew2_2.pth').eval()
for k in sys.argv[1:]:
    import os
    if os.path.exists(f'w/{k}.avi') or not os.path.exists(f'w/{k}.out'): continue
    t=time.time();z=torch.load(f'w/{k}.out').float()
    x=m.decode_video(z.permute(0,2,1,3,4),parallel=False,show_progress_bar=False)[0].clamp(0,1);x=(x*255).round().byte().permute(0,2,3,1).numpy()
    h,w=x.shape[1:3];o=cv2.VideoWriter(f'w/{k}.avi',cv2.VideoWriter_fourcc(*'MJPG'),24,(w,h));o.set(cv2.VIDEOWRITER_PROP_QUALITY,98)
    for f in x:o.write(f[:,:,::-1].copy())
    o.release();print('tiny',k,x.shape,round(time.time()-t,1),flush=True)

import json, subprocess, sys, numpy as np, cv2
S='/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad'
d=sys.argv[1]; times=[float(x) for x in sys.argv[2].split(',')]
meta=json.load(open(d+'/meta.json')); BR=meta['times']['broll']
TM='zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=bgr24'
out=[]
for k,t in enumerate(times):
    fr=np.zeros((1920,1080,3),np.uint8)
    b=next((b for b in BR if b[0]<=t<b[1]),None)
    if b:
        st=b[3]+(t-b[0])*b[4]
        raw=subprocess.run(['ffmpeg','-v','error','-ss',f'{st:.3f}','-i',f'{S}/v8/work/{b[2]}.mov','-frames:v','1','-vf',TM,'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
        fr=np.frombuffer(raw,np.uint8).reshape(1920,1080,3).copy()
    o=cv2.imread(f'{d}/t_{k:03d}.png',cv2.IMREAD_UNCHANGED)
    if o.shape[2]==3: o=cv2.cvtColor(o,cv2.COLOR_BGR2BGRA)
    a=o[:,:,3:4]/255.0; fr=(o[:,:,:3]*a+fr*(1-a)).astype(np.uint8)
    cv2.putText(fr,f'{t:.2f}',(20,1890),0,2,(0,0,255),4); out.append(cv2.resize(fr,(324,576),interpolation=cv2.INTER_AREA))
while len(out)%5: out.append(np.zeros_like(out[0]))
cv2.imwrite(sys.argv[3],np.vstack([np.hstack(out[i:i+5]) for i in range(0,len(out),5)]),[cv2.IMWRITE_JPEG_QUALITY,85])

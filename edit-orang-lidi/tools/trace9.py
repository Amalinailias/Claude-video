"""Orang Lidi route (GPX picture on OSM) -> body-part polylines + clean dark base map."""
import json, cv2, numpy as np
from skimage.graph import route_through_array
S='/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad'
im=cv2.imread(S+'/v9/ref/gpx_osm.jpg'); H,W=im.shape[:2]
keep=np.load(S+'/v9/map/route_mask.npy').astype(np.uint8)
m=keep.copy()
for a,b in [((563,482),(592,497)),((731,666),(781,698)),((883,765),(916,785)),((363,782),(402,780)),((573,835),(602,888)),
            ((649,968),(670,992)),((420,1078),(423,1114)),((791,1125),(830,1124))]:
    cv2.line(m,a,b,1,9)                                   # bridge the gaps under arrows / markers
cost=np.where(m>0,1.0,1e6)
def path(*pts):
    out=[]
    for a,b in zip(pts[:-1],pts[1:]):
        idx,_=route_through_array(cost,(a[1],a[0]),(b[1],b[0]),fully_connected=True,geometric=True)
        seg=[(int(x),int(y)) for y,x in idx]; out+= seg if not out else seg[1:]
    return out
def smooth(p,k=7,step=6):
    p=np.array(p,float)
    if len(p)>k: 
        q=p.copy()
        for i in range(len(p)): q[i]=p[max(0,i-k):i+k+1].mean(0)
        q[0],q[-1]=p[0],p[-1]; p=q
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(2,int(d[-1]/step))
    t=np.linspace(0,d[-1],n); return [[round(float(np.interp(v,d,p[:,0])),1),round(float(np.interp(v,d,p[:,1])),1)] for v in t], float(d[-1])
NECK=(552,745); HIP=(712,1075)
parts={
 'kakiKanan': path((993,1142),(830,1124),HIP),            # start: right leg foot -> hip
 'badan':     path(HIP,(602,888),(573,835),NECK),          # body up to the neck
 'tanganKanan': path(NECK,(731,666),(977,832)),           # right arm along Persiaran Kampus
 'kepala':    path(NECK,(560,690),(695,595),(510,445),(330,447),(215,600),(380,781),NECK),   # head loop round the stadium
 'tanganKiri': path(NECK,(367,842),(420,1078),(431,1143)), # left arm: roundabout, down Persiaran Ijazah
 'kakiKiri':  path(HIP,(758,1355)),                        # finish: left leg foot
}
out={}
for k,p in parts.items():
    pts,L=smooth(p); out[k]=dict(pts=pts,len=round(L,1)); print(k,len(pts),round(L))
# clean base: remove route, arrows, markers, map UI; keep OSM attribution area
hole=cv2.dilate(m,np.ones((11,11),np.uint8))
gray_arrow=((np.abs(im.astype(int)-[90,90,90]).sum(-1)<60)).astype(np.uint8)
hole|=cv2.dilate(gray_arrow,np.ones((5,5),np.uint8))&cv2.dilate(m,np.ones((61,61),np.uint8))
for (x,y,r) in [(755,682,30),(590,860,30),(513,712,12),(928,310,14)]: cv2.circle(hole,(x,y),r,1,-1)
B_,G_,R_=[im[...,i].astype(int) for i in range(3)]
pin=((R_>200)&(G_>90)&(G_<180)&(B_<110)).astype(np.uint8)                 # the orange 'B' pin only (keeps the stadium label)
pin=cv2.morphologyEx(pin,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
pin=cv2.dilate(pin,np.ones((7,7),np.uint8))
hole|=pin
base=cv2.inpaint(im,hole*255,6,cv2.INPAINT_TELEA)
for (x0,y0,x1,y1) in [(850,40,955,140),(990,40,1145,140),(60,1565,180,1680),(245,1565,360,1680),(1025,1565,1145,1680)]:
    base[y0:y1,x0:x1]=cv2.inpaint(base[y0-4:y1+4,x0-4:x1+4],np.pad(np.ones((y1-y0,x1-x0),np.uint8)*255,4),5,cv2.INPAINT_TELEA)[4:-4,4:-4]
crop=base[150:1540, 0:1206]                                # map area without the top/bottom UI
cv2.imwrite(S+'/v9/map/osm_clean.png',crop)
for k in out: out[k]['pts']=[[x,y-150] for x,y in out[k]['pts']]
json.dump(dict(w=crop.shape[1],h=crop.shape[0],parts=out,neck=[NECK[0],NECK[1]-150],hip=[HIP[0],HIP[1]-150],
               start=[993,1142-150],finish=[758,1355-150]),open(S+'/v9/map/orang_lidi.json','w'))
vis=crop.copy()
cols={'kakiKanan':(0,0,255),'badan':(0,140,255),'tanganKanan':(0,200,0),'kepala':(255,0,200),'tanganKiri':(255,120,0),'kakiKiri':(0,220,220)}
for k,v in out.items():
    p=np.array(v['pts'],np.int32); cv2.polylines(vis,[p],False,cols[k],7,cv2.LINE_AA)
cv2.imwrite(S+'/v9/map/parts_check.jpg',cv2.resize(vis,(603,695)))

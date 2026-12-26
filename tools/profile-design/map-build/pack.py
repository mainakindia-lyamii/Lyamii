import numpy as np, shapefile, math, json
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S='/tmp/claude-0/s/121828525063/scratchpad/geo/'
LON0,LON1,LAT0,LAT1=67.0,98.4,6.0,37.6
z=np.load(S+'relief.npz');h=z['h'];m=z['m'];H,W=h.shape
X=lambda a:(a-LON0)/(LON1-LON0)*W
Y=lambda b:(LAT1-b)/(LAT1-LAT0)*H
ind=m>.5
# 1 height (companded), 2 signed distance to the border, 3/4 slopes, 5 occlusion, 6 lights, 7 rivers, 8 surroundings
hc=np.power(np.clip(h,0,None)/6500,.62); hc=np.clip(hc,0,1.1)/1.1
sd=nd.distance_transform_edt(ind)-nd.distance_transform_edt(~ind); sdf=np.clip(128+sd*127/24,0,255)
hs=nd.gaussian_filter(hc,1.0); gy,gx=np.gradient(hs); G=150
nx=128+127*np.tanh(-gx*G*1.0); ny=128+127*np.tanh(gy*G*1.0)
occ=np.zeros_like(hc)
for s,w in((6,.5),(18,.3),(50,.2)): occ+=w*np.tanh((hc-nd.gaussian_filter(hc,s))*14)
ao=np.clip(128+127*occ,0,255)
li=np.zeros((H,W),np.float32)
r=shapefile.Reader(S+'ne_10m_populated_places/ne_10m_populated_places.shp',encoding='utf-8');n=0
for s in r.iterRecords():
    a,b,p=s['LONGITUDE'],s['LATITUDE'],s['POP_MAX']
    if LON0<a<LON1 and LAT0<b<LAT1:
        i,j=int(Y(b)),int(X(a))
        if 0<=i<H and 0<=j<W and ind[i,j]: li[i,j]+=(max(p,2e4)/1e6)**.55;n+=1
rng=np.random.default_rng(4)
lum=nd.gaussian_filter(li,2.2)*30+nd.gaussian_filter(li,9)*110+nd.gaussian_filter(li,34)*260
grain=nd.gaussian_filter(rng.random((H,W)).astype(np.float32),.8);grain=np.clip((grain-.5)*7+.35,0,1)**2
lights=np.clip(nd.gaussian_filter(li,2.2)*46+lum*grain*1.5,0,1.0)*255*m
print('cities',n)
im=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(im)
r=shapefile.Reader(S+'rv/ne_10m_rivers_lake_centerlines.shp',encoding='utf-8');k=0
for s in r.iterShapeRecords():
    try: bb=s.shape.bbox
    except Exception: continue
    if bb[2]<LON0 or bb[0]>LON1 or bb[3]<LAT0 or bb[1]>LAT1: continue
    sr=s.record['scalerank'];
    if sr>7: continue
    w=max(2,round(7-sr*.6));P=s.shape.points;pa=list(s.shape.parts)+[len(P)]
    for q in range(len(pa)-1): d.line([(X(a)*2,Y(b)*2) for a,b in P[pa[q]:pa[q+1]]],fill=255 if sr<5 else 180,width=w,joint='curve')
    k+=1
riv=np.asarray(im.resize((W,H),Image.BOX)).astype(np.float32);print('rivers',k)
sea=h<=0; depth=np.clip(-h,0,4500)/4500
land=(~ind)&(h>0); hsd=nd.gaussian_filter(h/6500,3);g2,g1=np.gradient(hsd)
sur=np.where(sea,(1-depth**.5)*110,150+np.clip((-g1+g2)*2600,-60,60)); sur=np.where(sea,nd.gaussian_filter(sur,7),nd.gaussian_filter(sur,1.2))
f=np.clip(1+sd/22,0,1);f=f*f*(3-2*f)   # nothing outside India needs detail: it has its own pane
P=[hc*255*np.clip(1+sd/40,0,1),sdf,128+(nx-128)*f,128+(ny-128)*f,128+(ao-128)*f,lights,riv*(sd>-3),sur]
def out(w,q):
    hh=round(w*H/W);A=Image.new('L',(w*4,hh*2))
    for i,p in enumerate(P):
        A.paste(Image.fromarray(np.clip(p,0,255).astype(np.uint8)).resize((w,hh),Image.LANCZOS),((i%4)*w,(i//4)*hh))
    A.convert('RGB').save(f'{S}india-relief-{w}.webp','WEBP',quality=q,method=6)
    import os;print(w,hh,os.path.getsize(f'{S}india-relief-{w}.webp')//1024,'KB');return A
A=out(1024,72);out(640,66);A.resize((2048,1115)).save(S+'atlas.png')
# outline rings for the cut edge, simplified
r=shapefile.Reader(S+'ne/ne_10m_admin_0_countries_ind.shp',encoding='utf-8');s=[s for s in r.iterShapeRecords() if s.record['ADM0_A3']=='IND'][0].shape
def dp(p,e):
    keep=np.zeros(len(p),bool);keep[[0,-1]]=1;st=[(0,len(p)-1)];p=np.array(p)
    while st:
        a,b=st.pop()
        if b-a<2: continue
        v=p[b]-p[a];q=p[a+1:b]-p[a];L=np.hypot(*v);D=np.abs(v[0]*q[:,1]-v[1]*q[:,0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1]);i=D.argmax()
        if D[i]>e: keep[a+1+i]=1;st+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
pa=list(s.parts)+[len(s.points)];R=[]
for i in range(len(pa)-1):
    q=s.points[pa[i]:pa[i+1]];a=abs(sum(q[j][0]*q[j+1][1]-q[j+1][0]*q[j][1] for j in range(len(q)-1)))/2
    if a>.006: R.append([[round(x,2),round(y,2)] for x,y in dp(q,.018 if a>5 else .008)])
print(len(R),'rings',sum(map(len,R)),'pts');open(S+'outline.json','w').write(json.dumps(R,separators=(',',':')))

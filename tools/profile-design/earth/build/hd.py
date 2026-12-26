import json,math,os,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
Image.MAX_IMAGE_PIXELS=None
W=json.load(open('out/world.json'));NE=np.memmap('ne1.raw',dtype='u1',mode='r',shape=(10800,21600,3)) if os.path.exists('ne1.raw') else None
if NE is None:
    im=Image.open('ne1/NE1_HR_LC_SR_W_DR.tif');a=np.memmap('ne1.raw',dtype='u1',mode='w+',shape=(10800,21600,3))
    for y in range(0,10800,1200): a[y:y+1200]=np.asarray(im.crop((0,y,21600,y+1200)))
    NE=a
bm=np.asarray(Image.open('npm/three-globe-2.45.7/package/example/img/earth-blue-marble.jpg').convert('RGB'))
def crop(A,lon0,lon1,lat0,lat1):
    H,Wd=A.shape[:2];y0,y1=int((90-lat1)/180*H),int(math.ceil((90-lat0)/180*H));x0,x1=int((lon0+180)/360*Wd),int(math.ceil((lon1+180)/360*Wd))
    return Image.fromarray(np.asarray(A[max(y0,0):min(y1,H)][:,np.arange(x0,x1)%Wd]))
def one(c):
    la,lo,e=c['v']
    if e>42: return 0
    r=max(e*1.15,5.5);cl=max(math.cos(math.radians(la)),.25);lat0,lat1=max(la-r,-89),min(la+r,89);lon0,lon1=lo-r/cl,lo+r/cl
    n=min(900,int((lat1-lat0)*60));N=(n,n);hi=crop(NE,lon0,lon1,lat0,lat1).resize(N,Image.LANCZOS);b=crop(bm,lon0,lon1,lat0,lat1).resize(N,Image.BICUBIC)
    k=max(2,int(n/(2*r/ (180/2048))));lo_=hi.resize((max(4,n//k),)*2,Image.BOX).resize(N,Image.BICUBIC)
    h=np.asarray(hi).astype('f4');l=np.asarray(lo_).astype('f4');R=np.clip((h.mean(2)+12)/(l.mean(2)+12),.55,1.8)[...,None]**1.35
    mix=np.asarray(b).astype('f4')*R;o=np.clip(mix,0,255).astype('u1')
    Image.fromarray(o).save(f"out/d/{c['c']}.webp",quality=62,method=4);c['r']=[round(v,3) for v in(lon0,lon1,lat0,lat1)];return os.path.getsize(f"out/d/{c['c']}.webp")
with ThreadPoolExecutor(8) as ex: s=list(ex.map(one,W))
json.dump(W,open('out/world.json','w'),ensure_ascii=False,separators=(',',':'));print(sum(s)//1024,'KB total',max(s)//1024,'max')

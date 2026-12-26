import numpy as np,h5py
from PIL import Image
from scipy import ndimage as nd
P='npm/three-globe-2.45.7/package/example/img/'
bm=Image.open(P+'earth-blue-marble.jpg').convert('RGB')
for w,q in((4096,74),(2048,70)):
    bm.resize((w,w//2),Image.LANCZOS).save(f'out/day-{w}.webp',quality=q,method=6)
n=np.asarray(Image.open(P+'earth-night.jpg').convert('RGB')).astype(np.float32)
li=np.clip((n[...,0]-.55*n[...,2]-22)*2.1,0,255);li=np.maximum(li,nd.gaussian_filter(li,3)*1.2)
d=h5py.File('cloud.nc')['data'][0].astype(np.float32);d=np.nan_to_num(d);gap=d>=254;gap=nd.binary_dilation(nd.binary_opening(gap,iterations=12),iterations=40)
d[gap]=np.nan;lo=np.nan_to_num(d,nan=120)
base=nd.gaussian_filter(nd.percentile_filter(lo[::20,::20],22,size=(9,17),mode='wrap'),2);base=nd.zoom(base,(3000/base.shape[0],4999/base.shape[1]),order=1)
c=np.clip((lo-base-16)/74,0,1);c=c*c*(3-2*c);c*=1-nd.gaussian_filter(gap.astype(np.float32),25)
h=Image.fromarray((c*255).astype('u1'));full=np.zeros((1024,2048),np.float32)
lat=90-(np.arange(1024)+.5)/1024*180;lon=-180+(np.arange(2048)+.5)/2048*360
hf=h5py.File('cloud.nc');la=hf['lat'][:,0];lo_=hf['lon'][0];off=(180-0)%360
yy=np.interp(-lat,-la,np.arange(3000));xx=((lon-180)%360)/360*4999
A=np.asarray(h).astype(np.float32);A=nd.gaussian_filter(A,1.1)
g=nd.map_coordinates(A,np.meshgrid(yy,xx,indexing='ij'),order=1,mode='grid-wrap')
fade=np.clip((72-np.abs(lat))/9,0,1)[:,None];full=g*fade
el=np.asarray(Image.open(P+'earth-topology.png').convert('L')).astype(np.float32)
land=np.asarray(Image.open('land.png')).astype(np.float32)
L=np.asarray(Image.fromarray(np.clip(li,0,255).astype('u1')).resize((2048,1024),Image.LANCZOS)).astype(np.float32)
at=np.zeros((2048,4096));at[:1024,:2048]=full;at[:1024,2048:]=L;at[1024:,:2048]=el;at[1024:,2048:]=land
im=Image.fromarray(np.clip(at,0,255).astype('u1'))
im.convert('RGB').save('out/air-2048.webp',quality=68,method=6);im.resize((2048,1024),Image.LANCZOS).convert('RGB').save('out/air-1024.webp',quality=64,method=6);im.resize((1600,800)).save('air.png')
import os
for f in sorted(os.listdir('out')):
    if f.endswith('webp'): print(f,os.path.getsize('out/'+f)//1024,'KB')

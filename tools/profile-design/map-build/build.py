# India relief: heights (Mapzen/AWS terrain tiles) masked by the India point-of-view border (Natural Earth, public domain)
import numpy as np, shapefile, glob, os, math
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S='/tmp/claude-0/s/121828525063/scratchpad/geo/'
z=7;n=2**z
fs=[tuple(map(int,os.path.basename(f)[:-4].split('_'))) for f in glob.glob(S+'t/*.png')]
x0=min(a for a,b in fs);y0=min(b for a,b in fs);W=(max(a for a,b in fs)-x0+1)*256;H=(max(b for a,b in fs)-y0+1)*256
E=np.zeros((H,W),np.float32)
for a,b in fs:
    p=np.asarray(Image.open(f'{S}t/{a}_{b}.png').convert('RGB')).astype(np.float32)
    E[(b-y0)*256:(b-y0+1)*256,(a-x0)*256:(a-x0+1)*256]=p[...,0]*256+p[...,1]+p[...,2]/256-32768
# target: plain lon/lat grid with x scaled by cos(22.5) so shapes look right
LON0,LON1,LAT0,LAT1=67.0,98.4,6.0,37.6
K=math.cos(math.radians(22.5)); TW=1024; TH=round(TW*(LAT1-LAT0)/((LON1-LON0)*K)); print('tex',TW,TH)
SS=2
lon=LON0+(np.arange(TW*SS)+.5)/(TW*SS)*(LON1-LON0); lat=LAT1-(np.arange(TH*SS)+.5)/(TH*SS)*(LAT1-LAT0)
px=(lon+180)/360*n*256-x0*256; py=(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*n*256-y0*256
gy,gx=np.meshgrid(py,px,indexing='ij')
h=nd.map_coordinates(E,[gy,gx],order=1)
r=shapefile.Reader(S+'ne/ne_10m_admin_0_countries_ind.shp',encoding='utf-8')
rec=[s for s in r.iterShapeRecords() if s.record['ADM0_A3']=='IND'][0]
print(rec.record['ADMIN'],rec.shape.bbox)
pts=rec.shape.points;parts=list(rec.shape.parts)+[len(pts)]
AA=2;im=Image.new('L',(TW*SS*AA,TH*SS*AA),0);d=ImageDraw.Draw(im);rings=[]
for i in range(len(parts)-1):
    q=pts[parts[i]:parts[i+1]];rings.append(q)
    d.polygon([((a-LON0)/(LON1-LON0)*TW*SS*AA,(LAT1-b)/(LAT1-LAT0)*TH*SS*AA) for a,b in q],fill=255)
m=np.asarray(im.resize((TW*SS,TH*SS),Image.BOX)).astype(np.float32)/255
np.savez(S+'relief.npz',h=h.astype(np.float32),m=m)
print('max',h[m>.5].max(),'land frac',m.mean(),'rings',len(rings))
v=np.clip(np.maximum(h,0)/6500,0,1)**.55*255*(.25+.75*m)
Image.fromarray(v.astype(np.uint8)).resize((TW,TH)).save(S+'preview.png')

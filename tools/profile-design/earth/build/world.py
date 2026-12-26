import shapefile,json,math,re,os,io,cairosvg,numpy as np
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/121828525063/scratchpad/';F=S+'earth/npm/flag-icons-7.10.0/package/flags/4x3/'
r=shapefile.Reader(S+'geo/ne/ne_10m_admin_0_countries_ind.shp',encoding='utf-8')
caps={}
for s in shapefile.Reader(S+'geo/ne_10m_populated_places/ne_10m_populated_places.shp',encoding='utf-8').iterRecords():
    k=s['ADM0_A3'];rank=(0 if s['FEATURECLA']=='Admin-0 capital' else 1 if 'capital' in s['FEATURECLA'] and 'Admin-0' in s['FEATURECLA'] else 2,-s['POP_MAX'])
    if k not in caps or rank<caps[k][0]: caps[k]=(rank,s['NAMEASCII'] if any(ord(c)>0x24f for c in s['NAME']) else s['NAME'],s['LATITUDE'],s['LONGITUDE'],s['TIMEZONE'])
TZ=dict(CN='Asia/Shanghai',CA='America/Toronto',RU='Europe/Moscow',YE='Asia/Aden',SY='Asia/Damascus',SS='Africa/Juba',LY='Africa/Tripoli',JE='Europe/Jersey',VI='America/St_Thomas',GG='Europe/Guernsey',FO='Atlantic/Faroe',SX='America/Lower_Princes',MF='America/Marigot',VG='America/Tortola',CK='Pacific/Rarotonga',AI='America/Anguilla',NR='Pacific/Nauru',WF='Pacific/Wallis',BL='America/St_Barthelemy',PM='America/Miquelon',MS='America/Montserrat',SH='Atlantic/St_Helena',NF='Pacific/Norfolk')
FIX={'France':'FR','Norway':'NO','Kosovo':'XK','Taiwan':'TW','N. Cyprus':None,'Somaliland':None}
def srgb(c): c=np.array(c)/255.;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def lum(c): return float(srgb(c)@[.2126,.7152,.0722])
def cr(a,b): a,b=lum(a),lum(b);return (max(a,b)+.05)/(min(a,b)+.05)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]);M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
def lab(c): return M2@np.cbrt(M1@srgb(c))
I1,I2=np.linalg.inv(M1),np.linalg.inv(M2)
def rgb(o):
    L,a,b=o
    for k in np.linspace(1,0,21):
        x=I1@((I2@np.array([L,a*k,b*k]))**3)
        if x.min()>-.002 and x.max()<1.002: break
    x=np.clip(x,0,1);return tuple(int(round(v)) for v in np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055)*255)
hx=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in c)
def shift(c,bg,need,dirn):
    o=lab(c)
    for i in range(100):
        q=rgb(o)
        if cr(q,bg)>=need: return q
        o=o+np.array([dirn*.012,0,0]);o[0]=min(max(o[0],0),1)
    return q
PRI={'FR':'#002654','GB':'#012169','US':'#192f5d','NL':'#21468b','TH':'#2d2a4a'}
def theme(cc):
    im=Image.open(io.BytesIO(cairosvg.svg2png(url=F+cc.lower()+'.svg',output_width=160,output_height=120))).convert('RGBA');bg=Image.new('RGBA',im.size,'white');bg.alpha_composite(im);im=bg.convert('RGB')
    q=im.quantize(24,dither=0);p=q.getpalette();cs=[(n,tuple(p[i*3:i*3+3])) for n,i in q.getcolors()];cs.sort(reverse=True);G=[]
    for n,c in cs:
        l=lab(c)
        for g in G:
            if np.linalg.norm((l-g[2])*[.8,1.4,1.4])<.13: g[0]+=n;break
        else: G.append([n,c,l])
    T=160*120;G=[(g[0]/T,g[1],math.hypot(g[2][1],g[2][2]),g[2]) for g in G if g[0]/T>.035];G.sort(key=lambda g:-g[0])
    ch=[g for g in G if g[2]>.05] or G
    if cc in PRI:
        w=np.array([int(PRI[cc][i:i+2],16) for i in(1,3,5)]);main=min(G,key=lambda g:np.linalg.norm(np.array(g[1])-w))
    else: main=max(ch,key=lambda g:g[0]**.5*(g[2]+.03)*(.55 if g[3][0]>.82 else 1))
    rest=[g for g in G if g is not main]
    second=max([g for g in ch if g is not main] or [main],key=lambda g:g[0]**.5*g[2])
    A=np.asarray(im).astype(int);yy,xx=np.mgrid[0:120,0:160]
    def pos(c):
        m=np.abs(A-np.array(c)).sum(2)<70;return (xx[m].mean()/160+yy[m].mean()/120) if m.any() else 9
    raw=[main[1]]+[g[1] for g in rest][:2]
    while len(raw)<3: raw.append((255,255,255) if len(raw)==1 and main[3][0]<.8 else raw[0])
    order=sorted(dict.fromkeys(raw),key=pos)
    W=(255,255,255);acc=shift(main[1],(246,247,245),4.8,-1);dk=shift(main[1],(21,26,23),5.2,1)
    band=main[1];tx=W
    if cr(band,W)<4.6:
        if main[3][0]>.78: tx=(20,24,31)
        else: band=shift(band,W,4.7,-1)
    if cr(band,tx)<4.5: raise Exception(cc)
    deep=lab(main[1])*np.array([1,.62,.62]);deep[0]=.17
    return dict(f=[hx(c) for c in raw],o=[hx(c) for c in order],s=hx(second[1]),a=hx(acc),k=hx(dk),b=hx(band),t=hx(tx),d=hx(rgb(deep)),q=[round(cr(acc,(246,247,245)),1),round(cr(dk,(21,26,23)),1),round(cr(band,tx),1)])
def area(p): return abs(sum(p[i][0]*p[i+1][1]-p[i+1][0]*p[i][1] for i in range(len(p)-1)))/2
def simp(p,e):
    keep=np.zeros(len(p),bool);keep[[0,-1]]=1;st=[(0,len(p)-1)];p=np.array(p)
    if np.allclose(p[0],p[-1]): m=int(np.argmax(((p-p[0])**2).sum(1)));keep[m]=1;st=[(0,m),(m,len(p)-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        v=p[b]-p[a];q=p[a+1:b]-p[a];L=np.hypot(*v);D=np.abs(v[0]*q[:,1]-v[1]*q[:,0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1]);i=D.argmax()
        if D[i]>e: keep[a+1+i]=1;st+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
IDW,IDH=2048,1024;idm=Image.new('L',(IDW,IDH),0);dr=ImageDraw.Draw(idm);lm=Image.new('L',(IDW*2,IDH*2),0);ld=ImageDraw.Draw(lm)
out=[];skip=[];recs=sorted(r.iterShapeRecords(),key=lambda s:-s.record['POP_EST'])
polys=[]
for s in recs:
    R=s.record;n=R['NAME_EN'] or R['NAME'];pts=s.shape.points;pa=list(s.shape.parts)+[len(pts)];rings=[pts[pa[i]:pa[i+1]] for i in range(len(pa)-1)]
    for g in rings: ld.polygon([((x+180)/360*IDW*2,(90-y)/180*IDH*2) for x,y in g],fill=255)
    cc=FIX.get(R['NAME'],R['ISO_A2_EH'] if R['ISO_A2_EH']!='-99' else R['ISO_A2'])
    if not cc or cc=='-99' or not os.path.exists(F+cc.lower()+'.svg') or R['POP_EST']<500 or cc in('AQ','IO'): skip.append(R['NAME']);continue
    if any(c['c']==cc for c in out): skip.append('dup '+R['NAME']);continue
    rings=[g for g in rings];A=[area(g) for g in rings];m=int(np.argmax(A));mx=[g[0] for g in rings[m]];my=[g[1] for g in rings[m]];c0=(min(mx)+max(mx))/2
    wrap=lambda x:(x-c0+540)%360-180+c0
    main=(min(mx),min(my),max(mx),max(my));keep=[]
    ext=max((main[2]-main[0])*math.cos(math.radians((main[1]+main[3])/2)),main[3]-main[1])
    pad=max(ext*1.0,4)
    for g,a in zip(rings,A):
        gx=[wrap(p[0]) for p in g];gy=[p[1] for p in g]
        if max(gx)>main[0]-pad and min(gx)<main[2]+pad and max(gy)>main[1]-pad and min(gy)<main[3]+pad and max(gx)-min(gx)<200: keep.append(([(x,y) for x,y in zip(gx,gy)],a))
    if cc=='US':
        for g,a in zip(rings,A):
            if a>.05 and not any(abs(a-k[1])<1e-9 for k in keep): keep.append(([(wrap(x) if x<100 else x-360,y) for x,y in g],a))
    big=max(k[1] for k in keep);keep=[k for k in keep if k[1]>max(big*2e-5,(ext/900)**2)][:120]
    bb=[min(min(p[0] for p in g) for g,a in keep),min(min(p[1] for p in g) for g,a in keep),max(max(p[0] for p in g) for g,a in keep),max(max(p[1] for p in g) for g,a in keep)]
    e=max(ext/900,.0012);dec=3 if ext>3 else 4
    R2=[[[round(float(x),dec),round(float(y),dec)] for x,y in simp(g,e)] for g,a in keep]
    idx=len(out)+1
    if idx>254: skip.append('over '+n);continue
    for g in rings: dr.polygon([((x+180)/360*IDW,(90-y)/180*IDH) for x,y in g],fill=idx,outline=idx)
    cp=caps.get(R['ADM0_A3']) or caps.get(R['SOV_A3']) or (None,n,(main[1]+main[3])/2,(main[0]+main[2])/2,'');
    json.dump({'b':[round(v,3) for v in bb],'m':[round(v,3) for v in main],'p':R2},open(f'out/c/{cc}.json','w'),separators=(',',':'))
    T=theme(cc);cy,cx=(main[1]+main[3])/2,(main[0]+main[2])/2
    out.append(dict(c=cc,n=n.replace('People\'s Republic of China','China'),v=[round(cy,2),round((cx+540)%360-180,2),round(ext,2)],h=[re.sub(r' +',' ',cp[1]),round(cp[2],3),round(cp[3],3),TZ.get(cc,cp[4])],**T))
json.dump(out,open('out/world.json','w'),ensure_ascii=False,separators=(',',':'))
idm.save('out/ids.png',optimize=True);lm.resize((IDW,IDH),Image.BOX).save('land.png')
q=np.array([c['q'] for c in out]);print(len(out),'countries; lowest contrast',q.min(0));print('skipped',skip)
print('no tz',[c['c'] for c in out if not c['h'][3]]);print(sum(os.path.getsize('out/c/'+f) for f in os.listdir('out/c'))//1024,'KB shapes',max((os.path.getsize('out/c/'+f)//1024,f) for f in os.listdir('out/c')),os.path.getsize('out/world.json')//1024,os.path.getsize('out/ids.png')//1024)
for c in out:
    if c['c'] in('DE','FR','JP','BR','US','GB','IN','SA','UA','NL','AU','KE','CH','CA','TW','CN'): print(c['c'],c['n'],c['f'],c['a'],c['b'],c['t'],c['v'],c['h'])

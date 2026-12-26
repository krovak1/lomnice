#!/usr/bin/env python3
"""Z otevřených dat ČÚZK (RÚIAN, ZABAGED, DMR 5G, DMP, Ortofoto) připraví data/ pro hru.
Použití: priprav.py SLOZKA_SE_STAZENYMI_DATY"""
import json,sys,os,numpy as np,cv2,tifffile,math
from shapely.geometry import Polygon,LineString,Point,MultiPoint,box
from shapely.ops import unary_union,linemerge
from shapely.affinity import rotate
from shapely import STRtree,contains_xy
from scipy.ndimage import distance_transform_edt,maximum_filter,gaussian_filter,map_coordinates
from scipy.spatial import Voronoi,Delaunay
D=sys.argv[1]+'/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/'
OX,OY=609700,1136050
def T(r):return [(p[0]+OX,-(p[1]+OY)) for p in r]
def polys(f):
    # ArcGIS prstence: vnější a díry
    rs=[Polygon(T(r)).buffer(0) for r in f['geometry']['rings'] if len(r)>3]
    rs.sort(key=lambda p:-p.area);out=[]
    for r in rs:
        for i,o in enumerate(out):
            if o.contains(r.representative_point()):out[i]=o.difference(r);break
        else:out.append(r)
    return [p for o in out for p in getattr(o,'geoms',[o]) if p.geom_type=='Polygon' and p.area>1]
def lines(f):return [LineString(T(p)) for p in f['geometry']['paths']]
R=json.load(open(D+'ruian.json'));Z=json.load(open(D+'zab.json'));PA=json.load(open(D+'parc.json'))
dtm=tifffile.imread(D+'dmr5g.tif').astype(np.float32)           # 1 m
XO,ZO,MW_,MH_=2400,1000,3400,2000;OF=np.array([XO,ZO])            # rozsah mapy v metrech
dsm=np.zeros((MH_*2,MW_*2),np.float32)                             # 0,5 m
for i in range(4): x,y=i%2,i//2; dsm[(1-y)*2000:(2-y)*2000,2800+x*2000:4800+x*2000]=tifffile.imread(D+f'dmp_{i}.tif')
for i in(0,1):
    for j in(0,1): dsm[(1-j)*2000:(2-j)*2000,i*1400:(i+1)*1400]=tifffile.imread(D+f'dmpw_{i}{j}.tif')
def bil(a,k,x,z):return map_coordinates(a,[(np.asarray(z)+ZO)*k-.5,(np.asarray(x)+XO)*k-.5],order=1,mode='nearest')
dt=lambda x,z:bil(dtm,1,x,z); ds=lambda x,z:bil(dsm,2,x,z)
orto=np.zeros((MH_*4,MW_*4,3),np.uint8)
for i in(0,1):
    for j in(0,1):
        orto[(1-j)*4000:(2-j)*4000,5600+i*4000:9600+i*4000]=cv2.imread(D+f'orto_{i}{j}.jpg');orto[(1-j)*4000:(2-j)*4000,i*2800:(i+1)*2800]=cv2.imread(D+f'ow_{i}{j}.jpg')
# zámecký park: snímek je z letního sucha, trávník má být zelený
PARKZ=np.array([(146,46),(158,44.5),(163,46.5),(172,56.5),(184,70.5),(190.5,84),(192,95),(180,104),(150,104),(128,92),(124,78),(133,68),(145,60)]);_x0,_z0=PARKZ.min(0).astype(int)-4;_x1,_z1=PARKZ.max(0).astype(int)+4
_q=orto[(_z0+ZO)*4:(_z1+ZO)*4,(_x0+XO)*4:(_x1+XO)*4];_m=np.zeros(_q.shape[:2],np.uint8);cv2.fillPoly(_m,[((PARKZ-[_x0,_z0])*4).astype(np.int32)],255);_m=cv2.GaussianBlur(_m,(0,0),3)[...,None]/255.;_l=_q.mean(2,keepdims=True);orto[(_z0+ZO)*4:(_z1+ZO)*4,(_x0+XO)*4:(_x1+XO)*4]=np.clip(_q*(1-_m)+np.concatenate([_l*.36,_l*.74,_l*.5],2)*_m,0,255).astype(np.uint8)
# ---------- komunikace, voda, mosty
SIL=[l for k in('79','80') for f in Z[k] for l in lines(f)]
ULI=[l for f in Z['84'] for l in lines(f)]
CES=[(l,f['attributes'].get('povrch_p')) for f in Z['83'] for l in lines(f)]
PES=[l for k in('82',) for f in Z[k] for l in lines(f)]
VOD=[(l,f['attributes'].get('jmeno')) for f in Z['93'] for l in lines(f) if f['attributes'].get('typtoku_k')!='002']
RYB=[p for f in Z['132'] for p in polys(f)]
S=1.02;MX,MY=3468,2040
def ras(gs,q=2):
    m=np.zeros((MY*q,MX*q),np.uint8)
    for g in gs:
        for p in getattr(g,'geoms',[g]):
            if p.is_empty:continue
            cv2.fillPoly(m,[np.round((np.array(q_.coords)+OF)*S*q*16).astype(np.int32) for q_ in [p.exterior,*p.interiors]],255,shift=4)
    return m
def sdf(gs,lim=4.):   # kladné uvnitř, metry -> 0..255
    a=ras(gs,4);d=cv2.distanceTransform(a,cv2.DIST_L2,5)-cv2.distanceTransform(255-a,cv2.DIST_L2,5)
    d=cv2.GaussianBlur(cv2.resize(d,(MX,MY),interpolation=cv2.INTER_AREA),(0,0),.6)/(S*4)
    return np.clip(d/lim*127+128,0,255).astype(np.uint8)
# ručně podle leteckého snímku: příjezd k zámku, škola
RUC=[(LineString([(92,35),(101,50),(112,66),(123,82),(133,100),(148,112),(170,118),(190,112),(199,98),(193,82),(180,62),(168,46),(160,38)]),1.9),
 (LineString([(107,10),(118,22),(124,24)]),1.7),
 (LineString([(-474,337),(-466,329),(-454,327.5),(-442,333),(-436,343),(-436,354),(-441,366),(-457,395),(-470,418),(-478,428),(-490,432),(-502,428),(-510,418),(-508,404)]),1.7),
 (LineString([(-481,308),(-488,335),(-500,360),(-512,388),(-517,405),(-512,415)]),2.4),
 (LineString([(-531,272),(-552,293),(-576,345),(-573,357),(-556,360),(-544,362),(-536,353),(-534,344)]),1.8)]
sil=unary_union([l.buffer(3.3) for l in SIL]+[l.buffer(2.35) for l in ULI]+[l.buffer(w) for l,w in RUC]+[Polygon([(143,18),(158,17),(163,30),(177,43),(171,50),(160,42),(144,41)]),Polygon([(-532,277),(-526,268),(-483,296),(-488,305)]),Polygon([(-507,402),(-484,413),(-472,419),(-480,427),(-492,430),(-503,426),(-510,416)])])
CHR=unary_union([LineString(c).buffer(w) for c,w in[([(-513,292),(-523,313),(-526.5,320.5)],1.4),([(-573,361),(-560,366),(-535,375),(-517,384),(-512,392)],1.),([(-556,366),(-553,372)],.8)]]+[Polygon([(-541,337),(-521,346),(-524,353),(-534,350),(-541,351)]),Polygon([(172,34),(179,43),(176,46),(168,38)])]+[Polygon([(-277.71+u*.8532-v*.5217,360.99+u*.5217+v*.8532) for u,v in q]) for q in([(.7,4.5),(3.6,4.5),(3.6,19.5),(.7,19.5)],[(-2.4,4.5),(-1,4.5),(-1,7.6),(.8,7.6),(.8,8.9),(-2.4,8.9)],[(-1.6,-4.5),(3.6,-4.5),(3.6,-10),(-1.6,-10)])])  # u domova
TRAVN=Polygon([(-481,352),(-473,338),(-464,331),(-452,330.5),(-441,336),(-438.5,346),(-442,357),(-447,367),(-459,361),(-476,400),(-484,412),(-507,401),(-500,388)])
KURT=unary_union([Polygon([(-466,342),(-443,353),(-450,363.5),(-473,352)]),Polygon([(-480,364),(-468,370),(-478,389),(-490,382.5)]),Polygon([(146,-27.5),(175,-25),(153,2),(136,-9)])])
PISEK=unary_union([Polygon([(-457,365),(-453,367),(-460,381),(-464,379)]),Polygon([(-449.5,369),(-446,371),(-455,384.5),(-459,382.5)]),Point(-466,392).buffer(4.6),Point(-477,411).buffer(4),Polygon([(-556,372),(-546,374),(-551,383),(-560,379)]),Point(-571,389).buffer(4)])
nam=unary_union([Polygon([(10,12),(19,3),(33,5),(47,0),(78,12),(103,2),(122,10),(98,30),(80,40),(59,30),(43,45),(27,48),(24,40),(29,27),(27,22),(10,20)]),   # parkoviště na náměstí
 LineString([(-37,24),(-24,42),(-4,67)]).buffer(3),LineString([(-39,24),(-33,50),(-28,68)]).buffer(2.6),Polygon([(-20,36),(-12,36),(-4,49),(-9,56)]),
 Polygon([(21,92),(30,112),(37,116),(55,115),(61,121),(66,135),(64,142),(55,151),(40,157),(36,155),(27,143),(21,130),(22,120),(20,108),(14,97)]).difference(Polygon([(48,127),(53,127),(56,136),(54,138),(51,135)])),       # autobusové nádraží
 Polygon([(-61,28),(-50,21),(-37,24),(-27,58),(-34,66),(-46,67)]),Polygon([(-300,180),(-284,178),(-277,206),(-290,212)])])
vil=unary_union([l.buffer(4.4) for l in SIL+ULI])
TUR=[(l,f['attributes']['turtrasa_p']) for f in Z['150'] for l in lines(f)]
PARK=box(-32,8,46,82)   # park na náměstí: pěšinky místo kolejí
CHR=unary_union([CHR]+[LineString(c).buffer(.95) for c in([(147.5,46.5),(150,53),(151,62),(145,69.5),(134,77)],[(151,62),(162,65.5),(174,71),(187,75)])]+[l.intersection(PARK).buffer(.8) for l,_ in CES])
cesty=unary_union([l.buffer(1.55) for l,_ in CES]+[l.buffer(.75) for l in PES]+[l.buffer(.75) for l,_ in TUR]).difference(PARK)
voda=unary_union([l.buffer(1.7 if j=='Besének' else .7) for l,j in VOD]).difference(unary_union(RYB))
MOS=[l for f in Z.get('73',[])+Z.get('78',[]) for l in lines(f)]
yy,xx=np.mgrid[0:MH_,0:MW_];gx=xx-XO+.5;gz=yy-ZO+.5
wm=cv2.resize(ras([voda]),(MW_,MH_),interpolation=cv2.INTER_AREA)/255.
dtm-=gaussian_filter(wm,.7)*.55
for l in MOS:
    c=np.array(l.coords);a,b=c[0],c[-1];d=b-a;L=np.hypot(*d)
    if L<2:continue
    u=d/L;a=a-u*5;b=b+u*5;L+=10
    ha,hb=float(dt([a[0]],[a[1]])[0]),float(dt([b[0]],[b[1]])[0]);t=((gx-a[0])*u[0]+(gz-a[1])*u[1]);q=np.abs((gx-a[0])*u[1]-(gz-a[1])*u[0])
    if L>45:continue
    k=(t>0)&(t<L)&(q<4.5);dtm[k]=np.maximum(dtm[k],(ha+(hb-ha)*t/L)[k])
def rovnej(l,w,sig,okr=3.):
    L=l.length
    if L<6:return
    n=int(L)+1;t=np.linspace(0,L,n);P=np.array([l.interpolate(v).coords[0] for v in t]);k=(P[:,0]>-XO+6)&(P[:,0]<994)&(np.abs(P[:,1])<994)
    if k.sum()<4:return
    h=dt(P[:,0],P[:,1]);hs=gaussian_filter(h,sig,mode='nearest');q=np.minimum(1,np.minimum(t,L-t)/8);hs=h*(1-q)+hs*q   # konce navazují na křižovatku
    x0,z0=np.floor(P.min(0)-w-okr-1).astype(int);x1,z1=np.ceil(P.max(0)+w+okr+1).astype(int);x0=max(x0,-XO);z0=max(z0,-ZO);x1=min(x1,MW_-XO);z1=min(z1,MH_-ZO)
    if x1-x0<2 or z1-z0<2:return
    from scipy.spatial import cKDTree
    X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(z0,z1)+.5);d,i=cKDTree(P).query(np.c_[X.ravel(),Y.ravel()],distance_upper_bound=w+okr);m=np.isfinite(d);ii=i[m];dd=d[m]
    r=(Y.ravel()[m]+ZO).astype(int);c=(X.ravel()[m]+XO).astype(int);a=np.clip((w+okr-dd)/okr,0,1);a=a*a*(3-2*a);dtm[r,c]=dtm[r,c]*(1-a)+hs[ii]*a
for l,_ in CES:rovnej(l,1.4,3,2)
for l,w in RUC[2:]:rovnej(l,w,5)
for l in ULI:rovnej(l,2.6,5)
for l,w in RUC[:2]:rovnej(l,w,6)
for l in SIL:rovnej(l,3.6,9)
# rybníky: hladina a dno
HLAD=[]
for p in RYB:
    x_,z_,x2,z2=p.bounds;q=p.buffer(-1.5) if p.buffer(-1.5).area>4 else p;X,Y=np.meshgrid(np.arange(x_,x2)+.5,np.arange(z_,z2)+.5);k=contains_xy(p,X,Y);x,z=X[k],Y[k];ok=(x>-XO+1)&(x<999)&(np.abs(z)<999);x,z=x[ok],z[ok]
    if len(x)<4:HLAD.append(0);continue
    hl=float(np.percentile(dt(x,z),30))+.45;hl=min(hl,float(np.percentile(dt(*np.array(p.buffer(1.5).exterior.coords)[:].T),25))-.12);HLAD.append(round(hl,2))
    dd=np.array([p.boundary.distance(Point(a)) for a in zip(x,z)]);r=(z+ZO).astype(int);c=(x+XO).astype(int);dtm[r,c]=np.minimum(dtm[r,c],hl-.1-np.minimum(2.2,dd*.42))
# ---------- budovy
UL={f['attributes']['kod']:f['attributes']['nazev'] for f in R['4']}
AD={}
for f in R['1']:AD.setdefault(f['attributes']['stavebniobjekt'],f['attributes'])
B=[]
for f in R['3']:
    if not f.get('geometry'):continue
    a=f['attributes']
    for p in polys(f)[:1]:B.append((p,str(a['cisladomovni'] or ''),a['zpusobvyuzitikod'] or 0,a['pocetpodlazi'],UL.get((AD.get(a['kod']) or {}).get('ulice'),''),a['typstavebnihoobjektukod']))
U=unary_union([b[0].buffer(.4) for b in B])
for k in('99','105','102'):
    for f in Z[k]:
        for p in polys(f):
            d=p.difference(U).buffer(-1.1,join_style=2).buffer(1.1,join_style=2)
            for g in getattr(d,'geoms',[d]):
                if g.geom_type=='Polygon' and g.area>14:B.append((g,'',99,None,'',9))
def reduk(p):
    q=p.simplify(.35);return q if q.is_valid and q.area>0 else p
def grid(p,st=.5):
    x0,z0,x1,z1=p.bounds;X,Y=np.meshgrid(np.arange(x0+.2,x1,st),np.arange(z0+.2,z1,st));k=contains_xy(p,X,Y);return X[k],Y[k]
def hlavni(p):
    e=np.array(p.exterior.coords);d=np.diff(e,axis=0);L=np.hypot(d[:,0],d[:,1]);A=np.degrees(np.arctan2(d[:,1],d[:,0]))%90
    best=max(A,key=lambda a:sum(l for l,q in zip(L,A) if min(abs(q-a),90-abs(q-a))<7));w=[(l,((q-best+45)%90)-45) for l,q in zip(L,A) if min(abs(q-best),90-abs(q-best))<7]
    return best+sum(l*q for l,q in w)/sum(l for l,q in w)
def obdelniky(p):
    a=hlavni(p);c=p.centroid;q=rotate(p,-a,origin=c);tq=q.buffer(.45,join_style=2);e=np.array(q.exterior.coords)
    def uq(v):
        o=[]
        for t in sorted(v):
            if not o or t-o[-1]>.7:o.append(t)
        return o
    X=uq(e[:,0]);Y=uq(e[:,1]);X=X[:14];Y=Y[:14];C=[]
    for i in range(len(X)):
        for j in range(i+1,len(X)):
            if X[j]-X[i]<2.2:continue
            for m in range(len(Y)):
                for n in range(m+1,len(Y)):
                    if Y[n]-Y[m]<2.2:continue
                    r=box(X[i],Y[m],X[j],Y[n])
                    if r.area<=q.area*1.08 and tq.contains(r):C.append(r)
    out=[];rest=q
    while C and len(out)<5:
        r=max(C,key=lambda r:r.intersection(rest).area+.02*r.area)
        if r.intersection(rest).area<max(5,.05*q.area):break
        out.append(r);rest=rest.difference(r)
    return a,c,out,1-rest.area/q.area
def stredni(p):   # valbová střecha přes střední osu
    pts=[]
    for ring in [p.exterior,*p.interiors]:
        n=max(8,int(ring.length/.9));L=set(np.linspace(0,ring.length,n,endpoint=False))|{ring.project(Point(c)) for c in ring.coords}
        pts+=[ring.interpolate(t).coords[0] for t in sorted(L)]
    P=np.unique(np.round(pts,2),axis=0);V=Voronoi(P).vertices;V=V[contains_xy(p,V[:,0],V[:,1])]
    bd=p.boundary;h=np.array([bd.distance(Point(v)) for v in V]);V=V[h>.4]
    if len(V):V=np.unique(np.round(V/.7)*.7,axis=0);V=V[contains_xy(p,V[:,0],V[:,1])]
    A=np.vstack([P,V]) if len(V) else P;t=Delaunay(A).simplices
    c=A[t].mean(1);t=t[contains_xy(p.buffer(.02),c[:,0],c[:,1])]
    return A,np.array([bd.distance(Point(v)) for v in A]),t
OUT=[];VCH=[];r0=np.random.RandomState(5)
geo=[b[0] for b in B];tree=STRtree(geo)
allroads=unary_union(SIL+ULI)
for i,(p,cp,uz,pod,ul,typ) in enumerate(B):
    p=reduk(p);x,z=grid(p.buffer(-.7) if p.buffer(-.7).area>4 else p)
    if len(x)<4:continue
    e=np.array(p.exterior.coords);g=dt(e[:,0],e[:,1]);zem=float(np.median(g));zmin=float(g.min());zmax=float(g.max());h=ds(x,z)
    hi=float(np.percentile(h,97))-zem;me=float(np.median(h))-zem
    a,c,ob,cov=obdelniky(p);o={'c':cp,'u':uz,'n':pod or 0,'s':ul,'p':[[round(v,2) for v in q] for q in list(p.exterior.coords)[:-1]],'g':[round(zmin,2),round(zem,2),round(zmax,2)]}
    if p.interiors:o['d']=[[[round(v,2) for v in q] for q in list(r.coords)[:-1]] for r in p.interiors if Polygon(r).area>3]
    px=orto[np.clip(((z+ZO)*4).astype(int),0,MH_*4-1),np.clip(((x+XO)*4).astype(int),0,MW_*4-1)][:,::-1]
    o['b']=[int(v) for v in np.percentile(px,55,axis=0)]
    male=p.area<45 or uz in(18,99) and p.area<70
    # sklon z povrchu: nejlepší hřeben ve dvou směrech
    if ob:
        m=ob[0];ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a));dx,dz=x-c.x,z-c.y;u=dx*ca+dz*sa;v=-dx*sa+dz*ca
        bx=m.bounds;ku=(u>bx[0]-c.x+.5)&(u<bx[2]-c.x-.5)&(v>bx[1]-c.y+.5)&(v<bx[3]-c.y-.5);cu,cv=(bx[0]+bx[2])/2-c.x,(bx[1]+bx[3])/2-c.y;w,d=bx[2]-bx[0],bx[3]-bx[1];best=None
        for sm,q,hw in((0,np.abs(v-cv),d/2),(1,np.abs(u-cu),w/2)):
            if ku.sum()<8:break
            A=np.c_[np.ones(ku.sum()),-q[ku]];s,*_=np.linalg.lstsq(A,h[ku]-zem,rcond=None);er=np.abs(A@s-(h[ku]-zem)).mean()+(.25 if hw>min(w,d)/2+.1 and max(w,d)/min(w,d)>1.25 else 0)
            if best is None or er<best[0]:best=(er,sm,float(s[0]),float(s[1]),hw)
        if best is None:best=(0,0 if w>=d else 1,hi,.5,min(w,d)/2)
        _,sm,top,sk,hw=best
    else:sm,top,sk,hw=0,hi,.4,4
    if cov<=.86 or p.interiors:   # členitý půdorys: sklon od okraje ke středu
        dd=np.array([p.boundary.distance(Point(q)) for q in zip(x,z)]);A=np.c_[np.ones(len(x)),dd]
        s_,*_=np.linalg.lstsq(A,h-zem,rcond=None);hw=float(dd.max());sk=float(s_[1]);top=float(s_[0])+sk*hw
    plocha=(sk<.16 or np.percentile(h,88)-np.percentile(h,22)<.45) and me>1.5
    if plocha:strecha='P';eave=max(2.3,me);sk=0
    else:
        sk=min(1.25,max(.32,sk*1.12));eave=top-sk*hw
        lo=2.2 if male else 2.7
        if pod and pod>1 and not male:lo=min(2.7*pod+.2,top-.32*hw) if top>5 else 2.7
        eave=max(lo,eave);
        if eave>lo+.01 or top-eave>1:sk=max(.3,min(1.25,(top-eave)/hw)) if top-eave>.6 else .42
        strecha='S'
    if uz in(12,13,99) and p.area>330 and (p.centroid.y<-780 or p.centroid.x<-1300):eave=min(eave,4.6);sk=min(sk,.42)
    o['v']=round(float(eave),2);o['k']=round(float(sk),3)
    if ob:
        o['a']=round(math.radians(a),4);o['m']=[round(c.x,2),round(c.y,2)]
        o['l']=[[round(v,2) for v in(b0[0]-c.x,b0[1]-c.y,b0[2]-c.x,b0[3]-c.y)] for b0 in(r.bounds for r in ob)]
    if strecha=='S' and cov>.86 and not p.interiors:
        L=[]
        for n_,r in enumerate(ob):
            b0=r.bounds;w,d=b0[2]-b0[0],b0[3]-b0[1]
            s2=sm if n_==0 else (0 if w>=d else 1)
            L.append([round(v,2) for v in ((b0[0]+b0[2])/2-c.x,(b0[1]+b0[3])/2-c.y,w/2,d/2)]+[s2])
        o['r']=L
    elif strecha=='S':
        A,hh,t=stredni(p);o['t']=[[round(float(q[0]),2),round(float(q[1]),2),round(float(k),2)] for q,k in zip(A,hh)];o['i']=t.flatten().tolist()
    o['f']=strecha
    # která stěna je k ulici a které jsou zakryté sousedem
    ne=[j for j in tree.query(p.buffer(1.6)) if geo[j] is not B[i][0]]
    sous=unary_union([geo[j] for j in ne]) if ne else None;kry=[]
    E=o['p']
    for j in range(len(E)):
        q,w=np.array(E[j]),np.array(E[(j+1)%len(E)]);mm=(q+w)/2
        kry.append(1 if sous is not None and sous.distance(Point(mm))<1.0 else 0)
    o['z']=kry;nej=None
    for j in range(len(E)):
        q,w=np.array(E[j]),np.array(E[(j+1)%len(E)]);L=float(np.hypot(*(w-q)))
        if kry[j] or L<2.2:continue
        mm=(q+w)/2;d_=allroads.distance(Point(mm))
        if nej is None or d_<nej[0]:nej=(d_,q,w,L)
    if nej:
        gar_=uz==18;f_=.5 if gar_ or p.area>330 else .3+.4*r0.rand();q,w,L=nej[1:];f_=min(max(f_,min(.5,1.1/L)),1-min(.5,1.1/L));b_=q+(w-q)*f_;o['q']=[round(float(b_[0]),2),round(float(b_[1]),2)];VCH.append((b_,nej[0],uz,p.area,i))
    OUT.append(o)
print('budov',len(OUT),'sedlo',sum('r' in o for o in OUT),'valba',sum('t' in o for o in OUT),'ploché',sum(o['f']=='P' for o in OUT))
json.dump(OUT,open(O+'budovy.json','w'),separators=(',',':'),ensure_ascii=False)
# ---------- masky
allb=unary_union([(Polygon(g.exterior) if g.interiors and g.area>1500 else g).buffer(.1) for g in geo])  # nádvoří zámku má vlastní dlažbu
def ulozm(n,ch):cv2.imwrite(O+n,cv2.merge(ch[::-1]),[cv2.IMWRITE_WEBP_QUALITY,101])
les=unary_union([p.buffer(0) for k in('142',) for f in Z[k] for p in polys(f)])
pole=unary_union([p for f in Z['138'] for p in polys(f)])
# zastávky u silnice: v obou směrech, na volném místě co nejblíž bodu z mapy
ZAST=[];ZPL=[]
for nz_,zx,zz in[('Družstevní',-293,-653),('Žleby',520,-711),('škola',-424,378),('Veselí',-1770,-120)]:
    kand=[(l.distance(Point(zx,zz)),i) for i,l in enumerate(SIL)];li=min(kand)[1];lin=SIL[li];wd=3.3
    if min(kand)[0]>70:print('zastávka daleko',nz_,min(kand));continue
    d0=lin.project(Point(zx,zz))
    for sm in(1,-1):
        for od in sorted(np.arange(-70,71,2),key=lambda v:abs(v-sm*9)):
            d=d0+od
            if d<20 or d>lin.length-20:continue
            a=lin.interpolate(d);b=lin.interpolate(d+1);n=math.hypot(b.x-a.x,b.y-a.y);ux,uz_=(b.x-a.x)/n*sm,(b.y-a.y)/n*sm;rx,rz=-uz_,ux   # vpravo ve směru jízdy
            cx,cz=a.x+rx*(wd+1.75),a.y+rz*(wd+1.75);pad=Polygon([(cx+ux*u-rx*-v,cz+uz_*u-rz*-v) for u,v in((-4,-1.8),(4,-1.8),(4,1.4),(-4,1.4))])
            if allb.buffer(.5).intersects(pad) or unary_union([m.buffer(2.5) for m in ULI if m.distance(a)>1.5]).intersects(pad) or any(pad.distance(q)<3 for q in ZPL):continue
            ZAST.append([nz_,round(cx,2),round(cz,2),round(math.atan2(uz_,ux),3),li,round(d,1),sm]);ZPL.append(pad);break
print('zastávky',[(z[0],round(z[1]),round(z[2])) for z in ZAST]);ZPU=unary_union(ZPL+[Polygon()])
# chodníky: pruh za obrubníkem tam, kde jsou u ulice domy
hl=unary_union([g for b,g in zip(B,geo) if b[2] in(6,7,10,11,14,15,19,20) and g.area>45]).buffer(13)
chod=unary_union([unary_union(SIL).buffer(5.1),unary_union(ULI).buffer(3.95)]).intersection(hl).difference(allb).buffer(-.4,join_style=2).buffer(.4,join_style=2)
# přístupy od vchodu k ulici: rovný pruh, který nekříží jiný dům
from shapely.ops import nearest_points
PL=[]
for b_,d_,uz,ar,i in VCH:
    if d_>30 or uz in(8,) or ar<22:continue
    a=nearest_points(allroads,Point(b_))[0];l=LineString([b_,(a.x,a.y)]);st=[j for j in tree.query(l) if j!=i and geo[j].intersection(l).length>.4]
    if st:continue
    PL.append(l.buffer(1.45 if uz in(18,99,12,13) else .8,cap_style=2))
# velké dvory: souvislá světlá plocha ze snímku, obrys narovnaný
q8=cv2.GaussianBlur(cv2.resize(orto,(MX,MY),interpolation=cv2.INTER_AREA),(0,0),1.2).astype(np.float32);mxx=q8.max(2);sat=(mxx-q8.min(2))/np.maximum(mxx,1);sed=((sat<.16)&(mxx>100)).astype(np.uint8)
ker=lambda n:cv2.getStructuringElement(cv2.MORPH_RECT,(n,n))
bz=cv2.resize(ras([unary_union([g for b,g in zip(B,geo) if g.area>330]).buffer(24)]),(MX,MY));bu=cv2.resize(ras([allb]),(MX,MY));sed[bz<128]=0;sed[(bu>127)&(bz>127)]=1
vol=(bu<128).astype(np.float32);hus=cv2.blur(sed.astype(np.float32)*vol,(11,11))/np.maximum(cv2.blur(vol,(11,11)),.02);sed=cv2.morphologyEx(sed,cv2.MORPH_CLOSE,ker(9));sed[(hus<.5)&(bu<128)]=0;sed=cv2.morphologyEx(sed,cv2.MORPH_OPEN,ker(9));DV=[]
for c in cv2.findContours(sed,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
    if cv2.contourArea(c)>500:DV.append(Polygon(c[:,0,:]/S-OF+.5).buffer(0).simplify(3.2).buffer(0))
DV=unary_union(DV).difference(allb.buffer(-.3)).difference(unary_union([box(-600,300,-425,440),box(-62,-45,75,72),box(-252,322,-224,352),box(118,26,206,112)]));dvory=unary_union([g for g in getattr(DV,'geoms',[DV]) if g.area>160])
okap=unary_union([g.buffer(.6,join_style=2) for b,g in zip(B,geo) if g.area>90 and b[2] not in(8,18)]).difference(allb)
chod=unary_union([chod,CHR,okap]+PL+ZPL).difference(allb);print('přístupy',len(PL),'dvory',round(dvory.area))
chod=unary_union([c for c in getattr(chod,'geoms',[chod]) if c.area>25])
sil=unary_union([sil,dvory])
ulozm('maska1.webp',[sdf([sil,nam]),sdf([chod]),sdf([cesty])])
ulozm('maska3.webp',[sdf([TRAVN]),sdf([KURT]),sdf([unary_union([PISEK]+RYB)])])
ulozm('maska2.webp',[sdf([allb]),sdf([voda.difference(unary_union([l.buffer(4) for l in MOS]) )]),sdf([les])])
# ---------- letecký snímek bez střech
TX,TY=6800,4000;o4=cv2.resize(orto,(TX,TY),interpolation=cv2.INTER_AREA);k=np.zeros((TY,TX),np.uint8)
for g in geo:cv2.fillPoly(k,[np.round((np.array(g.buffer(1.8).exterior.coords)+OF)*2).astype(np.int32)],255)
half=cv2.resize(o4,(TX//2,TY//2),interpolation=cv2.INTER_AREA);kh=cv2.resize(k,(TX//2,TY//2),interpolation=cv2.INTER_NEAREST)
fi=cv2.resize(cv2.inpaint(half,kh,4,cv2.INPAINT_TELEA),(TX,TY));kb=cv2.GaussianBlur(k,(0,0),1.5)[...,None].astype(np.float32)/255
o4=(o4*(1-kb)+fi*kb).astype(np.uint8)
cv2.imwrite(O+'orto.webp',o4,[cv2.IMWRITE_WEBP_QUALITY,78]);cv2.imwrite(O+'orto_m.webp',cv2.resize(o4,(TX//2,TY//2),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
cv2.imwrite(O+'daleko.webp',cv2.imread(D+'daleko.jpg'),[cv2.IMWRITE_WEBP_QUALITY,78])
# ---------- výšky
X,Y=np.meshgrid(np.arange(MW_//2+1)*2-XO,np.arange(MH_//2+1)*2-ZO)
_m=cv2.GaussianBlur(cv2.resize(ras([dvory]),(MW_,MH_)).astype(np.float32)/255,(0,0),2.5);dtm=dtm*(1-_m)+gaussian_filter(dtm,4)*_m   # rovné dvory a parkoviště
((dt(X,Y)-300)*100).clip(0,65535).astype('<u2').tofile(O+'vyska.bin')
dal=tifffile.imread(D+'daleko.tif').astype(np.float32);X,Y=np.meshgrid(np.arange(251)*40-5000,np.arange(251)*40-5000)
((map_coordinates(dal,[(Y+5000)/20-.5,(X+5000)/20-.5],order=1,mode='nearest')-200)*50).clip(0,65535).astype('<u2').tofile(O+'daleko.bin')
# ---------- stromy
n=dsm-cv2.resize(dtm,(MW_*2,MH_*2),interpolation=cv2.INTER_LINEAR);n=gaussian_filter(n,1.2)
o5=cv2.resize(orto,(MW_*2,MH_*2),interpolation=cv2.INTER_AREA).astype(np.int32);zel=(o5[...,1]>=o5[...,2]-4)&(o5.sum(2)<430)
bm=np.zeros((MH_*2,MW_*2),np.uint8)
for g in geo:cv2.fillPoly(bm,[np.round((np.array(g.buffer(1.6).exterior.coords)+OF)*2).astype(np.int32)],1)
ZAHR=Polygon([(-277.71+u*.8532-v*.5217,360.99+u*.5217+v*.8532) for u,v in[(-3.95,-26.6),(3.95,-26.6),(3.95,-4.3),(-3.95,-4.3)]])   # zahrada u domova je vymodelovaná ručně
HRSK=box(-249,326,-228,350)   # dětské hřiště Školní
volne=unary_union([ZAHR,HRSK,sil,nam.buffer(.6),ZPU.buffer(1),cesty.buffer(1.5),TRAVN,KURT,PISEK,CHR])
for g in getattr(volne,'geoms',[volne]):
    cv2.fillPoly(bm,[np.round((np.array(r.coords)+OF)*2).astype(np.int32) for r in [g.exterior,*g.interiors]],1)
cn=np.zeros((MH_*2,MW_*2),np.uint8)
for f in Z['144']:
    if f['attributes'].get('druh_k') in('J','S'):
        for p in polys(f):cv2.fillPoly(cn,[np.round((np.array(p.exterior.coords)+OF)*2).astype(np.int32)],1 if f['attributes']['druh_k']=='J' else 2)
print('druhy',{f['attributes'].get('druh_p') for f in Z['144']})
mx=(n>2.6)&(n<42)&zel&(bm==0)&(n>=maximum_filter(n,size=5));q=np.argwhere(mx);q=q[np.argsort(-n[mx])]
occ=np.zeros((MH_*2,MW_*2),bool);TR=[]
lm=cv2.resize(ras([les]),(MW_*2,MH_*2))>127
SMRK=[(-24.5,52)]   # místo pro stříbrný smrk na náměstí (podle fotky)
for x,z,h,j in[(163,94,21,0),(122,75,17,1),(194,72,15,1),(187.5,60,6,1),(147,77,13,0),(171,81,12,0),(135,80,10,0),(158,74,9,0)]:TR.append((int((x+XO)*10),int((z+ZO)*10),h*10,j))   # zámecký park
for a,b in q:
    if occ[a,b]:continue
    h=n[a,b];r=int((2.6 if h>8 else 1.7)*2+(1.5 if lm[a,b] else 0));occ[max(0,a-r):a+r+1,max(0,b-r):b+r+1]=1
    X_,Z_=b/2-XO,a/2-ZO
    if min(math.hypot(X_-x,Z_-z) for x,z in SMRK)<5:continue
    d=cn[a,b];jeh=1 if (d==1 or d==2 and r0.rand()<.45) else 0
    TR.append((b*5,a*5,int(min(h,38)*10),jeh))
print('stromů',len(TR));np.array(TR,'<u2').tofile(O+'stromy.bin')
# okolní lesy za hranicí podrobné mapy
dj=cv2.imread(D+'daleko.jpg').astype(int);r=np.random.RandomState(9);T2=[]
for _ in range(84000):
    x_,z_=r.uniform(-3150,1750),r.uniform(-1750,1750)
    if -XO-3<x_<1003 and abs(z_)<1003:continue
    b=dj[int((z_+5000)*.2048),int((x_+5000)*.2048)]
    if b.sum()<215 and b[1]>=b[2]-3:T2.append((int((x_+3150)*10),int((z_+1750)*10),int(r.uniform(130,230)),int(r.rand()<.35)))
np.array(T2,'<u2').tofile(O+'stromy2.bin');print('okolních stromů',len(T2))
# ---------- ploty podle parcel
priv=[];
for f in PA:
    if f['attributes']['druhpozemkukod'] in(5,13) and f.get('geometry'):priv+=[p for p in polys(f)]
um=unary_union([p.buffer(.05) for p in priv]).buffer(-.05);bl=unary_union([g.buffer(.9) for g in geo]);near=allroads.buffer(16)
pred=um.boundary.intersection(near).difference(bl).difference(sil.buffer(.3)).difference(nam).difference(CHR.buffer(.7)).difference(unary_union([ZPU.buffer(.5),ZAHR.buffer(.12),HRSK])).difference(unary_union(PL).buffer(.3)).difference(cesty.buffer(.6)).difference(box(-560,310,-430,436))
pred=linemerge(pred) if pred.geom_type!='LineString' else pred
F=[]
for l in getattr(pred,'geoms',[pred]):
    if l.length<3:continue
    l=l.simplify(.3);L=l.length;g=2.2+r0.rand()*2
    cs=[l] if L<9 else [LineString([l.interpolate(t) for t in np.linspace(a,b,max(2,int((b-a)/2.5)))]) for a,b in((0,L*.4),(L*.4+g+1,L)) if b-a>1.5]
    F.append((int(r0.randint(0,5)),[[round(v,1) for v in c] for s in cs for c in [*s.coords,(9999,0)]]))
vnit=unary_union([p.boundary for p in priv]).difference(um.boundary.buffer(.4)).difference(bl).difference(sil.buffer(1)).difference(cesty.buffer(.6)).difference(box(-560,310,-430,436))
vnit=linemerge(vnit)
for l in getattr(vnit,'geoms',[vnit]):
    if l.length>5:F.append((9,[[round(v,1) for v in c] for c in l.simplify(.4).coords]))
print('plotů',len(F));json.dump(F,open(O+'ploty.json','w'),separators=(',',':'))
# ---------- mapa: ulice, zajímavá místa
NZ={}
for f in Z['84']:
    for l in lines(f):NZ.setdefault(f['attributes'].get('nazev') or '',[]).append([[round(v,1) for v in c] for c in l.simplify(.5).coords])
zak=unary_union([sil,nam,voda,ZPU.buffer(.6)]+RYB);zakP=unary_union([zak,cesty.buffer(.35),CHR,TRAVN,KURT,PISEK]);vsud=unary_union([g for g in geo])
from shapely.prepared import prep as _pr
pz,pp,pv=_pr(zak.buffer(.45)),_pr(zakP.buffer(.3)),_pr(vsud.buffer(.55))
volno=lambda x,z,q=pz:not q.contains(Point(x,z)) and not pv.contains(Point(x,z)) and -XO+8<x<992 and abs(z)<992
def posun(x,z,q=pp,m=9):   # nejbližší volné místo
    if volno(x,z,q):return x,z
    for r in np.arange(.4,m,.4):
        for a in np.arange(0,6.28,.39):
            if volno(x+math.cos(a)*r,z+math.sin(a)*r,q):return x+math.cos(a)*r,z+math.sin(a)*r
    return None
LAM=[];ztr=STRtree([g for g in geo if g.area>45]);zg=[g for g in geo if g.area>45]
def lampy(l,w,rozt):
    global LAM
    L=l.length;t=rozt*.5;g=1
    while t<L:
        a=l.interpolate(t);b=l.interpolate(min(L,t+1));ux,uz_=b.x-a.x,b.y-a.y;n=math.hypot(ux,uz_) or 1;ux/=n;uz_/=n;t+=rozt
        if not len(ztr.query(a.buffer(26))) or min((zg[j].distance(a) for j in ztr.query(a.buffer(26))),default=99)>24:continue
        for s_ in(g,-g):
            x,z=a.x-uz_*s_*(w+.75),a.y+ux*s_*(w+.75)
            if volno(x,z) and all((x-q[0])**2+(z-q[1])**2>19**2 for q in LAM):LAM.append([round(x,1),round(z,1),round(math.atan2(a.y-z,a.x-x),2),1 if math.hypot(x-20,z-25)<135 else 0]);g=-s_;break
for l in SIL:lampy(l,3.3,31)
for l in ULI:lampy(l,2.35,29)
for x,z in[(-14,20),(6,44),(30,44),(40,26),(-22,48)]:
    q=posun(x,z)
    if q:LAM.append([round(q[0],1),round(q[1],1),0.,1])
ZN=[]
for l,b in TUR:
    t=40
    while t<l.length:
        a=l.interpolate(t);t+=95;q=posun(a.x,a.y,pp,8)
        if q and all((q[0]-r[1])**2+(q[1]-r[2])**2>25 for r in ZN):ZN.append([b,round(q[0],1),round(q[1],1)])
def krizek(f):
    x,z=f['geometry']['x']+OX,-(f['geometry']['y']+OY);q=posun(x,z,pz) or (x,z);return [round(q[0],1),round(q[1],1),f['attributes'].get('jmeno') or '']
print('lamp',len(LAM),'značek',len(ZN))
# síť pro provoz: úseky mezi křižovatkami
SITD=[]
def usek(g,t):
    if g.length>9:SITD.append([t,[[round(v,1) for v in c] for c in g.simplify(.35).coords]])
OBR=box(-XO+12,-ZO+12,988,988);US=unary_union([l.intersection(OBR) for l in SIL]);UU=unary_union([l.intersection(OBR) for l in ULI]);vse=unary_union([US,UU])
for g in getattr(vse,'geoms',[vse]):
    if g.geom_type=='LineString':usek(g,0 if g.centroid.distance(US)<.5 and US.buffer(.3).contains(g) else 1)
print('úseků sítě',len(SITD))
# spojit přerušené silnice (křižovatky a mosty), ať provoz, autobusy i chodci dojdou všude
def spojit(S,mez=130):
    S=[[t,[list(map(float,p)) for p in l]] for t,l in S]
    def seg(p,l):
        m=(1e9,0,None)
        for a in range(len(l)-1):
            (bx,bz),(cx,cz)=l[a],l[a+1];dx,dz=cx-bx,cz-bz;L=dx*dx+dz*dz or 1;k=max(0,min(1,((p[0]-bx)*dx+(p[1]-bz)*dz)/L));q=[round(bx+dx*k,1),round(bz+dz*k,1)];d=math.hypot(p[0]-q[0],p[1]-q[1])
            if d<m[0]:m=(d,a,q)
        return m
    for _ in range(80):
        P=list(range(len(S)))
        def f(x):
            while P[x]!=x:x=P[x]
            return x
        K=[(i,k,l[k]) for i,(t,l) in enumerate(S) for k in(0,-1)]
        for i,k,a in K:
            for j,m,b in K:
                if i<j and math.hypot(a[0]-b[0],a[1]-b[1])<1.6:P[f(i)]=f(j)
        n=(mez,)
        for i,k,a in K:
            for j,(t,l) in enumerate(S):
                if f(i)!=f(j):
                    d,x,q=seg(a,l)
                    if d+(0 if S[i][0]==t else 3)<n[0]:n=(d+(0 if S[i][0]==t else 3),i,k,j,x,q)
        if len(n)==1:break
        d,i,k,j,x,q=n;t,l=S[j];S.append([S[i][0],[S[i][1][k][:],q]])
        if math.hypot(q[0]-l[0][0],q[1]-l[0][1])>1.6 and math.hypot(q[0]-l[-1][0],q[1]-l[-1][1])>1.6:S[j]=[t,l[:x+1]+[q]];S.append([t,[q]+l[x+1:]])
    return S
def slepe(S,mez=34):   # slepý konec ulice, který má za rohem pokračování, ale po síti je to daleko
    import heapq
    for _ in range(60):
        kl=lambda p:(round(p[0]),round(p[1]))
        N={}
        def uz(p):
            a,b=kl(p)
            for i in(0,1,-1):
                for j in(0,1,-1):
                    if (a+i,b+j) in N:return (a+i,b+j)
            N[(a,b)]=[];return (a,b)
        H=[];
        for i,(t,l) in enumerate(S):
            u,v=uz(l[0]),uz(l[-1]);d=sum(math.hypot(l[k+1][0]-l[k][0],l[k+1][1]-l[k][1]) for k in range(len(l)-1));H.append((u,v,d));N[u].append((v,d));N[v].append((u,d))
        def dal(a,lim=400):
            D={a:0};Q=[(0,a)]
            while Q:
                d,x=heapq.heappop(Q)
                if d>D[x] or d>lim:continue
                for y,w in N[x]:
                    if d+w<D.get(y,1e9):D[y]=d+w;heapq.heappush(Q,(d+w,y))
            return D
        n=None
        for i,(t,l) in enumerate(S):
            for k in(0,-1):
                p=l[k];u=uz(p)
                if len(N[u])>1:continue
                D=dal(u)
                for j,(t2,m) in enumerate(S):
                    if i==j:continue
                    for x in range(len(m)-1):
                        (bx,bz),(cx,cz)=m[x],m[x+1];dx,dz=cx-bx,cz-bz;L=dx*dx+dz*dz or 1;f=max(0,min(1,((p[0]-bx)*dx+(p[1]-bz)*dz)/L));q=[round(bx+dx*f,1),round(bz+dz*f,1)];d=math.hypot(p[0]-q[0],p[1]-q[1])
                        if d<mez and min(D.get(H[j][0],1e9),D.get(H[j][1],1e9))>150 and (n is None or d<n[0]):n=(d,i,k,j,x,q)
        if not n:break
        d,i,k,j,x,q=n;t,l=S[j];S.append([S[i][0],[S[i][1][k][:],q]])
        if math.hypot(q[0]-l[0][0],q[1]-l[0][1])>1.6 and math.hypot(q[0]-l[-1][0],q[1]-l[-1][1])>1.6:S[j]=[t,l[:x+1]+[q]];S.append([t,[q]+l[x+1:]])
    return S
def doplnit(S,CARY,t0):   # chybějící kusy silnic (hlavně v zatáčkách) podle skutečné osy
    S=[[t,[list(map(float,p)) for p in l]] for t,l in S];sg=np.array([l[i]+l[i+1] for t,l in S for i in range(len(l)-1)]);ko=np.array([p for t,l in S for p in(l[0],l[-1])])
    def kryto(P):
        P=np.asarray(P,float);o=np.full(len(P),1e9)
        for a,b,c,d in sg:
            dx,dz=c-a,d-b;f=np.clip(((P[:,0]-a)*dx+(P[:,1]-b)*dz)/(dx*dx+dz*dz or 1),0,1);o=np.minimum(o,np.hypot(P[:,0]-a-dx*f,P[:,1]-b-dz*f))
        return o<2.6
    n=0
    for l in CARY:
        g=LineString(l);N=int(g.length/1.5)+1
        if g.length<6:continue
        P=[list(g.interpolate(min(g.length,i*1.5)).coords[0]) for i in range(N+1)];K=kryto(P);i=0
        while i<len(P):
            if K[i]:i+=1;continue
            j=i
            while j+1<len(P) and not K[j+1]:j+=1
            if (j-i)*1.5>(3 if t0==0 else 9) and vMapeP(P[i]) and vMapeP(P[j]):
                q=[p for p in P[i:j+1]]
                for e,kr in((0,i-1),(-1,j+1)):
                    d=np.hypot(ko[:,0]-q[e][0],ko[:,1]-q[e][1]);m=int(d.argmin())
                    if d[m]<9:q=[list(ko[m])]+q if e==0 else q+[list(ko[m])]
                q=[[round(x,1),round(z,1)] for x,z in LineString(q).simplify(.4).coords];S.append([t0,q]);n+=1
            i=j+1
    print('doplněno kusů',n);return S
vMapeP=lambda p:-2390<p[0]<990 and abs(p[1])<990
SITD=doplnit(SITD,[l.coords for l in SIL],0)
SITD=slepe(spojit(SITD));print('síť po spojení',len(SITD))
inf={'sit':SITD,'zastavky':ZAST,'lampy':LAM,'znacky':ZN,'ulice':NZ,'silnice':[[[round(v,1) for v in c] for c in l.simplify(.5).coords] for l in SIL],'cesty':[[[round(v,1) for v in c] for c in l.simplify(.7).coords] for l in [c[0] for c in CES]+[r[0] for r in RUC]]+[[[round(v,1) for v in c] for c in l.simplify(.7).coords] for l in PES],
 'trasy':[[b,[[round(v,1) for v in c] for c in l.simplify(.5).coords]] for l,b in TUR],'potoky':[[[round(v,1) for v in c] for c in l.simplify(.7).coords] for l,_ in VOD],'rybniky':[[[round(v,1) for v in c] for c in p.simplify(.4).exterior.coords] for p in RYB],'hladiny':HLAD,
 'krize':[krizek(f) for f in Z['24']],
 'stozary':[[round(q[0],1),round(q[1],1)] for f in Z['87'] for q in [posun(f['geometry']['x']+OX,-(f['geometry']['y']+OY),pz)] if q],'vedeni':[[[round(v,1) for v in c] for c in l.coords] for f in Z['88'] for l in lines(f)],
 'zdi':[[[round(v,1) for v in c] for c in g.simplify(.3).coords] for f in Z['39'] for l in lines(f) for g in getattr(l.difference(unary_union([sil,nam]).buffer(.35)),'geoms',[l.difference(unary_union([sil,nam]).buffer(.35))]) if g.length>1],'hrbitovy':[[[round(v,1) for v in c] for c in p.exterior.coords] for f in Z['116'] for p in polys(f)],
 'lesy':[[[round(v) for v in c] for c in p.simplify(3).exterior.coords] for p in getattr(les,'geoms',[les])]}
json.dump(inf,open(O+'mapa.json','w'),separators=(',',':'),ensure_ascii=False)

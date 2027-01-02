#!/usr/bin/env python3
"""Druhý krok přípravy dat: cesta z Obory (asfalt, kolem stavby u lesa), spojka u domu 186 a souvislé chodníky před domy.
Pracuje nad hotovou složkou data/, zdrojová data ČÚZK nepotřebuje. Použití: python3 nastroje/chodniky.py
Spouští se jednou, hned po priprav.py."""
import json,os,math,numpy as np,cv2
from shapely.geometry import Polygon,LineString,MultiLineString,Point,box
from shapely.ops import unary_union
from shapely import STRtree
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/'
I=json.load(open(O+'mapa.json'));B=json.load(open(O+'budovy.json'));F=json.load(open(O+'ploty.json'))
S=1.02;MX,MY=3468,2040;XO,ZO=2400,1000
# ---------- cesta z Obory
STENA=[[437.5,78.5],[440.4,96.5],[443.1,112],[445.7,127.2]]      # 3 m od západní zdi stavby
def najdi(a,b):
    for i,l in enumerate(I['cesty']):
        if math.dist(l[0],a)<3 and math.dist(l[-1],b)<3:return i
i21=najdi((248.1,-127.5),(413.4,187.2));i142=najdi((413.4,187.2),(250.5,274));i117=najdi((250.5,274),(206.6,434.4))
c=I['cesty'];stara=[list(p) for p in c[i21]]
if [448.7,102.5] in stara:
    a=stara.index([448.7,102.5]);b=stara.index([449.9,126.8]);c[i21]=stara[:a]+STENA+[[443.6,142]]+stara[b+2:]
ASF=[c[i21],c[i142],c[i117]];I['asfalt']=ASF
bud=[Polygon(b['p']).buffer(0) for b in B];T=STRtree(bud);allb=unary_union(bud)
TR=unary_union([LineString(l) for l in ASF]);print('asfaltová cesta m',round(TR.length),'· k nejbližší stavbě',round(TR.distance(allb),2))
# ---------- spojka u domu 186
for q in I['sit']:
    if q[1]==[[609.5,-700.5],[602.4,-732.3]]:q[1]=[[609.5,-700.5],[601,-699.2],[596.3,-702.5],[594.9,-709],[595.3,-717],[598.2,-725.5],[602.4,-732.3]]
for q in I['sit']:
    if q[1][0]==[609.5,-700.5] and len(q[1])>3 and q[1][-1]==[602.4,-732.3]:print('spojka k domu',round(LineString(q[1]).distance(allb),2));SPOJ=LineString(q[1])
# ---------- dětské hřiště Školní naproti číslu 348: pryč s ploty ze zahrad
HRIS=Polygon([(-271,433.5),(-253.5,428.4),(-249.3,443),(-266.8,448)])
for q in F:
    N=[];L=q[1]
    for i,p in enumerate(L):
        N.append(p)
        if i+1<len(L) and p[0]<9000 and L[i+1][0]<9000 and LineString([p,L[i+1]]).intersects(HRIS):N.append([9999,0])
    q[1]=N
json.dump(F,open(O+'ploty.json','w'),separators=(',',':'))
# ---------- masky
m1=cv2.imread(O+'maska1.webp').astype(np.float32);blu,gre,red=[(m1[...,k]-128)/127*4 for k in range(3)]
def pole(g,r,lim=6):   # vzdálenost dovnitř pásu o poloměru r v okolí čar
    d=np.full((MY,MX),-9,np.float32)
    for l in getattr(g,'geoms',[g]):
        P=np.array(l.coords)
        for (ax,az),(bx,bz) in zip(P[:-1],P[1:]):
            x0,x1=sorted((ax,bx));z0,z1=sorted((az,bz));i0=max(0,int((x0-lim-r+XO)*S));i1=min(MX,int((x1+lim+r+XO)*S)+2);j0=max(0,int((z0-lim-r+ZO)*S));j1=min(MY,int((z1+lim+r+ZO)*S)+2)
            if i1<=i0 or j1<=j0:continue
            X,Y=np.meshgrid((np.arange(i0,i1)+.5)/S-XO,(np.arange(j0,j1)+.5)/S-ZO);dx,dz=bx-ax,bz-az;t=np.clip(((X-ax)*dx+(Y-az)*dz)/max(dx*dx+dz*dz,1e-9),0,1);e=r-np.hypot(X-ax-dx*t,Y-az-dz*t);d[j0:j1,i0:i1]=np.maximum(d[j0:j1,i0:i1],e)
    return d
ost=unary_union([LineString(l) for i,l in enumerate(c) if i not in(i21,i142,i117)])
bl=pole(unary_union([TR,LineString(stara)]),0)>-4.6;blu=np.where(bl,np.minimum(blu,pole(ost,1.55)),blu)
red=np.maximum(red,pole(TR,1.7));red=np.maximum(red,pole(SPOJ,1.9))
# ---------- chodníky: po každé straně ulice, kde stojí dům s číslem; mezery do 32 m se spojí
SILN=[(LineString(l),3.3,5.0) for l in I['silnice']];UL=[(LineString(l),2.35,3.9) for L in I['ulice'].values() for l in L]
CS=set(i for i,b in enumerate(B) if b.get('c') and bud[i].area>35)
vozovka=unary_union([l.buffer(w) for l,w,_ in SILN+UL]+[LineString(q[1]).buffer(2.3 if q[0] else 3.3) for q in I['sit']])
vz=lambda f,x,z:f[min(MY-1,max(0,int((z+ZO)*S))),min(MX-1,max(0,int((x+XO)*S)))]
ploty=[]
for t,L in F:
    u=[]
    for p in L+[[9999,0]]:
        if p[0]>9000:
            if len(u)>1:ploty.append(LineString(u))
            u=[]
        else:u.append(p)
PT=STRtree(ploty);HR=[];PAS=[];hotovo=[];nov=0
voda=unary_union([Polygon(p).buffer(0) for p in I['rybniky']])
SET=sorted(SILN,key=lambda q:-q[0].length)+sorted(UL,key=lambda q:-q[0].length);KR=[(l,w) for l,w,_ in SET]
for li,(l,w,w2) in enumerate(SET):
    n=max(2,int(l.length));P=[l.interpolate(l.length*i/n) for i in range(n+1)];N=[]
    for i in range(n+1):
        a,b=P[max(0,i-1)],P[min(n,i+1)];d=math.hypot(b.x-a.x,b.y-a.y) or 1;N.append((-(b.y-a.y)/d,(b.x-a.x)/d))
    for s in(1,-1):
        ma=np.zeros(n+1,bool)
        for h in T.query(l.buffer(30)):
            if h not in CS:continue
            g=bud[h]
            if g.distance(l)>28:continue
            pr=[l.project(Point(p)) for p in g.exterior.coords];q=l.interpolate(sum((min(pr),max(pr)))/2);k=min(n,int(round(sum((min(pr),max(pr)))/2/l.length*n)));ce=g.centroid
            if ((ce.x-q.x)*N[k][0]+(ce.y-q.y)*N[k][1])*s<=0:continue
            ma[max(0,int((min(pr)-5)/l.length*n)):int((max(pr)+5)/l.length*n)+1]=1
        Z=np.flatnonzero(ma)
        for a,b in zip(Z[:-1],Z[1:]):
            if 1<b-a<32:ma[a:b]=1
        sir=np.zeros(n+1)
        for i in range(n+1):
            if not ma[i]:continue
            nx,nz=N[i][0]*s,N[i][1]*s;x,z=P[i].x,P[i].y;p0=Point(x+nx*(w+.5),z+nz*(w+.5))
            if any(j!=li and p0.distance(q)<r+.1 for j,(q,r) in enumerate(KR)) or vz(red,x+nx*(w+1.1),z+nz*(w+1.1))>.5 or vz(blu,p0.x,p0.y)>0 or voda.contains(p0):continue
            ray=LineString([(x+nx*(w-.2),z+nz*(w-.2)),(x+nx*(w2+.5),z+nz*(w2+.5))]);m=w2
            for h in T.query(ray):
                if bud[h].intersects(ray):m=min(m,w-.2+Point(ray.coords[0]).distance(bud[h].intersection(ray)))
            for h in PT.query(ray):
                if ploty[h].intersects(ray):m=min(m,w-.4+Point(ray.coords[0]).distance(ploty[h].intersection(ray)))
            if m-w>=.55:sir[i]=m
        i=0
        while i<=n:
            if sir[i]==0:i+=1;continue
            j=i
            while j<n and sir[j+1]>0:j+=1
            if j-i>=5:
                e=lambda k,r:(P[k].x+N[k][0]*s*r,P[k].y+N[k][1]*s*r);sm=[min(sir[max(i,k-1):min(j,k+1)+1]) for k in range(i,j+1)]
                pas=Polygon([e(k,w-.1) for k in range(i,j+1)]+[e(k,sm[k-i]) for k in range(j,i-1,-1)]).buffer(0);PAS.append(pas)
                hr=LineString([e(k,w+.04) for k in range(i,j+1)]).difference(unary_union([q.buffer(r+.3) for o,(q,r) in enumerate(KR) if o!=li and q.distance(l)<1])).simplify(.06)
                for q in getattr(hr,'geoms',[hr]):
                    if q.length>2:HR.append([[round(x,2),round(z,2)] for x,z in q.coords])
            i=j+1
chod=unary_union(PAS).difference(allb)
def ras(g,q=4):
    m=np.zeros((MY*q,MX*q),np.uint8)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and not p.is_empty:cv2.fillPoly(m,[np.round((np.array(r.coords)+[XO,ZO])*S*q*16).astype(np.int32) for r in [p.exterior,*p.interiors]],255,shift=4)
    return m
a=ras(chod);d=cv2.distanceTransform(a,cv2.DIST_L2,5)-cv2.distanceTransform(255-a,cv2.DIST_L2,5);d=cv2.GaussianBlur(cv2.resize(d,(MX,MY),interpolation=cv2.INTER_AREA),(0,0),.6)/(S*4)
pred=(gre>0).sum();gre=np.maximum(gre,d);print('chodníky m²:',round(pred/S/S),'→',round((gre>0).sum()/S/S),'obrubníky',len(HR),'kusů,',round(sum(LineString(h).length for h in HR)),'m')
out=[np.clip(k/4*127+128,0,255).astype(np.uint8) for k in(blu,gre,red)];cv2.imwrite(O+'maska1.webp',cv2.merge(out),[cv2.IMWRITE_WEBP_QUALITY,101])
# ---------- stromy z cesty a z chodníku kousek stranou (počet zůstává, nálezy v lese se nepřečíslují)
t=np.fromfile(O+'stromy.bin',np.uint16).reshape(-1,4);zak=unary_union([TR.buffer(2.3),chod.buffer(.35),HRIS.buffer(1)]);ZT=STRtree(list(getattr(zak,'geoms',[zak])));pos=0;plno=unary_union([vozovka,allb])
for q in t:
    p=Point(q[0]/10-XO,q[1]/10-ZO)
    if not len(ZT.query(p)) or not zak.contains(p):continue
    for r in np.arange(1,9,.5):
        k=[Point(p.x+r*math.cos(u),p.y+r*math.sin(u)) for u in np.arange(0,6.28,.4)];k=[x for x in k if not zak.contains(x) and not plno.contains(x)]
        if k:q[0]=round((k[0].x+XO)*10);q[1]=round((k[0].y+ZO)*10);pos+=1;break
t.tofile(O+'stromy.bin');print('posunuté stromy',pos)
I['obrubniky']=HR;json.dump(I,open(O+'mapa.json','w'),ensure_ascii=False,separators=(',',':'))

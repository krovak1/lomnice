#!/usr/bin/env python3
"""Motokrosová dráha Písečňák ve staré pískovně pod šibenicí. Třetí krok po priprav.py a chodniky.py, spouští se jednou.
Původní tvar dráhy není nikde zakreslený. Místo a prudké stěny jsou skutečné (DMR 5G), vedení trati je navržené podle nich.
Upraví výšky, masky a stromy a uloží osu trati do data/cross.json."""
import json,os,math,numpy as np,cv2
from scipy.interpolate import splprep,splev
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import LineString,Point,Polygon
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/'
NX,NZ=1701,1001;V=np.fromfile(O+'vyska.bin',np.uint16).reshape(NZ,NX)/100.+300
def vy(x,z):
    f=(np.asarray(x,float)+2400)/2;g=(np.asarray(z,float)+1000)/2;i=f.astype(int);j=g.astype(int);a=f-i;b=g-j
    return V[j,i]*(1-a)*(1-b)+V[j,i+1]*a*(1-b)+V[j+1,i]*(1-a)*b+V[j+1,i+1]*a*b
BOD=[(-262,509),(-248,509.5),(-234,510),(-224,514),(-219.5,523),(-219.5,538),(-221.5,551),(-227,560),(-238,564),(-250,566),(-258.5,569),(-260.5,575),(-256,580),(-245,581),(-232,581),(-222.5,583),(-218,588.5),(-222,595),(-233,597),(-245,598.5),(-254,601),(-256.5,607),(-251,612),(-239,612.5),(-226,612),(-212,612.5),(-199,611.5),(-187,611),(-174,611.5),(-164.5,609),(-162,602.5),(-167,596.5),(-178,594.5),(-191,594),(-200,591.5),(-203.5,586),(-200,580),(-190,577.5),(-177,577.5),(-167,576),(-164,569.5),(-169,563.5),(-180,561.5),(-191,559.5),(-198,552),(-200,540),(-200.5,526),(-203,513),(-210,503.5),(-222,500),(-236,498.5),(-250,498),(-263,498),(-270.5,500),(-272.5,504),(-269,508)]
t,_=splprep(np.array(BOD+BOD[:1]).T,s=14,per=1);u=np.linspace(0,1,8001);X,Z=splev(u,t);d=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(Z)))];L=d[-1];n=int(round(L));S=np.arange(n)*L/n
X=np.interp(S,d,X);Z=np.interp(S,d,Z);ps=lambda x,z:int(np.argmin(np.hypot(X-x,Z-z)))
tx,tz=np.gradient(np.r_[X[-3:],X,X[:3]])[3:-3],np.gradient(np.r_[Z[-3:],Z,Z[:3]])[3:-3];q=np.hypot(tx,tz);tx/=q;tz/=q
th=np.unwrap(np.arctan2(tz,tx));k=gaussian_filter1d(np.gradient(np.r_[th[-3:]-2*np.pi*np.sign(th[-1]-th[0]),th,th[:3]+2*np.pi*np.sign(th[-1]-th[0])])[3:-3]*n/L,2.5,mode='wrap')
h=gaussian_filter1d(vy(X,Z),2.2,mode='wrap')                    # podélný profil: stěny zůstanou prudké, hrany se zaoblí
def hrb(s0,a,b,c,v):                                             # nájezd a, rovná hrana b, dopad c, výška v
    r=(np.arange(n)*L/n-s0+L/2)%L-L/2;return v*np.clip(np.minimum((r+a+b/2)/a,(b/2+c-r)/c),0,1)
sk=np.zeros(n)
sk+=hrb(ps(-219.5,531),6,5,7,1.7)                                # stolek v nájezdu do jámy
for i in range(4):sk+=hrb((ps(-226,499.5)+i*8.5)%L,3.6,.4,3.6,.75)   # vlny na návratu
sk+=hrb(ps(-200.3,534),6,1.5,7,1.5)                              # skok pod východní stěnou
h=h+gaussian_filter1d(sk,1.1,mode='wrap')
# ---------- promítnout do výškové sítě
x0,x1,z0,z1=X.min()-14,X.max()+14,Z.min()-14,Z.max()+14;i0,i1=int((x0+2400)/2),int((x1+2400)/2)+1;j0,j1=int((z0+1000)/2),int((z1+1000)/2)+1;zm=0;P0=V.copy()
for j in range(j0,j1):
    for i in range(i0,i1):
        x,z=i*2-2400,j*2-1000;D=np.hypot(X-x,Z-z);m=int(np.argmin(D));e=D[m]
        if e>8:continue
        # váhy blízkých bodů, ať osa nepřeskakuje mezi sousedy
        w=np.exp(-((D-e)/1.2)**2)*(np.abs((np.arange(n)-m+n//2)%n-n//2)<6);c=(h*w).sum()/w.sum()
        o=(x-X[m])*-tz[m]+(z-Z[m])*tx[m];ven=-np.sign(k[m])*o;kl=min(1,abs(k[m])*9)
        if kl>.35 and ven>1.5:c+=1.15*kl*min(1,(ven-1.5)/2.6)     # klopená zatáčka
        f=1 if e<3.4 else max(0,1-(e-3.4)/4.6);f=f*f*(3-2*f);V[j,i]=V[j,i]*(1-f)+c*f;zm+=1
print('délka trati',round(L),'m, upravených výšek',zm,'největší změna',round(float(np.abs(V-P0).max()),1),'m')
H=vy(X,Z);print('převýšení',round(float(H.max()-H.min()),1),'m, nejprudší stoupání',round(math.degrees(math.atan(np.abs(np.diff(np.r_[H,H[:1]])).max()/(L/n)))),'°, nastoupáno za kolo',round(float(np.clip(np.diff(H),0,9).sum())),'m')
((V-300)*100).round().astype(np.uint16).tofile(O+'vyska.bin')
# ---------- masky
M=1.02;MX,MY=3468,2040;osa=LineString(list(zip(X,Z))+[(X[0],Z[0])]);XX,ZZ=np.meshgrid((np.arange(MX)+.5)/M-2400,(np.arange(MY)+.5)/M-1000)
def pole(P,r,f):
    (a,b),(c,e)=P.min(0)-12,P.max(0)+12;u0,u1=int((a+2400)*M),int((c+2400)*M);v0,v1=int((b+1000)*M),int((e+1000)*M);x,z=XX[v0:v1,u0:u1],ZZ[v0:v1,u0:u1];D=np.full(x.shape,99.)
    for (ax,az),(bx,bz) in zip(P[:-1],P[1:]):
        dx,dz=bx-ax,bz-az;w=np.clip(((x-ax)*dx+(z-az)*dz)/max(dx*dx+dz*dz,1e-9),0,1);D=np.minimum(D,np.hypot(x-ax-dx*w,z-az-dz*w))
    f[v0:v1,u0:u1]=np.maximum(f[v0:v1,u0:u1],r-D)
def cti(n):
    im=cv2.imread(O+n).astype(np.float32);return [(im[...,i]-128)/127*4 for i in range(3)]
def pis(n,F):cv2.imwrite(O+n,cv2.merge([np.clip(f/4*127+128,0,255).astype(np.uint8) for f in F]),[cv2.IMWRITE_WEBP_QUALITY,101])
OB=np.array([*zip(X,Z),(X[0],Z[0])]);m3=cti('maska3.webp');pole(OB,3.3,m3[0])
# obnažený písek na prudkých stěnách uvnitř areálu
gz,gx=np.gradient(V,2);skl=cv2.resize(np.hypot(gx,gz).astype(np.float32),(MX,MY));hull=np.zeros((MY,MX),np.uint8);hu=osa.convex_hull.buffer(3);cv2.fillPoly(hull,[np.round((np.array(hu.exterior.coords)+[2400,1000])*M).astype(np.int32)],1)
m3[0]=np.maximum(m3[0],np.where(hull>0,np.clip((cv2.GaussianBlur(skl,(0,0),1.2)-.47)*9,-4,2),-4));PL=[(-262,517),(-238,519)];pole(np.array(PL,float),4.2,m3[0]);pis('maska3.webp',m3)
# příjezdová polňačka od silnice na Tišnov, podle leteckého snímku
I=json.load(open(O+'mapa.json'));PR=[(-277,517.5),(-292,516),(-309,517),(-326,524),(-340,537),(-351,552),(-364,567)];m1=cti('maska1.webp');pole(np.array(PR,float),1.5,m1[0]);pis('maska1.webp',m1);I['cesty'].append([list(p) for p in PR]);json.dump(I,open(O+'mapa.json','w'),ensure_ascii=False,separators=(',',':'))
# ---------- stromy z trati a od stánku (výška 0 = nekreslí se, počet zůstává)
T=np.fromfile(O+'stromy.bin',np.uint16).reshape(-1,4);zak=osa.buffer(8.5).union(Polygon([(-276,494),(-214,494),(-214,526),(-276,526)])).union(LineString(PR).buffer(3));c=0
for q in T:
    if zak.contains(Point(q[0]/10-2400,q[1]/10-1000)):q[2]=0;c+=1
T.tofile(O+'stromy.bin');print('odstraněné stromy',c)
i0=ps(-250,509.5);idx=(np.arange(n)+i0)%n;json.dump({'osa':[[round(float(X[i]),2),round(float(Z[i]),2)] for i in idx[::2]],'sirka':3.3,'stanek':[-250,518.5]},open(O+'cross.json','w'),separators=(',',':'))

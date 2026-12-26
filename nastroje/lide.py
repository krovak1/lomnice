# Sestaví obyvatele z dat MakeHuman (CC0, balíček ara3d-data): python3 nastroje/lide.py <složka assets> <poznámka: pip install meshoptimizer opencv-python numpy>
import sys,gzip,json,struct,random,cv2,numpy as np,meshoptimizer as mo
R=sys.argv[1].rstrip('/')+'/';OUT='data/';POCET=120
T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int8Array':'i1'}
def pack(f):
    b=gzip.decompress(open(R+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n
    return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],o+a['offset']) for a in h['arrays']}
bm,ba=pack('base.pack');P0=ba['positions'].reshape(-1,3).astype(np.float64);tm,ta=pack('targets.pack')
def cil(n):
    o,c,s=tm['targets'][n];D=np.empty((c,3))
    for k,a in enumerate('xyz'):D[:,k]=np.cumsum(ta[a+'lo'][o:o+c].astype(np.uint16)|(ta[a+'hi'][o:o+c].astype(np.uint16)<<8),dtype=np.uint16).astype(np.int16)*s
    return np.cumsum(ta['idx'][o:o+c].astype(int)),D
CC={}
def pridej(P,n,w):
    if abs(w)<1e-4:return
    if n not in tm['targets']:return
    if n not in CC:CC[n]=cil(n)
    i,D=CC[n];np.add.at(P,i,D*w)
# kosti: 19 místo 163
K=['pelvis','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','toeL','thighR','shinR','footR','toeR'];HL={'pelvis':'root','spine':'spine04','chest':'spine02','neck':'neck01','head':'head'}
for s in 'LR':HL.update({'arm'+s:'upperarm01.'+s,'fore'+s:'lowerarm01.'+s,'hand'+s:'wrist.'+s,'thigh'+s:'upperleg01.'+s,'shin'+s:'lowerleg01.'+s,'foot'+s:'foot.'+s,'toe'+s:'toe2-1.'+s})
def kost(n):
    s=n[-1] if n[-2:] in('.L','.R') else '';z=n.split('.')[0]
    for a,b in(('upperarm','arm'),('lowerarm','fore'),('wrist','hand'),('metacarpal','hand'),('finger','hand'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','toe')):
        if z.startswith(a):return K.index(b+s)
    if z in('root','spine05','pelvis'):return 0
    if z in('spine04','spine03'):return 1
    if z in('spine02','spine01','breast','clavicle','shoulder01'):return 2
    if z.startswith('neck'):return 3
    return 4
BM=np.array([kost(b['name']) for b in bm['bones']]);NV=len(P0);W=np.zeros((NV,19));vv=np.repeat(np.arange(NV),np.diff(ba['wOff'].astype(int)));np.add.at(W,(vv,BM[ba['wBone']]),ba['wVal']);W/=np.maximum(W.sum(1,keepdims=True),1e-6)
def klouby(P):return np.array([P[bm['joints'][HL[k]+'____head']].mean(0) for k in K])
# --- atlas textur
katalog=json.load(open(R+'catalog.json'));VR=[];AV=[]
def vrstva(img,q=512):
    if img.ndim==2:img=cv2.cvtColor(img,cv2.COLOR_GRAY2BGR)
    a=img[...,3] if img.shape[2]==4 else np.full(img.shape[:2],255,np.uint8);rgb=img[...,:3]
    if img.shape[2]==4: # barvu protáhnout pod průhledná místa
        m=(a>40).astype(np.float32);f=cv2.GaussianBlur(rgb.astype(np.float32)*m[...,None],(0,0),9);g=cv2.GaussianBlur(m,(0,0),9);rgb=np.where(m[...,None]>0,rgb,np.clip(f/np.maximum(g,.002)[...,None],0,255)).astype(np.uint8)
    VR.append((cv2.resize(rgb,(q,q),interpolation=cv2.INTER_AREA),cv2.resize(a,(q,q),interpolation=cv2.INTER_AREA)));s=(VR[-1][0]/255.)**2.2;w=VR[-1][1]>120;AV.append(max(.03,float((s@np.array([.1,.6,.3]))[w].mean()) if w.any() else .1));return len(VR)-1
rd=lambda f:cv2.imread(R+'textures/'+f,cv2.IMREAD_UNCHANGED)
# --- díly
DIL=[]
def tri(fs,fv,fu):
    I=[];o=0
    if fs is None:q=np.c_[fv.reshape(-1,4)],np.c_[fu.reshape(-1,4)];return np.vstack([q[0][:,[0,1,2]],q[0][:,[0,2,3]]]),np.vstack([q[1][:,[0,1,2]],q[1][:,[0,2,3]]])
    A,B=[],[]
    for n in map(int,fs):
        for k in range(1,n-1):A.append([fv[o],fv[o+k],fv[o+k+1]]);B.append([fu[o],fu[o+k],fu[o+k+1]])
        o+=n
    return np.array(A,int),np.array(B,int)
def zjednodus(poz,ind,cil,chyba):
    d=np.empty(len(ind),np.uint32);v=mo.simplify(d,ind.astype(np.uint32),poz.astype(np.float32).copy(order='C'),target_index_count=cil*3,target_error=chyba) if False else None
    d=np.empty(len(ind),np.uint32);n=mo.simplify(d,ind.astype(np.uint32),poz.astype(np.float32),target_index_count=cil*3,target_error=chyba);return d[:n].copy()
def dil(jm,F,U,uvs,poz,wt,vrs,n1,n2,vaha=None):
    """F index zdrojových vrcholů, U index uv, vrs = vrstva pro trojúhelník"""
    kl=np.c_[F.reshape(-1),U.reshape(-1),np.repeat(vrs,3)];un,inv=np.unique(kl,axis=0,return_inverse=True);ind=inv.reshape(-1)
    p=poz[un[:,0]]*(1 if vaha is None else vaha[un[:,0]][:,None]);a=zjednodus(p,ind,n1,.02);b=zjednodus(p,a,n2,.12)
    uz=np.unique(a);mp=-np.ones(len(un),int);mp[uz]=np.arange(len(uz));w=wt[un[uz,0]];o4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,o4,1);w4/=w4.sum(1,keepdims=True);w4=np.round(w4*255).astype(int);w4[:,0]+=255-w4.sum(1)
    sv=np.unique(un[uz,0],return_inverse=True)[1]
    DIL.append(dict(jm=jm,zdroj=un[uz,0],uv=uvs[un[uz,1]],vrs=un[uz,2],kosti=o4.astype(np.uint8),vahy=w4.astype(np.uint8),i1=mp[a],i2=mp[b],sv=sv));print(jm,len(uz),len(a)//3,len(b)//3);return len(DIL)-1
class Proxy:
    def __init__(s,f):
        s.m,a=pack(f);s.r=a['refs'].reshape(-1,3).astype(int);s.w=a['weights'].reshape(-1,3).astype(float);s.o=a['offsets'].reshape(-1,3).astype(float);s.F,s.U=tri(a['faceSizes'],a['faceVerts'].astype(int),a['faceUVs'].astype(int));s.uv=a['uvs'].reshape(-1,2);s.dv=a.get('deleteVerts',np.zeros(0,int)).astype(int);s.W=(W[s.r]*np.maximum(s.w,0)[...,None]).sum(1);s.W/=np.maximum(s.W.sum(1,keepdims=True),1e-6)
    def sedni(s,P):
        sc=np.array([abs(P[q[0],k]-P[q[1],k])/q[2] if q else 1 for k,q in enumerate(s.m['scale'])]);return (P[s.r]*s.w[...,None]).sum(1)+s.o*sc
def makro(P,g,vek,sval,vaha,vys,pro=.5):
    A={'child':0,'young':0,'old':0}
    if vek<25:A['child']=(25-vek)/(25-11);A['child']=min(1,A['child']);A['young']=1-A['child']
    else:A['old']=min(1,(vek-25)/65);A['young']=1-A['old']
    t=lambda v,j:{'min'+j:max(0,1-2*v),'average'+j:1-abs(2*v-1),'max'+j:max(0,2*v-1)}
    for gn,gw in(('male',g),('female',1-g)):
        for an,aw in A.items():
            pridej(P,f'macrodetails/caucasian-{gn}-{an}',gw*aw)
            for mn,mw in t(sval,'muscle').items():
                for wn,ww in t(vaha,'weight').items():
                    q=gw*aw*mw*ww;pridej(P,f'macrodetails/universal-{gn}-{an}-{mn}-{wn}',q);h=2*vys-1;pridej(P,f'macrodetails/height/{gn}-{an}-{mn}-{wn}-{"max" if h>0 else "min"}height',q*abs(h));pridej(P,f'macrodetails/proportions/{gn}-{an}-{mn}-{wn}-idealproportions',q*pro)
def telo(**k):P=P0.copy();makro(P,**k);return P
SAB={'m':telo(g=1,vek=30,sval=.5,vaha=.5,vys=.5),'z':telo(g=0,vek=30,sval=.5,vaha=.5,vys=.5)}
# kůže: obličej zvlášť ve větším rozlišení
Fb,Ub=tri(None,ba['faceVerts'].astype(int),ba['faceUVs'].astype(int));uvb=ba['uvs'].reshape(-1,2);hl=(W[:,4]>.5);th=hl[Fb].all(1)&(P0[Fb][:,:,2].mean(1)>.0);uu=uvb[Ub[th]].reshape(-1,2);q0,q1=np.percentile(uu,1.5,axis=0),np.percentile(uu,98.5,axis=0);st=(q0+q1)/2;pl=(q1-q0).max()/2+.012;x0,y0=np.clip(st-pl,0,1);x1,y1=np.clip(st+pl,0,1);print('obličej uv',x0,y0,x1,y1)
tobl=(uvb[Ub][:,:,0]>x0+.002).all(1)&(uvb[Ub][:,:,0]<x1-.002).all(1)&(uvb[Ub][:,:,1]>y0+.002).all(1)&(uvb[Ub][:,:,1]<y1-.002).all(1)&hl[Fb].any(1)
KUZ={}
for i in katalog['skins']:
    if 'caucasian' not in i['id']:continue
    im=rd(i['material']['diffuse']);h,w=im.shape[:2];ob=im[int((1-y1)*h):int((1-y0)*h),int(x0*w):int(x1*w)];KUZ[i['id']]=(vrstva(ob),vrstva(im,512));print(i['id'],im.shape,ob.shape)
VOB,VTE=0,1 # zástupné vrstvy, skutečná se dosadí podle osoby
uvo=uvb.copy();uvAll=np.vstack([uvb,(uvb-[x0,y0])/[x1-x0,y1-y0]]);Ub2=Ub+tobl[:,None]*len(uvb)
PX={};ODE={'m':['male_casualsuit01','male_casualsuit02','male_casualsuit03','male_casualsuit04','male_casualsuit05','male_casualsuit06','male_worksuit01','male_elegantsuit01'],'z':['female_casualsuit01','female_casualsuit02','female_elegantsuit01','female_sportsuit01','toigo_dress_with_tiered_skirt','toigo_halter_dress_midi']}
BOTY=dict(male_casualsuit01='shoes01',male_casualsuit02='shoes04',male_casualsuit03='shoes01',male_casualsuit04='shoes04',male_casualsuit05='shoes01',male_casualsuit06='shoes04',male_worksuit01='shoes05',male_elegantsuit01='shoes05',female_casualsuit01='shoes04',female_casualsuit02='shoes01',female_elegantsuit01='shoes02',female_sportsuit01='shoes04',toigo_dress_with_tiered_skirt='shoes02',toigo_halter_dress_midi='shoes02')
VLA={'m':['short01','short02','short04'],'z':['bob01','bob02','braid01','long01','ponytail01','short03','rehmanpolanski_hair_bun_brown','toigo_blunt_bob','toigo_inverted_bob_with_bangs']}
kat={i['id']:i for k in('outfits','hair','shoes','eyebrows','eyes') for i in katalog[k]}
IDD={}
def komp(F,n): # souvislé kusy oděvu
    r=np.arange(n)
    def f(a):
        while r[a]!=a:r[a]=r[r[a]];a=r[a]
        return a
    for a,b,c in F:
        x=f(a);r[f(b)]=x;r[f(c)]=x
    return np.array([f(a) for a in range(n)])
def odev(jm,typ,n1,n2,sab,tex=None):
    p=Proxy(kat[jm]['file']);PX[jm]=p;v=vrstva(tex if tex is not None else rd(kat[jm]['material']['diffuse']));IDD[jm]=dil(jm,p.F,p.U,p.uv,p.sedni(sab),p.W,np.full(len(p.F),v),n1,n2);d=DIL[-1];d['typ']=typ;c=komp(p.F,len(p.r));Q=p.sedni(sab);hy=klouby(sab)[0][1];dol={k for k in set(c) if Q[c==k][:,1].mean()<hy+.2 and Q[c==k][:,1].max()<hy+2.4};d['dolni']=np.isin(c,list(dol))[d['zdroj']];print('   dolní část',round(d['dolni'].mean(),2),len(set(c)))
for g in 'mz':
    for j in ODE[g]:odev(j,'odev',2300,480,SAB[g])
    for j in VLA[g]:odev(j,'vlasy',1700,330,SAB[g])
for j in sorted(set(BOTY.values())):odev(j,'boty',420,110,SAB['m'])
for j in('eyebrow001','eyebrow006','eyebrow010'):odev(j,'oboci',110,50,SAB['m'])
OCI={}
for q in('brown','blue','green','grey'):
    f=[f'eyes_{q}.png'][0];OCI[q]=vrstva(rd(f)[...,:3])
po=Proxy('proxies/eyes_low-poly.pack');PX['oci']=po;IDD['oci']=dil('oci',po.F,po.U,po.uv,po.sedni(SAB['m']),po.W,np.zeros(len(po.F),int),160,40);DIL[-1]['typ']='oci'
for g in 'mz':
    for j in ODE[g]:
        d=np.zeros(NV,bool);d[PX[j].dv]=1;d[PX[BOTY[j]].dv]=1;JS=klouby(SAB[g]);mx=W.argmax(1);yv=SAB[g][:,1];kr=j.startswith('toigo') or j=='female_casualsuit02';d[np.isin(mx,[0,1])]=1;d[(mx==2)&(yv<JS[5][1]-.55)]=1;d[np.isin(mx,[11,15])&((yv>JS[12][1]+(2. if kr else -.3)))]=1;ok=~d[Fb].all(1);vah=1+2.2*hl;IDD['telo_'+j]=dil('telo_'+j,Fb[ok],Ub2[ok],uvAll,SAB[g],W,tobl[ok].astype(int),3300,620,vah);DIL[-1]['typ']='telo'
# z kůže zůstane jen to, co je z oděvu opravdu vidět, zbytek je stejnoměrná barva
for q,(a,b) in KUZ.items():
    for v,kt in((a,1),(b,0)):
        M=np.zeros((512,512),np.uint8)
        for d in DIL:
            if d.get('typ')!='telo':continue
            t=d['i1'].reshape(-1,3);t=t[(d['vrs'][t]==kt).all(1)];uv=d['uv'][t]*511;uv[...,1]=511-uv[...,1];cv2.fillPoly(M,list(np.round(uv).astype(np.int32)),255) if len(t) else 0
        M=cv2.dilate(M,np.ones((9,9),np.uint8));c=VR[v][0];c[M==0]=np.median(c[M>0],0) if (M>0).any() else 0
# --- osoby
rnd=random.Random(6793);LAT=['#b8362e','#2d5a8c','#e8e4da','#3f6b4a','#d9a62e','#6b4a7c','#50565c','#c7743a','#7fa3b8','#a83f62','#1f3a52','#8c9a5b','#d8c3a0','#5e2f36','#3b7d7a','#f0efe9','#94a7c4','#26282c'];KAL=['#2b3550','#3a3a3c','#6d5a44','#4a5a6a','#8a8374','#23262b','#3f4f6d','#5b5145'];VLB=['#1c1410','#2f2018','#4a3020','#6a4526','#8f6a3a','#b8925a','#70361c'];SED=['#b9b5ae','#8f8c88','#d8d5cf']
hexl=lambda h:((np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.)**2.2)
OBL=['head/head-oval','head/head-round','head/head-square','head/head-rectangular','head/head-triangular','head/head-invertedtriangular','head/head-diamond'];RYS=[(a+'-decr',a+'-incr') for a in('chin/chin-width','chin/chin-height','chin/chin-prominent','chin/chin-bones','nose/nose-hump','nose/nose-volume','nose/nose-scale-horiz','nose/nose-scale-vert','nose/nose-scale-depth','nose/nose-point-width','nose/nose-nostrils-width','head/head-scale-horiz','head/head-scale-vert','head/head-fat','mouth/mouth-scale-horiz','mouth/mouth-lowerlip-height','mouth/mouth-upperlip-height','forehead/forehead-scale-vert','forehead/forehead-nubian','eyes/l-eye-scale','eyebrows/eyebrows-trans')]+[('nose/nose-point-down','nose/nose-point-up'),('nose/nose-curve-concave','nose/nose-curve-convex'),('eyebrows/eyebrows-angle-down','eyebrows/eyebrows-angle-up'),('eyebrows/eyebrows-trans-down','eyebrows/eyebrows-trans-up'),('mouth/mouth-angles-down','mouth/mouth-angles-up')]
RYS=[r for r in RYS if r[0] in tm['targets'] and r[1] in tm['targets'] and '/l-' not in r[0]];LR=[n for n in tm['targets'] if '/l-' in n and n.split('/')[0] in('cheek','eyes','ears') and n.replace('/l-','/r-') in tm['targets']]
BIN=bytearray();OS=[];POU=set()
def uloz(a):
    while len(BIN)%4:BIN.append(0)
    o=len(BIN);BIN.extend(a.tobytes());return o
poradi={'m':0,'z':0}
for n in range(POCET):
    g='mz'[n%2];x=rnd.random();vek=rnd.uniform(8,14) if x<.16 else rnd.uniform(16,34) if x<.42 else rnd.uniform(35,60) if x<.76 else rnd.uniform(64,86);dite=vek<15;poh=(rnd.uniform(.82,1) if g=='m' else rnd.uniform(0,.15)) if not dite else (.75 if g=='m' else .2)
    P=telo(g=poh,vek=vek,sval=rnd.uniform(.3,.7) if not dite else .45,vaha=min(.93,max(.2,rnd.gauss(.55 if not dite else .5,.17))),vys=min(.95,max(.1,rnd.gauss(.55,.17))),pro=rnd.uniform(.2,.8))
    pridej(P,rnd.choice(OBL),rnd.uniform(.3,1))
    for a,b in RYS:
        v=max(-1,min(1,rnd.gauss(0,.42)))*(.5 if dite else 1);pridej(P,b if v>0 else a,abs(v))
    for l in rnd.sample(LR,8):
        v=rnd.uniform(.15,.65);pridej(P,l,v);pridej(P,l.replace('/l-','/r-'),v)
    vyb=[o for o in ODE[g] if not dite or 'casual' in o]
    if 40<vek and g=='z':vyb=[o for o in vyb if 'sport' not in o]
    if not dite and g=='m' and vek<25:vyb=[o for o in vyb if 'eleg' not in o]
    od=vyb[poradi[g]%len(vyb)];poradi[g]+=1;vl=rnd.choice(VLA[g] if not(g=='z' and vek>60) else ['bob01','bob02','short03','rehmanpolanski_hair_bun_brown','toigo_blunt_bob']);holy=g=='m' and vek>45 and rnd.random()<.28
    sk=[k for k in KUZ if k.startswith('young' if vek<36 else 'middleage' if vek<62 else 'old') and ('female' in k)==(g=='z' or dite)];ku=KUZ[rnd.choice(sk)];vb=hexl(rnd.choice(SED if vek>66 or vek>52 and rnd.random()<.45 else VLB))
    dily=['telo_'+od,'oci',od,BOTY[od],rnd.choice(['eyebrow001','eyebrow006','eyebrow010'])]+([] if holy else [vl]);J=klouby(P);Q=[];B=[];V=[]
    prebarvi=rnd.random()<.8;ch=hexl(rnd.choice(LAT));cd=hexl(rnd.choice(KAL));jed=od.startswith(('toigo','female_eleg')) ;plet=np.array([1,1,1])*rnd.uniform(.86,1.06);cb=hexl(rnd.choice(['#1c1816','#3b2a20','#e4e2dc','#2b3242','#7a2f2a']))
    for jm in dily:
        d=DIL[IDD[jm]];p=P if jm.startswith('telo_') else PX[jm].sedni(P);Q.append(p[d['zdroj']]);m=len(d['zdroj']);POU.add(IDD[jm]);t=d['typ'];b=np.zeros((m,4));vr=d['vrs'].copy()
        if t=='telo':vr=np.where(d['vrs']==1,ku[0],ku[1]);b[:,:3]=plet
        elif t=='oci':vr[:]=OCI[rnd.choice(list(OCI))];b[:,:3]=1
        elif t in('vlasy','oboci'):b[:,:3]=vb*(1 if t=='vlasy' else .8)/AV[int(vr[0])]*1.;b[:,3]=1
        elif t=='boty':b[:,:3]=cb/AV[int(vr[0])];b[:,3]=1
        else:
            b[:,:3]=1
            if prebarvi or jed:b[:,3]=1;b[:,:3]=np.where(d['dolni'][:,None]&(not jed),cd,ch)/AV[int(vr[0])]
        B.append(np.clip(b/[8,8,8,1]*65535,0,65535));V.append(vr)
    Q=np.vstack(Q);dno=Q[:,1].min();Q[:,1]-=dno;J[:,1]-=dno;Q/=10;J/=10;s=float(np.abs(Q).max());o1=uloz(np.round(Q/s*32767).astype('<i2'));o2=uloz(np.vstack(B).astype('<u2'));o3=uloz(np.concatenate(V).astype('u1'))
    OS.append(dict(d=[IDD[j] for j in dily],p=o1,b=o2,v=o3,n=len(Q),s=round(s,5),j=[round(float(v),4) for v in J.reshape(-1)],z=int(g=='z'),vek=round(vek),h=round(float(Q[:,1].max()),2)))
MET=[]
for k,d in enumerate(DIL):
    MET.append(None if k not in POU else dict(n=len(d['zdroj']),uv=uloz(d['uv'].astype('<f4')),k=uloz(d['kosti']),w=uloz(d['vahy']),s=uloz(d['sv'].astype('<u2')),i=uloz(d['i1'].astype('<u2')),ni=len(d['i1']),l=uloz(d['i2'].astype('<u2')),nl=len(d['i2'])))
open(OUT+'lide.bin','wb').write(BIN);SL=8;r=-(-len(VR)//SL);A=np.zeros((r*512,SL*512,3),np.uint8);Al=np.zeros((r*256,SL*256),np.uint8)
for k,(c,a) in enumerate(VR):y,x=divmod(k,SL);A[y*512:y*512+512,x*512:x*512+512]=c;Al[y*256:y*256+256,x*256:x*256+256]=cv2.resize(a,(256,256),interpolation=cv2.INTER_AREA)
cv2.imwrite(OUT+'lide.webp',A,[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(OUT+'lide_a.webp',Al,[cv2.IMWRITE_WEBP_QUALITY,90]);json.dump(dict(kosti=K,vrstev=len(VR),sl=SL,dily=MET,osoby=OS),open(OUT+'lide.json','w'),separators=(',',':'))
print('osob',len(OS),'bin',len(BIN)//1024,'kB, vrstev',len(VR),'výšky',sorted(o['h'] for o in OS)[::12],'vrcholů',np.mean([o['n'] for o in OS]))

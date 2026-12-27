# atlas 1536x1024: tělo vlevo, hlava vpravo nahoře, vlasy vpravo dole; alfa = maska oblečení / vlasů / průhlednost
import json,sys,os,glob,numpy as np,cv2
from PIL import Image
OBS=[l.split() for l in open('/tmp/obs.txt')];STARI={o[1] for o in OBS if 's' in o[2:]};OUT='/tmp/tex';os.makedirs(OUT,exist_ok=True)
CH=[l.strip() for l in open('/tmp/chci.txt')]
def rastr(tri,uv,at,R):
    m=np.zeros((R,R,at.shape[1]),np.float32);c=np.zeros((R,R),np.uint8);X=uv*R-.5
    for t in tri:
        p=X[t];x0,y0=np.floor(p.min(0)-.5).astype(int);x1,y1=np.ceil(p.max(0)+.5).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,R-1);y1=min(y1,R-1)
        if x1<x0 or y1<y0: continue
        d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-9: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a=((p[1,1]-p[2,1])*(gx-p[2,0])+(p[2,0]-p[1,0])*(gy-p[2,1]))/d;b=((p[2,1]-p[0,1])*(gx-p[2,0])+(p[0,0]-p[2,0])*(gy-p[2,1]))/d;e=1-a-b;k=(a>-.02)&(b>-.02)&(e>-.02)
        if not k.any(): continue
        w=np.stack([a[k],b[k],e[k]],1)@at[t];m[gy[k],gx[k]]=w;c[gy[k],gx[k]]=1
    f=c.copy();
    for _ in range(4):
        bl=cv2.blur(m*f[...,None].astype(np.float32),(3,3));w=cv2.blur(f.astype(np.float32),(3,3));n=(f==0)&(w>0);m[n]=(bl/np.maximum(w,1e-6)[...,None])[n];f[n]=1
    return m,f
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def usecka(P,a,b): a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1),t
def nahraj(p,q): a=np.array(Image.open('/home/claude/zdroje/rbx/'+p));a=a if a.ndim==3 else np.stack([a]*3,-1);return cv2.resize(a,(q,q),interpolation=cv2.INTER_AREA)
def lab(x): return cv2.cvtColor((x[...,:3]/255).astype(np.float32),cv2.COLOR_RGB2LAB)
def udelej(jm):
    g=json.load(open(f'/tmp/geo/{jm}.json'));P=np.array(g['P']).reshape(-1,3);U=np.array(g['U']).reshape(-1,2);U=np.stack([U[:,0],1-U[:,1]],1);D=np.array(g['D']);I=np.array(g['I']).reshape(-1,3);KI=np.array(g['KI']).reshape(-1,4);KW=np.array(g['KW']).reshape(-1,4);J={k.replace('Bip01_',''):np.array(v) for k,v in g['J'].items()}
    w=lambda S:(KW*np.isin(KI,S)).sum(1);at=np.concatenate([P,np.stack([w([1,2,3,5,6,8,9]),w([7,10]),w([4,19,20])],1)],1).astype(np.float32);F=[f for f in CH if f'/{jm}/' in f and f.endswith('.tga')];q=lambda s:next((f for f in F if s in f),None)
    body=nahraj(next(f for f in F if f.endswith('_body_color.tga') or '_body_color' in f),1024);hf=[f for f in F if '_head_color' in f];head=nahraj(hf[-1] if jm=='Chef_Female_01' else hf[0],512);op=nahraj(q('_opacity_color'),512) if q('_opacity_color') else None
    if jm=='Security_Female_01':
        body=body.copy()
        for x0,y0,x1,y1,ot in ((436,234,586,280,1),(388,480,444,508,0)):
            body[y0:y1,x0:x1,:3]=np.array([33,34,36])+np.random.default_rng(1).integers(-3,4,(y1-y0,x1-x0,1));w,h=(x1-x0-8)*4,(y1-y0-(10 if ot else 8))*4;t=np.zeros((h,w,3),np.uint8);cv2.rectangle(t,(2,2),(w-3,h-3),(235,)*3,max(3,h//18));sc=h/46*1.05;(tw,th),_=cv2.getTextSize('POLICIE',cv2.FONT_HERSHEY_DUPLEX,sc,max(2,h//13));sc*=min(1,(w*.84)/tw);(tw,th),_=cv2.getTextSize('POLICIE',cv2.FONT_HERSHEY_DUPLEX,sc,max(2,h//13));cv2.putText(t,'POLICIE',((w-tw)//2,(h+th)//2),cv2.FONT_HERSHEY_DUPLEX,sc,(240,)*3,max(2,h//13),cv2.LINE_AA)
            if ot: t=t[::-1,::-1]
            t=cv2.resize(t,(w//4,h//4),interpolation=cv2.INTER_AREA);yy=(y0+y1-h//4)//2;xx=(x0+x1-w//4)//2;body[yy:yy+h//4,xx:xx+w//4,:3]=np.maximum(body[yy:yy+h//4,xx:xx+w//4,:3],t)
    td=D[I[:,0]];R=512;bm,bc=rastr(I[td==0],U,at,R);hm,hc=rastr(I[td==1],U,at,R);LB=lab(cv2.resize(body,(R,R),interpolation=cv2.INTER_AREA));LH=lab(head)
    pos=hm[...,:3];ex=abs(J['LEye'][0]);ey=J['LEye'][1];ez=J['LEye'][2];nos=J['MNose'];ust=J['LMouthCorner'];x=np.abs(pos[...,0]);y=pos[...,1];z=pos[...,2];k=ex/.032
    licko=(hc>0)&(np.abs(x-ex)<.012*k)&(np.abs(y-nos[1])<.012*k)&(z>nos[2]-.06*k);sk=np.median(LH[licko],0) if licko.sum()>20 else np.array([65,14,18]);
    ds=np.sqrt(((LH-sk)*[.45,1,1])**2@np.ones(3));oblicej=(x<.062*k)&(y<ey+.045*k)&(y>ust[1]-.05*k)&(z>ez-.06*k)
    vl=np.where(oblicej,0,sm(7,14,ds));vl=np.maximum(vl,sm(ey+.02,ey+.055*k,y)*sm(ez-.055*k,ez-.075*k,z)*sm(3,8,ds));vl*=(hm[...,5]>.4)*(y>ust[1]-.02);ob=(np.abs(x-ex)<.024*k)&(y>ey+.008*k)&(y<ey+.027*k)&(z>ez-.03*k);vl=np.where(ob,sm(8,18,ds)*.8,vl);vl=cv2.GaussianBlur((vl*(hc>0)).astype(np.float32),(0,0),1.2)
    # oblečení nahoře: horní půlka těla, co nemá barvu kůže
    ruce=(bc>0)&(bm[...,4]>.8);skb=np.median(LB[ruce],0) if ruce.sum()>50 else sk
    if np.hypot(*(skb-sk)[1:])>14: skb=sk
    dc=np.minimum(np.sqrt(((LB-skb)*[.35,1,1])**2@np.ones(3)),np.sqrt(((LB-sk)*[.35,1,1])**2@np.ones(3)));ob=sm(6,12,dc)*(bc>0)*sm(.35,.65,bm[...,3])*np.where(bm[...,4]>.5,sm(16,24,dc),1)*sm(J['Pelvis'][1]-.02,J['Pelvis'][1]+.05,bm[...,1]);jad=(ob>.9)&(bm[...,1]<J['Pelvis'][1]+.16*k);med=np.median(LB[jad if jad.sum()>200 else ob>.9],0) if (ob>.9).sum()>200 else None
    if med is not None:
        pod=(bc>0)&(bm[...,1]>J['Pelvis'][1]-.42*k)&(bm[...,1]<J['Pelvis'][1]-.17*k)&(bm[...,4]<.3);stejna=np.sqrt(((LB-med)*[.45,1,1])**2@np.ones(3))<9;fr=(stejna&pod).sum()/max(1,pod.sum());dolu=1 if fr>.5 else sm(J['Pelvis'][1]-.17*k,J['Pelvis'][1]-.13*k,bm[...,1])
        ob=np.maximum(ob,sm(11,6,np.sqrt(((LB-med)*[.45,1,1])**2@np.ones(3)))*(bc>0)*sm(6,12,dc)*dolu*np.where(bm[...,4]>.3,sm(16,24,dc),1))
    ob=cv2.GaussianBlur(ob.astype(np.float32),(0,0),1)
    lum=lambda a:(a[...,:3]/255.)**2.2@np.array([.3,.6,.1]);bl=float(np.average(lum(cv2.resize(body,(R,R),interpolation=cv2.INTER_AREA)),weights=ob+1e-6)) if ob.sum()>200 else .3;hl=float(np.average(lum(head),weights=vl+1e-6)) if vl.sum()>200 else .1
    om=None;hu=0
    if op is not None:
        a=op[...,3].astype(np.float32) if op.shape[2]==4 else np.full((512,512),255,np.float32);om,oc=rastr(I[td==2],U,at,512);vlo=(oc>0)&~((om[...,2]>ez+.005)&(np.abs(om[...,1]-ey)<.012*k))&(om[...,1]>J['Spine2'][1]);kk=vlo&(a>120);hl2=float(np.median(lum(op)[kk])) if kk.sum()>200 else hl
        hu=float((a[(oc>0)&vlo]/255).mean()) if (vlo&(oc>0)).any() else 0
        hl=hl2 if kk.sum()>200 else hl
        # rozlít barvu do průhledných míst, ať okraje vlasů nesvítí
        c=op[...,:3].astype(np.float32);w=(a>100).astype(np.float32);bb=c*w[...,None];ww=w.copy()
        for s in (2,6,18): b2=cv2.GaussianBlur(bb,(0,0),s);w2=cv2.GaussianBlur(ww,(0,0),s);n=(ww<.5)&(w2>.002);bb[n]=(b2/np.maximum(w2,1e-6)[...,None])[n];ww[n]=1
        op=np.dstack([bb,a])
    info=dict(hu=round(hu,2),bl=round(bl,4),hl=round(hl,4),vl=round(float(vl.mean()),3),ob=round(float(ob.mean()),3))
    def slozit(head,op,n):
        A=np.zeros((1024,1536,4),np.uint8);A[...,3]=255;A[:,:1024,:3]=body[...,:3];A[:,:1024,3]=128+cv2.resize(ob,(1024,1024))*127;A[:512,1024:,:3]=np.clip(head[...,:3],0,255);A[:512,1024:,3]=128+vl*127
        if op is not None: A[512:,1024:]=np.clip(op,0,255)
        Image.fromarray(A).save(f'{OUT}/{n}.webp',quality=84,method=5,exact=True,alpha_quality=70);return A
    slozit(head,op,jm)
    if jm in STARI:
        # stáří: vrásky podle polohy na obličeji, šedivé vlasy, svěšená a bledší pleť
        rng=np.random.default_rng(len(jm)*7+sum(map(ord,jm)));H=head[...,:3].astype(np.float32);W=np.zeros((512,512),np.float32);cm=.01*k;P3=np.stack([x,y,z],-1);vln=lambda s,a:a*cm*np.sin(pos[...,0]/cm*s+rng.uniform(0,6))
        def ryha(d,s,sila): 
            global_=np.exp(-(d/(s*cm))**2)*sila;W[:]=np.maximum(W,global_)
        for i,o in enumerate([2.6,3.5,4.4,5.2]): ryha(np.abs(y-(ey+o*cm)-vln(.9,.10)-vln(2.1,.04)),.10,(.55-.06*i)*sm(4.6*cm,2.6*cm,x)*(z>ez-.02))
        for a in (-.5,-.15,.2,.55): d,t=usecka(P3[...,:2],(ex+1.75*cm,ey-.1*cm+a*.5*cm),(ex+3.6*cm,ey+a*2.6*cm));ryha(d,.09,.6*(1-t)*(z>ez-.055))
        for (dy,s,q) in ((-1.35,.16,.55),(-1.9,.13,.4)): ryha(np.abs(np.hypot((x-ex)/1.0,(y-ey-.6*cm)*1.0)+(dy-.6)*cm),s,q*sm(1.9*cm,1.0*cm,np.abs(x-ex))*(y<ey)*(z>ez-.02))
        nx=1.7*cm;d,t=usecka(P3[...,:2],(nx,nos[1]+.3*cm),(ust[0]+.9*cm,ust[1]+.1*cm));ryha(d,.17,.85*(z>ez-.03));d,t=usecka(P3[...,:2],(ust[0]+.35*cm,ust[1]-.2*cm),(ust[0]+.7*cm,ust[1]-2.2*cm));ryha(d,.15,.6*(1-.5*t)*(z>ez-.03))
        for i in range(-4,5): ryha(np.hypot((pos[...,0]-i*.42*cm),np.maximum(0,np.abs(y-ust[1]-.95*cm)-.3*cm)),.07,.35*(z>ez))
        d,t=usecka(P3[...,:2],(.45*cm,ey+1.0*cm),(.55*cm,ey+2.1*cm));ryha(d,.10,.55*(z>ez))
        for o in (3.6,4.9,6.3): ryha(np.abs(y-(ust[1]-o*cm)-vln(.7,.12)),.13,.45*(z>ez-.10)*(z<ez+.2))
        W*=(1-vl)*(hc>0);W=cv2.GaussianBlur(W,(0,0),.8);sve=np.clip(np.roll(W,-2,0)-W,0,1);fl=cv2.GaussianBlur(rng.random((512,512)).astype(np.float32),(0,0),3);fl=(fl-fl.mean())/fl.std();fl=sm(1.7,2.6,fl)*.16*(1-vl)
        gr=H.mean(2,keepdims=True);H=H*.86+gr*.14;H=H*(1-.36*W[...,None]*np.array([.85,1,1.05]))*(1-fl[...,None]*np.array([.7,1,1.2]))+sve[...,None]*16
        def sed(c,m,hl0): l=lum(c)[...,None];t=np.clip(.56+.10*np.log2(np.maximum(l,1e-4)/max(hl0,1e-3)),.36,.76);s=(t*np.array([.97,.98,1.0]))*235;return c[...,:3]*(1-m[...,None])+s*m[...,None]
        H=sed(H,np.clip(vl*1.15,0,1),info['hl']);o2=op
        if op is not None: m=np.ones((512,512),np.float32);o2=np.dstack([sed(op[...,:3],m,info['hl']),op[...,3]])
        slozit(H,o2,jm+'_s')
    return jm,info
if __name__=='__main__':
    from multiprocessing import Pool
    N=sys.argv[1:] or [l.strip() for l in open('/tmp/av.txt')]
    with Pool(2) as p: r=dict(p.imap(udelej,N))
    try: old=json.load(open('/tmp/tex/info.json'))
    except: old={}
    old.update(r);json.dump(old,open('/tmp/tex/info.json','w'));print(r)

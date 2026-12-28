import * as T from 'three';
import {model} from '../model.js';
const cache=new Map(),pi=Math.PI;
export function nalez(v){
  if(cache.has(v))return cache.get(v).clone();
  const {box,val,kruh,dil,vej,sit}=model(),ocel=0xa7adb0,mosaz=0xf5c15f,krem=0xffefcf;
  let typ='priroda';
  if(v==='srot'){
    typ='rez';
    box(ocel,.32,.018,.13,0,.014,0,0,.32);
    box(0x966343,.32,.055,.012,.017,.041,.052,0,.32);
    kruh(ocel,.062,.016,-.05,.055,0,pi/2);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      box(ocel,.018,.027,.02,-.05+.081*Math.sin(a),.055,.081*Math.cos(a),0,a);
    }
    dil(new T.CylinderGeometry(.026,.026,.26,12,1,true),0xb88b63,.05,.083,.01,pi/2,-.55);
    for(const z of [-.095,.115]) kruh(ocel,.024,.005,.05-(z-.01)*.61,.083,z,0,-.55);
  } else if(v==='drat'||v==='podkova'){
    typ='kov';
    if(v==='drat'){
      const body=Array.from({length:68},(_,i)=>new T.Vector3(.08*Math.cos(i*.5),.01+.0011*i,.08*Math.sin(i*.5)));
      body.push(new T.Vector3(-.15,.03,.12));
      dil(new T.TubeGeometry(new T.CatmullRomCurve3(body),92,.005,5),0xf08b4c,0,0,0);
    }else{
      dil(new T.TorusGeometry(.081,.018,8,24,pi),ocel,0,.02,0,-pi/2);
      for(const x of [-.081,.081]){
        box(ocel,.036,.03,.114,x,.02,.055);
        for(const z of [.02,.053,.085]) val(0x312c29,.006,.003,x,.036,z);
      }
    }
  } else if(['mince','odznak','hodinky'].includes(v)){
    typ='kov';
    if(v==='hodinky') box(0x623822,.049,.012,.26,0,.009,0);
    val(mosaz,.05,.012,0,.02,0); kruh(mosaz,.046,.004,0,.027,0,pi/2);
    val(v==='hodinky'?krem:v==='mince'?0xcd9348:0xb62429,.041,.004,0,.027,0);
    for(let i=0;i<12;i++) box(0x4c3721,.003,.003,.008,.035*Math.sin(i*pi/6),.03,.035*Math.cos(i*pi/6),0,i*pi/6);
    if(v==='hodinky'){
      box(0x212121,.004,.004,.033,0,.031,-.014);
      box(0x212121,.023,.004,.004,.009,.031,0);
    }else for(let i=0;i<3;i++) box(mosaz,.007,.004,.05,0,.031,0,0,i*pi/3);
  } else if(['lahev','krygl','sklo'].includes(v)){
    typ='sklo';
    if(v==='sklo') for(let i=0;i<3;i++) dil(new T.OctahedronGeometry(.065).scale(1,.38,.55),[0x8ddcef,0xa3f1e2,0xd5f6ff][i],(i-1)*.067,.03,i%2*.067,0,i);
    else {
      const l=v==='lahev',c=l?0x478359:0x9cd1d9,r=l?.041:.058;
      val(c,r,.16,0,.081,0);
      if(l){
        dil(new T.CylinderGeometry(.018,r,.05,16),c,0,.186,0);
        val(c,.018,.076,0,.247,0); val(krem,.042,.062,0,.09,0); val(0x963c26,.043,.018,0,.09,0);
      }
      kruh(c,l?.019:r,.005,0,l?.285:.16,0,pi/2);
    }
  } else if(['latka','kuze','pohled'].includes(v)){
    typ=v==='pohled'?'papir':'latka';
    const c=v==='latka'?0x417399:v==='kuze'?0x985e39:krem;
    box(c,.22,.012,.145,0,.01,0);
    if(v==='pohled'){
      box(0x984e3f,.032,.002,.04,.077,.017,-.04);
      for(let i=0;i<4;i++) box(0x736356,.125,.002,.003,-.02,.017,i*.019-.025);
    }else{
      box(c,.17,.025,.146,-.015,.026,0,0,.08);
      for(let i=0;i<12;i++) box(krem,.008,.003,.002,-.09+.013*i,.039,.053);
    }
  } else if(v==='bedna'){
    typ='drevo';
    for(let i=0;i<4;i++) box(0xb27b48,.68,.097,.46,0,.052+i*.101,0);
    for(const x of [-.25,.25]){
      box(0x515459,.055,.42,.475,x,.21,0);
      for(const z of [-.24,.24]) for(const y of [.05,.36]) val(ocel,.01,.007,x,y,z,pi/2);
    }
    box(0x473825,.074,.1,.02,0,.34,.237);
  } else if(['hermanek','trezalka','kostival','sipek'].includes(v)){
    const c={hermanek:0xffffff,trezalka:0xffcf21,kostival:0xac6cba,sipek:0xda3827}[v];
    for(let i=-1;i<=1;i++){
      const h=.28-.06*Math.abs(i),x=i*.073;
      val(0x698939,.004,Math.hypot(x,h),x/2,h/2,0,0,0,-Math.atan2(x,h));
      for(const s of [-1,1]) vej(0x65923c,.016,.06,.008,x/2+s*.035,h/2,0,0,0,-s*.85);
      if(v==='sipek'||v==='kostival') vej(c,.021,.033,.02,x,h,0);
      else {
        for(let j=0;j<7;j++) {const a=j*2*pi/7;vej(c,.009,.005,.02,x+.021*Math.sin(a),h,.021*Math.cos(a),0,a);}
        vej(0xffa51b,.013,.011,.013,x,h+.004,0);
      }
    }
  } else {
    const houba={bedla:[.17,.109,0xd1ae83],hrib:[.084,.078,0x91542c],babka:[.06,.051,0x806344],kozak:[.12,.062,0xb46937],liska:[.067,.05,0xffac20],muchomurka:[.12,.078,0xe4281c]}[v];
    if(!houba) throw Error('Neznámý nález '+v);
    const [h,r,c]=houba;
    vej(v==='liska'?c:krem,v==='hrib'?.033:.015,h*.59,.02,0,h*.53,0);
    vej(krem,r*.95,.012,r*.95,0,h,0);
    vej(c,r,r*.49,r,0,h+.012,0);
    if(v==='muchomurka'||v==='bedla') for(let i=0;i<11;i++){
      const a=i*2.4,d=r*Math.sqrt(i/14);
      vej(v==='bedla'?0x845631:krem,.007,.004,.007,d*Math.cos(a),h+.012+.49*Math.sqrt(r*r-d*d),d*Math.sin(a));
    }
  }
  const mesh=sit(typ);mesh.name='nález '+v;mesh.receiveShadow=true;cache.set(v,mesh);return mesh.clone();
}

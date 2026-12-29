import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const modely={};
export async function nactiKola(){
  const loader=new GLTFLoader();
  await Promise.all(['kolo','motorka'].map(async typ=>{
    const {scene}=await loader.loadAsync('assets/models/'+typ+'.glb');
    scene.rotation.y=Math.PI/2;
    const meritko=typ==='kolo'?.97:1.13;
    scene.scale.setScalar(meritko);
    scene.position.y=-new T.Box3().setFromObject(scene).min.y;
    scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    modely[typ]=scene;
  }));
}
function jezdec(motor){
  const telo=new T.Group(),plasty=new Map();
  telo.name='Vyšetřovatel • Lomnice';
  const latka=new T.TextureLoader().load('assets/tex/latka_diff.webp');
  latka.colorSpace=T.SRGBColorSpace;
  function panel(c,x,y,z,w,h,d,a=0){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.65}));
    o.position.set(x,y,z);o.rotation.z=a;o.castShadow=true;telo.add(o);return o;
  }
  function dil(barva,x,y,z,s,v,h){
    if(!plasty.has(barva))plasty.set(barva,new T.MeshStandardMaterial({color:barva,roughness:.65}));
    const m=new T.Mesh(new T.SphereGeometry(1,12,10),plasty.get(barva));
    m.position.set(x,y,z);m.scale.set(s,v,h);m.castShadow=true;telo.add(m);return m;
  }
  const bunda=0x275383,kalhoty=0x202838,boty=0x151d22,pruh=0xf6b732;
  const sed=motor?.96:1.02,kycel=motor?-.19:-.25;
  const trup=dil(bunda,kycel+.12,sed+.28,0,.165,.365,.238);trup.rotation.z=-.42;
  dil(kalhoty,kycel,sed,0,.165,.132,.18);
  plasty.get(bunda).map=latka;
  plasty.get(bunda).color.setHex(0x6399d1);
  // Límec, švy, reflexní pruhy a radiostanice připevněná k opasku.
  dil(0x122338,kycel+.24,sed+.553,0,.135,.075,.167);
  panel(0x152536,kycel+.015,sed+.062,0,.27,.078,.365,-.16);
  panel(0x18202d,kycel-.044,sed+.335,0,.058,.244,.314,-.42);
  for(const s of [-1,1]){
    panel(0xc9dedb,kycel-.08+s*.027,sed+.35+s*.061,0,.014,.024,.313,-.42);
    dil(0x203953,kycel+.22,sed+.46,s*.174,.108,.099,.085);
    panel(pruh,kycel+.19,sed+.469,s*.257,.072,.054,.009,-.38);
  }
  panel(0x17202b,kycel-.088,sed+.116,.193,.085,.15,.058);
  panel(0x111921,kycel-.095,sed+.23,.2,.012,.12,.012);
  dil(0xc18a6b,kycel+.27,sed+.61,0,.085,.14,.085);
  dil(0x51352b,kycel+.224,sed+.737,0,.088,.109,.137);
  if(!motor){
    dil(0xcd8c64,kycel+.446,sed+.726,0,.037,.035,.028);
    dil(0x5a382a,kycel+.373,sed+.659,0,.067,.051,.098);
    for(const s of [-1,1])dil(0xc18764,kycel+.294,sed+.716,s*.134,.034,.045,.02);
  }
  dil(motor?boty:0xd19a75,kycel+.32,sed+.76,0,.133,.16,.134);
  dil(motor?0xdf5825:pruh,kycel+.30,sed+.83,0,.165,.123,.155);
  const sklo=dil(0x233d50,kycel+.44,sed+.78,0,.044,.061,.118);
  sklo.material.roughness=.17;
  for(const s of [-1,1]){
    dil(0x202c38,kycel+.293,sed+.864,s*.067,.115,.09,.019);
    dil(0xf0f0d7,kycel+.156,sed+.826,s*.049,.017,.024,.038);
  }
  if(motor)dil(0xc34a23,kycel+.38,sed+.67,0,.12,.053,.141);
  const osa=new T.Vector3(0,1,0);
  function cast(barva,r){
    const m=dil(barva,0,0,0,r,1,r),u=new T.Vector3(),v=new T.Vector3();
    return (a,b)=>{u.fromArray(a);v.fromArray(b);m.position.lerpVectors(u,v,.5);v.sub(u);m.scale.y=v.length()*.61;m.quaternion.setFromUnitVectors(osa,v.normalize());};
  }
  const nohy=[-1,1].map(s=>{
    const r=[kycel+.23,sed+.47,.19*s],loket=[.16,sed+.21,.29*s],p=[motor?.34:.44,motor?1.19:1.05,.268*s];
    cast(bunda,.086)(r,loket);cast(bunda,.072)(loket,p);dil(boty,...p,.071,.061,.052);
    dil(pruh,r[0]-.05,r[1],r[2],.062,.037,.058);
    const stehno=cast(kalhoty,.103),holen=cast(kalhoty,.079),bota=dil(boty,0,0,0,.14,.062,.07);
    return f=>{
      const x=motor?.03:.14*s*Math.sin(f),y=motor?.45:.38+.14*s*Math.cos(f),z=s*(motor?.25:.14);
      const dx=x-kycel,dy=y-sed,l=Math.hypot(dx,dy),k=Math.sqrt(Math.max(.001,.435**2-l*l/4))/l;
      const koleno=[kycel+dx/2-dy*k,sed+dy/2+dx*k,z];
      stehno([kycel,sed,s*.105],koleno);holen(koleno,[x,y,z]);bota.position.set(x+.04,y-.026,z);
    };
  });
  telo.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});
  nohy.forEach(n=>n(0));
  return {telo,krok:f=>{nohy.forEach(n=>n(f));telo.position.z=motor?0:.018*Math.sin(f);}};
}
export function stroj(scena,typ,x,z,h){
  const g=new T.Group(),naklon=new T.Group(),motor=typ==='motorka',j=jezdec(motor);
  j.telo.visible=false;naklon.add(modely[typ].clone(),j.telo);g.add(naklon);g.matrixAutoUpdate=false;g.userData.kola=[];scena.add(g);
  return {typ,x,z,h,start:[x,z,h],v:0,g,c:'#345578',jednostope:true,
    animuj(){
      j.telo.visible=!!this.vl;g.visible=naklon.visible=true;
      naklon.rotation.x=this.vl?T.MathUtils.clamp((this.zt||0)*this.v*.035,-.38,.38):-.08;
      if(this.vl)j.krok((this.ko||0)*1.44);
    }};
}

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
  function dil(barva,x,y,z,s,v,h){
    if(!plasty.has(barva))plasty.set(barva,new T.MeshStandardMaterial({color:barva,roughness:.65}));
    const m=new T.Mesh(new T.SphereGeometry(1,12,10),plasty.get(barva));
    m.position.set(x,y,z);m.scale.set(s,v,h);m.castShadow=true;telo.add(m);return m;
  }
  const bunda=motor?0x283139:0x266383,kalhoty=0x202838,boty=0x151d22,pruh=0xf6b732;
  const sed=motor?.96:1.02,kycel=motor?-.19:-.25;
  const trup=dil(bunda,kycel+.12,sed+.28,0,.165,.365,.238);trup.rotation.z=-.42;
  dil(kalhoty,kycel,sed,0,.165,.132,.18);
  dil(boty,kycel+.27,sed+.61,0,.085,.14,.085);
  dil(motor?boty:0xd19a75,kycel+.32,sed+.76,0,.133,.16,.134);
  dil(motor?0xdf5825:pruh,kycel+.30,sed+.83,0,.165,.123,.155);
  dil(boty,kycel+.44,sed+.78,0,.044,.061,.118);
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
  return {telo,krok:f=>nohy.forEach(n=>n(f))};
}
export function stroj(scena,typ,x,z,h){
  const g=new T.Group(),naklon=new T.Group(),motor=typ==='motorka',j=jezdec(motor);
  naklon.add(modely[typ],j.telo);g.add(naklon);g.matrixAutoUpdate=false;g.userData.kola=[];scena.add(g);
  return {typ,x,z,h,start:[x,z,h],v:0,g,c:'#345578',jednostope:true,
    animuj(){
      j.telo.visible=!!this.vl;
      naklon.rotation.x=this.vl?T.MathUtils.clamp((this.zt||0)*this.v*.035,-.38,.38):-.08;
      if(this.vl)j.krok((this.ko||0)*1.44);
    }};
}

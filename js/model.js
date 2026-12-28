import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const mat=new Map();
export function povrch(typ){
  if(mat.has(typ)) return mat.get(typ);
  const kov=typ==='kov'||typ==='rez', n=256, data=new Uint8Array(n*n*4);
  let seed=1983;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const pole=Float32Array.from({length:n*n},rand);
  function sum(x,y,d){
    const a=Math.floor(x/d),b=Math.floor(y/d),u=x/d-a,v=y/d-b;
    const vz=(i,j)=>pole[i%(n/d)+n*(j%(n/d))];
    return (vz(a,b)*(1-u)+vz(a+1,b)*u)*(1-v)+(vz(a,b+1)*(1-u)+vz(a+1,b+1)*u)*v;
  }
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const f=.48*sum(x,y,32)+.28*sum(x,y,8)+.14*sum(x,y,4)+.1*rand();
    let v=145+85*f+18*rand();
    if(typ==='latka') v+=((x>>1 ^ y>>1)&1?28:-35);
    if(typ==='drevo') v+=Math.sin(y*Math.PI/4+f*18)*22-22;
    if(kov) v-=sum(x,y,2)*34;
    const rez=typ==='rez'?T.MathUtils.smoothstep(f,.43,.65):0;
    data.set([v,v*(1-.76*rez),v*(1-.94*rez),255],4*(x+y*n));
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const m=new T.MeshStandardMaterial({map,vertexColors:true,metalness:kov?.46:.04,roughness:typ==='sklo'?.16:kov?.48:.83});
  mat.set(typ,m);return m;
}
// Složit více malých částí do jediné sítě se sdíleným materiálem.
export function model(){
  const casti=[];
  function dil(g,c,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const barva=new T.Color(c), rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3) barva.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    casti.push(g.index?g.toNonIndexed():g);
  }
  return {dil,
    box:(c,w,h,d,...p)=>dil(new T.BoxGeometry(w,h,d),c,...p),
    val:(c,r,h,...p)=>dil(new T.CylinderGeometry(r,r,h,18),c,...p),
    kruh:(c,r,b,...p)=>dil(new T.TorusGeometry(r,b,6,28),c,...p),
    vej:(c,w,h,d,...p)=>dil(new T.SphereGeometry(1,10,7).scale(w,h,d),c,...p),
    sit:(typ='priroda')=>new T.Mesh(mergeGeometries(casti),povrch(typ))
  };
}

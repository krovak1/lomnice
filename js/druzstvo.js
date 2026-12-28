import * as T from 'three';
import { vyska } from './teren.js';
import { model } from './model.js';
import { PARK, DVUR, SKLAD, RADKY } from './rpg/farma.js';
const pi=Math.PI;
function balik(g,x,y,z) {
  const {val,kruh,sit}=model();
  val(0xc29644,.68,1.43,0,0,0,pi/2);
  for(const a of [-.47,.47]) kruh(0xffe6a1,.678,.022,0,0,a);
  for(const a of [-.72,.72]) for(const r of [.22,.45,.61]) kruh(0x926937,r,.012,0,0,a);
  const b=sit('drevo');g.add(b);b.position.set(x,y,z);return b;
}
function cedule(g,text,z) {
  const c=document.createElement('canvas'); c.width=768; c.height=168;
  const ctx=c.getContext('2d'); ctx.fillStyle='#153f36'; ctx.fillRect(0,0,768,168);
  ctx.strokeStyle=ctx.fillStyle='#fff4cc'; ctx.lineWidth=7; ctx.strokeRect(9,9,750,150);
  ctx.font='bold 72px sans-serif'; ctx.textAlign='center';ctx.fillText(text,384,109,710);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const m=model();
  for(const s of [-1,1]){
    const p=new T.Mesh(new T.PlaneGeometry(3.2,.7),new T.MeshBasicMaterial({map}));
    p.position.set(0,2,z+s*.01);p.rotation.y=s<0?pi:0;g.add(p);
    m.box(0x765030,.11,2.4,.11,s*1.25,1.1,z);
  }
  g.add(m.sit('drevo'));
}
export function druzstvo(scena) {
  const g=new T.Group(), kola=g.userData.kola=[], lak=0x377b42, gum=0x232326, kov=0x4c5352;
  g.matrixAutoUpdate=false; scena.add(g);
  const {box,kruh,val,sit}=model();
  box(kov,3.8,.46,.86,0,.8,0);
  box(lak,1.93,.78,1.03,1.04,1.33,0);
  box(gum,.07,.61,.92,2.03,1.32,0);
  for(let j=-4;j<=4;j++) box(0xa0a097,.04,.57,.023,2.07,1.32,j*.093);
  box(lak,1.8,.15,1.76,-.77,2.84,0);
  box(gum,.6,.22,.59,-.84,1.48,0);
  box(gum,.15,.65,.59,-1.12,1.74,0);
  kruh(gum,.22,.033,-.21,1.86,0,0,1.1);
  val(kov,.07,1.24,1.34,2.18,.38);
  for(const s of [-1,1]){
    for(const x of [-1.52,-.02]) box(kov,.075,1.65,.075,x,2.02,.68*s);
    box(lak,1.77,.12,.58,-1,1.78,s*.91);
    for(const y of [.48,.79,1.1]) box(kov,.5,.055,.4,.18,y,s*.79);
    box(0xfff3c9,.09,.19,.2,2.07,1.52,s*.34);
    box(0xb92721,.08,.14,.24,-1.9,1.77,s*.91);
    for(const [x,r,w] of [[-1,.85,.47],[1.44,.52,.33]]){
      const m=model();
      for(const [a,d,c] of [[r-.035,w,gum],[r*.57,w+.04,0xe6b846],[r*.21,w+.08,kov]])m.val(c,a,d,0,0,0,pi/2);
      for(let j=0;j<18;j++){
        const f=j*pi/9;
        m.box(gum,.09,.083,w,-Math.sin(f)*r,Math.cos(f)*r,0,0,0,f);
      }
      const k=m.sit(); g.add(k);k.position.set(x,r,s*.91);k.rotation.order='YZX';k.userData={r,p:x>0};kola.push(k);
    }
  }
  g.add(sit('kov'));
  const li=model(),vi=model();
  li.box(0xc34024,1.1,.23,4,-2.16,.27,0);vi.box(kov,1.5,.1,1.25,2.33,.46,0);
  const sekacka=li.sit(),naklad=balik(g,2.63,1.16,0),vidle=vi.sit();
  g.add(sekacka,vidle);
  const areal=new T.Group();scena.add(areal);
  function misto([x,z]) {
    const m=new T.Group();m.position.set(x,vyska(x,z),z);areal.add(m);return m;
  }
  cedule(misto(DVUR),'JZD  •  SMĚNY   [E]',1.7);
  cedule(misto(SKLAD),'SKLAD SENA',4.7);
  const sklad=[0,1].map(i=>balik(misto([SKLAD[0]-3-i*2,SKLAD[1]+4]),0,.7,0));
  const seno=[0,2].map(j=>balik(misto(RADKY[j][3]),0,.7,0));
  const steblo=new T.ConeGeometry(.19,.83,4),zelena=new T.MeshStandardMaterial({color:0x91a446});
  const pole=RADKY.flat().map(([x,z])=>{
    const m=misto([x,z]);
    const geo=new T.PlaneGeometry(5,4,5,4).rotateX(-pi/2), pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++) pos.setY(i,vyska(x+pos.getX(i),z+pos.getZ(i))-m.position.y+.06);
    geo.computeVertexNormals();m.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xa49450})));
    const trava=new T.InstancedMesh(steblo,zelena,160);
    for(let i=0;i<160;i++){
      const u=(i%16-7.5)*.303,v=(Math.floor(i/16)-4.5)*.392;
      trava.setMatrixAt(i,new T.Matrix4().makeTranslation(u,vyska(x+u,z+v)-m.position.y+.35,v));
    }
    m.add(trava);return trava;
  });
  const a={typ:'traktor',x:PARK[0],z:PARK[1],h:pi,v:0,y:vyska(...PARK),g,c:'#377b42'};
  function krok(s,ch) {
    areal.visible=Math.hypot(ch.x+230,ch.z+880)<270;
    const k=s?.ukoly.jzd2?.k||0,b=s?.ukoly.jzd3?.k||0;
    sekacka.visible=k>0&&k<=21;
    naklad.visible=vidle.visible=b===2||b===4;
    if(!areal.visible) return;
    const hotovo=s?.hotove.includes('jzd2'), konec=s?.hotove.includes('jzd3');
    pole.forEach((p,i)=>p.visible=!hotovo&&k<=i+1);
    seno.forEach((m,i)=>m.visible=!!hotovo&&!konec&&b<2+i*2);
    sklad.forEach((m,i)=>m.visible=!!konec||b>=3+i*2);
  }
  krok(null,a);return {a,krok};
}

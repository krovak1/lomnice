import * as T from 'three';
import { Hlas } from './hlas.js';
import { model } from '../model.js';

export const repliky = {
  h1_2:'Dnes večer měl kronikář opravit jedinou větu.',
  h2_6:'Na konci pásu chybí pár metrů filmu.',
  h3_1:'Kabát se našel. Po majiteli ani stopa.',
  h4_1:'Dva mrtví. A mezi nimi jedna sklenka.',
  h4_6:'Dopis přišel dvakrát. Pokaždé na jinou adresu.',
  h5_6:'Tentokrát si v kině sedne do první řady i vrah.',
  h6_2:'Dvě vteřiny tmy. A pak už jen prázdné sedadlo.'
};
let povoleno = true;
try { povoleno = localStorage.getItem('lomnice-mezihry') !== 'ne'; } catch {}
export function volbaMeziher(n) {
  const l = document.createElement('label'), c = document.createElement('input');
  c.type = 'checkbox'; c.checked = povoleno;
  c.onchange = () => {
    povoleno = c.checked;
    try { localStorage.setItem('lomnice-mezihry', povoleno ? 'ano' : 'ne'); } catch {}
  };
  l.append(c,' Příběhové mezihry'); n.append(l);
}

// Samostatná scéna ve stejném rendereru. Mapa a pozice hráče se nemění.
function stul(i) {
  const s = new T.Scene(), kamera = new T.PerspectiveCamera(36,1,.01,8);
  const drevo = new T.TextureLoader().load('assets/tex/prkna_diff.webp');
  drevo.colorSpace=T.SRGBColorSpace;
  const deska=new T.Mesh(new T.BoxGeometry(4,.05,4),new T.MeshStandardMaterial({color:0xb78964,map:drevo}));
  deska.position.y=-.026;s.add(deska);
  const {box,val,kruh,sit}=model();
  const papir=0xffe6b7, mosaz=0xe6b46d, ink=0x3e3029;
  if(i===0 || i===4) {
    const kniha=i===0;
    for(const j of [-1,1]) {
      const x=j*.124;
      box(kniha?0x65251d:0x9b7752,.25,.016,.328,x,.01,0);
      box(papir,.238,kniha?.034:.005,.31,x,.035,0);
      for(let k=0;k<12;k++) box(ink,.12+.065*Math.abs(Math.sin(k*17)),.001,.002,x,kniha?.053:.038,k*.018-.085);
      if(!kniha) val(0xa21710,.026,.008,x+.055,.041,.09);
    }
    if(kniha) box(0xa22d1e,.014,.002,.37,.025,.054,.03);
  } else if(i===1||i===5) {
    val(0x241912,.163,.044,0,.026,0);
    for(const y of [.006,.05]) val(0x959184,.17,.005,0,y,0);
    for(let k=0;k<6;k++) val(0x211d19,.039,.002,.105*Math.sin(k*Math.PI/3),.054,.105*Math.cos(k*Math.PI/3));
    val(mosaz,.027,.02,0,.055,0);
    box(0x2b1712,.39,.002,.045,.13,.004,.191);
    for(let k=0;k<30;k++) for(const z of [.174,.208]) box(papir,.007,.001,.004,k*.013-.06,.006,z);
    if(i===5) for(let j=0;j<2;j++) {
      box(papir,.12,.004,.055,-.24,.006,j*.07);
      box(0x983925,.012,.002,.054,-.2,.009,j*.07);
    }
  } else if(i===2) {
    box(0x464939,.44,.05,.33,0,.027,0);
    for(const a of [-1,1]) box(0x393932,.095,.044,.33,a*.196,.054,0,0,a*.12);
    box(0x6a6951,.22,.006,.18,.06,.055,0);
    box(ink,.105,.004,.08,.06,.06,-.076);
    box(0xb08e60,.075,.005,.056,.06,.064,-.076);
    box(0x82785d,.235,.013,.055,.06,.068,-.025);
    val(mosaz,.014,.008,.06,.077,-.025);
  } else if(i===3) {
    val(0xb59965,.064,.012,0,.01,0);
    const sklo=new T.Mesh(new T.CylinderGeometry(.059,.059,.14,36),new T.MeshStandardMaterial({color:0xf6e6c6,transparent:true,opacity:.27,depthWrite:false}));
    sklo.position.y=.085; s.add(sklo);
    val(0x9e4b13,.056,.024,0,.028,0);
    kruh(papir,.059,.003,0,.155,0,Math.PI/2);
    kruh(0xb9ac91,.041,.009,.065,.09,0);
    box(0xffffff,.003,.106,.004,.1,.079,0,0,0,.15);
  } else {
    for(let j=-1;j<=1;j++){
      const x=j*.31;
      box(0x832623,.28,.066,.26,x,.16,0);
      box(0x742120,.28,.29,.06,x,.295,-.115,-.11);
      for(const a of [-1,1]){
        box(ink,.025,.25,.22,x+a*.14,.13,0);
        box(0x93542b,.035,.025,.24,x+a*.14,.26,0);
      }
    }
    box(papir,.1,.003,.045,0,.196,0,0,.46);
  }
  const predmet=sit(i===1||i===5?'kov':i===2||i===6?'latka':'papir');
  const l=new T.PointLight(0xffcb83,1.1,2.4), rim=new T.PointLight(0x94cfff,.8,2);
  rim.position.set(-.42,.37,-.42); s.add(predmet,l,rim,new T.HemisphereLight(0xfff0d7,0x36211c,.62));
  return {
    kresli(ren,t) {
      kamera.aspect=ren.domElement.width/ren.domElement.height;
      kamera.updateProjectionMatrix();
      const a=(i%2?-1:1)*(.65-t*.86), d=(i===3?.62:1.04)*(1-t*.23)/Math.min(1,kamera.aspect*1.12);
      kamera.position.set(Math.sin(a)*d*.69,d*(i===6?.58:i===3?.53:.84),Math.cos(a)*d*.69);
      kamera.lookAt(0,i===6?.18:i===3?.075:.03,0);
      l.position.set(.56-t*.68,.48,.22);
      l.intensity=(i===6?Math.min(1,t*3):1)*(1.1+.04*Math.sin(t*84));
      if(i===1||i===5) predmet.rotation.y=t*(i===1?.7:-1.6);
      ren.render(s,kamera);
    },
    uvolni() { s.traverse(m=>{m.geometry?.dispose();if(m!==predmet)m.material?.dispose();}); drevo.dispose(); }
  };
}

export function mezihra(R,q,po) {
  const i=Object.keys(repliky).indexOf(q.id);
  if(!povoleno||i<0||R.ui.rozhovor||R.boj||R.C.auto()) return po();
  const scena=stul(i);
  let konec=false,cas=0;
  function zavri() {
    if(konec) return;
    konec=true; R.film=null; Hlas.ticho(); scena.uvolni();
    document.body.classList.remove('mezihra');
  }
  R.ui.rekni('n',repliky[q.id],null,()=>{zavri();po();});
  document.body.classList.add('mezihra');
  const dialog=document.querySelector('#dialog'), titul=document.createElement('h3');
  titul.textContent='LOMNICE   /   '+q.jm; dialog.prepend(titul);
  dialog.querySelector('.dal').textContent='Přeskočit  ›';
  Hlas.zaznam(i);
  R.film={zavri,kresli(ren,dt){
    cas+=dt;
    scena.kresli(ren,Math.min(1,cas/5.4));
    if(cas>=5.4) R.ui.dalsi();
  }};
}

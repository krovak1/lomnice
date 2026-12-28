// Dabing: nahrávky z assets/dabing, jméno souboru = otisk hlasu a textu. Bez nahrávek zůstanou titulky.
import { KDO } from './lidi.js';
export const otisk = t => { let h = 0xcbf29ce484222325n; for (const b of new TextEncoder().encode(t)) { h ^= BigInt(b); h = h * 0x100000001b3n & 0xffffffffffffffffn; } return h.toString(16).padStart(16, '0'); };
const PEVNE = { j: ['A', 0, 4], m: ['A', 0, 0], jol: ['V', 10, 8], van: ['A', -12, -8], sim: ['V', -9, -3], hav: ['A', -4, -4], sob: ['A', -10, -14], kol: ['A', -13, -9], pat: ['V', -4, 2], tel: ['A', 6, 6], mer: ['A', -18, -2], far: ['A', -8, -10], pok: ['V', -16, -10], kla: ['V', 2, -2], hro: ['V', -6, 0], kas: ['A', -6, 8], zem: ['A', 4, 0], sta: ['A', 8, 10] };
export const hlasOs = k => { let v = PEVNE[k]; if (!v) { const i = KDO[k]?.i ?? 0, dite = KDO[k]?.rezim == 'z'; v = [i % 2 ? 'V' : 'A', dite ? 55 : (i * 7 % 25) - 12, (i * 5 % 17) - 8]; } const z = n => (n < 0 ? '' : '+') + n; return [v[0] == 'V' ? 'cs-CZ-VlastaNeural' : 'cs-CZ-AntoninNeural', z(v[1]) + 'Hz', z(v[2]) + '%']; };
export const klicHlasu = (k, t) => otisk(hlasOs(k).join('|') + '|' + t);
import { POKYNY } from './pokyny.js';
let sez,a,pozadi,titulek,casovac;
const zapnuto=()=>document.querySelector('#zvuk')?.getAttribute('aria-pressed')!=='false';
function hraj(url,v,k,text) {
  const z=new Audio(url);
  z.volume=Math.max(0,Math.min(1,v)); z.muted=!zapnuto();
  if(text){
    const tempo=((KDO[k]?.i??3)%7-3)*.009;
    z.preservesPitch=true;
    z.playbackRate=1+tempo+(/!$/.test(text)?.045:/…|\.\.\./.test(text)?-.045:k==='m'?-.023:0);
  }
  z.play().catch(()=>{z.chyba=1;});
  return z;
}
export const Hlas={
  async nacti(){
    try{const r=await fetch('assets/dabing/seznam.json');if(r.ok)sez=new Set(await r.json());}
    catch{/* Bez nahrávek zůstávají titulky. */}
  },
  rekni(k,t){
    this.ticho();
    if(k==='n'||!sez?.size)return;
    const i=klicHlasu(k,t);
    if(sez.has(i))a=hraj('assets/dabing/'+i+'.mp3',.95,k,t);
  },
  zaznam(i){this.ticho();a=hraj('assets/mezihry/'+i+'.mp3',.94);},
  pokyn(id){
    this.ticho();
    const [delka,text]=POKYNY[id];
    titulek=document.createElement('div');
    titulek.id='hlasJZD';
    titulek.setAttribute('role','status');
    titulek.textContent=text;
    document.body.append(titulek);
    const z=a=hraj('assets/farma/'+id+'.mp3',.98);
    const skryj=()=>{if(a===z)this.ticho();};
    z.onended=skryj;
    // Při blokovaném přehrávání nech hráči čas na přečtení.
    casovac=setTimeout(()=>{if(z.chyba||z.error||!z.currentTime)skryj();},delka*1000+300);
  },
  ticho(){
    clearTimeout(casovac);
    titulek?.remove();titulek=null;
    a?.pause();a=null;
  },
  opodal(k,t,v){
    const i=sez?.size&&klicHlasu(k,t);
    if(!i||!sez.has(i))return null;
    pozadi?.pause();
    return pozadi=hraj('assets/dabing/'+i+'.mp3',v,k,t);
  }
};
if(typeof document!=='undefined'){
  const b=document.querySelector('#zvuk');
  if(b)new MutationObserver(()=>{
    for(const z of [a,pozadi])if(z)z.muted=!zapnuto();
  }).observe(b,{attributes:true,attributeFilter:['aria-pressed']});
  document.addEventListener('visibilitychange',()=>{
    for(const z of [a,pozadi])if(z){
      if(document.hidden){z.obnovit=!z.paused;z.pause();}
      else if(z.obnovit)z.play().catch(()=>{z.chyba=1;});
    }
  });
}

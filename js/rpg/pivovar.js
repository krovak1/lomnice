import { Hlas } from './hlas.js';
const sladek=[53.7,-2.5], prepazka=[-158.15,41.6], stul=[53.5,-8.4], laborator=[58,-2.9];
const krok=(u,t,zvuk)=>({u,t,zvuk});
function ukol(id,jm,popis,kc,uvod,kroky,po=[]){
  for(const k of kroky){
    k.ma=R=>R.s.ukoly[id]?.potvrzeno===true;
    k.po=R=>{delete R.s.ukoly[id].potvrzeno;};
  }
  return {id,jm,popis,kc,uvodZvuk:uvod,kroky,po,typ:'v',kap:1,xp:70,pivovar:true};
}
export const PIVOVAR=[
  ukol('var1','Slavnost bez etiket','Vyzvedni na poště balík etiket. Přepážka je otevřená od 7 do 20 hodin.',160,'uvod',[
    krok(prepazka,'Vyzvednout etikety na poště (7–20 h)','balik'),
    krok(stul,'Položit etikety na stůl ve stáčírně','bedna'),
    krok(sladek,'Ohlásit dodávku sládkovi','radost')]),
  ukol('var2','Pod tlakem','Najdi příčinu syčení a nech zkontrolovat vzorek.',280,'ventil',[
    krok([58,-8.1],'Zkontrolovat ventil u měděného kotle','hotovo'),
    krok(laborator,'Poradit se v laboratoři','vzorek'),
    krok([60.4,-5.5],'Odebrat vzorek z tanku 02','vzato'),
    krok(laborator,'Předat vzorek k rozboru','rozbor'),
    krok(sladek,'Říct sládkovi výsledek','varka')],['var1'])
];
export function varna(R){
  const {C,s,ui}=R,{x,z}=C.ch;
  if(C.auto())return;
  const blizko=([a,b])=>Math.hypot(x-a,z-b)<1.85;
  const posta=C.uvn()?.n==='Pošta';
  if(!posta&&C.uvn()?.n!=='Pivovar')return;
  const q=PIVOVAR.find(u=>!s.hotove.includes(u.id)), stav=s.ukoly[q?.id], k=q?.kroky[stav?.k];
  const hlas=id=>{R.dos?.stop(8);Hlas.pokyn(id,'varna');};
  if(posta&&blizko(prepazka)&&(s.hod<7||s.hod>=20))
    return {t:'Pošta • otevřeno 7–20 h',tl:'Pošta',f:()=>ui.oz('Přijď mezi sedmou a dvacátou.')};
  if(k&&blizko(k.u))return {t:k.t,tl:'Provést',f(){
    if(stav.potvrzeno)return;
    stav.potvrzeno=true; hlas(k.zvuk); R.overVarnu();
  }};
  if(posta&&blizko(prepazka))return {t:'Pošta • přepážka',tl:'Pošta',f(){
    hlas(Math.random()<.5?'pozdrav':'fronta');
    ui.stranka('Česká pošta',h=>{
      h.append(ui.el('p','','Výdej zásilek • každý den od 7 do 20 hodin.'));
      const b=ui.el('button','tlac','Promluvit s Radmilou');
      b.onclick=()=>{ui.zavri();R.mluv('i129');};h.append(b);
    });
  }};
  if(!posta&&blizko(sladek)&&q)return {t:'Pivovar • '+q.jm,tl:'Sládek',f(){
    ui.stranka(q.jm,h=>{
      h.append(ui.el('p','',q.popis));
      const b=ui.el('button','tlac',stav?'Zopakovat zadání':'Přijmout práci • '+q.kc+' Kč');
      b.onclick=()=>{ui.zavri();if(!stav)R.prijmi(q);s.sleduj=q.id;R.ulozit();hlas(q.uvodZvuk);};h.append(b);
    });
  }};
}

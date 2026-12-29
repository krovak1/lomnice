import {Hlas} from './hlas.js';
// Souřadnice školního křídla v rámu budovy z budovy.json
function bod(u,v){
  const c=Math.cos(.4158),s=Math.sin(.4158);
  return [-527.39+c*u-s*v,336.3+s*u+c*v];
}
const rozhlas=bod(-9,.32);
function mise(id,jm,popis,uvod,po,cile){
  const kroky=cile.map(([u,t],i)=>({u,t,zvuk:String(uvod+i+1),
    ma:R=>R.s.ukoly[id]?.potvrzeno===true,
    po:R=>{delete R.s.ukoly[id].potvrzeno;}
  }));
  return {id,jm,popis,uvod:String(uvod),po,kroky,typ:'v',kap:1,xp:60,kc:120,skola:true};
}
const kvet=bod(16.2,-11.25);
export const SKOLNI=[
  mise('rozhlas','Ztracená premiéra','Najdi nahrávku školního rozhlasu v informatice a vyzkoušej ji v kabinetu.',0,[],[
    [bod(28.8,-.5),'Zkopírovat nahrávku u katedry v informatice'],
    [bod(-9,3.7),'Přehrát záznam v kabinetu']]),
  mise('sazenice','Žíznivé prázdniny','Zjisti, proč vadnou školní sazenice, a zachraň je před prázdninami.',3,['rozhlas'],[
    [kvet,'Prohlédnout sazenice v přírodopisu'],
    [bod(14.2,33.6),'Vyzvednout konev na pultu jídelny'],
    [kvet,'Zalít sazenice v přírodopisu']])
];
export function skola(R){
  const {s,C,ui}=R,q=SKOLNI.find(q=>!s.hotove.includes(q.id));
  if(!q||C.auto()||C.uvn()?.n!=='Základní škola')return;
  const u=s.ukoly[q.id],k=q.kroky[u?.k];
  const blizko=([x,z])=>Math.hypot(C.ch.x-x,C.ch.z-z)<1.7;
  const hlas=i=>{R.dos?.stop(10);Hlas.pokyn(i,'skola');};
  if(k&&blizko(k.u))return {t:k.t,tl:'Provést',f(){
    if(u.potvrzeno)return;
    u.potvrzeno=true;hlas(k.zvuk);R.overVarnu();
  }};
  if(blizko(rozhlas))return {t:'Školní rozhlas • '+q.jm,tl:'Rozhlas',f(){
    ui.stranka(q.jm,h=>{
      const b=ui.el('button','tlac',u?'Zopakovat zadání':'Pomoci škole • 120 Kč');
      b.onclick=()=>{ui.zavri();if(!u)R.prijmi(q);s.sleduj=q.id;R.ulozit();hlas(q.uvod);};
      h.append(ui.el('p','',q.popis),b);
    });
  }};
}

import {Hlas} from './hlas.js';
const zadani={jzd1:'prvni',jzd2:'louka',jzd3:'seno'};
const zaver={jzd1:'hotovo',jzd2:'dest',jzd3:'konec'};
function hlas(R,id){
  R.dos?.stop(8);
  Hlas.pokyn(id);
}
export const DVUR=[-235,-885], PARK=[-222,-885], SKLAD=[-152,-883];
export const RADKY=[-884,-872,-860].map((z,i)=>Array.from({length:7},(_,j)=>[-251-5*(i===1?6-j:j),z]));
const traktor=R=>R.C.auto()?.typ==='traktor';
const blizko=(R,[x,z],r)=>Math.hypot(R.C.auto().x-x,R.C.auto().z-z)<r;
const zastav=(u,t,po)=>({u,t,ma:R=>traktor(R)&&blizko(R,u,4.4)&&Math.abs(R.C.auto().v)<.65,po});
const nasedni={t:'Nastoupit do zeleného traktoru u tabule (E)',u:PARK,ma:traktor};
const vrat=zastav(PARK,'Zaparkovat traktor u tabule a zabrzdit');
function smena(id,jm,popis,kroky,kc,po=[]) {
  return {id,jm,popis,kroky,kc,po,typ:'v',kap:1,xp:75,farma:true,po_:R=>hlas(R,zaver[id])};
}
export const FARMA=[
  smena('jzd1','První směna','Říha nechal ve skříňce klíček. Vyzkoušej brzdy u skladu a vrať traktor na dvůr.',
    [nasedni,zastav(SKLAD,'Zastavit u skladu sena za modrým traktorem',R=>hlas(R,'brzdy')),vrat],110),
  smena('jzd2','Než přijde déšť','Projeď zeleným traktorem všechny tři pásy louky. Žací lišta se spustí sama. Na konci řádku se otoč na souvrati.',
    [nasedni,...RADKY.flat().map((u,i)=>({
      u,t:'Posekat louku • řádek '+(1+Math.floor(i/7))+'/3 • úsek '+(i%7+1)+'/7',
      ma:R=>traktor(R)&&blizko(R,u,3.8),
      po:R=>{if(i%7===6)hlas(R,['otoc','posledni','posekano'][Math.floor(i/7)]);}
    })),vrat],320,['jzd1']),
  smena('jzd3','Seno pod střechu','Zastav u každého balíku. Nakladač ho zvedne, u skladu jej složíš zabrzděním. Dva náklady, pak zpátky na dvůr.',
    [nasedni,...[RADKY[0][3],RADKY[2][3]].flatMap((u,i)=>[
      zastav(u,'Zastavit u balíku '+(i+1)+'/2 na louce',R=>hlas(R,i?'druhy':'nalozeno')),
      zastav(SKLAD,'Dovézt seno ke skladu a zastavit',R=>hlas(R,i?'vylozeno':'dalsi'))
    ]),vrat],410,['jzd2'])
];

export function tabule(R) {
  const {x,z}=R.C.ch;
  if(Math.hypot(x-DVUR[0],z-DVUR[1])>3.7||R.C.auto()) return;
  const aktivni=FARMA.find(q=>R.s.ukoly[q.id]);
  const q=aktivni||FARMA.find(q=>!R.s.hotove.includes(q.id));
  return {t:'JZD • rozpis směn a traktor',tl:'Směny',f(){
    R.ui.stranka('JZD v Sedlišti',h=>{
      const e=R.ui.el;
      h.append(e('h2','',q?.jm||'Směna skončila'),e('p','',q?.popis||'Seno je v suchu. Traktor můžeš dál používat.'));
      function tl(text,f){
        const b=e('button','tlac',text);
        b.onclick=()=>{R.ui.zavri();f();};h.append(b);
      }
      if(q) tl(aktivni?'Sledovat a zopakovat zadání':'Přijmout směnu • '+q.kc+' Kč',()=>{
        if(!aktivni) R.prijmi(q);
        R.s.sleduj=q.id; R.ulozit(); hlas(R,zadani[q.id]);
      });
      tl('Vrátit traktor na dvůr',()=>{R.C.dejTraktor();R.ulozit();R.ui.oz('Traktor stojí 13 m východně od tabule.');});
    });
  }};
}

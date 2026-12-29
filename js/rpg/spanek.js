export function postel(R){
  const {C,ui}=R,b=C.DOMOV.postel,p=C.ch;
  if(!b||R.spi||C.auto()||Math.abs(b[1]-p.y)>1||Math.hypot(p.x-b[0],p.z-b[2])>2.2)return;
  return {t:'Vlastní postel • spát do rána',tl:'Spát',f(){
    if(R.nelzeCekat())return ui.oz('Teď není bezpečné usnout.');
    ui.stranka('Doma • ložnice',h=>{
      h.append(ui.el('p','','Spánek obnoví zdraví a energii. Kdy tě má budík vzbudit?'));
      for(const hod of [6,8,10]){
        const b=ui.el('button','tlac',hod+':00'+(hod<=R.s.hod+.1?' zítra':' dnes'));
        b.onclick=()=>{ui.zavri();usni(R,hod);};h.append(b);
      }
    });
  }};
}
function usni(R,cil){
  const s=R.s, start=s.hod,d=(cil-start+24)%24;
  R.spi=true;
  const e=document.createElement('button');
  e.className='spanek';document.body.append(e);
  const t0=performance.now();
  function konec(){
    if(!e.isConnected)return;
    e.remove();R.spi=false;
    if(s===R.s){R.cekej(cil);R.s.zd=R.maxZd();R.ulozit();}
  }
  e.onclick=konec;
  function snimek(t){
    if(!e.isConnected)return;
    const f=Math.min(1,(t-t0)/4200),h=(start+f*(d<.1?24:d))%24;
    if(f>=1||R.s!==s)return konec();
    const u=Math.sin((h-6)*Math.PI/12),den=Math.max(0,Math.min(1,u*2+.15));
    R.C.nastavCas(h);
    e.style.background='linear-gradient(hsl(222 50% '+(7+52*den)+'%),hsl('+(215-180*(1-Math.min(1,Math.abs(u)*3)))+' 72% '+(20+56*den)+'%) 72%,#142434 73%)';
    e.style.setProperty('--x',((h+6)%12)*8.33+'%');
    e.style.setProperty('--y',65-Math.abs(u)*46+'%');
    e.style.setProperty('--svetlo',u<0?'#dceaff':'#ffdf84');
    e.textContent=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0')+'  ·  Přeskočit';
    requestAnimationFrame(snimek);
  }
  requestAnimationFrame(snimek);
}

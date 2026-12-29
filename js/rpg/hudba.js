// Jediný přehrávač. Při změně prostředí nejprve necháme doznít předchozí skladbu.
import {Hlas} from './hlas.js';
let hlasitost=.24,pristup=false,prehravac,prave,od=0;
if(typeof window!=='undefined'){
  try{const x=localStorage.getItem('lomnice-hudba');if(x!==null&&isFinite(+x))hlasitost=Math.min(1,Math.max(0,+x));}catch{}
  const odemkni=()=>{pristup=true;if(prehravac?.paused&&!document.hidden&&hlasitost)prehravac.play().catch(()=>{});};
  for(const k of ['pointerdown','keydown'])window.addEventListener(k,odemkni);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)prehravac?.pause();else if(pristup&&hlasitost)odemkni();});
}
export function vyber(R,h){
  if(R?.boj||R?.bitka?.bezi||R?.honiSe?.())return 'hon';
  if(/pivovar|hostinec|hospoda|restaurace|pivnice|sýpk/i.test(R?.C?.uvn()?.n||''))return 'lokal';
  return h<6||h>=20||R?.smysly||/zám|rytíř|kaple/i.test(R?.C?.uvn()?.n||'')?'stopy':'namesti';
}
export function hudba(R,h){
  if(!pristup||document.hidden)return;
  const ted=performance.now(),dt=Math.min(.3,(ted-od)/1000);
  if(dt<.08)return;
  od=ted;
  const v=vyber(R,h);
  if(!prehravac){prehravac=new Audio();prehravac.loop=true;prehravac.volume=0;}
  const a=prehravac;
  a.muted=document.querySelector('#zvuk')?.getAttribute('aria-pressed')==='false';
  const pristi=v;
  const cil=pristi===prave&&!R?.spi?hlasitost*(R?.ui?.rozhovor||R?.film||Hlas.mluvi() ? .19 : 1):0;
  a.volume=Math.max(0,Math.min(1,a.volume+Math.max(-dt*.38,Math.min(dt*.18,cil-a.volume))));
  if(!hlasitost){a.pause();return;}
  if(pristi!==prave&&a.volume<.001){
    prave=pristi;a.src='assets/hudba/'+prave+'.mp3';a.play().catch(()=>{});
  }
}
export function volbaHudby(n){
  const l=document.createElement('label'),i=document.createElement('input'),o=document.createElement('span');
  i.type='range';i.min=0;i.max=100;i.value=Math.round(100*hlasitost);
  const ukaz=()=>o.textContent=i.value+' %';
  i.oninput=()=>{hlasitost=i.value/100;ukaz();if(hlasitost&&prehravac?.paused)prehravac.play().catch(()=>{});try{localStorage.setItem('lomnice-hudba',i.value/100);}catch{}};
  ukaz();l.append('Hudba ',i,' ',o);n.append(l);
}

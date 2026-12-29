import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {UKOLY} from '../js/rpg/ukoly.js';
import {novy,uloz,nacti,zeSouboru,doSouboru} from '../js/rpg/stav.js';
const ids=new Set(UKOLY.map(q=>q.id));
assert.equal(ids.size,UKOLY.length);
for(const q of UKOLY){
  assert(q.kroky.length,q.id);
  for(const p of q.po||[])assert(ids.has(p),q.id+' → '+p);
}
const zvuky=JSON.parse(readFileSync('assets/dabing/seznam.json'));
for(const k of zvuky)assert(existsSync('assets/dabing/'+k+'.mp3'),k);
for(let i=0;i<7;i++)assert(existsSync('assets/mezihry/'+i+'.mp3'));
const data=new Map([['lomnice-pribeh-devel','vývojová']]);
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
const s=novy();
assert.deepEqual(zeSouboru(doSouboru(s)),s);
s.ukoly.jzd2={k:4,p:[0]};s.traktor=[-222,-885,Math.PI];
for(const k of [0,1,2,3]){
  assert(uloz(s,k));assert.deepEqual(nacti(k).ukoly,s.ukoly);
}
for(const z of [{ur:0},{inv:null},{traktor:[1]},{ukoly:{jzd2:{k:-1,p:[]}}},{kde:['x',0,0,0]}])
  assert.throws(()=>zeSouboru(doSouboru({...s,...z})));
assert.equal(data.get('lomnice-pribeh-devel'),'vývojová');
localStorage.setItem=()=>{throw Error('quota')};assert.equal(uloz(s),false);
localStorage.setItem=(k,v)=>data.set(k,v);
console.log(UKOLY.length,'úkolů,',zvuky.length,'nahrávek, 7 meziher a testy uložení v pořádku.');

import {FARMA,tabule,DVUR} from '../js/rpg/farma.js';
import {POKYNY} from '../js/rpg/pokyny.js';
import {Hlas} from '../js/rpg/hlas.js';
const pokyny=[], puvodni=Hlas.pokyn;
Hlas.pokyn=id=>pokyny.push(id);
const R={
  C:{ch:{x:DVUR[0],z:DVUR[1]},auto:()=>null},s:novy(),
  prijmi(q){assert(!this.s.ukoly[q.id]);this.s.ukoly[q.id]={k:0};},
  ulozit(){},ui:{el:()=>({}),zavri(){},stranka(_,f){
    const prvky=[];
    f({append:(...el)=>prvky.push(...el)});
    prvky.find(e=>e.onclick).onclick();
  }}
};
for(const q of FARMA){
  tabule(R).f();
  assert.equal(R.s.sleduj,q.id);
  R.s.ukoly[q.id].k=1;
  tabule(R).f();
  assert.equal(R.s.ukoly[q.id].k,1);
  assert.equal(pokyny.pop(),pokyny.at(-1));
  for(const k of q.kroky)k.po?.(R);
  delete R.s.ukoly[q.id];
  R.s.hotove.push(q.id);
  q.po_(R);
}
Hlas.pokyn=puvodni;
assert.deepEqual(pokyny,Object.keys(POKYNY));
assert.equal(pokyny.length,14);
for(const id of pokyny){
  const [delka,text]=POKYNY[id];
  const mp3=readFileSync('assets/farma/'+id+'.mp3');
  assert(text && delka>0 && mp3.length>delka*7000,id);
}
console.log('JZD – 14 replik, tři směny a opakování zadání v pořádku.');

import {zasah,fyzika} from '../js/rpg/hospoda.js';
import {PIVOVAR} from '../js/rpg/pivovar.js';
import {VARNA} from '../js/rpg/repliky.js';
import {vyber} from '../js/rpg/hudba.js';
import {KDO,plan} from '../js/rpg/lidi.js';
assert.deepEqual([zasah(0,0),zasah(0,-110),zasah(0,-182),zasah(204,0)],[50,60,40,0]);
const koule=[{x:100,y:100,u:200,v:0},{x:125,y:100,u:0,v:0},{x:40,y:40,u:0,v:0}];
fyzika(koule,.005);
assert(koule[1].u>190&&koule[0].u<5&&koule[2].pryc);
assert.equal(vyber(null,21),'stopy');
assert.equal(vyber({boj:true},9),'hon');
assert.equal(vyber({C:{uvn:()=>({n:'Pivovar'})}},8),'lokal');
assert.equal(vyber(null,8),'namesti');
for(const k of ['stopy','namesti','lokal','hon'])assert(readFileSync('assets/hudba/'+k+'.mp3').length>300000);
for(const k of ['kolo','motorka'])assert.equal(readFileSync('assets/models/'+k+'.glb').toString('ascii',0,4),'glTF');
for(const k of ['i129','i134','i5'])for(const h of [7,10,19.5])assert.deepEqual(plan(KDO[k],h,1,{vek:35}),['posta','prodava']);
for(const [id,[delka,t]] of Object.entries(VARNA))assert(t&&readFileSync('assets/varna/'+id+'.mp3').length>delka*7000);
for(const q of PIVOVAR){
 assert(VARNA[q.uvodZvuk]);
 const r={s:novy()},z=r.s.ukoly[q.id]={k:0};
 for(const k of q.kroky){
   assert(VARNA[k.zvuk]);assert(!k.ma(r));z.potvrzeno=true;assert(k.ma(r));k.po(r);assert(!k.ma(r));
 }
}
console.log('Pivovar, přepážky, hudba, modely, šipky a kulečník v pořádku.');

import {SKOLNI} from '../js/rpg/skola.js';
import {SKOLA} from '../js/rpg/repliky.js';
import {zachyt} from '../js/rpg/sit.js';
for(const q of SKOLNI){
  assert(ids.has(q.id));
  for(const id of [q.uvod,...q.kroky.map(k=>k.zvuk)]){
    const [delka,t]=SKOLA[id];
    assert(t&&readFileSync('assets/skola/'+id+'.mp3').length>delka*9000);
  }
  const r={s:novy()},u=r.s.ukoly[q.id]={k:0,p:[0]};
  for(const k of q.kroky){
    assert(!k.ma(r));u.potvrzeno=true;assert(k.ma(r));k.po(r);u.k++;
    assert(uloz(r.s,'rychle'));assert.equal(nacti('rychle').ukoly[q.id].k,u.k);
  }
}
for(const a of [1.46,2.17])for(const g of [-1,1])for(const rychlost of [6,11.5,32]){
  const H={x:0,z:0,l:22,a,g:2.6},c=Math.cos(a)*g,z=Math.sin(a)*g;
  const b={x:21*c,z:21*z,y:1,vx:rychlost*c,vz:rychlost*z,vy:0};
  for(let i=0;i<60;i++){
    b.x+=b.vx*.07/rychlost;b.z+=b.vz*.07/rychlost;
    zachyt(H,b,()=>0);assert(b.x*c+b.z*z<23);
  }
  assert.equal(b.gol,g);assert(b.vx*c+b.vz*z<0);
}
console.log('Školní rozhlas, rychlé uložení a sítě v obou směrech v pořádku.');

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
const data=new Map([['lomnice-pribeh','stabilní']]);
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
const s=novy();
assert.deepEqual(zeSouboru(doSouboru(s)),s);
s.ukoly.jzd2={k:4,p:[0]};s.traktor=[-222,-885,Math.PI];
for(const k of [0,1,2,3]){
  assert(uloz(s,k));assert.deepEqual(nacti(k).ukoly,s.ukoly);
}
for(const z of [{ur:0},{inv:null},{traktor:[1]},{ukoly:{jzd2:{k:-1,p:[]}}},{kde:['x',0,0,0]}])
  assert.throws(()=>zeSouboru(doSouboru({...s,...z})));
assert.equal(data.get('lomnice-pribeh'),'stabilní');
localStorage.setItem=()=>{throw Error('quota')};assert.equal(uloz(s),false);
console.log(UKOLY.length,'úkolů,',zvuky.length,'nahrávek, 7 meziher a testy uložení v pořádku.');

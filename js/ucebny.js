import * as N from './nabytek.js';
const obory=['Fyzika','Přírodopis','Literatura','Zeměpis','Informatika','Výtvarná výchova','Hudební výchova','Matematika','Dějepis','Jazyky'];
const barvy=['#247780','#31764a','#914747','#326999','#2b4a75','#bc662f','#633975','#396369','#915b38','#366689'];
export function vybav(S,R,u0,u1,v0,v1,i){
  const u=(u0+u1)/2,c=barvy[i],v=v0+1.4;
  const box=(x,y,z,w,h,d,c,m='plast')=>R.box(m,x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,{c,dno:1});
  R.podlaha('skolniParkety',u0,u1,v0,v1,.012);
  const x=u0<21?20.51:23.49;
  S.cedule.push({t:obory[i].toUpperCase(),f:c,w:1.75,h:.33,p:R.p(x,2.4,[ -26.6,-17.6,-25.6,-15.6,6.4,14.4,21.8,29.4,6.2,15.2 ][i]),a:R.a+(x<22?1:-1)*Math.PI/2});
  // Hodiny, nástěnné lišty a křídy
  const Q=R.pod(u+2.35,v0+.17,0,2.25);
  box(u+2.35,2.04,v0+.16,.42,.42,.06,c);
  box(u+2.35,2.07,v0+.2,.36,.36,.02,'#ece8d6');
  Q.box('plast',-.012,.012,0,.15,.046,.054,{c:'#172330'});
  Q.box('plast',-.11,0,-.01,.01,.046,.054,{c:'#172330'});
  for(const z of [v0+.13,v1-.11])box(u,.08,z,u1-u0,.12,.04,c);
  for(let n=0;n<3;n++)box(u+n*.18,.93,v0+.16,.12,.024,.024,['#fff','#ffec7a','#ffc6de'][n]);
  // Sešity, hřbety učebnic, počítače a laboratorní vzorky
  for(let j=0;j<4;j++)for(const k of [-1,1]){
    const z=v0+3+j*1.35,a=u+k*1.55;
    if(z>v1-.9)continue;
    if(i===4){
      N.pocitac(R,a,.75,z-.14);
      box(a,.75,z+.12,.38,.023,.13,'#30353a');
      box(a+.33,.75,z+.1,.07,.036,.11,'#454e56');
    }else{
      box(a-.29,.75,z,.24,.022,.31,barvy[(i+j+2*k+10)%10]);
      box(a-.29,.772,z,.21,.005,.28,'#fff6df');
      box(a-.1,.75,z,.012,.014,.19,'#cd6332');
      if(i<2){
        R.valec('plast',a+.36,z,.75,.91,.063,.045,10,{c:'#7fbabc'});
        R.valec('plast',a+.36,z,.91,.98,.024,.024,8,{c:'#e1ece0'});
      }else if(i===6){
        box(a+.31,.75,z,.5,.035,.19,'#f8f4e3');
        for(let l=0;l<7;l++)if(l!==2&&l!==6)box(a+.12+l*.064,.785,z-.035,.027,.02,.1,'#202632');
      }else if(i===5){
        R.valec('plast',a+.33,z,.75,.86,.05,.06,8,{c});
        for(let l=0;l<4;l++)box(a+.30+l*.019,.86,z,.014,.07+l*.018,.014,barvy[l]);
      }else for(let l=0;l<(j+i)%3;l++)box(a+.3,.75+l*.045,z,.23,.044,.32,barvy[(i+l)%10]);
    }
  }
  N.pocitac(R,u+1.6,.75,v-.1,Math.PI);
  N.regal(R,u1-2.2,u1-.45,v1-.34,1.82,{jedna:-1,d:.34});
  if(i===1){
    N.stul(R,u-.7,v,1.55,.65);
    for(const a of [-.47,0,.47])N.kvetinac(R.pod(0,0,0,.75),u-.7+a,v,.48);
  }else N.kvetinac(R,u0+.54,v0+.64,1.15);
}
export function chodba(S,R){
  S.cedule.push({t:'ŠKOLNÍ ROZHLAS',f:'#174969',w:2.5,h:.34,p:R.p(-9,2.57,1.08),a:R.a+Math.PI});
  R.box('plast',-9.25,-8.75,1.42,1.79,.94,1.06,{c:'#293748'});
  for(let i=0;i<6;i++)R.box('kov',-9.2,-8.8,1.46+i*.05,1.47+i*.05,.92,.94,{c:'#bac7c7'});
  R.valec('plast',14.2,33.65,1,1.32,.16,.13,14,{c:'#269175'});
  R.box('plast',14.3,14.56,1.19,1.26,33.62,33.69,{c:'#299575'});
  for(const u of [13,15,17,19])N.lavka(R,u,u+1.6,.32,.78);
  for(const v of [-10,2,18,32])N.kvetinac(R,20.95,v,1.25);
}

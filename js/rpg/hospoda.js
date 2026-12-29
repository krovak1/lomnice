// Souřadnice stolu a terče jsou nezávislé na velikosti obrazovky.
function hra(R,nazev,popis,w,h,zacni){
  R.ui.stranka(nazev,box=>{
    const c=document.createElement('canvas'),s=document.createElement('p'),b=document.createElement('button');
    c.width=w;c.height=h;c.style.cssText='max-width:100%;max-height:49vh;display:block;margin:auto;touch-action:none;cursor:crosshair;border-radius:12px';
    b.className='tlac';b.textContent='Nová hra';
    s.setAttribute('role','status');
    box.append(R.ui.el('p','',popis),c,s,b);
    let zrus;
    b.onclick=()=>{zrus?.();zrus=zacni(c,c.getContext('2d'),s);};
    b.click();
  });
}
const tau=2*Math.PI;
function kruh(g,x,y,r,b){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=b;g.fill();}
function bod(c,e){const a=c.getBoundingClientRect();return [(e.clientX-a.left)*c.width/a.width,(e.clientY-a.top)*c.height/a.height];}
const pole=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export function zasah(x,y){
  const r=Math.hypot(x,y),i=Math.floor((Math.atan2(x,-y)/tau*20+20.5))%20;
  return r>191?0:r<9?50:r<20?25:pole[i]*(r>=179?2:r>=105&&r<=117?3:1);
}
export function sipky(R){
  hra(R,'Šipky • šest hodů','Zamiř, podrž a pusť. Ruka se trochu chvěje. Získej alespoň 120 bodů.',470,470,(c,g,s)=>{
    const hody=[];let cil,raf;
    function kresli(){
      g.clearRect(0,0,470,470);g.save();g.translate(235,235);
      kruh(g,0,0,234,'#382318');kruh(g,0,0,227,'#11191e');
      g.font='bold 20px system-ui';g.textAlign='center';g.textBaseline='middle';
      pole.forEach((v,i)=>{
        const a=i*tau/20-Math.PI/2;
        for(const [r,p] of [[191,1],[179,0],[117,1],[105,0]]){
          g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a-tau/40,a+tau/40);g.closePath();
          g.fillStyle=p?(i%2?'#158361':'#c83c31'):(i%2?'#ffe6b7':'#141b20');g.fill();
          g.strokeStyle='#ad9b7c';g.stroke();
        }
        g.fillStyle='white';g.fillText(v,208*Math.cos(a),208*Math.sin(a));
      });
      kruh(g,0,0,20,'#168360');kruh(g,0,0,9,'#cf3835');
      for(const [x,y] of hody){kruh(g,x,y,6,'#111');kruh(g,x,y,4,'#ffe05c');}
      if(cil){const [x,y]=mir();g.strokeStyle='white';g.lineWidth=2;g.strokeRect(x-7,y-7,14,14);}
      g.restore();
      const n=hody.reduce((a,p)=>a+zasah(...p),0);
      s.textContent='Hody '+hody.length+'/6  •  '+n+' bodů'+(hody.length?'  •  '+hody.map(p=>zasah(...p)).join(' + '):'')+(hody.length===6?(n>=120?'  •  Vítězství!':'  •  Zkus to znovu.'):'');
      if(cil&&c.isConnected)raf=requestAnimationFrame(kresli);
    }
    const mir=()=>{const t=performance.now()/215;return [cil[0]-235+13*Math.cos(t),cil[1]-235+10*Math.sin(1.7*t)];};
    c.onpointerdown=e=>{if(cil||hody.length===6)return;c.setPointerCapture(e.pointerId);cil=bod(c,e);kresli();};
    c.onpointermove=e=>{if(cil)cil=bod(c,e);};
    c.onpointercancel=()=>{cil=null;};
    c.onpointerup=()=>{if(!cil)return;hody.push(mir());cil=null;R.Z.hraj('bod');cancelAnimationFrame(raf);kresli();};
    kresli();return ()=>cancelAnimationFrame(raf);
  });
}
const kapsy=[[30,30],[400,30],[770,30],[30,410],[400,410],[770,410]];
export function fyzika(koule,dt){
  for(const a of koule){
    if(a.pryc)continue;
    a.x+=a.u*dt;a.y+=a.v*dt;
    if(kapsy.some(([x,y])=>Math.hypot(x-a.x,y-a.y)<24)){a.pryc=true;a.u=a.v=0;continue;}
    for(const [p,v,max] of [['x','u',757],['y','v',397]]){
      if(a[p]<43||a[p]>max){a[p]=Math.min(max,Math.max(43,a[p]));a[v]*=-.87;}
      a[v]*=Math.exp(-1.22*dt);if(Math.abs(a[v])<3)a[v]=0;
    }
  }
  for(let i=0;i<koule.length;i++)for(let j=i+1;j<koule.length;j++){
    const a=koule[i],b=koule[j];if(a.pryc||b.pryc)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(!d||d>=26)continue;
    const x=dx/d,y=dy/d,q=Math.max(0,(a.u-b.u)*x+(a.v-b.v)*y)*.985;
    a.u-=x*q;a.v-=y*q;b.u+=x*q;b.v+=y*q;
    const k=(26-d)/2;a.x-=x*k;a.y-=y*k;b.x+=x*k;b.y+=y*k;
  }
}
export function kulecnik(R){
  hra(R,'Kulečník • šest koulí','Táhni od bílé proti směru úderu. Delší tah dá větší sílu. Potop šest barevných koulí do 15 ran. Bílá v kapse stojí ránu navíc.',800,440,(c,g,s)=>{
    const L=[],pridej=(x,y,b)=>L.push({x,y,b,u:0,v:0});
    pridej(210,220,'white');
    for(let i=0;i<3;i++)for(let j=0;j<=i;j++)pridej(530+24*i,220+27*(j-i/2),['','#ffc426','#256ad1','#dc3d35','#862bad','#ff7517','#35ad72'][L.length]);
    const a=L[0];let tah,letí=false,ran=0,raf,t0;
    const pocet=()=>L.slice(1).filter(b=>b.pryc).length;
    function kresli(){
      g.fillStyle='#653a21';g.fillRect(0,0,800,440);g.fillStyle='#0c4635';g.fillRect(16,16,768,408);g.fillStyle='#16765c';g.fillRect(30,30,740,380);
      for(const [x,y] of kapsy)kruh(g,x,y,21,'#10151b');
      L.forEach(({x,y,b,pryc},i)=>{if(pryc)return;kruh(g,x+3,y+4,14,'#082c28');kruh(g,x,y,13,b);kruh(g,x-5,y-6,3,'#ffffffaa');if(i){kruh(g,x,y,7,'white');g.fillStyle='#111';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText(i,x,y+3);}});
      if(tah){g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x+tah[0],a.y+tah[1]);g.strokeStyle='#fff4ae';g.lineWidth=3;g.stroke();}
      s.textContent='Rány '+ran+'/15 • V kapsách '+pocet()+'/6'+(letí?'':pocet()===6&&ran<=15?' • Vítězství!':ran>=15?' • Konec hry':'');
    }
    function pohyb(t){
      if(!c.isConnected)return;
      for(let dt=Math.min(.06,(t-t0)/1000);dt>0;dt-=1/180)fyzika(L,Math.min(dt,1/180));t0=t;
      letí=L.some(b=>b.u||b.v);
      if(!letí&&a.pryc){ran++;a.pryc=false;a.y=220;a.x=210;while(L.slice(1).some(b=>!b.pryc&&Math.hypot(b.x-a.x,b.y-a.y)<27))a.x+=28;}
      kresli();if(letí)raf=requestAnimationFrame(pohyb);
    }
    c.onpointerdown=e=>{if(letí||ran>=15||pocet()===6)return;c.setPointerCapture(e.pointerId);tah=[0,0];};
    c.onpointermove=e=>{if(!tah)return;const [x,y]=bod(c,e),m=Math.min(1,210/Math.hypot(a.x-x,a.y-y));tah=[(a.x-x)*m,(a.y-y)*m];kresli();};
    c.onpointercancel=()=>{tah=null;kresli();};
    c.onpointerup=()=>{if(!tah)return;const [x,y]=tah;tah=null;if(Math.hypot(x,y)<5)return;a.u=x*6;a.v=y*6;ran++;letí=true;R.Z.hraj('krok');t0=performance.now();raf=requestAnimationFrame(pohyb);};
    kresli();return ()=>cancelAnimationFrame(raf);
  });
}

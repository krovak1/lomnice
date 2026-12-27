// Kontrola průchodnosti interiérů: vlož do konzole hry spuštěné s ?test. Vypíše místa ve veřejných budovách, kam se od vchodu nedá dojít.
(()=>{const S=t.S(),C=__R.C,G=.3,vp=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const vys=[];const vyska0=t.vyska;const grp=[];
S.uvnitr.forEach((u,ui)=>{const X=u.p.map(q=>q[0]),Z=u.p.map(q=>q[1]),mr=ui==7||ui==8?34:3,x0=Math.min(...X)-mr,x1=Math.max(...X)+mr,z0=Math.min(...Z)-mr,z1=Math.max(...Z)+mr,nx=Math.ceil((x1-x0)/G),nz=Math.ceil((z1-z0)/G);
 const PL=S.plochy.filter(p=>{const a=p.p.map(q=>q[0]),b=p.p.map(q=>q[1]);return Math.max(...a)>x0&&Math.min(...a)<x1&&Math.max(...b)>z0&&Math.min(...b)<z1});
 const vol=(x,z,y)=>{const p={x,y,z};C.vytlac(p,.24);return Math.hypot(p.x-x,p.z-z)<.05};
 const V=new Map(),k=(i,j,y)=>i+','+j+','+Math.round(y*2.5),Q=[];
 const dej=(i,j,y)=>{const q=k(i,j,y);if(V.has(q)||V.has(i+','+j+','+(Math.round(y*2.5)+1))||V.has(i+','+j+','+(Math.round(y*2.5)-1)))return;V.set(q,y);Q.push([i,j,y])};
 const inD=(x,z)=>vp(u.p,x,z)&&!(u.d||[]).some(d=>vp(d,x,z));
 for(let i=0;i<=nx;i++)for(const j of[0,1,nz-1,nz]){const x=x0+i*G,z=z0+j*G,y=vyska0(x,z);if(vol(x,z,y)&&!C.kde(x,z,y+.3))dej(i,j,y)}for(let j=0;j<=nz;j++)for(const i of[0,1,nx-1,nx]){const x=x0+i*G,z=z0+j*G,y=vyska0(x,z);if(vol(x,z,y)&&!C.kde(x,z,y+.3))dej(i,j,y)}
 while(Q.length){const[i,j,y]=Q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>nx||J>nz)continue;const x=x0+I*G,z=z0+J*G;if(!vol(x,z,y)){continue}let g=t.zemPod(x,z,y);if(g-y>.55||y-g>3.2)continue;dej(I,J,g)}}
 // co je uvnitř a kam se nedošlo
 const N=new Map();for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=x0+i*G,z=z0+j*G;if(!inD(x,z))continue;const Y=new Set();for(const p of PL)if(vp(p.p,x,z)&&!(p.d||[]).some(d=>vp(d,x,z))&&!p.r&&p.y>u.y0-.6&&p.y<u.y1)Y.add(Math.round(p.y*100)/100);for(const y of Y){if(!vol(x,z,y))continue;let d=0;for(const e of[-2,-1,0,1,2])if(V.has(i+','+j+','+(Math.round(y*2.5)+e)))d=1;if(!d)N.set(i+','+j+','+y,[i,j,y])}}
 const U=[];while(N.size){const[a,b]=N.entries().next().value;N.delete(a);const L=[b];for(let h=0;h<L.length;h++){const[i,j,y]=L[h];for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const kk=(i+p)+','+(j+q)+','+y;if(N.has(kk)){L.push(N.get(kk));N.delete(kk)}}}const m=L.length*G*G;if(m>2.2){const c=L.reduce((a,q)=>[a[0]+q[0],a[1]+q[1]],[0,0]);U.push({m2:Math.round(m),x:+(x0+c[0]/L.length*G).toFixed(1),z:+(z0+c[1]/L.length*G).toFixed(1),y:+(L[0][2]-u.y0).toFixed(1)})}}
 vys.push({i:ui,n:u.n||'?',ok:Math.round([...V.keys()].filter(q=>{const[i,j]=q.split(',');return inD(x0+i*G,z0+j*G)}).length*G*G),ne:U.sort((a,b)=>b.m2-a.m2).slice(0,14)})});
return vys})()

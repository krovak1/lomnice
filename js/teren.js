// Terén ze skutečných výšek (ČÚZK DMR 5G), povrch z leteckého snímku a masek, obloha.
import * as THREE from 'three';
// rozsah podrobné mapy v metrech: Lomnice až Veselský chlum
export const OB = { x0: -2400, z0: -1000, x1: 1000, z1: 1000, w: 3400, h: 2000, nx: 1701, nz: 1001 };
export const vMape = (x, z, o = 0) => x > OB.x0 + o && x < OB.x1 - o && z > OB.z0 + o && z < OB.z1 - o;
export const V = { d: null, nul: 300, dal: null };
export const U = { uCas: { value: 0 }, uKam: { value: new THREE.Vector3() }, uSl: { value: new THREE.Vector3(0, 1, 0) }, uSlB: { value: new THREE.Color(1, 1, 1) }, uNoc: { value: 0 }, uDoh: { value: 1 }, uVitr: { value: 1 }, tVys: { value: null }, tOrto: { value: null }, tM1: { value: null }, tM2: { value: null }, tM3: { value: null }, tNor: { value: null } };
export function vyska(x, z) { const f = (x - OB.x0) / 2, g = (z - OB.z0) / 2; if (f < 0 || g < 0 || f >= 1700 || g >= 1000) return daleko(x, z); const i = f | 0, j = g | 0, a = f - i, b = g - j, d = V.d, k = j * 1701 + i; return a + b < 1 ? d[k] + (d[k + 1] - d[k]) * a + (d[k + 1701] - d[k]) * b : d[k + 1702] + (d[k + 1701] - d[k + 1702]) * (1 - a) + (d[k + 1] - d[k + 1702]) * (1 - b); }
const daleko = (x, z) => { const f = Math.min(249.99, Math.max(0, (x + 5000) / 40)), g = Math.min(249.99, Math.max(0, (z + 5000) / 40)), i = f | 0, j = g | 0, a = f - i, b = g - j, k = j * 251 + i, d = V.dal; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + 251] * (1 - a) + d[k + 252] * a) * b; };
export async function nactiTeren() { const [a, b] = await Promise.all(['vyska', 'daleko'].map(n => fetch(`data/${n}.bin`).then(r => r.arrayBuffer()))); const h = new Uint16Array(a), k = new Uint16Array(b); V.d = Float32Array.from(h, v => v / 100 + 300); V.dal = Float32Array.from(k, v => v / 50 + 200); }
export const SUM = /* glsl */`
float hsh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float nz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y); }
`;
export const POVRCH = /* glsl */`uniform sampler2D tOrto,tM1,tM2,tM3;
vec3 ortoB(vec2 p,float b){
#ifdef VS_LOD
 return textureLod(tOrto,(p+vec2(2400.,1000.))/vec2(3400.,2000.),b).rgb;
#else
 return texture2D(tOrto,(p+vec2(2400.,1000.))/vec2(3400.,2000.),b).rgb;
#endif
}
vec3 lad(vec3 c){ c.g=max(c.g,(c.r+c.b)*.485); float l=dot(c,vec3(.3,.6,.1)); c.b=min(c.b,max(c.r,c.g)*.86); c=mix(vec3(l),c,1.21); return max(c,vec3(0.))*mix(1.1,.5,smoothstep(.02,.35,l)); }
float zelen(vec3 c){ return smoothstep(-.012,.02,c.g-max(c.r,c.b*1.05)+.006); }
`;
export function teren(scena, tex, KV) { const lehke = KV.lo;
  const n = OB.nx, nz = OB.nz, N = new Uint8Array(n * nz * 4), d = V.d; for (let j = 0; j < nz; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = d[j * n + Math.max(0, i - 1)] - d[j * n + Math.min(n - 1, i + 1)], z = d[Math.max(0, j - 1) * n + i] - d[Math.min(nz - 1, j + 1) * n + i], l = Math.hypot(x, 4, z), q = k * 4; N[q] = 127.5 + x / l * 127; N[q + 1] = 127.5 + z / l * 127; N[q + 3] = 255; }
  const tN = new THREE.DataTexture(N, n, nz); tN.magFilter = THREE.LinearFilter; tN.minFilter = THREE.LinearMipmapLinearFilter; tN.generateMipmaps = true; tN.needsUpdate = true; U.tNor.value = tN;
  const tV = new THREE.DataTexture(d, n, nz, THREE.RedFormat, THREE.FloatType); tV.internalFormat = 'R32F'; tV.needsUpdate = true; U.tVys.value = tV;
  const m = new THREE.MeshStandardMaterial({ roughness: 1, map: tex.trava }); m.userData.klic = 'teren';
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tAsf: { value: tex.asfalt }, tSte: { value: tex.sterk }, tDla: { value: tex.kostky }, tLes: { value: tex.les }, tCes: { value: tex.cesta }, tCeN: { value: tex.cestaN } });
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP=(modelMatrix*vec4(position,1.)).xyz;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv=position.xz;');
    s.fragmentShader = 'varying vec3 vWP; uniform sampler2D tAsf,tSte,tDla,tLes,tNor,tCes,tCeN; uniform float uCas,uDoh;\nfloat vVoda=0.,vHr=1.,vCe=0.,vSi=0.,vPi=0.;\n' + SUM + POVRCH + s.fragmentShader.replace('#include <map_fragment>', `
     vec2 wp=vWP.xz; vec2 mu=(wp+vec2(2400.,1000.))/vec2(3400.,2000.); vec3 m1=texture2D(tM1,mu).rgb, m2=texture2D(tM2,mu).rgb; if(m2.r>.513&&wp.x>-2399.&&wp.x<999.&&abs(wp.y)<999.) discard;
     float dl=length(vWP-cameraPosition), bl=1.-smoothstep(12.+26.*(uDoh-1.),240.*uDoh,dl), nn=nz(wp*1.3)*.6+nz(wp*4.7)*.4;
     vec3 o=ortoB(wp,0.), om=ortoB(wp,3.5); o=lad(o); om=lad(om);
     float ze=smoothstep(.15,.6,zelen(om)); vec3 g=texture2D(map,wp*.45).rgb, g2=texture2D(map,wp.yx*.11+.3).rgb; float gl=dot(mix(g,g2,.4),vec3(.33))/.085;
     vec3 sv=mix(om,o,.45); float lum=dot(sv,vec3(.3,.6,.1)); vec3 tr=mix(sv,vec3(.12,.155,.036)*(.65+lum*3.2),.68)*clamp(gl,.35,2.);
     vec3 st=texture2D(tSte,wp*.35).rgb; vec3 hl=sv*clamp(dot(st,vec3(.33))/.24,.45,1.8);
     vec3 bli=mix(hl,tr,ze); float le=smoothstep(.45,.62,m2.b+(nn-.5)*.12); { vec3 lt=texture2D(tLes,wp*.3).rgb; bli=mix(bli,lt*(.7+.6*nz(wp*.2)),le*.85); }
     o=mix(o,mix(o,vec3(.12,.155,.042)*(.35+lum*4.5),.5),zelen(om)); vec3 c=mix(o,bli,bl*.92+.0);
     float hr=(nn-.5)*.05; float dE=(m1.b*255.-128.)/31.75+(nn-.5)*.5, ce=smoothstep(-.12,.14,dE), nk=nz(wp*.13);
     vec3 ct=mix(texture2D(tCes,wp*.42).rgb,texture2D(tCes,wp.yx*.17+.31).rgb,.35); float ctl=dot(ct,vec3(.33));
     float kol=smoothstep(.12,.42,dE)*(1.-smoothstep(.72,1.02,dE)), stred=smoothstep(.78,1.12,dE);
     vec3 hli=mix(ct*vec3(.8,.76,.72),vec3(.2,.155,.105)*(.55+ctl*2.2),.35+.4*nk); hli*=1.-.34*kol*(1.-smoothstep(60.,220.,dl)*.5); float mok=kol*smoothstep(.7,.82,nz(wp*.35+3.)); hli*=1.-.45*mok;
     c=mix(c,hli,ce*mix(.82,.96,bl)); c=mix(c,mix(vec3(.115,.15,.04)*clamp(gl,.4,1.7),vec3(.15,.12,.07)*clamp(gl,.5,1.5),le*.75),ce*stred*smoothstep(.12,.42,nk+(nn-.5)*.5)*.88);
     { vec3 m3=texture2D(tM3,mu).rgb; float t1=smoothstep(.494,.506,m3.r),t2=smoothstep(.494,.506,m3.g),t3=smoothstep(.48,.52,m3.b+hr); c=mix(c,vec3(.17,.255,.085)*(.9+.2*nz(wp*14.)),t1); c=mix(c,vec3(.36,.125,.065)*(.88+.24*nz(wp*9.)),t2); vec3 pis=vec3(.46,.385,.26)*(.8+.4*nn); if(wp.x>-312.&&wp.x<-108.&&wp.y>484.&&wp.y<634.){ float dP=(m3.b*255.-128.)/31.75, rr=dP*1.15+nz(wp*.11)*1.3; float ko=1.-smoothstep(.1,.3,abs(fract(rr)-.5)); pis=mix(ct*vec3(1.5,1.15,.78),vec3(.33,.235,.135)*(.55+ctl*2.6),.55)*(.82+.4*nz(wp*.7))*(1.-.34*ko*smoothstep(.2,.9,dP)); vPi=t3; } c=mix(c,pis,t3); }
     float si0=smoothstep(.494,.506,m1.r); float ch=smoothstep(.492,.508,m1.g); vec3 dk=texture2D(tDla,wp*.42).rgb; float dkl=dot(dk,vec3(.33))/.2; c=mix(c,mix(vec3(.235,.225,.21),vec3(.27,.235,.2),nz(wp*.05))*mix(1.,clamp(dkl,.4,1.7),bl*.9+.1)*(.85+.3*nz(wp*.21)),ch*(1.-si0));
     float ob=smoothstep(.448,.456,m1.r)*(1.-smoothstep(.496,.503,m1.r))*ch; ob*=1.-smoothstep(120.,260.,dl);
     float si=smoothstep(.492,.512,m1.r+hr*.5*(1.-bl)); vec3 a1=texture2D(tAsf,wp*.28).rgb,a2=texture2D(tAsf,wp.yx*.19+.37).rgb; float ap=smoothstep(.35,.65,nz(wp*.16)); vec3 as=mix(a1,a2,ap); as=max(as,vec3(.088)*smoothstep(.3,.6,nz(wp*.07+5.))); as=mix(as,vec3(dot(as,vec3(.33))),.5)*(.92+.35*nz(wp*.09))*mix(1.,clamp(lum*3.2+.45,.75,1.25),.6); { float kc=0.; if(abs(wp.x+18.)<30.&&abs(wp.y-45.)<32.){ vec2 A=vec2(-34.,27.),B=vec2(-24.,42.),C=vec2(-4.,67.),ab=B-A,bc=C-B; float d1=length(wp-A-ab*clamp(dot(wp-A,ab)/dot(ab,ab),0.,1.)),d2=length(wp-B-bc*clamp(dot(wp-B,bc)/dot(bc,bc),0.,1.)); kc=1.-smoothstep(3.3,3.4,min(d1,d2)); kc=max(kc,step(wp.x,-26.)*step(-44.,wp.x)*step(23.4,wp.y)*step(wp.y,30.)); } if(kc>.01) as=mix(as,texture2D(tDla,wp*.62).rgb*vec3(.52,.55,.6)*(.85+.3*nz(wp*.4)),kc); } c=mix(c,as*1.25,si); c=mix(c,vec3(.36,.35,.33)*(.85+.3*nn),ob); c*=1.-.5*smoothstep(.497,.503,m1.r)*(1.-smoothstep(.503,.53,m1.r))*ch*bl;
     float vo=smoothstep(.49,.53,m2.g+hr*.6)*(1.-si); vVoda=vo; c=mix(c,vec3(.035,.05,.04),vo); c=mix(c,c*.55,smoothstep(.42,.49,m2.g)*(1.-vo)*(1.-si)*.7);
     vHr=mix(1.,.86,si); vHr=mix(vHr,.35,mok*ce*(1.-si)); vCe=max(vPi,ce*(1.-stred*.6))*(1.-si)*(1.-vo); vSi=si; diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(vHr,.06,vVoda);').replace('#include <normal_fragment_maps>', `{ vec4 tn=texture2D(tNor,(wp+vec2(2401.,1001.))/vec2(3402.,2002.)); vec2 q=(tn.rg-.5)*2.; vec3 wn=vec3(q.x,sqrt(max(.01,1.-dot(q,q))),q.y); float f=1.-smoothstep(4.,86.*uDoh,dl); wn+=vec3(nz(wp*7.)-.5,0.,nz(wp*7.+9.)-.5)*.35*f*(1.-vVoda); { float fd=1.-smoothstep(10.,55.*uDoh,dl); if(fd>0.&&vCe+vSi>.01){ vec2 dn=(texture2D(tCeN,wp*(vSi>.5?1.35:.42)).rg*2.-1.)*fd*(vCe*.95+vSi*.3); wn+=vec3(dn.x,0.,-dn.y); } } if(vVoda>.01) wn=mix(wn,normalize(vec3((nz(wp*3.+uCas*.9)-.5)*.14,1.,(nz(wp*3.4-uCas*.7)-.5)*.14)),vVoda); normal=normalize((viewMatrix*vec4(normalize(wn),0.)).xyz); }`); };
  // dlaždice 125 m, hrubá a jemná síť, okraje spuštěné dolů kvůli škvírám
  const D = [], KX = 27, KZ = 16, dx = 1700 / KX, dz = 1000 / KZ; const geom = (ix, iz, k) => { const i0 = Math.round(ix * dx), j0 = Math.round(iz * dz), i1 = Math.round((ix + 1) * dx), j1 = Math.round((iz + 1) * dz), X = [], Zz = []; for (let i = i0; i < i1; i += k) X.push(i); X.push(i1); for (let j = j0; j < j1; j += k) Zz.push(j); Zz.push(j1); const P = [], I = [], w = X.length, h = Zz.length; for (const j of Zz) for (const i of X) P.push(i * 2 + OB.x0, d[j * n + i], j * 2 + OB.z0); for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i, b = a + w; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const o = []; for (let i = 0; i < w; i++) o.push(i); for (let j = 1; j < h; j++) o.push(j * w + w - 1); for (let i = w - 2; i >= 0; i--) o.push((h - 1) * w + i); for (let j = h - 2; j > 0; j--) o.push(j * w); const z0 = P.length / 3, sp = k > 2 ? 5 : 1.5; for (const q of o) P.push(P[q * 3], P[q * 3 + 1] - sp, P[q * 3 + 2]); for (let i = 0; i < o.length; i++) { const e = (i + 1) % o.length; I.push(o[i], o[e], z0 + i, o[e], z0 + e, z0 + i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const nr = new Int8Array(P.length); for (let i = 1; i < nr.length; i += 3) nr[i] = 127; g.setAttribute('normal', new THREE.BufferAttribute(nr, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint8Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeBoundingSphere(); return g; };
  for (let iz = 0; iz < KZ; iz++) for (let ix = 0; ix < KX; ix++) { const me = new THREE.Mesh(geom(ix, iz, 8), m); me.receiveShadow = true; me.name = 'teren'; me.matrixAutoUpdate = false; scena.add(me); D.push({ me, ix, iz, hr: me.geometry, je: null, x: (ix + .5) * dx * 2 + OB.x0, z: (iz + .5) * dz * 2 + OB.z0 }); }
  const lim = lehke ? 155 * KV.doh : Math.max(KV.lod || 330, 330 * KV.doh), naraz = lehke ? 1 : 4;
  // okolí do 5 km
  { const P = [], uv = [], I = [], id = new Map(), G = (i, j) => { const k = j * 251 + i; if (!id.has(k)) { const x = i * 40 - 5000, z = j * 40 - 5000, e = x >= OB.x0 && x <= OB.x1 && Math.abs(z) <= 1000; id.set(k, P.length / 3); P.push(x, e ? vyska(Math.min(999.9, x), Math.min(999.9, z)) - .5 : V.dal[k], z); uv.push((x + 5000) / 1e4, (z + 5000) / 1e4); } return id.get(k); }; for (let j = 0; j < 250; j++) for (let i = 0; i < 250; i++) { if (i >= 65 && i < 150 && j >= 100 && j < 150) continue; const a = G(i, j), b = G(i, j + 1), c = G(i + 1, j), e = G(i + 1, j + 1); I.push(a, b, c, c, b, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); const mm = new THREE.MeshStandardMaterial({ map: tex.daleko, roughness: 1 }); mm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { vec3 c=diffuseColor.rgb; c.g=max(c.g,(c.r+c.b)*.485); c.b=min(c.b,max(c.r,c.g)*.86); diffuseColor.rgb=c*mix(1.05,.5,smoothstep(.02,.35,c.g)); }'); }; const me = new THREE.Mesh(g, mm); me.name = 'okoli'; scena.add(me); }
  let px = 1e9, pz = 0; const fr = [];
  return { krok(k, hned) { if (Math.hypot(k.x - px, k.z - pz) > 12 || hned) { px = k.x; pz = k.z; fr.length = 0; for (const q of D) { const v = Math.hypot(Math.max(0, Math.abs(q.x - px) - 62), Math.max(0, Math.abs(q.z - pz) - 62)) + Math.max(0, k.y - vyska(k.x, k.z) - 60 - (KV.lod ? 150 : 0)) * .6 < lim + (q.je ? 30 : 0); if (v && !q.je) fr.push(q); else q.me.geometry = v ? q.je : q.hr; if (!v && q.je && Math.hypot(q.x - px, q.z - pz) > lim * 2) { q.je.dispose(); q.je = null; } } fr.sort((a, b) => Math.hypot(b.x - px, b.z - pz) - Math.hypot(a.x - px, a.z - pz)); } for (let i = 0; i < (hned ? 999 : naraz) && fr.length; i++) { const q = fr.pop(); q.je = geom(q.ix, q.iz, 1); q.me.geometry = q.je; } } };
}
// Obloha: přechod, slunce, mraky, hvězdy
export function obloha() { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uMr: { value: new THREE.Color() }, uSil: { value: 1 } }, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: `varying vec3 vD; uniform vec3 uZen,uHor,uMr,uSl,uSlB; uniform float uCas,uNoc,uSil; ${SUM} float fb(vec2 p){ return nz(p)*.5+nz(p*2.1+3.)*.25+nz(p*4.3+7.)*.125+nz(p*8.7)*.0625; }
  void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,h),.55)); float s=max(dot(d,uSl),0.); c+=uSlB*(pow(s,900.)*14.*uSil+pow(s,28.)*.10+pow(s,5.)*.075); if(d.y<0.) c=mix(uHor,uHor*.45,min(1.,-d.y*4.));
   if(d.y>.015){ vec2 q=d.xz/(d.y+.12)*1.15+uCas*.0035; float n=fb(q*1.3); float k=smoothstep(.44,.72,n)*smoothstep(.015,.2,d.y); float st=smoothstep(.45,.9,fb(q*1.3+uSl.xz*.18)); c=mix(c,mix(uMr,uMr*.62,st),k*.82); if(uNoc>.3){ vec2 g=d.xz/(d.y+.4)*140.; float r=hsh(floor(g)); c+=step(.9965,r)*smoothstep(.45,.1,length(fract(g)-.5))*uNoc*(1.-k)*.9; } }
   gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` }); const me = new THREE.Mesh(new THREE.IcosahedronGeometry(100, 4), m); me.frustumCulled = false; me.renderOrder = -10; me.name = 'obloha'; return me; }

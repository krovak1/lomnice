// Výstroj: služební pistole, brokovnice, puška s dalekohledem, nůž a pouta. Na lidi se nestřílí, zbraň v tu chvíli sama klesne.
import * as THREE from 'three';
import { model, povrch } from '../model.js';
import { Ram } from '../geo.js';
import { vyska } from '../teren.js';
const PI = Math.PI, ST = { x: 210, z: 280, a: 4.71, n: 'Policejní střelnice' }, STA = [ST, { x: -1911, z: -347, a: PI, n: 'Střelnice Veselí' }], DAL = [9, 15, 22, 32, 46];
export const ZB = {
  pistole: { n: 'Služební pistole', z: 15, cd: .24, nab: 1.4, dal: 120, br: 1, roz: .006, zpet: .022, fov: 48, imp: 5, zv: [1500, .22, .55] },
  brokovnice: { n: 'Brokovnice', z: 5, cd: .85, nab: 2.4, dal: 45, br: 9, roz: .038, zpet: .06, fov: 55, imp: 4, zv: [700, .5, .9], skrin: 1 },
  puska: { n: 'Odstřelovací puška', z: 5, cd: 1.3, nab: 2.2, dal: 500, br: 1, roz: .0006, bezM: .02, zpet: .05, fov: 11, imp: 9, zv: [1000, .75, 1], skrin: 1 },
  nuz: { n: 'Nůž', cd: .5 }, pouta: { n: 'Pouta', cd: .7 }, paint: { n: 'Paintballová pistole', z: 30, cd: .16, nab: 1.6, dal: 60, br: 1, roz: .012, zpet: .006, fov: 55, imp: .6, barva: 1 } };
const PORADI = Object.keys(ZB).filter(k => k != 'paint');
// střelnice za městysem: pult pod stříškou, ocelové terče a dřevěný val
export function strelnice(S) { STA.forEach(q => jedna(S, q)); }
function jedna(S, ST) {
  const y = vyska(ST.x, ST.z) + .02, R = new Ram(S, [ST.x, ST.z], ST.a, y), zem = (u, v) => vyska(...R.w(u, v)) - y;
  R.podlaha('drevo', -2.2, 1.2, -4.4, 4.4, .06, { c: '#8a6a48' }); R.box('drevo', .95, 1.35, .9, .98, -4.2, 4.2, { c: '#9a7348', dno: 1 }); R.kol(.95, 1.35, 0, 1, -4.2, 4.2);
  for (const v of [-4.2, -1.4, 1.4, 4.2]) { R.box('drevo', 1.08, 1.22, -.5, .92, v - .07, v + .07, { c: '#6b4a2c' }); } for (const v of [-4.3, 4.3]) { R.box('drevo', 1.05, 1.2, -1.8, 2.6, v - .07, v + .07, { c: '#6b4a2c' }); R.box('drevo', -2.1, -1.95, -1.8, 2.35, v - .07, v + .07, { c: '#6b4a2c' }); }
  { const q = [R.p(1.9, 2.72, 4.8), R.p(1.9, 2.72, -4.8), R.p(-2.6, 2.3, -4.8), R.p(-2.6, 2.3, 4.8)]; S.q('plech', ...q, { c: '#5b3a2a' }); S.q('plech', q[3], q[2], q[1], q[0], { c: '#5b3a2a' }); }
  for (let i = 0; i < 12; i++) { const v = -6 + i, g = Math.min(zem(51, v), zem(51, v + 1)); R.box('drevo', 50.9, 51.2, g - .4, g + 3.4, v + .02, v + .98, { c: i % 2 ? '#7a5a3a' : '#6d4f33', kol: 1 }); }
  DAL.forEach((d, i) => { const v = [-3, 2.6, -1, 3.2, .4][i], g = zem(d, v); R.box('kov', d - .03, d + .03, g - .3, g + 1.1, v - .03, v + .03, { c: '#4a4f52' }); });
  S.cedule.push({ t: ST.n.toUpperCase(), w: 2.6, h: .42, f: '#1d3a5f', p: R.p(-2.75, 2.15, 0), a: R.a + PI / 2, deska: 1 }); const [x, z] = R.w(-3.4, 2.4); S.mista.push({ n: ST.n, x, z, yaw: -ST.a - PI / 2 });
}
export function vytvorZbrane({ R, C, ui, ch, kam, scena, fyz }) {
  const M = (c, m = .6, r = .42) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }), cerna = M('#1e2124'), ocel = M('#8d9499', .85, .28), drevo = M('#6a4022', 0, .55), kuze = M('#d9a884', 0, .6), rukav = M('#22304a', 0, .9), tmava = M('#101214', .3, .6);
  const bx = (g, m, w, h, d, x, y, z, rx = 0) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); e.position.set(x, y, z); e.rotation.x = rx; g.add(e); return e; }, va = (g, m, r, l, x, y, z, r2 = r) => { const e = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, l, 24).rotateX(PI / 2), m); e.position.set(x, y, z); g.add(e); return e; };
  const ruka = (g, x, y, z, s = 1) => { const caps = (r, l, X, Y, Z, rx, ry, rz) => { const p = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), kuze); p.position.set(X, Y, Z); p.rotation.set(rx, ry, rz); g.add(p); }; const d = new THREE.Mesh(new THREE.CapsuleGeometry(.021, .036, 5, 12), kuze); d.scale.set(.8, 1, 1.45); d.position.set(x + .017 * s, y + .002, z + .004); g.add(d); for (let i = 0; i < 4; i++) caps(.0092 - i * .0005, .03, x - .002 * s, y + .029 - i * .0185, z - .026 + i * .003, 0, .25 * s, PI / 2); caps(.0098, .036, x - .012 * s, y + .036, z + .004, PI / 2 - .25, 0, .15 * s);
    const A = new THREE.Vector3(x + .02 * s, y - .018, z + .028), B = new THREE.Vector3(x + .1 * s, y - .16, z + .4), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.clone().sub(B).normalize()), va2 = (m, r1, r2, a, b) => { const P0 = A.clone().lerp(B, a), P1 = A.clone().lerp(B, b), e = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, P0.distanceTo(P1), 14), m); e.position.copy(P0.add(P1).multiplyScalar(.5)); e.quaternion.copy(q); g.add(e); }; va2(kuze, .02, .024, 0, .2); va2(rukav, .033, .05, .16, 1); va2(tmava, .0345, .035, .15, .19); };
  const T = { paint(g) { va(g, tmava, .013, .26, 0, .008, -.16); bx(g, M('#2f6fc2', .1, .5), .036, .05, .17, 0, 0, -.02); bx(g, tmava, .03, .1, .042, 0, -.07, .02, -.2); const z = new THREE.Mesh(new THREE.SphereGeometry(.052, 16, 12), M('#3a3f42', .1, .5)); z.position.set(0, .075, -.03); z.scale.set(.8, .85, 1.3); g.add(z); va(g, M('#8d9499', .7, .35), .022, .16, 0, -.055, .12); ruka(g, .004, -.08, .03); g.hl = [0, .008, -.3]; g.zak = [.13, -.11, -.36]; g.mir = [0, -.1, -.3]; }, pistole(g) { profil(g,cerna,.03,[[-.155,-.016],[-.155,.008],[-.145,.015],[.023,.015],[.035,.005],[.032,-.016]]);
    for(const s of [-1,1])bx(g,ocel,.002,.013,.046,s*.015,.002,-.046);
      for(let i=0;i<8;i++)bx(g,cerna,.032,.002,.037,0,-.061-i*.008,.018-i*.0016,-.2);
    bx(g, tmava, .028, .02, .17, 0, -.024, -.055); bx(g, tmava, .03, .11, .046, 0, -.08, .02, -.2); va(g, ocel, .007, .02, 0, .002, -.16); bx(g, cerna, .005, .01, .008, 0, .022, -.145); bx(g, cerna, .02, .01, .008, 0, .022, .028); bx(g, tmava, .012, .03, .05, 0, -.045, -.03); ruka(g, .004, -.09, .03); g.hl = [0, .004, -.19]; g.zak = [.13, -.105, -.38]; g.mir = [0, -.05, -.32]; },
    brokovnice(g) { va(g, cerna, .012, .62, 0, .012, -.4); va(g, tmava, .013, .5, 0, -.016, -.34); profil(g,cerna,.036,[[-.12,.024],[.054,.024],[.082,.005],[.063,-.031],[-.12,-.026]]);
    for(const s of [-1,1])bx(g,ocel,.002,.022,.097,s*.018,0,-.034); va(g, drevo, .021, .17, 0, -.018, -.34, .021); bx(g, drevo, .034, .06, .1, 0, -.03, .11, .35); bx(g, drevo, .036, .085, .24, 0, -.068, .25, .1); ruka(g, .004, -.062, .09); ruka(g, -.012, -.05, -.33, -1); g.hl = [0, .012, -.72]; g.zak = [.15, -.15, -.32]; g.mir = [0, -.052, -.3]; },
    puska(g) { va(g, cerna, .0095, .66, 0, .008, -.48); va(g, tmava, .015, .07, 0, .008, -.83); profil(g,drevo,.044,[[-.39,0],[.065,0],[.12,-.033],[.075,-.075],[-.035,-.043],[-.34,-.037]]);
    profil(g,drevo,.044,[[.064,-.037],[.18,-.008],[.33,-.011],[.376,-.023],[.367,-.113],[.27,-.095],[.137,-.063],[.08,-.103],[.052,-.088]]);
    bx(g,tmava,.046,.017,.14,0,-.012,.253); bx(g, cerna, .03, .06, .07, 0, -.07, -.07); va(g, cerna, .016, .22, 0, .062, -.06); va(g, cerna, .026, .06, 0, .062, -.19, .023); va(g, cerna, .021, .05, 0, .062, .07); bx(g, cerna, .012, .03, .02, 0, .035, -.12); bx(g, cerna, .012, .03, .02, 0, .035, 0); ruka(g, .004, -.07, .09); ruka(g, -.012, -.062, -.3, -1); g.hl = [0, .008, -.88]; g.zak = [.15, -.16, -.32]; g.mir = [0, -.062, -.24]; },
    nuz(g) { const s = new THREE.Shape(); s.moveTo(0, -.012); s.lineTo(.13, -.012); s.quadraticCurveTo(.165, -.004, .172, .012); s.lineTo(0, .012); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .003, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0008, bevelSegments: 1 }), ocel); e.rotation.y = PI / 2; e.position.set(-.0015, 0, -.03); g.add(e); bx(g, tmava, .014, .034, .01, 0, 0, -.028); bx(g, drevo, .018, .026, .1, 0, 0, .022); ruka(g, .002, -.008, .03); g.zak = [.17, -.15, -.38]; },
    pouta(g) { for (const [x, z, q] of [[-.035, -.05, .3], [.04, .0, -.4]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.036, .0052, 8, 26), ocel); t.position.set(x, -.03, z); t.rotation.set(.35, q, 0); g.add(t); bx(g, ocel, .02, .024, .012, x + (x < 0 ? .026 : -.026), .002, z); } for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.0085, .0022, 6, 12), ocel); t.position.set(-.012 + i * .012, .012, -.034 + i * .009); t.rotation.y = i % 2 * 1.5; g.add(t); } ruka(g, .02, .008, .035); g.zak = [.15, -.14, -.36]; } };
  function detaily(k,g){
    const {box,val,kruh,sit}=model(), kov=0x828b93, gum=0x20252c, mosaz=0xe6b46d;
    if(k==='pistole'){
      for(const s of [-1,1]){
        for(let j=0;j<7;j++) box(kov,.0016,.026,.0018,s*.015,0,.027-j*.004,.19);
        box(0xe4f6b6,.004,.004,.002,s*.007,.023,.032);
      }
      box(0x42474a,.019,.002,.04,0,.017,-.052);
      box(0xe49643,.003,.003,.003,0,.024,-.14);
      va(g,tmava,.0048,.002,0,.002,-.171);
      kruh(kov,.006,.001,0,.002,-.17);
    }else if(k==='brokovnice'){
      for(let j=0;j<11;j++) kruh(0x542a17,.021,.0017,0,-.018,-.406+j*.013);
      box(kov,.005,.004,.55,0,.025,-.4);
      val(mosaz,.003,.006,0,.029,-.671);
      for(const z of [-.54,-.48]) kruh(kov,.012,.0015,0,.012,z);
      box(gum,.038,.086,.016,0,-.08,.369,.1);
    }else if(k==='puska'){
      for(const z of [-.12,0])kruh(kov,.017,.0026,0,.062,z);
      val(gum,.013,.018,0,.082,-.062);val(kov,.014,.003,0,.091,-.062);
      for(let j=0;j<6;j++) kruh(0x414951,.021,.001,0,.062,.06+j*.005);
      va(g,M('#235064',.5,.12),.018,.002,0,.062,.095);
      box(0x13181a,.043,.1,.018,0,-.065,.375,.08);
    }else if(k==='nuz'){
      for(const z of [-.012,.052]) val(mosaz,.003,.021,0,0,z,0,0,PI/2);
      box(kov,.02,.031,.004,0,0,-.021);
    }else if(k==='paint'){
      for(let i=0;i<4;i++)kruh(0x58abdc,.014,.002,0,.008,-.27+.012*i);
    }else return;
    g.add(sit('kov'));
  }
  const textura=n=>{
    const t=new THREE.TextureLoader().load('assets/tex/'+n+'.jpg');
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  };
  drevo.map=textura('wood_table_001');drevo.color.setHex(0xc89164); rukav.map=povrch('latka').map;
  cerna.map=textura('metal_plate');cerna.color.setHex(0x566373);
  ocel.map=tmava.map=cerna.map;
  // Tvarované bočnice a pažby místo hranolů.
  function profil(g,m,sirka,body){
    const s=new THREE.Shape(body.map(([z,y])=>new THREE.Vector2(-z,y)));
    const geo=new THREE.ExtrudeGeometry(s,{depth:sirka-.004,bevelSegments:3,bevelThickness:.002,bevelSize:.002});
    geo.translate(0,0,-sirka/2+.002);geo.rotateY(Math.PI/2);
    g.add(new THREE.Mesh(geo,m));
  }
  const G = {}, nese = new THREE.Group(); kam.add(nese); if (!kam.parent) scena.add(kam); const mod = k => G[k] ||= (() => { const g = new THREE.Group(); T[k](g); detaily(k,g); g.traverse(o => { o.frustumCulled = false; }); nese.add(g); g.visible = false; return g; })();
  // záblesk a obláčky prachu
  const sp = (c0, c1) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
  const zab = new THREE.Sprite(new THREE.SpriteMaterial({ map: sp('rgba(255,240,190,1)', 'rgba(255,140,30,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); zab.visible = false; nese.add(zab); const pt = sp('rgba(205,192,168,.9)', 'rgba(205,192,168,0)'), PR = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false })); s.visible = false; s.t = 0; scena.add(s); return s; }); let pi = 0; const prach = (x, y, z, v = .5) => { const s = PR[pi++ % PR.length]; s.position.set(x, y, z); s.t = .55; s.v = v; s.visible = true; };
  // terče
  const kSt = () => Math.min(...STA.map(q => Math.hypot(ch.x - q.x, ch.z - q.z))), TR = STA.flatMap(ST => { const osa = new Ram({}, [ST.x, ST.z], ST.a, vyska(ST.x, ST.z) + .02); return DAL.map((d, i) => { const v = [-3, 2.6, -1, 3.2, .4][i], [x, z] = osa.w(d, v), y = vyska(x, z) + 1.12, g = new THREE.Group(), r = .2 + i * .035; for (const [q, c, o] of [[r, '#e9e6da', 0], [r * .66, '#b3251e', .012], [r * .3, '#f3d04a', .022]]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(q, q, .02, 28).rotateX(PI / 2), M(c, .25, .5)); e.position.set(0, r, o); g.add(e); } g.position.set(x, y, z); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan2(osa.w(0, 0)[0] - osa.w(1, 0)[0], osa.w(0, 0)[1] - osa.w(1, 0)[1]); scena.add(g); return { g, r, x, y: y + r, z, d, pad: 0, k: 0 }; }); });
  const hud = document.createElement('div'); hud.id = 'zbr'; hud.hidden = true; const kr = document.createElement('div'); kr.id = 'zam'; kr.hidden = true; const op = document.createElement('div'); op.id = 'optika'; op.hidden = true; document.body.append(hud, kr, op);
  let v = null, cd = 0, nab = 0, zpet = 0, zt = 0, sek = 0, mir = false, fov0 = 70, za = 0, hl = 0, hra = null, sirka = 0; const Zas = {}; for (const k in ZB) Zas[k] = ZB[k].z;
  const smi = () => C.rezim() == 'chuze' && !C.auto() && !ui.rozhovor && !R.boj && !ui.otevreno && !ch.plave && !C.fotbal(), smer = new THREE.Vector3(), prav = new THREE.Vector3(), nah = new THREE.Vector3();
  const mam = k => !ZB[k].skrin || !R.bezi || R.s.mista['Policie (na radnici)'] || R.test == 2; const text = () => { const z = v && ZB[v]; hud.hidden = !v; if (z) hud.innerHTML = `<b>${z.n}</b>${z.z ? `<span>${nab > 0 ? 'nabíjím' : Zas[v] + ' / ' + z.z}</span>` : ''}${hra ? `<em>Terče: ${hra.b} bodů, ${Math.ceil(hra.t)} s</em>` : ''}`; document.body.classList.toggle('zbran', !!v); };
  const pov = (t, d = 2.2) => { if (hl > 0) return; hl = 1.6; ui.oz(t, d); };
  // lidé v dráze: nejmenší vzdálenost paprsku od postavy
  const naLidi = (o, s, dal, r) => { let n = null, m = dal; for (const p of C.lid.L) { if (p.skryt || !p.vid || p.nepritel || v == 'paint' || !p.g?.root.visible) continue; const dx = p.x - o.x, dz = p.z - o.z, t = dx * s.x + dz * s.z, l = s.x * s.x + s.z * s.z, k = t / l; if (k < 0 || k > m) continue; const ex = o.x + s.x * k - p.x, ez = o.z + s.z * k - p.z, y = o.y + s.y * k - p.y; if (Math.hypot(ex, ez) < r + k * .004 && y > -.4 && y < 2.2) { m = k; n = p; } } return n && [n, m]; };
  const skv = Array.from({ length: 36 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#2f6fc2', roughness: .3 })); m.visible = false; scena.add(m); return m; }); let si = 0; const flek = (x, y, z) => { const m = skv[si++ % skv.length]; m.position.set(x, y, z); m.scale.set(1, 1, 1).multiplyScalar(.6 + Math.random() * .6); m.visible = true; };
  const zed = (x, y, z) => { if (y < vyska(x, z)) return true; let n = 0; for (const h of [y - 1.7, y - .42]) { const p = { x, y: h, z }; C.vytlac(p, .02); if (Math.abs(p.x - x) + Math.abs(p.z - z) > 1e-4) n++; } if (n == 2) return true; const g = C.zemPod(x, z, y); return y < g && y > g - .3; };
  const paprsek = (o, s, dal) => { let t = .3; while (t < dal) { const k = t < 40 ? .16 : t < 140 ? .4 : 1.2; if (zed(o.x + s.x * t, o.y + s.y * t, o.z + s.z * t)) return t; t += k; } return dal; };
  const koule = (o, s, c, r) => { const dx = c.x - o.x, dy = c.y - o.y, dz = c.z - o.z, t = dx * s.x + dy * s.y + dz * s.z; return t > 0 && Math.hypot(dx - s.x * t, dy - s.y * t, dz - s.z * t) < r ? t : 1e9; };
  const vystrel = () => { const Z = ZB[v]; if (nab > 0) return; if (Zas[v] < 1) return X.nabij(); kam.getWorldDirection(smer); prav.setFromMatrixColumn(kam.matrixWorld, 0); nah.setFromMatrixColumn(kam.matrixWorld, 1); const o = kam.position, vol = paprsek(o, smer, Math.min(Z.dal, 220)), L = naLidi(o, smer, vol, v == 'brokovnice' ? 1.3 : .55); if (L) { za = .9; cd = .5; return pov(L[1] < 25 ? 'Na lidi se nemíří. Skláníš zbraň.' : 'V dráze někdo stojí.'); }
    Zas[v]--; cd = Z.cd; zpet = 1; zt = .05; ch.pit = Math.min(1.5, ch.pit + Z.zpet * (mir ? .6 : 1)); Z.barva ? C.Z.ton?.('kryt') : C.Z.vystrel?.(...Z.zv); let zasah = 0; const ZI = [...(R.bitka?.zivi() || []), ...(Z.barva ? [] : R.lov?.zivi() || [])]; const ro = mir ? Z.roz * (v == 'brokovnice' ? .75 : .35) : Z.bezM || Z.roz; for (let i = 0; i < Z.br; i++) { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * ro, s = smer.clone().addScaledVector(prav, Math.cos(a) * q).addScaledVector(nah, Math.sin(a) * q).normalize(); let t = i ? Math.min(Z.dal, paprsek(o, s, Z.dal)) : paprsek(o, s, Z.dal), c = null; for (const T of TR) { if (T.pad > 0) continue; const k = koule(o, s, T, T.r); if (k < t + .4) { t = k; c = T; } } let f = null; for (const b of fyz()?.T || []) { if (Math.abs(b.x - o.x) + Math.abs(b.z - o.z) > 260) continue; const k = koule(o, s, b, b.D.r * 1.1); if (k < t) { t = k; f = b; c = null; } }
      let zv = null; for (const q of ZI) { const k = koule(o, s, q, q.r); if (k < t) { t = k; zv = q; c = f = null; } } if (zv) { zv.zasah(v == 'brokovnice' ? .45 : v == 'puska' ? 3 : 1, v); zasah++; } if (Z.barva && t < Z.dal - .5) { flek(o.x + s.x * t, o.y + s.y * t, o.z + s.z * t); continue; } if (c) { c.pad = hra ? 2.6 : 4; zasah++; C.Z.cink?.(); if (hra) { hra.b += Math.round(c.d / 3); hra.z++; } } else if (f) { const q = Z.imp / Math.sqrt(f.D.m); fyz().impuls(f, s.x * q, 1 + q * .25, s.z * q); zasah++; } if (t < Z.dal - .5) prach(o.x + s.x * (t - .06), o.y + s.y * (t - .06), o.z + s.z * (t - .06), c || f || zv ? .25 : .5); } if (Z.barva) { text(); return zasah; } R.lov?.vystrel();
    R.poVystrelu?.(kSt() < 70); text(); return zasah; };
  const X = R.zb = { zed, get v() { return v; }, Zas, TR, ST, get mir() { return mir; }, get hra() { return hra; }, get kryt() { return !!v && !!ZB[v].z; },
    vezmi(k) { if (typeof k == 'number') k = PORADI[k - 1]; if (k === v || !k) k = null; if (v == 'paint' && k && R.bitka?.b?.paint) return; if (k && !smi() && k != 'paint') return; if (k && !mam(k)) return ui.oz(`${ZB[k].n} je ve zbrojní skříni na služebně na radnici. Nejdřív se tam zastav.`, 4); X.miri(false); if (v) mod(v).visible = false; v = k; nab = 0; sek = 0; za = .6; if (v) mod(v).visible = true; if (v == 'paint') Zas.paint = ZB.paint.z; text(); return !!v; }, dalsi() { let i = v ? PORADI.indexOf(v) + 1 : 0; while (i < PORADI.length && !mam(PORADI[i])) i++; X.vezmi(PORADI[i] || v); },
    nabij() { const Z = v && ZB[v]; if (!Z?.z || nab > 0 || Zas[v] == Z.z) return; nab = Z.nab; X.miri(false); C.Z.ton?.('kryt'); text(); }, miri(z) { if (z && !(v && ZB[v].z && smi() && nab <= 0)) return false; if (z == mir) return true; if (z) fov0 = kam.fov; mir = z; if (!z) { kam.fov = fov0; kam.updateProjectionMatrix(); } return true; },
    pouzij() { if (!v || !smi() || cd > 0) return !!v; if (ZB[v].z) { vystrel(); return true; } cd = ZB[v].cd; sek = 1; const p = C.lid.nejblizsi(ch.x, ch.z, ch.y, ch.yaw); if (v == 'pouta') { if (p) pov(R._hon?.()?.f == 'bezi' ? 'Ještě kousek!' : ['Nemáš ho za co zatknout.', '„Šéfe, já nic neudělal!“', 'Pouta si nech na toho, kdo utíká.'][Math.random() * 3 | 0]); return true; } if (p) { pov('Na lidi ne. Nůž je na houby a bylinky.'); return true; } C.Z.ton?.('kryt'); const b = fyz()?.blizko(ch.x, ch.z, ch.y); if (b) fyz().impuls(b, -Math.sin(ch.yaw) * 2, .8, -Math.cos(ch.yaw) * 2); return true; },
    hint() { if (hra || !v || !ZB[v].z) { if (!hra && kSt() < 3.2) return { t: 'připravit pistoli', f: () => X.vezmi('pistole') }; return null; } return kSt() < 3.2 ? { t: 'začít cvičnou střelbu', f: () => { hra = { t: 45, b: 0, z: 0 }; Zas[v] = ZB[v].z; TR.forEach(c => c.pad = 0); ui.oz('45 sekund. Čím dál terč, tím víc bodů.', 4); text(); } } : null; },
    krok(dt) { cd -= dt; hl -= dt; za = Math.max(0, za - dt * 1.6); if (nab > 0 && (nab -= dt) <= 0) { Zas[v] = ZB[v].z; text(); } const g = v && mod(v), ok = smi(); nese.visible = !!g && ok && !(mir && v == 'puska'); if (mir && !ok) X.miri(false); if (v && R.boj) X.vezmi(null); kr.hidden = !(v && ZB[v].z && ok && !(mir && v == 'puska')); op.hidden = !(mir && v == 'puska' && ok);
      if (mir) { const c = ZB[v].fov; kam.fov += (c - kam.fov) * Math.min(1, dt * 13); kam.updateProjectionMatrix(); } if (g) { const r = Math.hypot(ch.vx, ch.vz), b = mir ? .15 : 1, c = mir ? g.mir : g.zak; zpet *= Math.exp(-dt * 11); sek = Math.max(0, sek - dt * 3); const S = Math.sin(sek * PI), nb = nab > 0 ? Math.sin(Math.min(1, (1 - Math.abs(nab / ZB[v].nab * 2 - 1)) * 2) * PI / 2) : 0; sirka += ((mir ? 1 : 0) - sirka) * Math.min(1, dt * 12); const P = i => g.zak[i] + ((g.mir || g.zak)[i] - g.zak[i]) * sirka; g.position.set(P(0) + Math.cos(ch.bob || 0) * .006 * b * Math.min(1, r) - S * (v == 'nuz' ? .16 : 0), P(1) + Math.abs(Math.sin(ch.bob || 0)) * .008 * b * Math.min(1, r) - za * .26 - nb * .07, P(2) + zpet * .05 - S * .13); g.rotation.set(zpet * .16 - za * .7 - nb * .5, (1 - sirka) * .05 + S * (v == 'nuz' ? .9 : 0), v == 'nuz' ? .25 + S * .5 : nb * .35); void c; if (g.hl) { zab.position.set(g.position.x + g.hl[0], g.position.y + g.hl[1], g.position.z + g.hl[2]); const q = v == 'pistole' ? .13 : .24; zab.scale.set(q, q, 1); } } zt -= dt; zab.visible = zt > 0 && !!g;
      for (const s of PR) if (s.visible) { s.t -= dt; if (s.t <= 0) s.visible = false; else { const q = s.v * (.25 + (1 - s.t / .55) * .9); s.scale.set(q, q, 1); s.material.opacity = s.t / .55 * .85; s.position.y += dt * .25; } } for (const c of TR) { c.pad -= dt; c.k += ((c.pad > 0 ? 1 : 0) - c.k) * Math.min(1, dt * (c.pad > 0 ? 16 : 5)); c.g.rotation.x = -c.k * 1.45; }
      if (hra) { const p = Math.ceil(hra.t); hra.t -= dt; if (Math.ceil(hra.t) != p) text(); if (hra.t <= 0 || kSt() > 14) { const h = hra; hra = null; text(); const s = R.bezi && R.s, r = s?.strelba || 0; ui.velke(`${h.b} bodů`, h.b > r && s ? 'Nový osobní rekord' : `Zásahů: ${h.z}`); if (s) { if (h.b > r) s.strelba = h.b; if (h.b >= 60 && s.volby.strDen !== s.den) { s.volby.strDen = s.den; R.xp(40); } R.ulozit(); } } } } };
  return X;
}

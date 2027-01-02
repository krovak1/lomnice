// Živé město: kdo kde bydlí, co v kterou hodinu dělá a kde přesně při tom stojí nebo sedí.
import { LIDI, KDO, MISTA, BODY, plan, PLANX } from './lidi.js';
import { STANKY } from './stavby.js';
import { setkani } from './hovory.js';
import { vyska } from '../teren.js';
const PI = Math.PI, SEDI = new Set(['sedi', 'pije', 'cte', 'mluvi']);
export function vytvorZivot({ S, lid, B, sedadla, vytlac, zemPod, kde, kUlici, voda, obsazeno, chodcu }) {
  const os = {}; for (const o of LIDI) { const p = lid.L[o.i]; if (!p) continue; p.obyv = o; p.skryt = 1; p.s = null; p.stoji = 0; o.p = p; os[o.k] = p; }
  lid.L.forEach((p, i) => { if (!p.obyv) { p.obyv = { k: 'x' + i }; p.skryt = 1; p.cil = null; } });
  const M = {}; for (const m of S.mista) M[m.n] ||= m; const stred = u => u.p.reduce((a, q) => [a[0] + q[0] / u.p.length, a[1] + q[1] / u.p.length], [0, 0]);
  const kotva = k => { if (Array.isArray(k)) return { x: k[0], z: k[1], ty: k[2] ?? null }; if (BODY[k]) return { x: BODY[k][0], z: BODY[k][1], ty: null }; if (KO[k]) return KO[k]; const m = M[MISTA[k] || k]; if (!m) return null; const o = { x: m.x, z: m.z, ty: m.ty ?? null, box: m.box, ob: m.ob }; if (o.ty != null && !kde(o.x, o.z, o.ty + .3)) { let ok = 0; for (let i = 1; i < 160 && !ok; i++) { const r = .55 * Math.sqrt(i), f = i * 2.4, x = m.x + Math.cos(f) * r, z = m.z + Math.sin(f) * r, u = kde(x, z, o.ty + .3); if (u && Math.abs(zemPod(x, z, o.ty + .3) - o.ty) < .1) { const p = { x, y: o.ty, z }; vytlac(p, .5); if (Math.hypot(p.x - x, p.z - z) < .02) { o.x = x; o.z = z; ok = 1; } } } } return KO[k] = o; }; const KO = {};
  // volné místo: nic nepřekáží, stejná podlaha, stejná místnost
  const volno = (x, z, ty, uv, r = .3) => { if (!uv && ty == null && obsazeno(x, z, .15)) return null; const y = ty ?? vyska(x, z), p = { x, y, z }; vytlac(p, r); if (Math.hypot(p.x - x, p.z - z) > .03) return null; const g = zemPod(x, z, y + .25); if (Math.abs(g - y) > .3) return null; const u = kde(x, z, g + .2); if (uv ? u !== uv : u) return null; if (!uv && voda(x, z)) return null; return g; };
  // každé místo má jen jeden člověk: počítá se, kde kdo doopravdy je i kam zrovna jde
  const zabr = (x, z, y, kdo, r = .56) => { for (const p of lid.L) { if (p === kdo || p.skryt || !p.cil) continue; const c = p.cil; if (Math.abs(c.x - x) < r && Math.abs(c.z - z) < r && Math.hypot(c.x - x, c.z - z) < r && (y == null || c.y == null || Math.abs(c.y - y) < 1.2)) return true; if (!p.tr && Math.abs(p.x - x) < r && Math.abs(p.z - z) < r && Math.hypot(p.x - x, p.z - z) < r && (y == null || Math.abs(p.y - y) < 1.2)) return true; } return false; };
  const vedle = (g, kdo) => { if (!g || g.sed || !zabr(g.x, g.z, g.y, kdo, .62)) return g; const uv = g.y != null ? kde(g.x, g.z, g.y + .3) || null : null; for (let i = 2; i < 90; i++) { const q = .42 * Math.sqrt(i), f = i * 2.39996 + (kdo?.kdo || 0), x = g.x + Math.cos(f) * q, z = g.z + Math.sin(f) * q; if (volno(x, z, g.y ?? null, uv, .28) != null && !zabr(x, z, g.y, kdo, .7)) return { ...g, x, z }; } return g; };
  const SP = new Map(); const mista = k => { if (SP.has(k)) return SP.get(k); const a = kotva(k), o = { sed: [], volne: [], uv: null }; SP.set(k, o); if (!a) return o; const uv = o.uv = a.ty != null ? kde(a.x, a.z, a.ty + .3) : null, dal = uv ? k == 'kino' ? 30 : 13 : ({ les: 90, park: 34, jzd: 30, hriste: 26, hrb: 22, fab: 20, detske: 14, shri: 20, nam: 16, bus: 14 }[k] || 12); o.a = a;
    for (const s of sedadla) if (Math.hypot(s.x - a.x, s.z - a.z) < (k == 'nam' ? 30 : k == 'park' ? 45 : dal) && (uv ? Math.abs(s.y - a.ty) < (k == 'kino' ? 1.5 : .6) && kde(s.x, s.z, s.y + .3) === uv : !kde(s.x, s.z, s.y + .3))) o.sed.push(s); if (a.box) o.sed = o.sed.filter(s => a.box(s.x, s.z)); if (k == 'radnice') { const q = kotva('policie'); o.sed = o.sed.filter(s => Math.hypot(s.x - q.x, s.z - q.z) > 7.5); } o.sed.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z));
    const rz = uv ? 1.15 : k == 'les' ? 14 : dal > 18 ? 4.5 : 2.1; for (let i = 0; i < 260 && o.volne.length < 34; i++) { const r = rz * Math.sqrt(i) * .78, f = i * 2.39996 + 1, x = a.x + Math.cos(f) * r, z = a.z + Math.sin(f) * r; if (r > dal) break; if (!uv && kUlici(x, z)[0] < 3.2 && k != 'les') continue; if (a.box && !a.box(x, z)) continue; const g = volno(x, z, uv ? a.ty : null, uv); if (k == 'radnice' && Math.hypot(x - kotva('policie').x, z - kotva('policie').z) < 7) continue; if (g != null && (!uv || !o.sed.some(s => Math.hypot(s.x - x, s.z - z) < .6))) o.volne.push({ x, z, y: uv ? g : null, h: Math.atan2(a.z - z, a.x - x) + (i % 3 - 1) * .5 }); } return o; };
  const BOD = [];
  // domov: skutečný dům s číslem, každý jiný; přesné adresy hráče ani nikoho skutečného v tom nejsou
  { const D = B.filter(o => o.q && o.c && o.q[0] > -620 && o.q[0] < 420 && Math.abs(o.q[1]) < 560 && Math.hypot(o.q[0] + 278, o.q[1] - 361) > 40).filter(o => { const [d, u] = kUlici(...o.q, 1); return u && d > 4 && d < 26; }); const dvere = q => { const [, u] = kUlici(...q.q, 1); if (!u) return null; const dx = u[2] - u[0], dz = u[3] - u[1], t = Math.max(0, Math.min(1, ((q.q[0] - u[0]) * dx + (q.q[1] - u[1]) * dz) / (dx * dx + dz * dz || 1))), ux = u[0] + dx * t, uz = u[1] + dz * t, l = Math.hypot(q.q[0] - ux, q.q[1] - uz), ex = (q.q[0] - ux) / l, ez = (q.q[1] - uz) / l; for (const e of [3.6, 4.2, 3.2, 5]) for (const w of [0, 1.5, -1.5, 3, -3]) { const x = ux + ex * e - ez * w, z = uz + ez * e + ex * w, g = volno(x, z, null, null, .35); if (g != null) return { x, z, h: Math.atan2(uz - z, ux - x) + .5, y: null, ul: u[4] }; } return null; };
    const DV = B.filter(o => o.q && o.c && Math.hypot(o.q[0] + 1790, o.q[1] + 140) < 210).map(dvere).filter(Boolean); let jv = 0;
    let j = 11; for (const o of LIDI) { if (o.rezim == 'v' && DV.length) { o.dum = DV[jv += Math.max(1, DV.length / 5 | 0)] || DV[0]; o.ulice = 'Veselí'; continue; } for (let k = 0; k < 60; k++) { j = (j + 61) % D.length; const q = D[j]; if (q.obsaz > 1) continue; const s = dvere(q); if (s) { q.obsaz = (q.obsaz || 0) + 1; o.dum = s; o.ulice = s.ul || 'Lomnice'; break; } } o.dum ||= { x: -20, z: 40, h: 0, y: null }; }
    for (const o of LIDI) BOD.push(o.dum); BOD.push(...DV); let i = 0; for (const q of D) if (!q.obsaz && i++ % 4 == 0) { const s = dvere(q); if (s) BOD.push(s); } }
  // kolemjdoucí: chodí ulicemi mezi domy, náměstím a zastávkami, vždycky poblíž hráče
  const CH = lid.L.slice(LIDI.length, LIDI.length + (chodcu || 40)), nahB = f => { let n = 0, v = null; for (const b of BOD) if (f(b) && Math.random() * ++n < 1) v = b; return v; }, CO = ['stoji', 'telefon', 'nakup', 'stoji', 'mluvi', 'nakup'];
  // kolik lidí už u místa je nebo k němu jde, aby se na ulici netvořily davy
  const plno = b => { let n = 0; for (const p of lid.L) if (!p.skryt && p.cil && Math.abs(p.cil.x - b.x) < 11 && Math.abs(p.cil.z - b.z) < 11) n++; return n; };
  const jdiK = (p, b, cin) => { b = vedle(b, p); p.cil = { ...b, cin }; p.hovT=0; p.hov=null; p.stT = 0; p.bc = null; p.pesi = 1; p.sed = 0; p.pz = null; const ox = (Math.random() - .5) * 1.1, oz = (Math.random() - .5) * 1.1, T = lid.cesta(p.x, p.z, b.x, b.z); p.tr = T.map((q, i) => i < T.length - 1 ? [q[0] + ox, q[1] + oz] : q); };
  // Pouze komparz na ulici. Svědci a účastníci úkolů používají vlastní plán.
  const volny = p => p.cil && !p.tr && !p.skryt && !p.fot && !p.drz &&
    !(p.mluv>0 || p.hovT>0 || p.lek>0 || p.uskok>0) && !p.sed && p.v<.18;
  function zastavka(p) {
    if (!volny(p) || p.pz!=null) return;
    const soused = CH.find(q=>{
      if(q===p || !volny(q) || Math.abs(q.y-p.y)>.6 || q.pz>4) return false;
      const d=Math.hypot(q.x-p.x,q.z-p.z);
      return d>1 && d<2.6;
    });
    if(soused && Math.random()<.75){
      const a=Math.atan2(soused.z-p.z,soused.x-p.x);
      p.cil.h=a; soused.cil.h=a+Math.PI;
      p.cin=soused.cin='stoji';
      p.hov=soused; soused.hov=p;
      p.hovM=true; soused.hovM=false;
      p.hovT=soused.hovT=6;
      p.pz=soused.pz=3;
      return;
    }
    const aktivity=p.vek<15?['cte','protahuje','rozhlizi']:
      hod<10?['kava','cte','nakup','protahuje']:hod<19?['cte','telefon','nakup','rozhlizi','protahuje']:['telefon','rozhlizi','kava'];
    const nab=aktivity.filter(a=>a!==p.minule);
    p.minule=p.cin=nab[Math.floor(Math.random()*nab.length)];
    p.pz=7+Math.random()*12;
  }
  const toulej = (p, hr, dt, vyber) => { if (p.mluv > 0 || p.drz || p.hovT > 0 || p.fot) return; if (p.tr) return; if (p.pz == null) { p.pz = 2 + Math.random() * 9; return; } if ((p.pz -= dt) > 0) return; const b = nahB(b => { const d = Math.hypot(b.x - p.x, b.z - p.z); return d > 28 && d < 240 && plno(b) < 3 && (!vyber || Math.hypot(b.x - hr.x, b.z - hr.z) < 95); }) || nahB(b => Math.hypot(b.x - p.x, b.z - p.z) > 20 && Math.hypot(b.x - p.x, b.z - p.z) < 400); if (b) jdiK(p, b, CO[Math.random() * CO.length | 0]); };
  const davno = (hr, hned) => { const f = hod < 5.5 || hod > 22.5 ? .05 : hod < 7 || hod > 21 ? .35 : hod > 19.5 ? .7 : 1, n = CH.length * f; CH.forEach((p, i) => { if (i >= n) { if (p.cil && (hned || Math.hypot(p.x - hr.x, p.z - hr.z) > 45)) { p.cil = null; p.skryt = 1; p.tr = null; } return; } if (p.cil && !hned && Math.hypot(p.x - hr.x, p.z - hr.z) < 150) return; // kdo je moc daleko, objeví se jinde mimo dohled a jde k lidem
      const a = nahB(b => { const d = Math.hypot(b.x - hr.x, b.z - hr.z); return d > (hned ? 12 : 62) && d < 135 && plno(b) < 3; }); if (!a) { p.cil = null; p.skryt = 1; return; } lid.posli(p, { ...vedle(a, p), cin: 'stoji' }, hr, 1); const c = nahB(b => { const d = Math.hypot(b.x - a.x, b.z - a.z); return d > 25 && d < 230 && Math.hypot(b.x - hr.x, b.z - hr.z) < 85; }); if (c) { jdiK(p, c, CO[Math.random() * CO.length | 0]); if (hned && p.tr.length > 6) { const k = Math.random() * (p.tr.length - 3) | 0; [p.x, p.z] = p.tr[k]; p.tr.splice(0, k + 1); } } }); };
  let den = 0, hod = 10, t = 0, scena = {}, obs = new Map(); const vv = {}; const vol = (k, cin, o, por = 0) => { if (cin == 'fronta') { const s = rada(k)[por], m = mista(k); if (s) return { ...s, cin: 'stoji', indoor: true, uvn: m.uv }; cin = 'stoji'; } if (cin == 'lajna') { const H = [204, 512, 1.46, 21.8], u = por * 1.15 - 3, x = H[0] + Math.cos(H[2]) * u - Math.sin(H[2]) * H[3], z = H[1] + Math.sin(H[2]) * u + Math.cos(H[2]) * H[3]; return { x, z, y: null, h: H[2] - PI / 2, cin: 'mluvi' }; } if (cin == 'cekarna') cin = 'sedi'; // přidělí konkrétní místo
    if (k == 'ulice') { const b = nahB(b => Math.hypot(b.x - o.dum.x, b.z - o.dum.z) < 330 && plno(b) < 3) || o.dum; return { ...b, cin, ul: 1 }; } if (k == 'dum') return { ...o.dum, cin, bl: cin == 'hraje' ? 3 : 0 }; if (k == 'trh') { if (cin == 'prodava') { const i = [11, 12, 19, 37, 81, 95].indexOf(o.i), s = STANKY[i < 0 ? 6 : i]; return { x: s.x, z: s.z, h: s.h, y: null, cin }; } const s = STANKY[o.i % 7], g = (o.i % 3 - 1) * .8; return { x: s.zx + Math.sin(s.zh) * g, z: s.zz - Math.cos(s.zh) * g, h: s.zh, y: null, cin: 'nakup', bl: 1.2 }; }
    const m = mista(k), ob = obs.get(k) || obs.set(k, new Set()).get(k); if (m.a?.ob && cin == 'prodava') { const L = m.a.ob, b = L.find(b => b.kdo == o.i) || L.find(b => b.kdo == null && !ob.has(b) && !zabr(b.x, b.z, b.y, o.p, .4)); if (b) { ob.add(b); const s = b.sed && m.sed.find(s => Math.hypot(s.x - b.x, s.z - b.z) < .7); return s ? { x: s.x, z: s.z, y: s.y, h: s.h, cin: b.cin || cin, sed: 1, indoor: !!m.uv, uvn: m.uv } : { x: b.x, z: b.z, h: b.h, y: m.uv ? b.y : null, cin: b.cin || cin, indoor: !!m.uv, uvn: m.uv }; } } if (SEDI.has(cin) || cin == 'telefon' && !m.volne.length) for (let i = 0; i < m.sed.length; i++) { const s = m.sed[i]; if (ob.has(s) || zabr(s.x, s.z, s.y, o.p, .5)) continue; ob.add(s); return { x: s.x, z: s.z, y: s.y, h: s.h, cin, sed: 1, indoor: !!m.uv, uvn: m.uv }; }
    for (const s of m.volne) { if (ob.has(s) || !m.uv && s === m.volne[0] || zabr(s.x, s.z, s.y, o.p)) continue; ob.add(s); return { ...s, cin: cin == 'sedi' ? 'mluvi' : cin, bl: { hraje: 5, fotbal: 14, nakup: m.uv ? 2 : 3, stoji: k == 'les' ? 8 : 0 }[cin] || 0, indoor: !!m.uv, uvn: m.uv }; }
    const a = m.a; return a ? { x: a.x + (o.i % 5) * .4, z: a.z + (o.i % 3) * .4, y: a.ty, h: 0, cin, indoor: !!m.uv, uvn: m.uv } : null; };
  const chci = o => scena[o.k] !== undefined ? scena[o.k] : Z.doma == o.k && (hod < 8.5 || hod > 17.5) ? ['domov', hod > 19 ? 'cte' : 'uklizi'] : (PLANX[o.k] ? PLANX[o.k](hod, den) : spol(o.k, hod, den) || plan(o, hod, den, o.p)); const spol = (k, h, d) => { if(KDO[k]?.kde==='posta' && h>=7 && h<20)return null; const s = setkani(k, h, d); return s && [s[0], s[1], s[5]]; };
  // fronta: nejdelší volná řada od přepážky; lajna: podél hřiště
  const rady = {}, rada = k => { if (rady[k]) return rady[k]; const m = mista(k), a = KDO.i5.p && !KDO.i5.p.skryt && KDO.i5.p.cil?.uvn === m.uv ? KDO.i5.p : m.a; let nej = []; for (const s of m.volne) for (let f = 0; f < 6.28; f += .3927) { const L = []; for (let i = 0; i < 6; i++) { const x = s.x + Math.cos(f) * .78 * i, z = s.z + Math.sin(f) * .78 * i; if (Math.hypot(x - a.x, z - a.z) < .9 || volno(x, z, m.a.ty, m.uv, .24) == null) break; L.push({ x, z, y: m.a.ty, h: f + PI }); } const v = q => q.length ? q.length * 2 - Math.hypot(q[0].x - a.x, q[0].z - a.z) : -99; if (v(L) > v(nej)) nej = L; } return rady[k] = nej; };
  // kolik lidí se najednou sejde venku na jednom místě; ostatní jdou radši do ulic, prodavačů a dětí se to netýká
  const MEZ = { trh: 12, nam: 6, bus: 4, park: 8, detske: 10, hriste: 8 };
  const Z = { os, kotva, mista, M, vol, get den() { return den; }, scena,
    // scéna si postaví člověka, kam potřebuje: místo je zkratka, [x, z, podlaha] nebo {x, z, y, h, sed}
    postav(k, m, cin = 'stoji', hned = 1) { scena[k] = m === null ? null : [m, cin]; Z.obnov(k, hned); }, pust(k) { delete scena[k]; vv[k] = null; }, pustVse() { for (const k in scena) delete scena[k]; },
    zapomen(k) { vv[k] = null; Z.obnov(k, 0); }, obnov(k, hned, hr = Z.hr) { const o = KDO[k]; if (!o?.p || o.p.fot) return; const c = chci(o), kl = c ? JSON.stringify(c) : ''; if (vv[k] === kl && !hned) return; const p = o.p; if (!hned && p.cil && !p.skryt && hr && Math.hypot(hr.x - p.x, hr.z - p.z) < 16 && (p.cil.indoor || p.mluv > 0 || p.drz)) return; // dokud se na ně hráč dívá, neodejdou skrz zeď a místo zůstává jejich
      let [m, cin, por] = c || []; if (MEZ[m] && cin != 'prodava' && o.p.vek > 14 && scena[k] === undefined && !spol(k, hod, den)) { let n = 0; for (const q of LIDI) if (q !== o && q.kdeM === m && q.p?.cil) n++; if (n >= MEZ[m]) { m = 'ulice'; cin = 'stoji'; } } o.kdeM = typeof m == 'string' ? m : null; for (const s of obs.values()) if (o.spot && s.has(o.spot)) s.delete(o.spot); let g = null; if (c) { if (m && typeof m == 'object' && !Array.isArray(m)) g = { h: 0, y: null, ...m, cin }; else if (Array.isArray(m)) g = { x: m[0], z: m[1], y: m[2] ?? null, h: m[3] ?? 0, cin, sed: m[4] }; else { const pred = new Map([...obs].map(([a, b]) => [a, new Set(b)])); g = vedle(vol(m, cin, o, por), p); for (const [a, b] of obs) for (const s of b) if (!pred.get(a)?.has(s)) o.spot = s; } if (g && g.y != null) { g.uvn = kde(g.x, g.z, g.y + .3); g.indoor = !!g.uvn; } }
      vv[k] = kl; lid.posli(p, g, hr || { x: 1e4, z: 1e4 }, hned); },
    drzV(k) { const c = chci(KDO[k]); vv[k] = c ? JSON.stringify(c) : ''; }, budeVenku(k, h) { const o = KDO[k]; if (scena[k] !== undefined) return scena[k] !== null; return !!(PLANX[k] ? PLANX[k](h, den) : spol(k, h, den) || plan(o, h, den, o.p)); },
    krok(dt, hr, h, d) { Z.hr = hr; hod = h; den = d; if ((t -= dt) > 0) return; t = 1; for (const o of LIDI) { Z.obnov(o.k, 0, hr); if (o.p?.cil?.ul || o.p?.pesi && o.kdeM == 'ulice') toulej(o.p, hr, 1); else if (o.p) o.p.pesi = 0; } davno(hr); for (const p of CH) if (p.cil) {
        if(p.hovT>0 && p.hov) p.hovM=(p.hovT>3)===(p.kdo<p.hov.kdo);
        if(!p.tr && p.v>=.18) continue;
        zastavka(p); toulej(p, hr, 1, 1);
      } },
    vse(h, d, hr) { hod = h; den = d; obs.clear(); for (const o of LIDI) { vv[o.k] = null; o.spot = null; o.kdeM = null; if (o.p && !o.p.fot) o.p.cil = null; } for (const o of LIDI) Z.obnov(o.k, 1, hr); davno(hr || { x: 0, z: 40 }, 1); t = 1; },
  };
  return Z;
}

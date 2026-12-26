// Doslech: lidé si povídají mezi sebou, když je hráč poblízku. Text je nad hlavou, hlas slábne se vzdáleností.
import * as THREE from 'three';
import { HOVORY } from './hovory.js';
import { POZDRAVY } from './kecy.js';
import { faze } from './povidani.js';
import { jmenoOs, KDO } from './lidi.js';
import { Hlas } from './hlas.js';
export function vytvorDoslech({ R, C, os, ui, ch, kam }) {
  const e = document.createElement('div'); e.id = 'hovor'; e.hidden = true; document.body.append(e); const v = new THREE.Vector3(), smer = new THREE.Vector3();
  let H = null, r = 0, t = 0, a = null, klid = 1.5, tik = 0; const hrano = {}, zdravil = {};
  const dal = p => Math.hypot(p.x - ch.x, p.z - ch.z), je = p => p && !p.skryt && p.cil && !p.fot && p.vid !== 0 && !['mrtvy', 'lezi'].includes(p.cin), uv = p => p.cil?.uvn || null;
  const hlasitost = p => Math.min(1, Math.max(0, 1.12 - dal(p) / 17)) ** 1.3 * .9;
  const stop = k => { if (a) { a.pause(); a = null; } if (H) for (const q of H.kdo) if (os[q]) os[q].hovT = 0; H = null; e.hidden = true; klid = k; };
  const veta = () => { const [k, tx] = H.R[r], p = os[k], jiny = H.kdo.length > 1 ? os[H.R.slice(0, r).reverse().find(q => q[0] != k)?.[0] || H.R.slice(r).find(q => q[0] != k)?.[0]] : null; a = Hlas.opodal(k, tx, hlasitost(p)); t = (a ? 12 : 1.5) + tx.length * (a ? .11 : .058); for (const q of H.kdo) { const o = os[q]; o.hovT = t + 1; o.hovM = q == k; o.hov = q == k ? jiny || o.hov || ch : p; } e.replaceChildren(); const b = document.createElement('b'); b.textContent = jmenoOs(k); e.append(b, tx); };
  const jdou = h => { const P = h.kdo.map(k => os[k]); if (!P.every(je)) return 99; const u = uv(P[0]), ja_ = C.uvn() || null; if ((u || null) !== ja_) return 99; let d = 99; for (const p of P) { if (uv(p) !== u || h.m != '*' && p.obyv.kdeM != h.m || p.tr && !p.sed && p.v > .3) return 99; const q = dal(p); if (q > 17 || Math.abs(p.y - ch.y) > 3) return 99; d = Math.min(d, q); } for (const p of P) for (const q of P) if (Math.hypot(p.x - q.x, p.z - q.z) > 13) return 99; return d < 13 ? d : 99; };
  const vyber = () => { const f = String(R.bezi ? faze(R.s) : 0); let n = null, m = 1e9; for (const h of HOVORY) { if (h.f && !h.f.includes(f)) continue; const d = jdou(h); if (d > 90) continue; const s = (hrano[h.i] || 0) * 100 + d * .4 + Math.random() * 6 - (h.f && f != '0' ? 4 : 0); if (s < m) { m = s; n = h; } } return n; };
  const D = { get bezi() { return H; }, stop, vyber, jdou, krok(dt, hod) { D.hod = hod;
    if (ui.rozhovor || R.boj || R.rom?.host || C.auto() || C.rezim() != 'chuze') { if (H) stop(3); return; }
    if (!H) { if ((klid -= dt) > 0) return; if ((tik -= dt) > 0) return; tik = .5; const h = vyber(); if (h) { H = h; hrano[h.i] = (hrano[h.i] || 0) + 1; r = 0; veta(); return; }
      // kdo jde kolem, pozdraví
      for (const k in os) { const p = os[k], o = KDO[k]; if (!o || !je(p) || uv(p) !== (C.uvn() || null) || dal(p) > 3.4 || Math.abs(p.y - ch.y) > 1.5 || (zdravil[k] || 0) > performance.now()) continue; zdravil[k] = performance.now() + 150000; const P = POZDRAVY(o), hd = D.hod; H = { i: 'p', kdo: [k], R: [[k, P[P.length < 3 ? 0 : hd < 9 ? 0 : hd > 18 ? 2 : 1]]] }; r = 0; veta(); return; } return; }
    const p = os[H.R[r][0]]; if (!H.kdo.every(k => je(os[k])) || dal(p) > 24) return stop(2); t -= dt; if (a) { a.volume = hlasitost(p); if (a.ended) { t = Math.min(t, .25); a = null; } else if (a.error || a.chyba) { a = null; t = 1.5 + H.R[r][1].length * .058; } } if (t <= 0) { if (a) { a.pause(); a = null; } if (++r >= H.R.length) return stop(3 + Math.random() * 5); veta(); }
    const q = os[H.R[r][0]]; v.set(q.x, q.y + (q.sed ? 1.62 : 2.02) * (q.m ? Math.min(1.05, q.m) : 1), q.z); kam.getWorldDirection(smer); const vpred = v.clone().sub(kam.position).dot(smer) > .3; v.project(kam); const vid = vpred && Math.abs(v.x) < .8 && v.y > -.7 && v.y < .82; e.hidden = !!ui.otevreno; e.className = vid ? '' : 'dole'; e.style.opacity = Math.min(1, Math.max(.35, 1.5 - dal(q) / 16)); if (vid) e.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; else e.style.transform = ''; } }; return D;
}

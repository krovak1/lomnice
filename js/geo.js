// Skládání geometrie: všechno se slévá do velkých sítí podle materiálu a čtverce mapy.
import * as THREE from 'three';
export const KUS = 340;
const col = new THREE.Color(), cache = new Map();
export const barva = c => { if (Array.isArray(c)) return c; let v = cache.get(c); if (!v) { col.set(c); cache.set(c, v = [col.r, col.g, col.b]); } return v; };
const BILA = [1, 1, 1];
export class Stavba {
  constructor() { this.d = new Map(); this.kol = []; this.plochy = []; this.lampy = []; this.dvere = []; this.mista = []; this.cedule = []; this.uvnitr = []; this.lucerny = []; this.modely = []; this.tag = null; }
  k(mat, x, z) { const id = mat + '|' + (this.tag ?? (Math.floor((x + 1000) / KUS) + ',' + Math.floor((z + 1000) / KUS))); let b = this.d.get(id); if (!b) this.d.set(id, b = { p: [], n: [], u: [], c: [], i: [] }); return b; }
  // čtyřúhelník proti směru hodin při pohledu zepředu
  q(mat, a, b, c, d, o = {}) {
    const B = this.k(mat, a[0], a[2]), i = B.p.length / 3, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    B.p.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) B.n.push(nx, ny, nz);
    if (o.uv) B.u.push(...o.uv); else { const L = Math.hypot(ux, uy, uz), H = Math.hypot(vx, vy, vz), s = o.s || 0, y = Math.abs(ny) < .7 ? a[1] : 0; if (Math.abs(ny) > .97) B.u.push(a[0], a[2], b[0], b[2], c[0], c[2], d[0], d[2]); else B.u.push(s, y, s + L, y, s + L, y + H, s, y + H); }
    const C = o.c ? barva(o.c) : BILA; if (o.c4) for (const e of o.c4) B.c.push(...e); else for (let k = 0; k < 4; k++) B.c.push(...C);
    B.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  t(mat, a, b, c, o = {}) {
    const B = this.k(mat, a[0], a[2]), i = B.p.length / 3, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (o.nahoru && ny < 0) { return this.t(mat, a, c, b, o); }
    B.p.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) B.n.push(nx, ny, nz);
    if (o.uv) B.u.push(...o.uv); else if (Math.abs(ny) > .97) B.u.push(a[0], a[2], b[0], b[2], c[0], c[2]); else { const h = Math.hypot(nx, nz), tx = -nz / h, tz = nx / h, f = q => { B.u.push(q[0] * tx + q[2] * tz, ny > .05 ? q[1] / Math.max(.2, h) : q[1]); }; f(a); f(b); f(c); }
    const C = o.c ? barva(o.c) : BILA; for (let k = 0; k < 3; k++) B.c.push(...C); B.i.push(i, i + 1, i + 2);
  }
  // vodorovný mnohoúhelník, dolu=1 otočí normálu
  poly(mat, body, y, o = {}) { const V = body.map(p => new THREE.Vector2(p[0], p[1])), D = (o.diry || []).map(r => r.map(p => new THREE.Vector2(p[0], p[1]))), T = THREE.ShapeUtils.triangulateShape(V, D), W = [...V, ...D.flat()]; for (const t of T) { const [a, b, c] = t.map(i => [W[i].x, y, W[i].y]); const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); (n > 0) !== !!o.dolu ? this.t(mat, a, b, c, o) : this.t(mat, a, c, b, o); } }
  seg(ax, az, bx, bz, r, y0, y1) { this.kol.push({ ax, az, bx, bz, r, y0, y1 }); }
  sestav(mats, scena) {
    const S = []; for (const [id, B] of this.d) { const [m, tag] = id.split('|'), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); g.setIndex(B.i); g.computeBoundingSphere();
      if (!mats[m]) { console.error('chybí materiál', m); continue; } const me = new THREE.Mesh(g, mats[m]); me.castShadow = !mats[m].userData.bezStinu; me.receiveShadow = true; me.name = m; me.userData.tag = tag; me.matrixAutoUpdate = false; if (mats[m].transparent) me.renderOrder = 5; scena.add(me); S.push(me); }
    this.d.clear(); return S;
  }
}
// Místní souřadnice budovy: u podél, v napříč, y od podlahy
export class Ram {
  constructor(S, m, a, y0 = 0) { this.S = S; this.m = m; this.a = a; this.c = Math.cos(a); this.s = Math.sin(a); this.y0 = y0; }
  w(u, v) { return [this.m[0] + u * this.c - v * this.s, this.m[1] + u * this.s + v * this.c]; }
  p(u, y, v) { const w = this.w(u, v); return [w[0], this.y0 + y, w[1]]; }
  dovnitr(x, z) { const dx = x - this.m[0], dz = z - this.m[1]; return [dx * this.c + dz * this.s, -dx * this.s + dz * this.c]; }
  pod(u, v, a = 0, y = 0) { return new Ram(this.S, this.w(u, v), this.a + a, this.y0 + y); }
  box(mat, u0, u1, y0, y1, v0, v1, o = {}) {
    const S = this.S, P = (u, y, v) => this.p(u, y, v), a = P(u0, y0, v0), b = P(u1, y0, v0), c = P(u1, y0, v1), d = P(u0, y0, v1), e = P(u0, y1, v0), f = P(u1, y1, v0), g = P(u1, y1, v1), h = P(u0, y1, v1), q = o.c ? { c: o.c } : {};
    S.q(mat, d, c, g, h, q); S.q(mat, b, a, e, f, q); S.q(mat, c, b, f, g, q); S.q(mat, a, d, h, e, q); S.q(o.top || mat, h, g, f, e, q); if (o.dno) S.q(mat, a, b, c, d, q);
    if (o.kol) this.kol(u0, u1, y0, y1, v0, v1);
  }
  kol(u0, u1, y0, y1, v0, v1) { const A = [this.w(u0, v0), this.w(u1, v0), this.w(u1, v1), this.w(u0, v1)]; if (y1 - y0 > .5 || y0 > .5) for (let i = 0; i < 4; i++) this.S.seg(...A[i], ...A[(i + 1) % 4], .02, this.y0 + y0, this.y0 + y1); this.S.plochy.push({ p: A, y: this.y0 + y1 }); }
  valec(mat, u, v, y0, y1, r0, r1 = r0, n = 12, o = {}) { const q = o.c ? { c: o.c } : {}; for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, A = Math.cos(a), B = Math.sin(a), C = Math.cos(b), D = Math.sin(b); this.S.q(mat, this.p(u + C * r0, y0, v + D * r0), this.p(u + A * r0, y0, v + B * r0), this.p(u + A * r1, y1, v + B * r1), this.p(u + C * r1, y1, v + D * r1), q); if (r1 > .01 && !o.bezVrsku) this.S.t(mat, this.p(u, y1, v), this.p(u + C * r1, y1, v + D * r1), this.p(u + A * r1, y1, v + B * r1), { ...q, nahoru: 1 }); } if (o.kol) { const [x, z] = this.w(u, v); this.S.seg(x, z, x + .01, z, Math.max(r0, r1), this.y0 + y0, this.y0 + y1); } }
  // otáčený profil [[r,y],…], hran = počet stran, vhodné pro báně věží
  rotace(mat, u, v, prof, n = 16, o = {}) { const ph = o.ph ?? Math.PI / n, k = o.k || 1, q = o.c ? { c: o.c } : {}; for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const a = i / n * 6.28319 + ph, b = (i + 1) / n * 6.28319 + ph, [r0, y0] = prof[j], [r1, y1] = prof[j + 1], P = (g, r, y) => this.p(u + Math.cos(g) * r * k, y, v + Math.sin(g) * r * k); if (r1 < .01) this.S.t(mat, P(b, r0, y0), P(a, r0, y0), P(a, 0, y1), q); else if (r0 < .01) this.S.t(mat, P(a, 0, y0), P(a, r1, y1), P(b, r1, y1), q); else this.S.q(mat, P(b, r0, y0), P(a, r0, y0), P(a, r1, y1), P(b, r1, y1), q); } }
  // obdélníková podlaha se skutečným povrchem; strop pod ní
  podlaha(mat, u0, u1, v0, v1, y, o = {}) { const S = this.S, q = o.c ? { c: o.c } : {}; S.q(mat, this.p(u0, y, v1), this.p(u1, y, v1), this.p(u1, y, v0), this.p(u0, y, v0), q); S.plochy.push({ p: [this.w(u0, v0), this.w(u1, v0), this.w(u1, v1), this.w(u0, v1)], y: this.y0 + y }); }
  // strop se ořízne podle půdorysu budovy, aby nevyčníval z fasády
  strop(mat, u0, u1, v0, v1, y, o = {}) { const T = o.obrys ?? this.obrys; if (T) { let L = T.map(q => this.dovnitr(...q)); for (const [i, m, z] of [[0, u0, 1], [0, u1, -1], [1, v0, 1], [1, v1, -1]]) { const N = []; L.forEach((b, k) => { const a = L[(k + L.length - 1) % L.length], A = (a[i] - m) * z, B = (b[i] - m) * z; if (A >= 0 !== B >= 0) { const t = A / (A - B); N.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } if (B >= 0) N.push(b); }); L = N; } if (L.length > 2) this.S.poly(mat, L.map(q => this.w(...q)), this.y0 + y, { dolu: 1, ...(o.c ? { c: o.c } : {}) }); return; } this.S.q(mat, this.p(u0, y, v0), this.p(u1, y, v0), this.p(u1, y, v1), this.p(u0, y, v1), o.c ? { c: o.c } : {}); }
  // schody od u0 do u1 (podél u) nebo podél v; y0 -> y1
  schody(mat, u0, u1, v0, v1, y0, y1, osa = 'u', o = {}) { const n = Math.max(2, Math.round(Math.abs(y1 - y0) / .175)); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y = y0 + (y1 - y0) * (i + 1) / n; if (osa == 'u') { const a = u0 + (u1 - u0) * t0, b = u0 + (u1 - u0) * t1; this.box(mat, Math.min(a, b), Math.max(a, b), Math.max(y0, y - (o.plne ? 9 : .34)), y, v0, v1, { ...o, kol: 0, dno: 1 }); } else { const a = v0 + (v1 - v0) * t0, b = v0 + (v1 - v0) * t1; this.box(mat, u0, u1, Math.max(y0, y - (o.plne ? 9 : .34)), y, Math.min(a, b), Math.max(a, b), { ...o, kol: 0, dno: 1 }); } }
    const A = [this.w(u0, v0), this.w(u1, v0), this.w(u1, v1), this.w(u0, v1)], a = osa == 'u' ? this.w(u0, v0) : this.w(u0, v0), b = osa == 'u' ? this.w(u1, v0) : this.w(u0, v1); this.S.plochy.push({ p: A, r: [a, b, this.y0 + y0, this.y0 + y1] }); }
  // příčka či zeď s otvory; otv: {s,w,y0,y1,typ:'dvere'|'okno'|'pruchod',ob}
  stena(u0, v0, u1, v1, y0, y1, t, otv = [], o = {}) { zed(this.S, this.w(u0, v0), this.w(u1, v1), { y0: this.y0 + y0, y1: this.y0 + y1, t, zem: this.y0 + (o.zem ?? y0), stred: 1, ven: o.ven || 'stuk', vni: o.vni || o.ven || 'stuk', cv: o.cv || o.c, ci: o.ci || o.c, otv: otv.map(q => ({ ...q, y0: this.y0 + (q.y0 ?? (o.zem ?? y0)), y1: this.y0 + q.y1 })) }); }
  lampa(u, y, v, o = {}) { if (o.zav !== 0) this.box('kov', u - .012, u + .012, y + .1, y + (o.zav || .5), v - .012, v + .012, {}); o.trub ? this.box('svetlo', u - (o.trub == 'u' ? .6 : .08), u + (o.trub == 'u' ? .6 : .08), y, y + .07, v - (o.trub == 'v' ? .6 : .08), v + (o.trub == 'v' ? .6 : .08), { dno: 1 }) : this.rotace('svetlo', u, v, [[.01, y - .1], [.13, y - .05], [.16, y + .03], [.08, y + .12], [0, y + .13]], 10); const p = this.p(u, y - .25, v); this.S.lampy.push({ p, sila: o.sila || 1, dal: o.dal || 11, barva: o.barva || '#ffe2b8' }); }
}
// Zeď mezi A a B (pohled zvenku: A vlevo, B vpravo). stred=1: osa zdi uprostřed, jinak AB je vnější líc a tloušťka jde dovnitř.
export function zed(S, A, B, o) {
  const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux; // n = ven
  const t = o.t, h = o.stred ? t / 2 : 0, i0 = o.i0 ?? 0, i1 = o.i1 ?? L, P = (s, y, k) => [A[0] + ux * s + nx * (h - k), y, A[1] + uz * s + nz * (h - k)];
  const X = new Set([0, L, i0, i1]), O = (o.otv || []).map(q => ({ ...q, a: Math.max(.02, q.s - q.w / 2), b: Math.min(L - .02, q.s + q.w / 2) })); for (const q of O) { X.add(q.a); X.add(q.b); }
  const sx = [...X].sort((a, b) => a - b);
  for (let i = 0; i + 1 < sx.length; i++) { const a = sx[i], b = sx[i + 1]; if (b - a < 1e-4) continue; const m = (a + b) / 2, V = O.filter(q => m > q.a && m < q.b).sort((p, q) => p.y0 - q.y0); let y = o.y0; const R = []; for (const q of V) { if (q.y0 > y) R.push([y, Math.min(q.y0, o.y1)]); y = Math.max(y, q.y1); } if (y < o.y1) R.push([y, o.y1]);
    for (const [c, d] of R) { S.q(o.ven, P(a, c, 0), P(b, c, 0), P(b, d, 0), P(a, d, 0), { c: o.cv, s: a }); if (m > i0 && m < i1 && o.vni) { const e = Math.max(c, o.yi ?? -1e9); if (d > e) S.q(o.vni, P(b, e, t), P(a, e, t), P(a, d, t), P(b, d, t), { c: o.ci, s: a }); } }
    { // kolize: průchozí jsou jen dveře a průchody, v každém patře zvlášť
      const dv = x => O.some(q => q.typ != 'okno' && (Math.abs(q.a - x) < 1e-3 || Math.abs(q.b - x) < 1e-3)), kr = Math.min(t / 2, (b - a) / 2 - .005), plna = !V.some(q => q.typ != 'okno'), w0 = P(a + (plna && dv(a) ? kr : 0), 0, t / 2), w1 = P(b - (plna && dv(b) ? kr : 0), 0, t / 2); // zeď končí na hraně dveří, nepřečnívá do nich
      let c = o.stred ? o.y0 : o.y0 - 3; for (const q of V) { if (q.typ == 'okno') continue; if (q.y0 - c > .05 && q.y0 > (o.zem ?? o.y0) + .4) S.seg(w0[0], w0[2], w1[0], w1[2], t / 2, c, q.y0); c = q.y1; } if (o.y1 > c) S.seg(w0[0], w0[2], w1[0], w1[2], t / 2, c, o.y1); } }
  if (o.vrsek) S.q(o.ven, P(0, o.y1, 0), P(L, o.y1, 0), P(L, o.y1, t), P(0, o.y1, t), { c: o.cv });
  for (const q of O) { const m = o.vni || o.ven, c = { c: o.ci || o.cv }, { a, b, y0, y1 } = q; S.q(m, P(a, y0, 0), P(a, y0, t), P(a, y1, t), P(a, y1, 0), c); S.q(m, P(b, y0, t), P(b, y0, 0), P(b, y1, 0), P(b, y1, t), c); S.q(m, P(a, y1, 0), P(a, y1, t), P(b, y1, t), P(b, y1, 0), c); S.q(q.typ == 'okno' ? m : 'dlazba', P(a, y0, t), P(a, y0, 0), P(b, y0, 0), P(b, y0, t), c); if (q.typ != 'okno') S.plochy.push({ p: [P(a - .05, 0, -.7), P(b + .05, 0, -.7), P(b + .05, 0, t + .3), P(a - .05, 0, t + .3)].map(w => [w[0], w[2]]), y: y0 });
    const w = b - a, r = w / 2, mx = (a + b) / 2; if (q.ob) for (const [k, sg, mt, cc] of [[0, 1, o.ven, o.cv], [t, -1, m, o.ci || o.cv]]) { const n = 8, f = q.ob === 1 ? r : q.ob, yy = s => y1 - f + f * Math.sqrt(Math.max(0, 1 - ((s - mx) / r) ** 2)); for (let i = 0; i < n * 2; i++) { const s0 = a + w * i / (2 * n), s1 = a + w * (i + 1) / (2 * n), A1 = P(s0, yy(s0), k + sg * .004), B1 = P(s1, yy(s1), k + sg * .004), C1 = P(s1, y1, k + sg * .004), D1 = P(s0, y1, k + sg * .004); sg > 0 ? S.q(mt, A1, B1, C1, D1, { c: cc }) : S.q(mt, B1, A1, D1, C1, { c: cc }); S.q(m, P(s1, yy(s1), 0), P(s0, yy(s0), 0), P(s0, yy(s0), t), P(s1, yy(s1), t), c); } }
    if (q.typ == 'okno' && !q.prazdne) { const k = t * .35, f = .06, R = q.ram || '#efeee8', by = (s0, s1, c0, c1) => { for (const [d, sg] of [[k - .03, 1], [k + .03, -1]]) sg > 0 ? S.q('natery', P(s0, c0, d), P(s1, c0, d), P(s1, c1, d), P(s0, c1, d), { c: R }) : S.q('natery', P(s1, c0, d), P(s0, c0, d), P(s0, c1, d), P(s1, c1, d), { c: R }); };
      by(a, a + f, y0, y1); by(b - f, b, y0, y1); by(a, b, y0, y0 + f); by(a, b, y1 - f, y1); const nn = q.sl ?? Math.max(1, Math.round(w / .75)); for (let i = 1; i < nn; i++) by(a + w * i / nn - .03, a + w * i / nn + .03, y0, y1); const rr = q.ra ?? (y1 - y0 > 1.9 ? 2 : 1); for (let i = 1; i < rr; i++) by(a, b, y0 + (y1 - y0) * i / rr - .025, y0 + (y1 - y0) * i / rr + .025); S.q(q.vit ? 'vitraz' : 'sklo', P(a, y0, k), P(b, y0, k), P(b, y1, k), P(a, y1, k), { uv: [0, 0, w, 0, w, y1 - y0, 0, y1 - y0] });
      if (!q.bezPar) { const e = P(a - .05, y0 - .03, t + .14), e2 = P(b + .05, y0 - .03, t + .14), g = P(a - .05, y0 - .03, t - .02), g2 = P(b + .05, y0 - .03, t - .02), u = v => [v[0], v[1] + .04, v[2]]; S.q('natery', u(e2), u(e), u(g), u(g2), { c: '#f4f2ec' }); S.q('natery', e2, e, u(e), u(e2), { c: '#e4e2da' }); } }
    if (q.typ == 'dvere') { const dv = q.dv || 2, wq = (b - a) / dv; for (let i = 0; i < dv; i++) { const hs = i ? b - .02 : a + .02, H = P(hs, y0 + .01, t * .5); S.dvere.push({ x: H[0], y: H[1], z: H[2], dx: i ? -ux : ux, dz: i ? -uz : uz, nx, nz, sm: i ? -1 : 1, w: wq - .03, h: y1 - y0 - .03, mat: q.mat || 'dverni', c: q.c || '#6b4a30', sklo: q.sklo, st: P(mx, y0, t / 2) }); } } }
}
// rovnoběžně posunutý obrys dovnitř
export function odsad(p, d) { const n = p.length, o = []; let ar = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), n1 = [-(b[1] - a[1]) / l1 * sg, (b[0] - a[0]) / l1 * sg], n2 = [-(c[1] - b[1]) / l2 * sg, (c[0] - b[0]) / l2 * sg], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(.35, k); o.push([b[0] + (n1[0] + n2[0]) * f, b[1] + (n1[1] + n2[1]) * f]); } return o; }
export const obsah = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
export const vPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const nahoda = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Stavby pro příběh: trh na náměstí
import { Ram } from '../geo.js';
import { vyska } from '../teren.js';
const PI = Math.PI;
export const STANKY = [];
const ZB = [['pecivo', '#c98a45', '#e0b070'], ['maso', '#9c3b2e', '#c4604a'], ['byliny', '#5f8a3c', '#a3b85a'], ['kvetiny', '#d8486a', '#f0c23a'], ['keramika', '#4a7fa8', '#d9cdb4'], ['ovoce', '#c9302a', '#7fa53a'], ['starozitnosti', '#8a6a3c', '#b8a27a']];
export function postavTrh(S) {
  S.tag = null; const L = [[-9.6, 39.5, -1.45], [-9.0, 44.6, -1.45], [-8.4, 49.7, -1.45], [-1.4, 40, 1.69], [-.8, 45.1, 1.69], [-.2, 50.2, 1.69], [-4.2, 55, 3.25]];
  L.forEach(([x, z, a], i) => { const R = new Ram(S, [x, z], a, vyska(x, z)), B = ['#b5322b', '#2f6b4a', '#d9a22b', '#7a3f8a', '#2b5f9e', '#c65a1e', '#5a4632'][i], Q = R; // +v = zákazník
    Q.box('prkna', -1.25, 1.25, .82, .88, .1, .85, { c: '#a77b4a', dno: 1 }); Q.box('prkna', -1.2, 1.2, .05, .82, .72, .76, { c: '#8a6238', dno: 1 }); Q.kol(-1.25, 1.25, 0, 1.2, .1, .85); for (const u of [-1.3, 1.3]) for (const v of [-.9, .95]) { Q.box('drevo', u - .035, u + .035, 0, v > 0 ? 2.15 : 2.45, v - .035, v + .035, { c: '#6b4a2c' }); }
    for (let j = 0; j < 10; j++) { const u0 = -1.5 + j * .3, c = j % 2 ? '#f4ecd8' : B, P = [Q.p(u0, 2.12, 1.35), Q.p(u0 + .3, 2.12, 1.35), Q.p(u0 + .3, 2.52, -1.05), Q.p(u0, 2.52, -1.05)]; Q.S.q('latka', ...P, { c }); Q.S.q('latka', P[3], P[2], P[1], P[0], { c }); const A = [Q.p(u0, 1.9, 1.36), Q.p(u0 + .3, 1.9, 1.36), Q.p(u0 + .3, 2.12, 1.35), Q.p(u0, 2.12, 1.35)]; Q.S.q('latka', ...A, { c }); Q.S.q('latka', A[1], A[0], A[3], A[2], { c }); }
    const [zn, c1, c2] = ZB[i]; for (let j = 0; j < 4; j++) { const u = -.95 + j * .63; Q.box('drevo', u - .27, u + .27, .88, .98, .2, .72, { c: '#b98f5c', dno: 1 }); for (let k = 0; k < 9; k++) { const c = (k + j) % 3 ? c1 : c2, uu = u - .17 + (k % 3) * .17, vv = .3 + (k / 3 | 0) * .16; if (zn == 'kvetiny') { Q.valec('ker', uu, vv, .95, 1.22, .015, .03, 5, { c: '#3d6a2c' }); Q.rotace('ker', uu, vv, [[.02, 1.2], [.075, 1.28], [0, 1.33]], 7, { c }); } else if (zn == 'keramika') Q.rotace('kamen', uu, vv, [[.05, .98], [.07, 1.06], [.045, 1.14], [.055, 1.18]], 9, { c }); else if (zn == 'starozitnosti') Q.box('drevo', uu - .06, uu + .06, .96, 1.02 + (k % 4) * .06, vv - .06, vv + .06, { c }); else Q.rotace('omitka', uu, vv, zn == 'pecivo' ? [[.05, .97], [.085, 1.02], [.05, 1.07], [0, 1.08]] : [[.04, .98], [.07, 1.03], [.05, 1.09], [0, 1.1]], 8, { c }); } }
    for (const u of [-.9, .9]) Q.box('prkna', u - .25, u + .25, 0, .35, -.8, -.35, { c: '#9a7348' });
    const p = Q.w(0, -.42), q = Q.w(0, 1.7); STANKY.push({ zn, x: p[0], z: p[1], h: Q.a + PI / 2, zx: q[0], zz: q[1], zh: Q.a - PI / 2, barva: B }); });
  S.mista.push({ n: 'Trh na náměstí', x: -4.8, z: 36.5, yaw: PI });
}

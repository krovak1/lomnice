// Drobné řeči: co lidé odpovídají, když po nich zrovna nic nechceš. Mění se podle hodiny, dne a příběhu.
const pr = (L, n) => L[Math.floor(n) % L.length];
export const DRBY = { // [zkratka mluvčího nebo null, podmínka, věta]
  1: ['Slyšel jsem, že na zámku bude večer film. Po čtyřiceti letech!', 'Sobotka prý něco našel. A co našel Sobotka, to najde i kronika.', 'Nová policie v Lomnici? Tak to už nemůžu parkovat u kostela.'],
  2: ['Chudák Sobotka. A že prý bylo zamčeno zevnitř!', 'Já zamykám na dva západy. A k čemu to je, když vrah umí skrz dveře.', 'Osm lidí tam bylo. A všichni osm byli prý na záchodě.'],
  3: ['Vrba? Ten promítač? Ten přece utekl se stříbrem. Teda říkalo se to.', 'V tom rybníku nikdo neplaval, co pamatuju. Teď už vím proč.', 'V osmdesátém třetím se mlčelo líp než dneska.'],
  4: ['Druhý mrtvý. Já dneska spím u sestry.', 'Bohouš mi vždycky nalil o prst víc. Kdo mi teď naleje.', 'Lidi se přestali zdravit. To je horší než vražda.'],
  5: ['Tak už ho mají. Teda ji. Nebo ne? Já se v tom nevyznám.', 'Vám prý vzali odznak. To je mi líto. Klobása za polovic.', 'Ta restaurátorka? Vždyť je hodná. Právě proto, říká soused.'],
  6: ['Prý zveš celou obec do kina. Bude popcorn?', 'Konečně. Čtyřicet let čekám, jak ten film dopadne.', 'Zítra budeme všichni vědět všechno. A pozítří to budeme popírat.'],
};
export const CHVILE = [[5, 8, ['Tak brzo a už v práci?', 'Ráno je tu nejhezčí. Ještě nikdo nemluví.']], [8, 11, ['Na trhu mají čerstvé rohlíky.', 'Dopoledne uteče jak voda.']], [11, 13, ['Jdu na oběd. Voní to až sem.', 'Poledne. Kostel to říká a žaludek taky.']], [13, 17, ['Odpoledne se to vleče.', 'Ještě chvíli a padla.']], [17, 20, ['Večer se dělá hezky.', 'Zajdu na jedno. Možná na dvě.']], [20, 24, ['Už bych měl být doma.', 'V noci tu svítí jen lampy a fabrika.']]];
export const POCHVALA = ['Slyšela jsem, co jste udělal pro sousedy. Děkujeme.', 'O vás se mluví. A pro změnu hezky.', 'Lidé vám začínají věřit. To se tu jen tak nestává.'];
// každý člověk má pro každou kapitolu a denní dobu svou větu, aby se dala namluvit
export const VETY = o => ({ drb: k => pr(DRBY[k] || DRBY[1], o.i + k), chvile: h => { const v = CHVILE.find(c => h >= c[0] && h < c[1]); return v && pr(v[2], o.i); }, chvala: pr(POCHVALA, o.i) });
export function KECY(R, k, o) { const s = R.s, q = s.kecN = (s.kecN || 0) + 1, V = VETY(o), c = (q + o.i) % 4; return [[k, c == 1 && o.rezim != 'z' ? V.drb(s.kap) : c == 2 && V.chvile(s.hod) || (c == 3 && s.hotove.length > 8 ? V.chvala : o.rec)]]; }
// pozdravy podle člověka a denní doby
const ZVL = { jol: 'Šéfe?', hav: 'Občane! Pardon, šéfe.', sim: 'Ano?', mer: 'Co to bude, šéfe?' };
export const POZDRAVY = o => o.rezim == 'z' ? ['Dobrý den, pane policajte!'] : ZVL[o.k] ? [ZVL[o.k]] : ['Dobré ráno.', 'Dobrý den.', 'Dobrý večer.'];
export const DAL = ['Ještě něco?', 'A co dál?', 'Ptejte se.', 'Povídejte.'];

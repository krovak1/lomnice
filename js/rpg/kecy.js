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
const ZVL = { jol: ['Šéfe?', 'Tady jsem, šéfe.', 'Kafe je na stole, šéfe.', 'Hlásím, že je klid. Zatím.'], hav: ['Občane! Pardon, šéfe.', 'Vše v normě, šéfe!', 'Stát! Á, to jste vy.', 'Zdravím, šéfe. Hlídám.'], sim: ['Ano?', 'Mluvte. Stručně.', 'Zase vy.', 'Máte něco nového?'], mer: ['Co to bude, šéfe?', 'Zdravíčko! Točené, nebo limču?', 'Pojďte dál, zrovna narážím.', 'Á, zákon! Sedněte si.'] };
const RANO = ['Dobré ráno.', 'Hezké ráno, šéfe.', 'Brý ráno. Kafe už bylo?', 'Ranní ptáče, co?', 'Dobré ráno. Taky nemůžete spát?', 'Tož dobré ráno, šéfe!', 'Dobré ráňo. Už je čilo, co?', 'Zdravím. Dneska bude hezky.'];
const DEN = ['Dobrý den.', 'Zdravím vás.', 'Tož nazdar, šéfe!', 'Hezký den přeju.', 'Á, zákon. Dobrý den.', 'Zdravím, jak to jde?', 'Dobré deň, šéfe.', 'Nazdar! Kam tak naspěch?', 'Dobrý, šéfe. Všechno v pořádku?', 'Pozdrav Pámbu.', 'Zdravíčko!', 'Tak co, šéfe, chytáte?', 'Servus. Jak sa vede?'];
const VECER = ['Dobrý večer.', 'Hezký večer, šéfe.', 'Večer dobrý. Ještě ve službě?', 'Zdravím. Konečně padla.', 'Dobré večír, šéfe.', 'Klidnou službu přeju.', 'Tož hezké večír. A opatrně!', 'Zdravím. Taky na procházce?'];
const DETI = ['Dobrý den, pane policajte!', 'Čau, šéfe!', 'Jé, policajt!', 'Dobrý den! My nic neděláme.', 'Zdar, šerife!', 'Nazdárek! Máte houkačku?', 'Dobrej! Chytáte zloděje?'];
// obchodníci a služby: co řeknou, když jsou zrovna v práci
const KRAM = {
  trh: ['Pojďte blíž, dneska je všechno čerstvý!', 'Ochutnat můžete, to nic nestojí.', 'Tož co to bude, šéfe?', 'Berte, než to vykoupí Vintrová.', 'Pro policii vybírám ty nejhezčí.'],
  coop: ['Dobrý den, košíky jsou vlevo.', 'Hledáte něco? Já taky, vedoucího.', 'Dneska máme akci na všechno, co včera zbylo.', 'Máte kartičku? Nevadí, já taky ne.'],
  flop: ['Vítejte ve Flopu. Rohlíky jsou ještě teplý.', 'Dobrý den, kasa je hned tady.', 'Kdybyste něco nenašel, tak to nemáme.', 'Tož pojďte dál, šéfe, ať vám neuteče sleva.'],
  cukr: ['Dobrý den. Větrník, nebo laskonku?', 'Něco sladkýho na nervy?', 'Zákusky jsou dnešní. Kafe taky.', 'Pojďte si vybrat, očima se netloustne.'],
  kvet: ['Dobrý den. Pro koho to bude?', 'Dneska přišly krásný růže.', 'Zavázat, nebo rovnou předat?', 'Kytka nikdy nic nepokazí. Skoro nikdy.'],
  lekarna: ['Dobrý den. Na recept, nebo jen tak na nervy?', 'S čím vám můžu pomoct?', 'Kašel, rýma, nebo úřad?', 'Pojďte k okýnku, já nekoušu.'],
  posta: ['Dobrý den. Balík, dopis, nebo stížnost?', 'Další, prosím!', 'Máte lísteček? Bez lístečku hledám dýl.', 'Známky došly. Teda skoro.'],
  kad: ['Dobrý den, na kdy jste objednaný?', 'Sedněte si, hned to zkrátíme.', 'Jako vždycky, nebo zkusíme něco hezkýho?', 'Vlasy odrostou. Drby zůstanou.'],
  masaze: ['Dobrý den. Kde to bolí?', 'Pojďte dál, zuté boty ke dveřím.', 'Vy máte ramena až u uší, víte to?', 'Dneska záda, nebo krk?'],
  lekar: ['Dobrý den. Copak vás trápí?', 'Kartičku pojištěnce, prosím.', 'Tak si odložte. Ne, bundu stačí.', 'Posaďte se, hned jsme u vás.'],
  kino: ['Dobrý den, dneska hrajeme pro pamětníky.', 'Lístek máte? Já vám ho stejně zkontroluju.', 'Vypněte telefon, zapněte fantazii.', 'Pojďte dál, první řada je volná.'],
  strelnice2: ['Dobrý den. Sluchátka a brýle, bez debat.', 'Terče visí, tak ukažte, šéfe.', 'Míří se tam, ne sem!', 'Dneska fouká zleva, tak počítejte.'],
  radnice: ['Dobrý den. Máte na to formulář?', 'Úřední hodiny jsou, ale spěchat nebudem.', 'Razítko, podpis, nebo výmluvu?', 'Pojďte dál, zrovna nikdo nekřičí.'],
  lomr: ['Tak co to bude, šéfe?', 'Polívka je ještě teplá.', 'Stůl u okna je volný.', 'Jedno malý, nebo rovnou guláš?'],
  psyp: ['Dobrý den, dáte si něco?', 'Dneska doporučuju řízek.', 'Na terase, nebo uvnitř?', 'Hned jsem u vás, jenom doběhnu pro ubrus.'],
  syp: ['Dobrý den. Co je rozbitý?', 'Pozor, je to horký.', 'Spravím všechno, kromě lidí.', 'Tož ukažte, co s tim je.'],
  chlum: ['Vítejte nahoře! Dneska je krásně vidět.', 'Vydýchejte se, výhled neuteče.', 'Informační tabule je zdarma. Pohled taky.', 'Tož ste to vyšlápl, šéfe!'],
};
const DIKY = ['Díky a přijďte zas!', 'Ať slouží.', 'Děkuju, šéfe.', 'Tož děkuju pěkně!', 'Nemáte drobný? Nevadí.', 'Ať vám chutná. Teda jestli se to jí.'], VYKUP = ['To beru.', 'Za to vám něco dám.', 'Kde jste to vzal? Radši neříkejte.', 'Tož to se mně hodí!', 'Ruku na to.'];
const nk = (L, o, n, kr = 1) => Array.from({ length: Math.min(n, L.length) }, (_, j) => L[(o.i * 5 + j * kr) % L.length]);
// každý má pár svých pozdravů; všechny dohromady vrací POZDRAVY, kvůli dabingu
const SADA = o => { if (o.rezim == 'z') { const d = nk(DETI, o, 3, 2); return { r: d, d, v: d }; } if (ZVL[o.k]) return { r: ZVL[o.k], d: ZVL[o.k], v: ZVL[o.k] }; return { r: nk(RANO, o, 2, 3), d: nk(DEN, o, 3, 5), v: nk(VECER, o, 2, 3) }; };
export const KSEFT = o => ({ zve: KRAM[o.kde] && !['z', 's', 'd'].includes(o.rezim) ? KRAM[o.kde] : [], diky: nk(DIKY, o, 3), vykup: nk(VYKUP, o, 2) });
export const POZDRAVY = o => { const s = SADA(o); return [...new Set([...s.r, ...s.d, ...s.v, ...KSEFT(o).zve])]; };
// pozdrav podle hodiny; co zaznělo naposled od kohokoli kolem, se hned neopakuje
const byloP = []; export const pozdravOs = (o, h, vPraci) => { const s = SADA(o), z = KSEFT(o).zve, L = vPraci && z.length ? z : h < 9.5 ? s.r : h >= 18 ? s.v : s.d; const V = L.filter(t => !byloP.includes(t)), t = (V.length ? V : L)[Math.random() * (V.length || L.length) | 0]; byloP.push(t); if (byloP.length > 6) byloP.shift(); return t; };
export const DAL = ['Ještě něco?', 'A co dál?', 'Ptejte se.', 'Povídejte.'];

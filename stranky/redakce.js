'use strict';
// Redakce Lomnické lucerny: z čísla týdne složí celé vydání. Nesahá na stránku, vykreslení má na starosti noviny.js.
{
  const Z = window.ZPRAVY || [], R = window.RUBRIKY || {}, O = window.OBYVATELE || [], K = Object.keys(R);
  const DEN = 864e5, OD = Date.UTC(2026, 11, 21); // pondělí prvního čísla
  const denUTC = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()), cisloOd = d => Math.floor((denUTC(d) - OD) / (7 * DEN)) + 1, DNES = Math.max(1, cisloOd(new Date()));
  const tyden = c => { const a = new Date(OD + (c - 1) * 7 * DEN), b = new Date(+a + 6 * DEN), f = (d, o) => d.toLocaleDateString('cs-CZ', { timeZone: 'UTC', ...o }), m = a.getUTCMonth() == b.getUTCMonth(); return `${f(a, m ? { day: 'numeric' } : { day: 'numeric', month: 'long' })} až ${f(b, { day: 'numeric', month: 'long', year: 'numeric' })}`; };

  // náhoda se semínkem
  const nahoda = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const zamichej = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  // stálé pořadí: číslo c bere n dalších kusů, znovu začne, až dojdou všechny
  const pameti = {}, rada = (jm, L) => pameti[jm] ||= zamichej(L, nahoda('rada ' + jm));
  const dalsi = (jm, L, n, c) => { const P = rada(jm, L); return Array.from({ length: n }, (_, i) => P[((c - 1) * n + i) % P.length]); };
  const dvojice = (jm, [A, B], n, c) => { const a = dalsi(jm + 'a', A, n, c), b = dalsi(jm + 'b', B, n, c); return a.map((x, i) => [x, b[i]]); }; // délky seznamů jsou nesoudělné, dvojice se vrátí až po stovkách kusů

  // ---------- vymyšlená liga
  const TYMY = ['Lomnice', 'Dynamo Dolní Konec', 'Traktor Zapadlá', 'FC Kůlna', 'Rapid Humna', 'Sparťan Závětří', 'Meteor Zákopy', 'Lokomotiva Bez Kolejí'], SILA = [.75, 1.9, .8, 1.3, 1.6, 1.5, 1.1, 1.7];
  const liga = c => { // kolo podle čísla; první číslo vychází po šestém kole
    const p = c + 4, sez = Math.floor(p / 14), kolo = p % 14, T = TYMY.map((n, i) => ({ n, i, z: 0, v: 0, r: 0, p: 0, d: 0, o: 0, b: 0 })); let posl = [];
    for (let k = 0; k <= kolo; k++) {
      const r = nahoda(`liga${sez}-${k}`), q = k % 7, kr = [0, ...Array.from({ length: 7 }, (_, i) => 1 + (i + q) % 7)]; posl = [];
      for (let i = 0; i < 4; i++) {
        let [a, b] = [kr[i], kr[7 - i]]; if ((k > 6) != (i % 2 == q % 2)) [a, b] = [b, a];
        const gol = s => { let n = 0; for (let j = 0; j < 6; j++) if (r() < s / 6) n++; return n; }; let x = gol(SILA[a] + .3), y = gol(SILA[b]);
        if (!sez && k < 6 && (a == 0 || b == 0)) { if (a == 0 && x >= y) y = x + 1; if (b == 0 && y >= x) x = y + 1; } // slavná šňůra šesti proher
        posl.push([a, b, x, y]); const A = T[a], B = T[b]; A.z++; B.z++; A.d += x; A.o += y; B.d += y; B.o += x; if (x > y) { A.v++; B.p++; A.b += 3; } else if (x < y) { B.v++; A.p++; B.b += 3; } else { A.r++; B.r++; A.b++; B.b++; }
      }
    }
    T.sort((a, b) => b.b - a.b || (b.d - b.o) - (a.d - a.o) || b.d - a.d); const z = posl.find(m => !m[0] || !m[1]), doma = !z[0];
    return { kolo: kolo + 1, T, zapasy: posl, misto: T.findIndex(t => !t.i) + 1, moje: { s: TYMY[doma ? z[1] : z[0]], d: doma ? z[2] : z[3], h: doma ? z[3] : z[2], doma } };
  };

  // ---------- zprávy z námětů
  const DOSPELI = O.filter(o => o[5] != 'mladi' && /^i/.test(o[0])).map(([k, jm, prace, kde, rec]) => ({ k, jm, prace, kde, rec, z: /á$/.test(jm) })), jako = L => L.map(i => 'i' + i);
  const BEZ_FOTKY = jako([18, 24, 40, 46, 52, 56, 64, 130, 131, 132]), STALI = jako([3, 6, 8, 20, 43, 65, 69, 92, 100, 107, 124, 126, 135]); // stálí mají v námětech svou roli
  const LIDE = DOSPELI.filter(o => !BEZ_FOTKY.includes(o.k) && !STALI.includes(o.k)), FOCENI = DOSPELI.filter(o => !BEZ_FOTKY.includes(o.k));
  const dopln = (t, x, r) => t.replace(/\{([01])\}/g, (_, i) => x.e[i]).replace(/\{n(\d+)-(\d+)\}/g, (_, a, b) => +a + (r() * (b - a + 1) | 0)).replace(/\{([a-d]):([^|}]*)\|([^}]*)\}/g, (_, k, m, f) => x[k].z ? f : m).replace(/\{([a-d])rec\}/g, (_, k) => x[k].rec).replace(/\{([a-d])prace\}/g, (_, k) => x[k].prace).replace(/\{([vo])\}/g, (_, k) => x[k]).replace(/\{([a-d])\}/g, (_, k) => x[k].jm).replace(/([.?!])\./g, '$1').replace(/\.“ (vzkáz)/g, ',“ $1');
  // náměty rubriky v pevném pořadí, šablony se pravidelně střídají
  const namety = k => pameti['namety ' + k] ||= (() => { const S = zamichej((window.SABLONY || []).filter(s => s.r == k), nahoda('sablony ' + k)).map((s, i) => ({ s, L: zamichej(s.L, nahoda(k + i)) })), P = []; for (let j = 0; S.some(s => s.L[j]); j++) for (const { s, L } of S) if (L[j]) P.push([s, L[j]]); return P; })();
  const hotovo = {}, ROK = 104; // zásoba je na dva roky
  const lidi2 = (x, r) => { const L = LIDE.filter(o => o != x.a && o != x.b); x.c = L[r() * L.length | 0]; const M = L.filter(o => o != x.c); x.d = M[r() * M.length | 0]; };
  // ---------- velké čtení: jedno téma týdně, k němu svědek, úřad, odborník, rozhovor, archiv a čísla
  // odstavec článku je text, nebo { h: mezititulek }, { q: citát }, { l: [seznam] }, { t: [[vlevo, vpravo]] }, { o: otázka, a: odpověď }
  // rozpis témat na rok: každé na týden ve vhodném měsíci
  const plan = () => pameti.plan ||= (() => {
    const T = rada('velke', [...window.VELKE.T, ...window.VELKE.T2]), P = Array(ROK).fill(null), mes = w => new Date(OD + w * 7 * DEN + 3 * DEN).getUTCMonth() + 1, smi = (t, w) => { const D = new Date(OD + w * 7 * DEN + 3 * DEN), n = mes(w) * 100 + D.getUTCDate(); return t.d ? (t.d[0] < t.d[1] ? n >= t.d[0] && n <= t.d[1] : n >= t.d[0] || n <= t.d[1]) : !t.m || t.m.includes(mes(w)); }, W = zamichej([...P.keys()], nahoda('tydny'));
    const dej = (t, V) => { for (const w of W) { if (V.has(w) || !smi(t, w)) continue; V.add(w); if (!P[w] || dej(P[w], V)) { P[w] = t; return true; } } return false; };
    for (const t of [...T].sort((a, b) => (a.d ? 0 : a.m?.length || 99) - (b.d ? 0 : b.m?.length || 99))) dej(t, new Set()); const zb = T.filter(t => !P.includes(t)); return P.map(t => t || zb.pop() || T[0]);
  })();
  const velke = (c, lide, r) => {
    const V = window.VELKE, T = plan()[(c - 1) % ROK], x = { a: lide.pop(), b: lide.pop(), c: lide.pop(), d: lide.pop(), e: [], v: T.v, o: T.o }, d = t => dopln(t, x, r), z = (jm, n = 1) => dalsi('velke ' + jm, V[jm], n, c).map(d), h = i => ({ h: dalsi('mezi' + i, V.MEZI[i], 1, c)[0] });
    const o = dalsi('velke otazky', V.OTAZKY, 4, c).map(([o, a]) => ({ o: d(o), a: d(a) }));
    const PR = dalsi('velke PRUBEH', V.PRUBEH, 2, c).map((t, i) => dopln(t, i ? { ...x, c: x.b } : x, r));
    return { id: c + '-velke-1', r: T.r, velke: 1, a: 'Zvláštní zpravodaj Lucerny', kdo: x.a, t: d(T.t), p: d(T.p), b: [...T.u.map(d), h(0), PR[0], PR[1], { q: z('CITATY')[0] }, h(1), ...z('URAD', 2), ...z('ZNALEC'), h(3), d(`Nejblíž všemu {a:stál|stála} {a}, {aprace}. Odpovědi otiskujeme beze změn, {a:sám|sama} si to {a:přál|přála}.`), ...o, h(2), ...z('ARCHIV', 2), { h: 'Událost v číslech' }, { l: z('CISLA', 5) }, d(T.z), ...z('KONEC')] };
  };
  // ---------- Hlásná trouba: parodie na obecní zpravodaj
  const hlasna = (c, r) => {
    const H = window.HLASNA, d = t => dopln(t, {}, r), j = (k, n = 1) => dalsi('hl ' + k, H[k], n, c).map(d), dv = (k, n) => dvojice('hl ' + k, H[k], n, c), po = new Date(OD + (c - 1) * 7 * DEN), rok = po.getUTCFullYear(), den = i => new Date(+po + i * DEN).toLocaleDateString('cs-CZ', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'numeric' }), hlas = j('HLASY', 3); let u = (c * 7) % 40;
    const sch = dv('SCHVALILA', 3), ne = dv('NESCHVALILA', 2), us = (L, i) => `${L[0]}${/^(protože|jelikož|a doporučila|a požádala|a pověřila|a zároveň)/.test(L[1]) && (L[1][0] != 'a' || L[0].includes(',')) ? ',' : ''} ${L[1]}. (Usnesení ${c}/${++u}/${rok}, hlasování: ${hlas[i % 3]}.)`, velke1 = s => s[0].toUpperCase() + s.slice(1);
    const svoz = dv('SVOZ', 4).map(([[a, b], k], i) => [`${['Pondělí', 'Úterý', 'Čtvrtek', 'Pátek'][i]}: ${a}`, `${b}, ${k}`]), rozhlas = dv('ROZHLAS', 3).map(L => L.join(' '));
    return { id: c + '-hlasna-1', r: 'hlasna', foto: ['namesti', 'kasna', 'trh', 'zdalky', 'kostel', 'zamek', 'nadrazi'][c % 7], fp: 'Ilustrační pohled. Starosta stojí těsně mimo záběr a nese to těžce.', a: 'Redakční rada, která se ještě nesešla', t: `Rada schválila ${sch[0][0]}`, p: `Parodie na obecní zpravodaj, číslo ${c}. Náklad 781 výtisků, ten poslední je na podložení stolu. Doručuje se zdarma do všech domácností, které nestihly zhasnout.`,
      svoz, rozhlas,
      b: [{ h: 'Slovo starosty' }, `${j('OSLOVENI')[0]}`, velke1(j('SLOVO')[0]), j('SLOVO2')[0], { podpis: `${j('PODPIS')[0]}. Radim Pešek, starosta`.replace(/Radim Pešek \(zkráceno manželkou\)\. Radim Pešek/, 'Radim Pešek (zkráceno manželkou)') },
          { h: 'Z jednání rady městyse' }, { s: 'Rada schválila:' }, { l: sch.map(us) }, { s: 'Rada neschválila:' }, { l: ne.map(us) }, { s: 'Rada vzala na vědomí:' }, { l: j('VEDOMI', 3) },
          { h: 'Svoz odpadu a jiných přebytků' }, { t: svoz }, 'Popelnice se žhavým obsahem neodvážíme. Platí to i pro drby.',
          { h: 'Hlášení místního rozhlasu' }, 'Hlásí se v pondělí a ve středu v půl páté, nebo když někdo zakopne o vypínač.', { l: rozhlas },
          { h: 'Ptáte se, odpovídá úřad' }, ...dalsi('hl dotazy', H.DOTAZY, 2, c).map(([o, a]) => ({ o, a })),
          { h: 'Kalendář akcí' }, { t: dv('AKCE', 4).map(([k, co], i) => [`${den([2, 4, 5, 6][i])} ${k}`, co]) },
          { h: 'Z kroniky městečka' }, `Léta Páně ${1899 + (c * 11) % 31}. ${j('KRONIKA')[0]}`, { h: 'Soutěž' }, j('SOUTEZ')[0], 'Příspěvky do příštího čísla odevzdejte do uzávěrky. Uzávěrka byla včera.'] };
  };
  // ---------- zápis ze zasedání: program, hádky, usnesení, hlasování. Zastupitelé jsou pořád titíž.
  const zapis = (c, r) => {
    const H = window.ZAPIS, j = (k, n = 1) => dalsi('za ' + k, H[k], n, c), ZA = rada('zastupitele', LIDE).slice(0, 14), L = zamichej(ZA, r), den = new Date(OD + (c - 1) * 7 * DEN + 2 * DEN), om = j('OMLUVA', 2), ha = j('HADKY', 3), us = j('USNESENI', 5), hl = j('HLAS', 5), jm = o => o.jm, b = [], hod = 22 + (r() * 2 | 0);
    j('BODY', 5).forEach(([n, t], i) => { b.push({ h: `${i + 1}. ${n}` }, t); const k = [0, 2, 3].indexOf(i); if (k >= 0) { const x = { a: L[k * 2], b: L[k * 2 + 1], e: [] }, q = ha[k].map(t => dopln(t, x, r)); b.push({ rec: [[jm(x.a), q[0]], [jm(x.b), q[1]]] }, q[2]); } b.push({ u: us[i], v: `Usnesení ${c}/Z${i + 1}/${den.getUTCFullYear()}. Hlasování: ${hl[i]}.` }); });
    return { id: c + '-zapis-1', r: 'zapis', zapis: 1, foto: ['hero-vecer', 'namesti', 'hospoda', 'nocnam'][c % 4], fp: 'Obec krátce před zasedáním. Ještě byl klid.', a: 'Šárka Hrubešová, zapisovatelka, s křečí v ruce', t: j('T')[0], p: `Parodie na zápis z jednání zastupitelstva. Smyšlené zasedání číslo ${c}, smyšlení zastupitelé, pravá únava.`,
      b: [{ t: [['Konáno', `${den.toLocaleDateString('cs-CZ', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} v 18 hodin, začalo se v 18.${10 + (r() * 45 | 0)}`], ['Místo', j('MISTO')[0]], ['Přítomni', `${ZA.length - 2} zastupitelů, ${2 + (r() * 9 | 0)} občanů a pes`], ['Omluveni', `${jm(L[12])} (${om[0]}), ${jm(L[13])} (${om[1]})`], ['Ověřovatelé', `${jm(L[10])}, ${jm(L[11])}. Ověřili, že je zima.`], ['Řídí', 'starosta Radim Pešek, místy i jeho žena telefonicky']] }, ...b, { h: 'Závěr' }, `${j('KONEC')[0]} Bylo ${hod}.${10 + (r() * 49 | 0)}.`, 'Zápis byl přečten, zpochybněn, ohnut a schválen. Příští zasedání se koná, jakmile všichni zapomenou na tohle.'] };
  };
  // ---------- Napsali o nás: parodie na cizí weby, encyklopedie a recenze
  const psali = (c, r) => {
    const H = window.PSALI, j = (k, n = 1) => dalsi('ps ' + k, H[k], n, c), M = j('MEDIA', 2), kdo = j('KDO', 4), hv = j('HVEZD', 4), rec = dvojice('ps rec', H.RECENZE, 4, c).map(([m, t], i) => ({ m, t, kdo: kdo[i], hv: hv[i] }));
    return { id: c + '-psali-1', r: 'psali', foto: ['zamek', 'zdalky', 'chlum', 'kostel', 'kasna', 'nadrazi'][c % 6], fp: 'Tohle všechno o nás viděli a stejně psali.', a: 'Oddělení výstřižků', t: M[0][1], p: `Parodie na to, co se o Lomnici píše jinde. Smyšlený ${M[0][0]} a jeho kolegové nás zase navštívili.`, recenze: rec,
      b: [{ h: M[0][0] }, M[0][2], { h: 'Hodnocení návštěvníků' }, ...rec.map(x => ({ re: x })), { h: M[1][0] }, { s: M[1][1] }, M[1][2], { h: 'Z naší encyklopedie' }, { l: j('HESLA', 4) }, 'Všechna média, autoři i hvězdičky jsou vymyšlené. Lomnice je skutečná, tu si vymyslet nejde.'] };
  };
  // ---------- drobné rubriky
  const drobnosti = (c, r) => {
    const Q = window.RECEPT, k = n => dalsi('re ' + n, Q[n], 1, c)[0], N = 10, m = Array(N * N).fill(''), slova = [], kde = new Set();
    for (const w of dalsi('osmi', window.OSMI, 9, c).sort((a, b) => b.length - a.length)) { if (slova.length == 7) break; for (let p = 0; p < 200; p++) { const [dx, dy] = [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [1, -1], [-1, -1]][r() * 8 | 0], x = r() * N | 0, y = r() * N | 0, ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1); if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue; const I = [...w].map((_, i) => (y + dy * i) * N + x + dx * i); if (I.some((q, i) => m[q] && m[q] != w[i])) continue; I.forEach((q, i) => { m[q] = w[i]; kde.add(q); }); slova.push(w); break; } }
    const P = 'AEIOUKLMNPRSTVZDBJH'; return { recept: { jidlo: k('JIDLO'), kdo: k('KDO'), kroky: [k('K1'), k('K2'), k('K3')] }, jizda: dvojice('jizda', window.JIZDA, 5, c).map(([a, b], i) => [`${5 + i * 3 + (r() * 3 | 0)}.${10 + (r() * 49 | 0)} ${a}`, b]), opravy: dvojice('opravy', window.OPRAVY, 2, c).map(L => L.join(' ')), dopisy: dalsi('dopisy', window.DOPISY, 3, c), osmi: { N, pole: m.map(z => z || P[r() * P.length | 0]), slova, kde } };
  };
  const vydani = c => {
    if (hotovo[c]) return hotovo[c]; const li = liga(c), rub = {}, r = nahoda('cislo' + c), lide = zamichej(LIDE, r), ohlasy = dalsi('ohlasy', window.OHLASY, 14, c), otazky = dalsi('otazky', window.VELKE.OTAZKY, 28, c);
    const zprava = (r0, id, t, p, b, e) => { const x = { a: lide.pop(), b: lide.pop(), e: [].concat(e) }, d = t => dopln(t, x, r), B = b.map(d); B.splice(1, 0, d(ohlasy.pop())); { lidi2(x, r); const V = window.ROZVOJ[r0], k = dalsi('rozvoj ' + r0, V.S, 4, c), i = rub[r0].length; B.splice(2, 0, ...k.slice(i * 2, i * 2 + 2).map(d)); const o = otazky.splice(0, 2); B.push(d('Slovo {c:dostal|dostala} také {c}, {cprace}.'), ...o.map(([q, a]) => ({ o: dopln(q, { ...x, a: x.c }, r), a: dopln(a, { ...x, a: x.c }, r) })), d(dalsi('konec ' + r0, V.Z, 2, c)[i])); } return { id, r: r0, a: 'Redakce', kdo: x.a, t: d(t), p: d(p), b: B }; };
    for (const k of K) {
      rub[k] = []; const N = namety(k), n = k == 'sport' ? 1 : 2;
      if (k == 'sport') { // zápas podle ligy
        const { s, d, h, doma } = li.moje, W = window.ZAPAS, vy = d > h ? 'vyhra' : d < h ? 'prohra' : 'remiza', [v1, v2] = doma ? [d, h] : [h, d];
        rub[k].push(zprava(k, `${c}-sport-1`, `${doma ? 'Lomnice' : s} ${v1}:${v2} ${doma ? s : 'Lomnice'}. ${dalsi(vy, W[vy], 1, c)[0]}`, `${li.kolo}. kolo ligy ${doma ? 'na domácím trávníku' : 'na hřišti soupeře'}. Lomnice je ${li.misto}. z osmi${li.misto > 5 ? ', odspodu to vypadá líp' : ' a začíná to být podezřelé'}.`, [dalsi('zb', W.b, 1, c)[0], `„${dalsi('zr', W.rekl, 1, c)[0]},“ shrnul zápas trenér Luboš Hrdina.`, 'Hvězdou zápasu {a:se stal|se stala} {a}. Vůbec {a:nehrál|nehrála}, ale {a:přinesl|přinesla} klobásy.'], []));
      }
      for (let i = 0; i < n; i++) { const [s, e] = N[((c - 1) * n + i) % N.length]; rub[k].push(zprava(k, `${c}-${k}-${rub[k].length + 1}`, s.t, s.p, s.b, e)); }
    }
    // hlavní zpráva: každý napsaný článek jednou za rok, ostatní týdny vede některá z vygenerovaných
    const i = (c - 1) % ROK, n = Z.length, q = Math.floor(i * n / ROK), psany = !i || q != Math.floor((i - 1) * n / ROK), P = [Z.find(z => z.id == 'vypadek'), ...rada('clanky', Z.filter(z => z.id != 'vypadek'))];
    const hl = psany ? P[q] : rub[K[c % K.length]][K[c % K.length] == 'sport' ? 1 : 0]; return (() => { const ve = velke(c, lide, r), tr = hlasna(c, nahoda('hlasna' + c)), za = zapis(c, nahoda('zapis' + c)), ps = psali(c, nahoda('psali' + c)); return hotovo[c] = { c, li, rub, hl, velke: ve, hlasna: tr, zapis: za, psali: ps, dr: drobnosti(c, nahoda('drobnosti' + c)), vsechny: [...new Set([hl, ve, tr, za, ps, ...K.flatMap(k => rub[k])])] }; })();
  };


  const JM = { ...R, zapis: 'Ze zasedání', hlasna: 'Hlásná trouba', psali: 'Napsali o nás' };
  window.REDAKCE = { JM, R, Z, O, TYMY, FOCENI, DNES, cisloOd, tyden, nahoda, rada, dalsi, dvojice, vydani };
}

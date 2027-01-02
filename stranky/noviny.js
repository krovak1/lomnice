'use strict';
// Lomnická lucerna, obyvatelé a upoutávka na úvodní stránce.
// Každé pondělí vyjde samo nové číslo: náhoda se počítá z čísla týdne, takže všichni vidí stejné noviny a není potřeba nic vydávat.
// Zprávy o nových verzích hry se berou z GitHubu a z novinky.js. Obsah: zpravy.js, namety.js, rubriky.js, reklamy.js. Rozdělení je napevno dané pořadím, proto se rok nic neopakuje.
{
  const $ = s => document.querySelector(s), Z = window.ZPRAVY || [], R = window.RUBRIKY || {}, O = window.OBYVATELE || [], K = Object.keys(R);
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const obr = (src, alt, w = 1200, h = 675) => { const i = new Image(); i.loading = 'lazy'; i.width = w; i.height = h; i.alt = alt || ''; i.src = 'foto/' + src + '.webp'; return i; };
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
  const dopln = (t, x, r) => t.replace(/\{([01])\}/g, (_, i) => x.e[i]).replace(/\{n(\d+)-(\d+)\}/g, (_, a, b) => +a + (r() * (b - a + 1) | 0)).replace(/\{([ab]):([^|}]*)\|([^}]*)\}/g, (_, k, m, f) => x[k].z ? f : m).replace(/\{([ab])rec\}/g, (_, k) => x[k].rec).replace(/\{([ab])\}/g, (_, k) => x[k].jm).replace(/([.?!])\./g, '$1').replace(/\.“ (vzkáz)/g, ',“ $1');
  // náměty rubriky v pevném pořadí, šablony se pravidelně střídají
  const namety = k => pameti['namety ' + k] ||= (() => { const S = zamichej((window.SABLONY || []).filter(s => s.r == k), nahoda('sablony ' + k)).map((s, i) => ({ s, L: zamichej(s.L, nahoda(k + i)) })), P = []; for (let j = 0; S.some(s => s.L[j]); j++) for (const { s, L } of S) if (L[j]) P.push([s, L[j]]); return P; })();
  const hotovo = {}, ROK = 52;
  const vydani = c => {
    if (hotovo[c]) return hotovo[c]; const li = liga(c), rub = {}, r = nahoda('cislo' + c), lide = zamichej(LIDE, r), ohlasy = dalsi('ohlasy', window.OHLASY, 14, c);
    const zprava = (r0, id, t, p, b, e) => { const x = { a: lide.pop(), b: lide.pop(), e: [].concat(e) }, d = t => dopln(t, x, r), B = b.map(d); B.splice(1, 0, d(ohlasy.pop())); return { id, r: r0, a: 'Redakce', kdo: x.a, t: d(t), p: d(p), b: B }; };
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
    const hl = psany ? P[q] : rub[K[c % K.length]][K[c % K.length] == 'sport' ? 1 : 0]; return hotovo[c] = { c, li, rub, hl, vsechny: [...new Set([hl, ...K.flatMap(k => rub[k])])] };
  };

  // ---------- nové verze hry
  let VERZE = (window.NOVINKY || []).map(n => ({ v: n.verze, den: new Date(n.den + 'T12:00'), t: n.nadpis, b: n.body || [] }));
  const verzeC = c => VERZE.filter(v => cisloOd(v.den) == c || c == 1 && cisloOd(v.den) < 1);
  const zpravaVerze = v => v.v === '1.6.0' ? {
    id: 'verze-1.6.0', r: 'hra', foto: 'pivovar', fp: 'V lomnické varně je klid. Alespoň do chvíle, než začne syčet ventil.', a: 'Gabriela Tichá',
    t: 'Pivovar má pivo i lahve. Do slavnosti mu scházejí jen etikety',
    p: 'Sládek Jan Švec dnes ráno na náměstí sháněl někoho s rychlým kolem. Na poště leží balík, bez kterého prý zítra nikdo nepozná ležák od limonády.',
    b: ['„Podle chuti bych si poradil,“ nabídl se jeden ze štamgastů. Sládek mu poděkoval a poslal ho pro lepidlo.',
        'Zatímco se ve stáčírně čekalo na zásilku, z varny se ozvalo syčení. Technička Věra Jandová se šla podívat na ventil. Náš redakční fotograf v tu chvíli zjistil, že má jinou práci na opačném konci náměstí.',
        'Kdo se chce zapojit, najde sládka u pultu v domě č. 330 na Palackého náměstí. Za obě práce dohromady nabízí 440 korun. Přepážka na poště zavírá ve dvacet hodin.',
        'Další novinky v Lomnici 3D 1.6.0'], body: v.b, verze: 1
  } : v.v === '1.5.1' ? {
    id: 'verze-1.5.1', r: 'hra', foto: 'jzd', fp: 'Zelený traktor na dvoře JZD v Sedlišti.', a: 'Gabriela Tichá',
    t: 'V Sedlišti shánějí traktoristu. Praxe vítána, brzdy vyzkoušíte na místě',
    p: 'Říha nechal klíček ve skříňce a vyvěsil tři směny. Zájemci se mají hlásit u zelené tabule, nejlépe dřív, než začne pršet.',
    b: ['„Na první směně se jede ke skladu a zpátky. Kdo se vrátí i s traktorem, může zítra na louku,“ vysvětlil Říha a pro jistotu ještě jednou ukázal, kde je brzda.',
        'Na louce čekají tři řádky trávy. Nejtěžší prý bude otočit se na konci prvního. Paní Vintrová už si k oknu přisunula židli.',
        'Za zkoušku brzd, sečení a svoz dvou balíků vyplatí družstvo dohromady 840 korun. Svačinu si vezměte vlastní.',
        'Co přináší Lomnice 3D 1.5.1'], body: v.b, verze: 1
  } : ({ id: 'verze-' + v.v, r: 'hra', foto: 'namesti', fp: 'Lomnice po aktualizaci. Na první pohled stejná, na druhý ne.', a: 'Redakce', t: `Vyšla verze ${v.v}${v.t ? ': ' + v.t[0].toLowerCase() + v.t.slice(1) : ''}`, p: nahoda(v.v)() < .5 ? 'Obyvatelé si ráno všimli, že je něco jinak. Tady je, co přibylo.' : 'Radnice tvrdí, že o změnách věděla předem. Tady je přehled.', b: ['Co je ve hře nového:'], body: v.b, verze: 1 });
  const nactiVerze = async () => {
    const k = 'gh:1.7.1:releases?per_page=30'; let d; try { const u = JSON.parse(sessionStorage.getItem(k)); if (u && Date.now() - u.t < 6e5) d = u.d; } catch { }
    if (!d) { const r = await fetch('https://api.github.com/repos/krovak1/lomnice/releases?per_page=30'); if (!r.ok) return; d = await r.json(); try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { } }
    d = d.filter(r => !r.draft && !r.prerelease && /^v?\d+\.\d+\.\d+$/.test(r.tag_name)); if (!d.length) return; const zn = Object.fromEntries(VERZE.map(v => [v.v, v]));
    VERZE = d.map(r => { const v = r.tag_name.replace(/^v/, ''), z = zn[v]; return { v, den: new Date(r.published_at), t: z?.t || '', b: z?.b || ['Podrobnosti zatím nikdo nevyzradil. Ani paní Vintrová.'] }; }); return true;
  };

  // ---------- kousky stránky
  const nazev = z => z.r == 'hra' ? 'Novinky ze hry' : R[z.r], foto = z => z.kdo ? obr('o/' + z.kdo.k, z.kdo.jm, 840, 630) : obr(z.foto || 'z/' + z.id, z.fp), odkaz = z => 'noviny.html#' + z.id;
  const karta = (z, c = '') => { const a = el('a', null, `zp ${c} ${z.kdo ? 'osobni' : ''} r-${z.r}`), t = el('div'), f = el('span', null, 'ram'); a.href = odkaz(z); f.append(foto(z)); t.append(el('span', nazev(z), 'rub'), el('h3', z.t)); t.append(el('p', z.p)); a.append(f, t); return a; };
  const hlavni = z => { const a = el('a', null, 'titulni r-' + z.r), t = el('div'), h = el('h2'); a.href = odkaz(z); h.append(el('span', z.t)); t.append(h, el('p', z.p)); a.append(foto(z), t); return a; };
  const nadpis = (n, k) => { const h = el('h2', null, 'oddil r-' + k); if (R[k]) { const a = el('a', n); a.href = '#rubrika-' + k; h.append(a); } else h.textContent = n; return h; };
  let naposled = -1; const drb = e => { const L = window.LAVICKA, S = ['i3', 'i91', 'i42', 'i14', 'i39', 'i23', 'i131', 'i21', 'i33', 'i121'], n = Math.random; let i; do i = n() * L.length | 0; while (i == naposled); naposled = i; const kdo = S[n() * S.length | 0], o = O.find(o => o[0] == kdo); e.replaceChildren(obr('lide/' + o[0], '', 240, 300), el('blockquote', L[i]), el('p', o[1])); };

  const upo = $('#upoutavka');
  if (upo) {
    const kresli = () => { const V = vydani(DNES), v = verzeC(DNES)[0], s = el('div', null, 'sloupec'); if (v) s.append(karta(zpravaVerze(v), 'mala')); ['drby', 'prusery', 'krimi', 'kultura'].map(k => V.rub[k].find(z => z != V.hl)).slice(0, v ? 3 : 4).forEach(z => s.append(karta(z, 'mala'))); upo.replaceChildren(hlavni(V.hl), s); };
    kresli(); nactiVerze().then(o => o && kresli()).catch(() => { });
  }

  const V = $('#vydani');
  if (V) {
    const menu = [['', 'Titulní strana'], ...Object.entries(R), ['hra', 'Ze hry']].map(([k, n]) => { const a = el('a', n); a.dataset.k = k; $('#rubriky').append(a); return a; });
    const box = (c, n, ...x) => { const d = el('section', null, 'box ' + c); d.append(el('h2', n), ...x); return d; };
    const pary = (L, c) => { const d = el('dl', null, c); for (const [a, b] of L) { const r = el('div'); r.append(el('dt', a), el('dd', b)); d.append(r); } return d; };
    const sportBox = li => {
      const t = el('table'), h = el('tr'); for (const x of ['', 'Tým', 'Z', 'Skóre', 'B']) h.append(el('th', x)); t.append(h);
      li.T.forEach((m, i) => { const r = el('tr', null, m.i ? '' : 'my'); for (const x of [i + 1, m.n, m.z, `${m.d}:${m.o}`, m.b]) r.append(el('td', x)); t.append(r); });
      const u = el('ul', null, 'vysledky'); for (const [a, b, x, y] of li.zapasy) { const l = el('li', null, a && b ? '' : 'my'); l.append(el('span', TYMY[a]), el('b', `${x}:${y}`), el('span', TYMY[b])); u.append(l); }
      return box('liga', `Okresní bramborová liga, ${li.kolo}. kolo`, u, t);
    };
    const titulni = c => {
      const W = vydani(c), r = nahoda('boxy' + c), v = L => L[r() * L.length | 0], pouzite = new Set([W.hl]);
      const vrch = el('div', null, 'vrch'), s = el('div', null, 'sloupec'), vz = verzeC(c);
      if (vz.length) s.append(karta(zpravaVerze(vz[0]), 'mala'));
      for (const k of ['prusery', 'drby', 'krimi', 'kultura']) { if (s.children.length >= 4) break; const z = W.rub[k].filter(z => z != W.hl).pop(); if (W.rub[k].filter(z => !pouzite.has(z)).length > 1) { s.append(karta(z, 'mala')); pouzite.add(z); } }
      vrch.append(hlavni(W.hl), s); V.append(vrch);
      const RE = dalsi('reklamy', window.REKLAMY, 2, c), reklama = i => { const e = el('aside', null, `reklama s${(c * 2 + i) % 5}`), t = el('div'); t.append(el('strong', RE[i][0]), el('p', RE[i][1])); e.append(el('small', 'Smyšlená reklama'), t, el('span', dalsi('drobne', window.DROBNE, 2, c)[i])); return e; };
      const lav = el('div', null, 'lavicka'), re = el('div', null, 'rekl'), tl = el('button', 'Další drb', 'tl'); lav.append(el('h2', 'Slyšeno na lavičce'), re, tl); drb(re); tl.onclick = () => drb(re); V.append(lav);
      const oddil = (k, cil) => { const d = el('section', null, 'rubrika'), L = W.rub[k].filter(z => !pouzite.has(z)); if (!L.length) return; d.append(nadpis(R[k], k)); L.forEach((z, i) => d.append(karta(z, i ? 'radek' : ''))); cil.append(d); };
      const g1 = el('div', null, 'tri'); ['drby', 'prusery', 'krimi'].forEach(k => oddil(k, g1)); V.append(g1);
      // sloupek v hantecu a dívka čísla
      const H = window.HANTEC, sl = [H.L[0], ...rada('hantec', H.L.slice(1))][(c - 1) % H.L.length], ha = el('article', null, 'hantec'), dv = el('article', null, 'divka'), dt = el('div');
      // dívka čísla, každá pátá je kluk; kdo nemá vlastní medailonek, dostane ho ze seznamů
      const Q = window.DIVKY, kluk = c % 5 == 0, nk = Math.floor(c / 5), D = rada(kluk ? 'kluci' : 'divky', FOCENI.filter(o => o.z != kluk))[(kluk ? nk - 1 : c - nk - 1) % FOCENI.filter(o => o.z != kluk).length], sv = Q.vlastni[D.k], jen = L => kluk ? L.filter(t => !/la\b|^on |Její/.test(t)) : L, kus = (jm, L) => dalsi('d' + jm + kluk, jen(L), 1, c)[0];
      const [dn, dp, ...du] = sv || [kus('t', kluk ? Q.tm : Q.t).replace('{j}', D.jm.split(' ')[0]), kus('o', kluk ? Q.om : Q.o), kus('m', Q.miluje), kus('n', Q.nesnasi), kus('r', Q.rande), kus('x', Q.tajemstvi)];
      ha.append(el('h2', 'Hantec na dědině'), el('h3', sl[0]), ...[dalsi('hz', H.zac, 1, c)[0], sl[1], dalsi('hk', H.kon, 1, c)[0]].map(t => el('p', t)), el('p', `${H.kdo}. ${H.o}.`, 'autor'));
      dt.append(el('h2', kluk ? 'Kluk Lucerny' : 'Dívka Lucerny'), el('h3', dn), el('p', `${D.jm}, ${D.prace}. ${dp}`), pary(['Miluje', 'Nesnáší', 'Ideální rande', 'Tajemství'].map((n, i) => [n, du[i]]), 'udaje')); dv.append(obr('o/' + D.k, D.jm, 840, 630), dt); const g2 = el('div', null, 'dva'); g2.append(ha, dv); V.append(g2, reklama(0));
      const g3 = el('div', null, 'sport'), sp = el('div', null, 'levy'); oddil('sport', sp); g3.append(sp, sportBox(W.li)); V.append(g3);
      const g4 = el('div', null, 'tri'); ['radnice', 'kultura', 'okoli'].forEach(k => oddil(k, g4)); V.append(g4, reklama(1));
      V.append(box('hvezdy', 'Horoskop na celý týden', pary(dvojice('hvezdy', window.HVEZDY, 12, c).map((h, i) => [window.ZNAMENI[i], h.join(' ')]), '')));
      const ot = [window.ANKETY[2], ...rada('ankety', window.ANKETY.filter((_, i) => i != 2))][(c - 1) % window.ANKETY.length], od = dalsi('hlasy', window.HLASY, 4, c).map(t => [t, 3 + (r() * 24 | 0)]), an = el('div', null, 'anketa'), max = Math.max(...od.map(o => o[1])), pod = el('p', 'Klepni a uvidíš, jak hlasovala obec.', 'tip');
      od.forEach(([t, n]) => { const b = el('button'); b.append(el('span', t), el('i'), el('b', n)); b.style.setProperty('--n', n / max); b.onclick = () => { an.classList.add('je'); pod.textContent = `Hlasovalo ${od.reduce((s, o) => s + o[1], 0)} obyvatel hry. Tvůj hlas jsme zapsali tužkou.`; }; an.append(b); });
      const dny = ['Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek'], g5 = el('div', null, 'boxy');
      g5.append(box('pocasi', 'Počasí', pary(dvojice('pocasi', window.POCASI, 4, c), 'radky')), box('jidlo', 'Jídelníček v hostinci', pary(dvojice('menu', window.MENU, 5, c).map((m, i) => [dny[i], m.join(', ')]), 'radky')), box('anketni', ot, an, pod), box('inzerce', 'Inzerce', pary(dvojice('inzerce', window.INZERCE, 5, c).map(([[a, b], z]) => [a, `${b}. ${z}`]), 'radky'))); V.append(g5);
    };
    const clanek = (z, W) => {
      const a = el('article', null, `clanek r-${z.r} ${z.kdo ? 'osobni' : ''}`), h = el('h1', z.t); h.tabIndex = -1; a.append(el('span', nazev(z), 'rub'), h, el('p', z.p, 'perex'));
      const f = el('figure'); f.append(foto(z), el('figcaption', z.kdo ? `${z.kdo.jm}, ${z.kdo.prace}` : z.fp)); a.append(f); z.b.forEach(t => a.append(el('p', t)));
      if (z.body?.length) { const u = el('ul'); z.body.forEach(t => u.append(el('li', t))); a.append(u); } if (z.verze) { const p = el('p', null, 'akce'), s = el('a', 'Stáhnout hru', 'tl'), w = el('a', 'Hrát v prohlížeči', 'tl'); s.href = './#stahnout'; w.href = 'hrat/'; p.append(s, w); a.append(p); }
      a.append(el('p', 'Autor: ' + z.a, 'autor')); const d = el('div', null, 'tri dalsi'); [...(W.rub[z.r] || []), ...W.vsechny].filter((x, i, L) => x && x.id != z.id && L.indexOf(x) == i).slice(0, 3).forEach(x => d.append(karta(x))); V.append(a, nadpis('Další zprávy', z.r), d); return h;
    };
    let c = DNES, prvni = true;
    const vykresli = () => {
      const h = decodeURIComponent(location.hash.slice(1)); let m, z, k = ''; V.textContent = '';
      if (m = /^cislo-(\d+)$/.exec(h)) c = Math.min(DNES, Math.max(1, +m[1])); else if (!h) c = DNES;
      if (m = /^(\d+)-(\w+)-\d+$/.exec(h)) { if (+m[1] >= 1 && +m[1] <= DNES) { c = +m[1]; z = vydani(c).vsechny.find(z => z.id == h); } } else if (h.startsWith('verze-')) { const v = VERZE.find(v => v.v == h.slice(6)); if (v) { z = zpravaVerze(v); c = Math.max(1, cisloOd(v.den)); } } else if (h.startsWith('rubrika-')) k = h.slice(8); else { z = Z.find(z => z.id == h); if (z && !Array.from({ length: DNES }, (_, i) => vydani(i + 1).hl).includes(z)) z = null; }
      let kam; if (z) kam = clanek(z, vydani(c)); else if (R[k] || k == 'hra') {
        V.append(nadpis(k == 'hra' ? 'Novinky ze hry' : R[k], k)); const d = el('div', null, 'tri'); (k == 'hra' ? VERZE.map(zpravaVerze) : [...new Set([vydani(c).hl, ...Array.from({ length: Math.min(c, 6) }, (_, i) => vydani(c - i)).flatMap(W => [W.hl, ...W.rub[k]])])].filter(z => z.r == k)).forEach((z, i) => d.append(karta(z, k == 'hra' && i ? 'bez' : ''))); V.append(d); if (k == 'sport') V.append(sportBox(vydani(c).li));
      } else { k = ''; titulni(c); }
      $('#den').textContent = `Číslo ${c}, ${tyden(c)}`; const st = $('#starsi'), no = $('#novejsi'); st.hidden = c <= 1; no.hidden = c >= DNES; st.href = '#cislo-' + (c - 1); no.href = '#cislo-' + (c + 1);
      menu.forEach(a => { a.href = a.dataset.k ? '#rubrika-' + a.dataset.k : '#cislo-' + c; a.toggleAttribute('data-ted', a.dataset.k == (z ? z.r : k)); });
      document.title = (z ? z.t : R[k] || 'Lomnická lucerna') + (z || k ? ' | Lomnická lucerna' : ': noviny ze hry Lomnice 3D');
      if (z || !prvni) scrollTo({ top: z || k ? $('#rubriky').offsetTop : 0, behavior: 'instant' }); if (!prvni) kam?.focus({ preventScroll: true }); prvni = false;
    };
    addEventListener('hashchange', vykresli); vykresli(); nactiVerze().then(o => { if (o && (!location.hash || /cislo-|verze-|rubrika-hra/.test(location.hash))) { const y = scrollY; vykresli(); scrollTo({ top: y, behavior: 'instant' }); } }).catch(() => { });
  }

  // ---------- obyvatelé
  const osoba = ([k, jm, prace, kde, rec]) => { const a = el('article'), t = el('div'); t.append(el('h3', jm[0].toUpperCase() + jm.slice(1)), el('p', `${prace[0].toUpperCase() + prace.slice(1)}. ${kde}`, 'kde'), el('p', `„${rec}“`, 'rec')); a.append(obr('lide/' + k, '', 240, 300), t); return a; };
  if ($('#ukazka')) for (const k of ['i3', 'sta', 'i74', 'far', 'i99', 'i6']) { const o = O.find(o => o[0] == k); if (o) $('#ukazka').append(osoba(o)); }
  if ($('#vsichni')) {
    const S = { '': 'Všichni', urad: 'Úřad, zámek, fara', sluzby: 'Obchody a hospody', sousedi: 'Sousedé', mladi: 'Děti a studenti', veseli: 'Veselí a Chlum' }, bez = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const L = O.map(o => ({ o, e: osoba(o), h: bez(o.slice(1, 5).join(' ')) })); $('#vsichni').append(...L.map(l => l.e)); let sk = '';
    const filtr = () => { const q = bez($('#hledej').value.trim()); let n = 0; for (const l of L) { const je = (!sk || l.o[5] == sk) && l.h.includes(q); l.e.hidden = !je; n += je; } $('#kolik').textContent = n ? `Ukazuju ${n} z ${L.length}.` : 'Nikdo takový. Zeptej se paní Vintrové.'; };
    for (const [k, n] of Object.entries(S)) { const b = el('button', n); b.toggleAttribute('data-ted', !k); b.onclick = () => { sk = k; [...$('#skupiny').children].forEach(x => x.toggleAttribute('data-ted', x == b)); filtr(); }; $('#skupiny').append(b); }
    $('#hledej').oninput = filtr; filtr();
  }
}

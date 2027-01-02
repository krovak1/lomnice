'use strict';
// Lomnická lucerna, obyvatelé a upoutávka na úvodní stránce.
// Každé pondělí vyjde samo nové číslo: náhoda se počítá z čísla týdne, takže všichni vidí stejné noviny a není potřeba nic vydávat.
// Zprávy o nových verzích hry se berou z GitHubu a z novinky.js. Číslo skládá redakce.js, obsah je v zpravy.js, namety.js, namety2.js, rozvoj.js, velke.js, velke2.js, hlasna.js, lucerna.js, rubriky.js, reklamy.js. Rozdělení je napevno dané pořadím, proto se témata, titulky ani reklamy dva roky neopakují.
{
  const $ = s => document.querySelector(s), Z = window.ZPRAVY || [], R = window.RUBRIKY || {}, O = window.OBYVATELE || [], HT = 'Hlásná trouba';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const obr = (src, alt, w = 1200, h = 675) => { const i = new Image(); i.loading = 'lazy'; i.width = w; i.height = h; i.alt = alt || ''; i.src = 'foto/' + src + '.webp'; return i; };
  const { JM, TYMY, FOCENI, DNES, cisloOd, tyden, nahoda, rada, dalsi, dvojice, vydani } = window.REDAKCE;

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
    const k = 'gh:1.8.1:releases?per_page=30'; let d; try { const u = JSON.parse(sessionStorage.getItem(k)); if (u && Date.now() - u.t < 6e5) d = u.d; } catch { }
    if (!d) { const r = await fetch('https://api.github.com/repos/krovak1/lomnice/releases?per_page=30'); if (!r.ok) return; d = await r.json(); try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { } }
    d = d.filter(r => !r.draft && !r.prerelease && /^v?\d+\.\d+\.\d+$/.test(r.tag_name)); if (!d.length) return; const zn = Object.fromEntries(VERZE.map(v => [v.v, v]));
    VERZE = d.map(r => { const v = r.tag_name.replace(/^v/, ''), z = zn[v]; return { v, den: new Date(r.published_at), t: z?.t || '', b: z?.b || ['Podrobnosti zatím nikdo nevyzradil. Ani paní Vintrová.'] }; }); return true;
  };

  // ---------- kousky stránky
  const nazev = z => z.r == 'hra' ? 'Novinky ze hry' : JM[z.r], foto = z => z.kdo ? obr('o/' + z.kdo.k, z.kdo.jm, 840, 630) : obr(z.foto || 'z/' + z.id, z.fp), odkaz = z => 'noviny.html#' + z.id;
  const karta = (z, c = '') => { const a = el('a', null, `zp ${c} ${z.kdo ? 'osobni' : ''} r-${z.r}`), t = el('div'), f = el('span', null, 'ram'); a.href = odkaz(z); f.append(foto(z)); t.append(el('span', nazev(z), 'rub'), el('h3', z.t)); t.append(el('p', z.p)); a.append(f, t); return a; };
  const hlavni = z => { const a = el('a', null, 'titulni r-' + z.r), t = el('div'), h = el('h2'); a.href = odkaz(z); h.append(el('span', z.t)); t.append(h, el('p', z.p)); a.append(foto(z), t); return a; };
  const nadpis = (n, k) => { const h = el('h2', null, 'oddil r-' + k); if (JM[k]) { const a = el('a', n); a.href = '#rubrika-' + k; h.append(a); } else h.textContent = n; return h; };
  let naposled = -1; const drb = e => { const L = window.LAVICKA, S = ['i3', 'i91', 'i42', 'i14', 'i39', 'i23', 'i131', 'i21', 'i33', 'i121'], n = Math.random; let i; do i = n() * L.length | 0; while (i == naposled); naposled = i; const kdo = S[n() * S.length | 0], o = O.find(o => o[0] == kdo); e.replaceChildren(obr('lide/' + o[0], '', 240, 300), el('blockquote', L[i]), el('p', o[1])); };

  const upo = $('#upoutavka');
  if (upo) {
    const kresli = () => { const V = vydani(DNES), v = verzeC(DNES)[0], s = el('div', null, 'sloupec'); if (v) s.append(karta(zpravaVerze(v), 'mala')); ['drby', 'prusery', 'krimi', 'kultura'].map(k => V.rub[k].find(z => z != V.hl)).slice(0, v ? 3 : 4).forEach(z => s.append(karta(z, 'mala'))); upo.replaceChildren(hlavni(V.hl), s); };
    kresli(); nactiVerze().then(o => o && kresli()).catch(() => { });
  }

  const V = $('#vydani');
  if (V) {
    const menu = [['', 'Titulní strana'], ...Object.entries(JM), ['hra', 'Ze hry']].map(([k, n]) => { const a = el('a', n); a.dataset.k = k; $('#rubriky').append(a); return a; });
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
      // velké čtení a příloha
      const pr = el('div', null, 'priloha'), vc = el('a', null, 'velke r-' + W.velke.r), vt = el('div'), ht = el('a', null, 'trouba'), ul = el('ul'); vc.href = odkaz(W.velke); vt.append(el('span', `Velké čtení • ${nazev(W.velke)}`, 'rub'), el('h2', W.velke.t), el('p', W.velke.p), el('p', W.velke.b[0]), el('p', 'Číst celou reportáž', 'dal')); vc.append(foto(W.velke), vt);
      ht.href = odkaz(W.hlasna); W.hlasna.rozhlas.slice(0, 2).forEach(t => ul.append(el('li', t))); ht.append(el('h2', HT), el('p', `Parodie na obecní zpravodaj, číslo ${c}`, 'pod'), el('h3', W.hlasna.t), pary(W.hlasna.svoz, 'radky'), ul, el('p', 'Otevřít přílohu', 'dal')); pr.append(vc, ht); V.append(pr);
      // zasedání, ohlasy odjinud, dopisy
      const g0 = el('div', null, 'tri'), sek = k => { const d = el('section', null, 'rubrika'); d.append(nadpis(JM[k], k), karta(W[k])); g0.append(d); return d; }, zs = sek('zapis'), hd = W.zapis.b.find(t => t.rec).rec, hp = el('div', null, 'hadka'); hd.forEach(([k, x]) => { const p = el('p'); p.append(el('b', k + ':'), ' ' + x); hp.append(p); }); zs.append(hp);
      sek('psali').append(recenze(W.psali.recenze[0])); const dz = el('section', null, 'rubrika r-drby'), dl = el('dl', null, 'dopisy'); W.dr.dopisy.forEach(([q, o]) => { const d = el('div'); d.append(el('dt', q), el('dd', o)); dl.append(d); }); dz.append(nadpis('Dopisy čtenářů', 'dopisy'), dl); g0.append(dz); V.append(g0);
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
      // recept, jízdní řád, osmisměrka, opravy
      const D0 = W.dr, kr = el('ol'), g7 = el('div', null, 'boxy'), os = el('div', null, 'osmi'), ob = el('button', 'Ukázat řešení', 'tl'); D0.recept.kroky.forEach(t => kr.append(el('li', t))); D0.osmi.pole.forEach((z, i) => os.append(el('span', z, D0.osmi.kde.has(i) ? 'x' : ''))); ob.onclick = () => { ob.textContent = os.classList.toggle('je') ? 'Schovat řešení' : 'Ukázat řešení'; };
      g7.append(box('recept', `Recept týdne: ${D0.recept.jidlo}`, kr, el('p', D0.recept.kdo, 'tip')), box('jizda', 'Jízdní řád do pondělí', pary(D0.jizda, 'radky')), box('osmismerka', 'Osmisměrka', os, el('p', 'Najdi: ' + D0.osmi.slova.join(', '), 'tip'), ob), box('opravy', 'Opravy a omluvy', ...D0.opravy.map(t => el('p', t)))); V.append(g7);
      const ot = [window.ANKETY[2], ...rada('ankety', window.ANKETY.filter((_, i) => i != 2))][(c - 1) % window.ANKETY.length], od = dalsi('hlasy', window.HLASY, 4, c).map(t => [t, 3 + (r() * 24 | 0)]), an = el('div', null, 'anketa'), max = Math.max(...od.map(o => o[1])), pod = el('p', 'Klepni a uvidíš, jak hlasovala obec.', 'tip');
      od.forEach(([t, n]) => { const b = el('button'); b.append(el('span', t), el('i'), el('b', n)); b.style.setProperty('--n', n / max); b.onclick = () => { an.classList.add('je'); pod.textContent = `Hlasovalo ${od.reduce((s, o) => s + o[1], 0)} obyvatel hry. Tvůj hlas jsme zapsali tužkou.`; }; an.append(b); });
      const dny = ['Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek'], g5 = el('div', null, 'boxy');
      g5.append(box('pocasi', 'Počasí', pary(dvojice('pocasi', window.POCASI, 4, c), 'radky')), box('jidlo', 'Jídelníček v hostinci', pary(dvojice('menu', window.MENU, 5, c).map((m, i) => [dny[i], m.join(', ')]), 'radky')), box('anketni', ot, an, pod), box('inzerce', 'Inzerce', pary(dvojice('inzerce', window.INZERCE, 5, c).map(([[a, b], z]) => [a, `${b}. ${z}`]), 'radky'))); V.append(g5);
    };
    const recenze = x => { const d = el('div', null, 'recenze'); d.append(el('b', x.hv), el('p', `${x.m}: ${x.t}`), el('small', x.kdo)); return d; };
    const clanek = (z, W) => {
      const a = el('article', null, `clanek r-${z.r} ${z.kdo ? 'osobni' : ''}`), h = el('h1', z.t); h.tabIndex = -1; a.append(el('span', (z.velke ? 'Velké čtení • ' : '') + nazev(z), 'rub'), h, el('p', z.p, 'perex'));
      const f = el('figure'); f.append(foto(z), el('figcaption', z.kdo ? `${z.kdo.jm}, ${z.kdo.prace}` : z.fp)); a.append(f); a.classList.toggle('dlouhy', !!(z.velke || !R[z.r] && z.r != 'hra')); for (const t of z.b) {
        if (typeof t == 'string') a.append(el('p', t)); else if (t.h) a.append(el('h2', t.h)); else if (t.q) a.append(el('blockquote', `„${t.q}“`)); else if (t.s) a.append(el('h3', t.s)); else if (t.rec) { const d = el('div', null, 'hadka'); t.rec.forEach(([k, x]) => { const p = el('p'); p.append(el('b', k + ':'), ' ' + x); d.append(p); }); a.append(d); } else if (t.u) { const d = el('p', null, 'usneseni'); d.append(el('b', t.u), el('span', t.v)); a.append(d); } else if (t.re) a.append(recenze(t.re)); else if (t.podpis) a.append(el('p', t.podpis, 'podpis')); else if (t.t) a.append(pary(t.t, 'radky'));
        else if (t.l) { const u = el('ul'); t.l.forEach(x => u.append(el('li', x))); a.append(u); } else if (t.o) { const q = el('p', null, 'rozhovor'); q.append(el('b', t.o), el('span', t.a)); a.append(q); }
      }
      if (z.body?.length) { const u = el('ul'); z.body.forEach(t => u.append(el('li', t))); a.append(u); } if (z.verze) { const p = el('p', null, 'akce'), s = el('a', 'Stáhnout hru', 'tl'), w = el('a', 'Hrát v prohlížeči', 'tl'); s.href = './#stahnout'; w.href = 'hrat/'; p.append(s, w); a.append(p); }
      if (!R[z.r] && z.r != 'hra') a.append(el('p', 'Parodie. Lidé, usnesení i termíny jsou vymyšlené, s úřadem městyse Lomnice to nemá nic společného.', 'autor')); a.append(el('p', 'Autor: ' + z.a, 'autor')); const d = el('div', null, 'tri dalsi'); [...(W.rub[z.r] || []), ...W.vsechny].filter((x, i, L) => x && x.id != z.id && L.indexOf(x) == i).slice(0, 3).forEach(x => d.append(karta(x))); V.append(a, nadpis('Další zprávy', z.r), d); return h;
    };
    let c = DNES, prvni = true;
    const vykresli = () => {
      const h = decodeURIComponent(location.hash.slice(1)); let m, z, k = ''; V.textContent = '';
      if (m = /^cislo-(\d+)$/.exec(h)) c = Math.min(DNES, Math.max(1, +m[1])); else if (!h) c = DNES;
      if (m = /^(\d+)-(\w+)-\d+$/.exec(h)) { if (+m[1] >= 1 && +m[1] <= DNES) { c = +m[1]; z = vydani(c).vsechny.find(z => z.id == h); } } else if (h.startsWith('verze-')) { const v = VERZE.find(v => v.v == h.slice(6)); if (v) { z = zpravaVerze(v); c = Math.max(1, cisloOd(v.den)); } } else if (h.startsWith('rubrika-')) k = h.slice(8); else { z = Z.find(z => z.id == h); if (z && !Array.from({ length: DNES }, (_, i) => vydani(i + 1).hl).includes(z)) z = null; }
      let kam; if (z) kam = clanek(z, vydani(c)); else if (k == 'hlasna') kam = clanek(vydani(c).hlasna, vydani(c)); else if (k == 'zapis' || k == 'psali') { V.append(nadpis(JM[k], k)); const d = el('div', null, 'tri'); for (let i = c; i > Math.max(0, c - 12); i--) d.append(karta(vydani(i)[k])); V.append(d); } else if (R[k] || k == 'hra') {
        V.append(nadpis(k == 'hra' ? 'Novinky ze hry' : R[k], k)); const d = el('div', null, 'tri'); (k == 'hra' ? VERZE.map(zpravaVerze) : [...new Set([vydani(c).hl, ...Array.from({ length: Math.min(c, 6) }, (_, i) => vydani(c - i)).flatMap(W => [W.velke, W.hl, ...W.rub[k]])])].filter(z => z.r == k)).forEach((z, i) => d.append(karta(z, k == 'hra' && i ? 'bez' : ''))); V.append(d); if (k == 'sport') V.append(sportBox(vydani(c).li));
      } else { k = ''; titulni(c); }
      $('#den').textContent = `Číslo ${c}, ${tyden(c)}`; const st = $('#starsi'), no = $('#novejsi'); st.hidden = c <= 1; no.hidden = c >= DNES; st.href = '#cislo-' + (c - 1); no.href = '#cislo-' + (c + 1);
      menu.forEach(a => { a.href = a.dataset.k ? '#rubrika-' + a.dataset.k : '#cislo-' + c; a.toggleAttribute('data-ted', a.dataset.k == (z ? z.r : k)); });
      document.title = (z ? z.t : JM[k] || 'Lomnická lucerna') + (z || k ? ' | Lomnická lucerna' : ': noviny ze hry Lomnice 3D');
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

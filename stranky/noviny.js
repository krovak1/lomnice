'use strict';
// Místní noviny a obyvatelé. Obsah je v zpravy.js a obyvatele.js, tady se jen skládá stránka.
{
  const $ = s => document.querySelector(s), Z = window.ZPRAVY || [], R = window.RUBRIKY || {}, O = window.OBYVATELE || [];
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const ted = new Date(), cislo = Math.floor(Date.UTC(ted.getFullYear(), ted.getMonth(), ted.getDate()) / 864e5), zDne = (L, k = 0) => L[(cislo + k) % L.length];
  const obr = (f, alt) => { const i = new Image(); i.loading = 'lazy'; i.width = 1200; i.height = 675; i.alt = alt; i.src = `foto/${f}.webp`; return i; };

  // dnešní vydání: hlavní zpráva se denně střídá, zbytek se točí po rubrikách
  const dnes = () => {
    const hl = zDne(Z.filter(z => z.hl)), out = [hl], K = Object.keys(R);
    for (let k = 0; out.length < 10 && k < 60; k++) { const L = Z.filter(z => z.r == K[(cislo + k) % K.length] && !out.includes(z)), z = L[(cislo + (k / K.length | 0)) % L.length]; if (z) out.push(z); }
    return out;
  };
  const karta = (z, c) => { // celá karta je odkaz na článek
    const a = el('a', null, 'zprava ' + (c || '')); a.href = 'noviny.html#' + z.id; const t = el('div');
    t.append(el('span', R[z.r], 'rub'), el('h3', z.t), el('p', z.p)); if (z.f && c != 'mala') a.append(obr(z.f, z.fp)); a.append(t); return a;
  };
  let naposled = -1; const drb = e => { const L = window.LAVICKA; let i; do i = Math.random() * L.length | 0; while (i == naposled); naposled = i; e.textContent = L[i]; };

  const upo = $('#upoutavka');
  if (upo) { const D = dnes(); upo.append(karta(D[0], 'velka')); const s = el('div', null, 'sloupec'); D.slice(1, 5).forEach(z => s.append(karta(z, 'mala'))); upo.append(s); drb($('#drb')); $('#dalsiDrb').onclick = () => drb($('#drb')); }

  const V = $('#vydani');
  if (V) {
    $('#den').textContent = ted.toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const rub = [['', 'Dnešní vydání'], ...Object.entries(R)].map(([k, n]) => { const a = el('a', n); a.href = k ? '#rubrika-' + k : '#dnes'; a.dataset.k = k; $('#rubriky').append(a); return a; });
    const ram = (n, ...x) => { const d = el('section', null, 'ramecek'); d.append(el('h2', n), ...x); return d; };

    const titulni = () => {
      const D = dnes(), g = el('div', null, 'mriz'), s = el('div', null, 'sloupec'); D.slice(1, 4).forEach(z => s.append(karta(z, 'mala'))); g.append(karta(D[0], 'velka'), s);
      const dal = el('div', null, 'trojice'); D.slice(4).sort((a, b) => !!b.f - !!a.f).forEach(z => dal.append(karta(z)));
      const lav = el('p', null, 'vyrok'); drb(lav); const tl = el('button', 'Další drb', 'tl'); tl.onclick = () => drb(lav);
      const [p1, p2] = zDne(window.POCASI), [m1, m2] = zDne(window.MENU, 3);
      const inz = el('dl', null, 'inzerce'); for (let k = 0; k < 4; k++) { const [a, b] = zDne(window.INZERCE, k * 3 + cislo % 3), d = el('div'); d.append(el('dt', a), el('dd', b)); inz.append(d); }
      const [ot, od] = zDne(window.ANKETY), an = el('div', null, 'anketa'), max = Math.max(...od.map(o => o[1]));
      od.forEach(([t, n]) => { const b = el('button'); b.append(el('span', t), el('i'), el('b', String(n))); b.style.setProperty('--n', n / max); b.onclick = () => { an.classList.add('je'); pod.textContent = `Hlasovalo 129 obyvatel hry. Tvůj hlas (${t}) jsme zapsali tužkou.`; }; an.append(b); });
      const pod = el('p', 'Klepni a uvidíš, jak hlasovala obec.', 'tip'), box = el('div', null, 'ramecky');
      box.append(ram('Slyšeno na lavičce', lav, tl), ram('Počasí: ' + p1, el('p', p2)), ram('Dnes k obědu', el('p', m1 + '.', 'vyrok'), el('p', m2)), ram(ot, an, pod), ram('Inzerce', inz));
      V.append(g, dal, box);
    };
    const clanek = z => {
      const a = el('article', null, 'clanek'), hl = el('h2', z.t); hl.tabIndex = -1; a.append(el('span', R[z.r], 'rub'), hl, el('p', z.p, 'perex'));
      if (z.f) { const f = el('figure'); f.append(obr(z.f, z.fp), el('figcaption', z.fp + ' Foto: ze hry.')); a.append(f); }
      z.b.forEach(t => a.append(el('p', t))); a.append(el('p', 'Napsal(a): ' + z.a, 'autor'));
      const dal = el('div', null, 'trojice'); [...Z.filter(x => x != z && x.r == z.r), ...dnes().filter(x => x != z && x.r != z.r)].slice(0, 3).forEach(x => dal.append(karta(x)));
      V.append(a, el('h2', 'Čtěte dál', 'dalsi'), dal); return hl;
    };
    const vykresli = prvni => {
      const h = decodeURIComponent(location.hash.slice(1)), z = Z.find(z => z.id == h), k = h.startsWith('rubrika-') && R[h.slice(8)] ? h.slice(8) : ''; V.textContent = '';
      rub.forEach(a => a.toggleAttribute('data-ted', z ? a.dataset.k == z.r : a.dataset.k == k));
      let kam = null; if (z) kam = clanek(z); else if (k) { const d = el('div', null, 'trojice'); Z.filter(x => x.r == k).sort((a, b) => !!b.f - !!a.f).forEach(x => d.append(karta(x))); V.append(d); } else titulni();
      document.title = (z ? z.t : k ? R[k] : 'Lomnická lucerna') + (z || k ? ' | Lomnická lucerna' : ': noviny ze hry Lomnice 3D');
      if (z || !prvni) { scrollTo({ top: z ? kam.getBoundingClientRect().top + scrollY - 60 : 0, behavior: 'instant' }); kam?.focus({ preventScroll: true }); }
    };
    addEventListener('hashchange', () => vykresli()); vykresli(1);
  }

  // obyvatelé
  const osoba = ([k, jm, prace, kde, rec]) => { const a = el('article'), i = new Image(); i.loading = 'lazy'; i.width = 240; i.height = 300; i.alt = ''; i.src = `foto/lide/${k}.webp`; const t = el('div'); t.append(el('h3', jm[0].toUpperCase() + jm.slice(1)), el('p', `${prace[0].toUpperCase() + prace.slice(1)}. ${kde}`, 'kde'), el('p', `„${rec}“`, 'rec')); a.append(i, t); return a; };
  if ($('#ukazka')) for (const k of ['i3', 'sta', 'i74', 'far', 'i99', 'i6']) { const o = O.find(o => o[0] == k); if (o) $('#ukazka').append(osoba(o)); }
  if ($('#vsichni')) {
    const S = { '': 'Všichni', urad: 'Úřad, zámek, fara', sluzby: 'Obchody a hospody', sousedi: 'Sousedé', mladi: 'Děti a studenti', veseli: 'Veselí a Chlum' }, bez = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const L = O.map(o => ({ o, e: osoba(o), h: bez(o.slice(1, 5).join(' ')) })); $('#vsichni').append(...L.map(l => l.e)); let sk = '';
    const filtr = () => { const q = bez($('#hledej').value.trim()); let n = 0; for (const l of L) { const je = (!sk || l.o[5] == sk) && l.h.includes(q); l.e.hidden = !je; n += je; } $('#kolik').textContent = n ? `Ukazuju ${n} z ${L.length}.` : 'Nikdo takový. Zeptej se paní Vintrové.'; };
    for (const [k, n] of Object.entries(S)) { const b = el('button', n); b.toggleAttribute('data-ted', !k); b.onclick = () => { sk = k;[...$('#skupiny').children].forEach(x => x.toggleAttribute('data-ted', x == b)); filtr(); }; $('#skupiny').append(b); }
    $('#hledej').oninput = filtr; filtr();
  }
}

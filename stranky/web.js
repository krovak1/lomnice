'use strict';
const $ = s => document.querySelector(s), REPO = 'krovak1/lomnice', MAIL = 'marekchromy@seznam.cz';
const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
const datum = d => new Date(d).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });

// denní doba na plakátu: začíná tou, která je zrovna u návštěvníka
{
  const S = $('#scena'), B = [...document.querySelectorAll('#hodiny button')], hotove = { den: S.querySelector('img') }; let chci;
  const ukaz = k => {
    chci = k; B.forEach(b => b.setAttribute('aria-pressed', b.dataset.h == k));
    if (!hotove[k]) { const i = hotove[k] = new Image(); i.alt = ''; i.src = `foto/hero-${k}.webp`; S.append(i); }
    hotove[k].decode().then(() => { if (chci == k) for (const [n, i] of Object.entries(hotove)) i.classList.toggle('je', n == k); }).catch(() => { });
  };
  B.forEach(b => b.onclick = () => ukaz(b.dataset.h));
  const h = new Date().getHours(); ukaz(h < 5 || h >= 21 ? 'noc' : h < 9 ? 'rano' : h < 17 ? 'den' : h < 19 ? 'podvecer' : 'vecer');
}

// fotky: soubor a popisek
const FOTKY = [
  ['namesti', 'Náměstí s kostelem Navštívení Panny Marie'], ['zamek', 'Zámek a zámecký park'], ['trh', 'Dopolední trh na náměstí'],
  ['kasna', 'Kašna, morový sloup a radnice'], ['kostel', 'Uvnitř kostela'], ['hospoda', 'Lomnická restaurace večer'],
  ['ukol', 'Hra v příběhu: minimapa a sledovaný úkol'], ['mapa', 'Mapa s rychlým cestováním'], ['syp', 'Sýpka a restaurace Pod Sýpkou'],
  ['nadrazi', 'Autobusové nádraží'], ['kino', 'Kinosál v sokolovně'], ['chlum', 'Na Veselském chlumu'], ['veseli', 'Veselí z dronu'],
  ['sypuvnitr', 'Uvnitř sýpky'], ['zahrada', 'Zahrada a skleník'], ['zdalky', 'Lomnice mezi kopci'], ['nocnam', 'Náměstí v noci'],
];
{
  const G = $('#galerie'), D = $('#lupa'), obr = D.querySelector('img'); let kde = 0;
  const ukaz = i => { kde = (i + FOTKY.length) % FOTKY.length; const [f, t] = FOTKY[kde]; obr.src = `foto/${f}.webp`; obr.alt = t; D.querySelector('p').textContent = t; };
  FOTKY.forEach(([f, t], i) => { const b = el('button'), m = new Image(); m.loading = 'lazy'; m.width = 800; m.height = 450; m.src = `foto/m-${f}.webp`; m.alt = t; b.dataset.t = t; b.append(m); b.onclick = () => { ukaz(i); D.showModal(); }; G.append(b); });
  D.onclick = e => { const k = e.target.dataset?.k; if (k == '0' || e.target == D) D.close(); else if (k) ukaz(kde + +k); };
  D.onkeydown = e => { if (e.key == 'ArrowRight') ukaz(kde + 1); if (e.key == 'ArrowLeft') ukaz(kde - 1); };
}

// GitHub: vydání a hlášení, na chvíli v paměti, aby se zbytečně neptal
async function git(cesta) {
  const k = 'gh:1.6.0:' + cesta; try { const u = JSON.parse(sessionStorage.getItem(k)); if (u && Date.now() - u.t < 6e5) return u.d; } catch { }
  const r = await fetch(`https://api.github.com/repos/${REPO}/${cesta}`); if (!r.ok) throw new Error(r.status);
  const d = await r.json(); try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { } return d;
}

// novinky
let vsechny = false, seznam = window.NOVINKY || [];
function novinky() {
  const N = $('#seznam'); N.textContent = '';
  for (const n of vsechny ? seznam : seznam.slice(0, 3)) {
    const a = el('article'), k = el('div', null, 'kdy'), t = el('div'); k.append(el('b', n.verze), datum(n.den)); t.append(el('h3', n.nadpis));
    if (n.body?.length) { const u = el('ul'); n.body.forEach(x => u.append(el('li', x))); t.append(u); }
    a.append(k, t); N.append(a);
  }
  $('#starsi').hidden = vsechny || seznam.length <= 3;
}
$('#starsi').onclick = () => { vsechny = true; novinky(); }; novinky();

// systém návštěvníka
const ua = navigator.userAgent, os = /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows' : /Fedora/i.test(ua) ? 'fedora' : /Ubuntu|Debian/i.test(ua) ? 'debian' : '';
const muj = os ? $(`.listek[data-os=${os}]`) : null; muj?.classList.add('muj');
if (muj) $('#hlavniStah').textContent = `Stáhnout pro ${{ android: 'Android', windows: 'Windows', fedora: 'Fedoru', debian: 'Ubuntu a Debian' }[os]}`;

git('releases?per_page=30').then(R => {
  R = R.filter(r => !r.draft && !r.prerelease && /^v?\d+\.\d+\.\d+$/.test(r.tag_name)); const V = R.find(r => r.assets.length); if (!V) return;
  $('#verze').textContent = V.tag_name.replace(/^v/, '');
  document.querySelectorAll('.listek').forEach(l => { const s = V.assets.find(a => a.name.endsWith(l.dataset.k)); if (s) { l.href = s.browser_download_url; l.querySelector('small').textContent = Math.round(s.size / 1e6) + ' MB'; } });
  if (muj) { $('#hlavniStah').href = muj.href; $('#hlavniPod').textContent = `verze ${$('#verze').textContent}, ${muj.querySelector('small').textContent}`; }
  const zn = v => v.localeCompare(V.tag_name.replace(/^v/, ''), 'cs', { numeric: true }) <= 0; // co ještě nevyšlo, neukazovat
  seznam = seznam.filter(n => zn(n.verze)); const zname = new Set(seznam.map(n => n.verze));
  const nove = R.filter(r => !zname.has(r.tag_name.replace(/^v/, ''))).map(r => ({ verze: r.tag_name.replace(/^v/, ''), den: r.published_at, nadpis: 'Nová verze ke stažení' }));
  seznam = [...nove, ...seznam].sort((a, b) => b.verze.localeCompare(a.verze, 'cs', { numeric: true })); novinky();
}).catch(() => { });

git('issues?state=open&per_page=20').then(I => {
  I = I.filter(i => !i.pull_request).slice(0, 6); const D = $('#resi'); D.textContent = '';
  if (!I.length) { D.append(el('p', 'Teď nic. Všechna veřejná hlášení jsou vyřešená.')); return; }
  const u = el('ul'); for (const i of I) { const l = el('li'), a = el('a', i.title); a.href = i.html_url; l.append(a, el('small', datum(i.created_at))); u.append(l); } D.append(u);
}).catch(() => { });

// zpětná vazba
$('#form').onsubmit = e => {
  e.preventDefault(); const typ = new FormData(e.target).get('typ'), nad = `${typ}: ${$('#nadpis').value.trim()}`, sys = $('#system').value;
  const text = `${$('#zprava').value.trim()}\n\nVerze hry na webu: ${$('#verze').textContent}${sys ? `\nSystém: ${sys}` : ''}`, q = encodeURIComponent;
  if (e.submitter?.value == 'git') window.open(`https://github.com/${REPO}/issues/new?title=${q(nad)}&body=${q(text)}`, '_blank', 'noopener');
  else location.href = `mailto:${MAIL}?subject=${q('Lomnice 3D, ' + nad)}&body=${q(text.replace(/\n/g, '\r\n'))}`;
};

// Titulní obrazovka a pauza. Stejná fotka a filmový pás, jen jiná políčka.
const $ = s => document.querySelector(s);
export function vytvorTitulku({ R, nacti, akce }) {
  const pan = $('#uPan'), U = R.ui; let otev = null, pauza = false; const elektron = /Electron/.test(navigator.userAgent); $('#odkazy [data-p=konec]').hidden = !elektron;
  const panel = k => { if (!k || otev == k) { otev = null; pan.hidden = true; return; } otev = k; pan.hidden = false; const kr = () => { pan.textContent = ''; const z = document.createElement('button'); z.className = 'zav'; z.textContent = 'Zavřít'; z.onclick = () => panel(); pan.append(z); U.cast(k, pan, kr); }; kr(); pan.scrollTop = 0; };
  const potvrd = (b, t, f) => { const s = b.querySelector('small') || b; if (b.dataset.ano) { delete b.dataset.ano; f(); return; } const p = s.textContent; b.dataset.ano = 1; s.textContent = t; setTimeout(() => { if (b.dataset.ano) { delete b.dataset.ano; s.textContent = p; } }, 5000); };
  const T = { panel, get pauza() { return pauza; }, get panelOtevren() { return !!otev; },
    prekresli() { const u = nacti(); $('#pokr').hidden = !u; if (u) $('#pokr small').textContent = `Den ${u.den}, úroveň ${u.ur}`; },
    nastav(v) { if (v == pauza) return; pauza = v; document.body.classList.toggle('pauza', v); panel(); $('#volby').hidden = v; $('#volbyP').hidden = !v; const p = R.bezi; $('#volbyP [data-p=ukoly]').hidden = !p; $('#volbyP [data-p=pozice]').hidden = !p; $('#podtitul').textContent = v && p ? U.kdy() : 'Poslední představení'; if (v) $('#volbyP [data-p=zpet]').focus({ preventScroll: true }); else document.activeElement?.blur(); } };
  document.querySelectorAll('#uvod [data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p; if (k == 'zpet') akce.zpet(); else if (k == 'ukoly') { akce.zpet(1); U.menu('ukoly'); } else if (k == 'mapa') { akce.zpet(1); akce.mapa(); } else if (k == 'uvod') { if (R.bezi) R.ulozit(); location.reload(); } else if (k == 'konec') { if (pauza && R.bezi) R.ulozit(); window.close(); } else panel(k); });
  $('#nacist').onclick = () => panel('nacteni'); $('#nova').onclick = () => { if (nacti()) potvrd($('#nova'), 'Přepíše rozehraný příběh. Klikni znovu.', akce.nova); else akce.nova(); }; T.prekresli(); return T;
}

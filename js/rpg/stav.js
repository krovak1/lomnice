// Věci, schopnosti, vybavení, úrovně a uložená hra.
const KL = 'lomnice-pribeh';
export const VECI = {
  // jídlo a pití: en = energie, zd = zdraví
  rohlik: { jm: 'Rohlík', typ: 'jidlo', cena: 4, en: 15, zd: 5 }, klobasa: { jm: 'Klobása', typ: 'jidlo', cena: 45, en: 35, zd: 15 }, gulas: { jm: 'Hospodský guláš', typ: 'jidlo', cena: 140, en: 60, zd: 45 }, kava: { jm: 'Káva', typ: 'jidlo', cena: 35, en: 50, zd: 0 }, vetrnik: { jm: 'Větrník', typ: 'jidlo', cena: 42, en: 30, zd: 10 }, limo: { jm: 'Malinovka', typ: 'jidlo', cena: 25, en: 25, zd: 0 },
  caj: { jm: 'Bylinkový čaj', typ: 'jidlo', cena: 60, en: 40, zd: 30, bonus: 'smysly', popis: 'Na čas prodlouží dosah instinktu.' }, smazenice: { jm: 'Houbová smaženice', typ: 'jidlo', cena: 95, en: 45, zd: 60, popis: 'Skoro samé pravé houby.' }, mast: { jm: 'Kostivalová mast', typ: 'jidlo', cena: 80, en: 0, zd: 80, popis: 'Na boule po pěstním souboji.' }, odvar: { jm: 'Odvar na výdrž', typ: 'jidlo', cena: 110, en: 100, zd: 20, bonus: 'vydrz', popis: 'Na čas ubývá energie pomaleji.' },
  // příroda
  hrib: { jm: 'Hřib', typ: 'priroda', cena: 28 }, liska: { jm: 'Liška', typ: 'priroda', cena: 18 }, trezalka: { jm: 'Třezalka', typ: 'priroda', cena: 12 }, kostival: { jm: 'Kostival', typ: 'priroda', cena: 14 }, hermanek: { jm: 'Heřmánek', typ: 'priroda', cena: 10 }, sipek: { jm: 'Šípek', typ: 'priroda', cena: 9 }, ruze: { jm: 'Růže', typ: 'kytky', cena: 60 }, kopretiny: { jm: 'Kopretiny', typ: 'kytky', cena: 30 }, slunecnice: { jm: 'Slunečnice', typ: 'kytky', cena: 45 }, levandule: { jm: 'Levandule', typ: 'kytky', cena: 40 }, prsten: { jm: 'Prsten od kováře', typ: 'ukol', cena: 0, popis: 'Uvnitř je vyryté kladívko.' }, zverina: { jm: 'Zvěřina', typ: 'priroda', cena: 130 }, ryba: { jm: 'Kapr', typ: 'priroda', cena: 120 }, zelenina: { jm: 'Zelenina ze zahrady', typ: 'priroda', cena: 11 },
  // haraburdí a materiál
  lahev: { jm: 'Vratná láhev', typ: 'haraburdi', cena: 3 }, mince: { jm: 'Stará mince', typ: 'haraburdi', cena: 65 }, podkova: { jm: 'Podkova', typ: 'haraburdi', cena: 40 }, hodinky: { jm: 'Nejdoucí hodinky', typ: 'haraburdi', cena: 180 }, odznak: { jm: 'Odznak ze spartakiády', typ: 'haraburdi', cena: 55 }, krygl: { jm: 'Půllitr bez ucha', typ: 'haraburdi', cena: 8 }, pohled: { jm: 'Pohlednice z roku 1983', typ: 'haraburdi', cena: 90 },
  srot: { jm: 'Šrot', typ: 'material', cena: 15 }, kuze: { jm: 'Kus kůže', typ: 'material', cena: 35 }, sklo: { jm: 'Broušené sklo', typ: 'material', cena: 50 }, drat: { jm: 'Měděný drát', typ: 'material', cena: 25 }, latka: { jm: 'Pevná látka', typ: 'material', cena: 30 },
  // vybavení
  dron: { jm: 'Policejní dron', typ: 'vybava', cena: 0, popis: 'Klávesa B. Vidí za ploty, kam ty nesmíš.' }, odznakP: { jm: 'Služební odznak', typ: 'vybava', cena: 0, popis: 'Lesklý. Zatím.' },
};
export const TYPY = { jidlo: 'Jídlo a pití', priroda: 'Z přírody', kytky: 'Květiny', haraburdi: 'Staré věci', material: 'Materiál', vybava: 'Vybavení', ukol: 'K případu' };
export const vec = k => VECI[k] || { jm: k, typ: 'ukol', cena: 0 };
export const RECEPTY = [['caj', { hermanek: 2, trezalka: 1 }], ['smazenice', { hrib: 2, liska: 2 }], ['mast', { kostival: 3 }], ['odvar', { sipek: 3, trezalka: 2 }]];
// vybavení se vylepšuje u kováře v sýpce
export const VYBAVA = {
  lupa: { jm: 'Lupa', st: ['Školní lupa', 'Hodinářská lupa', 'Lupa s broušeným sklem', 'Mistrovská lupa'], co: 'dosah instinktu', cena: [[250, { sklo: 1 }], [700, { sklo: 2, drat: 1 }], [1600, { sklo: 4, drat: 2 }]] },
  baterka: { jm: 'Baterka', st: ['Baterka z trafiky', 'Kovová baterka', 'Služební reflektor', 'Světlomet do kapsy'], co: 'dosvit v noci', cena: [[180, { drat: 1, srot: 1 }], [520, { drat: 3, sklo: 1 }], [1200, { drat: 5, sklo: 2 }]] },
  boty: { jm: 'Boty', st: ['Polobotky', 'Pohorky', 'Vojenské boty', 'Boty na míru'], co: 'rychlejší běh, menší únava', cena: [[300, { kuze: 1 }], [800, { kuze: 3 }], [1700, { kuze: 5, latka: 2 }]] },
  bunda: { jm: 'Bunda', st: ['Sako', 'Služební bunda', 'Kožená bunda', 'Vyztužená bunda'], co: 'menší zranění', cena: [[350, { latka: 2 }], [900, { kuze: 2, latka: 2 }], [1900, { kuze: 5, srot: 3 }]] },
};
export const DOV = {
  oci: { jm: 'Pozorování', st: [['Bystré oko', 'Instinkt dosáhne o 8 metrů dál.'], ['Drobnohled', 'Stopy zahlédneš i bez instinktu, když jsi blízko.'], ['Stopař', 'Šlépěje vidíš dvakrát dál.'], ['Sběratel', 'Z každého nálezu máš o kus víc.'], ['Nic neuteče', 'Na mapě se ukážou všechny nálezy v okolí.']] },
  rec: { jm: 'Výslech', st: [['Trpělivost', 'Při výslechu smíš udělat o chybu víc.'], ['Tón hlasu', 'Lživá výpověď se prozradí drobným zaváháním.'], ['Dobrá pověst', 'Za úkoly máš o 15 % víc zkušeností.'], ['Správný papír', 'U výslechu ubude půlka nesprávných důkazů.'], ['Zpovědník', 'Špatná otázka svědka neuzavře.']] },
  telo: { jm: 'Kondice', st: [['Výdrž', 'O 30 energie víc.'], ['Tvrdá pěst', 'Údery v souboji bolí o třetinu víc.'], ['Rychlé nohy', 'Běžíš o desetinu rychleji.'], ['Kryt', 'Na odražení rány máš víc času.'], ['Železný šéf', 'O 40 zdraví víc.']] },
  hlava: { jm: 'Selský rozum', st: [['Smlouvání', 'Při prodeji dostaneš o 15 % víc.'], ['Karetní hráč', 'U karet uvidíš soupeřovu první kartu.'], ['Kutil', 'Vylepšení stojí o pětinu míň.'], ['Bylinkář', 'Z bylin uvaříš dvě porce místo jedné.'], ['Ekonom', 'Denní plat je o polovinu vyšší.']] },
};
export const potreba = u => 90 * u; // zkušenosti na další úroveň
export const novy = () => ({ v: 1, den: 1, hod: 7.2, ur: 1, xp: 0, body: 0, dov: { oci: 0, rec: 0, telo: 0, hlava: 0 }, kc: 300, inv: { odznakP: 1, rohlik: 2 }, vyb: { lupa: 0, baterka: 0, boty: 0, bunda: 0 }, ukoly: {}, hotove: [], sleduj: null, spisy: [], volby: {}, mista: {}, nal: {}, zd: 100, en: 100, scena: {}, znami: {}, kap: 1, cas: 0, plat: 1, konec: 0, chyb: {} });
const cti = k => { try { const s = JSON.parse(localStorage.getItem(k)); return s && s.v == 1 ? { ...novy(), ...s } : null; } catch { return null; } }, pis = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); return true; } catch { return false; } };
export const nacti = i => cti(KL + (i ? '-' + i : '')), uloz = (s, i) => pis(KL + (i ? '-' + i : ''), { ...s, kdy: Date.now() });

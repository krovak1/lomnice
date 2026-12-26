# Lomnice 3D

Celý městys Lomnice u Tišnova, osada Veselí a Veselský chlum ve 3D. Dá se jím projít, proletět dronem nebo volnou kamerou a projet autem. Příběh přijde později.

Bez instalace v prohlížeči:

- Linux: `./spustit.sh`
- Windows: dvojklik na `spustit.bat`

Soubor `index.html` nejde otevřít přímo, prohlížeč mu bez lokálního serveru nedovolí načíst data. Internet potřeba není.

## Ovládání

| Klávesa | Akce |
|---|---|
| 1, 2, 3 | chůze, dron, volná kamera |
| WASD a myš | pohyb a rozhled |
| Shift | běh, rychlejší let |
| mezerník, C | skok; u dronu a kamery nahoru a dolů |
| E | nastoupit do auta a vystoupit |
| V | dron zvenku |
| kolečko | přiblížení, u volné kamery rychlost |
| M | velká mapa, klepnutím se přesuneš |
| T | posunout čas o hodinu |
| H | skrýt panely |
| F11 | celá obrazovka |

Dveře se otevírají samy. Na telefonu je vlevo pohyb, vpravo rozhled.

## Co je skutečné a co ne

- Skutečné: poloha a půdorysy budov, čísla domů, výšky a sklony střech, terén, silnice, cesty, turistické trasy, potoky, rybníky, poloha a výška stromů, barvy střech.
- Podle fotek: kostel, radnice, morový sloup, průčelí Sokolovny.
- Vymyšlené: vnitřky budov, barvy fasád a rozmístění oken u obyčejných domů.

## Kde co upravit

- `js/verejne.js`: budovy s vnitřkem, `DOMOV` je výchozí dům hráče
- `js/domy.js`: obyčejné domy, barvy fasád (`FAS`)
- `js/nabytek.js`: nábytek
- `js/auta.js`: typy aut, parkování, provoz
- `js/teren.js`: povrchy a obloha
- `js/hra.js`: ovládání, čas, místa v nabídce
- `nastroje/priprav.py`: převod mapových dat ČÚZK do složky `data`

## Balíčky

`./vse.sh` nahraje změny na GitHub a vydá verzi. GitHub sestaví deb, rpm, exe a apk do Releases.

Sestavení u sebe: `electron/sestav.sh` (deb, rpm), `electron\sestav.bat` (exe).

## Zdroje

Mapové podklady © ČÚZK (RÚIAN, ZABAGED, DMR 5G, DMP, Ortofoto ČR), CC BY 4.0, upraveno. Textury a modely stromů a nábytku Poly Haven, CC0. three.js, MIT.

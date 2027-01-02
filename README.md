# Lomnice 3D

[Nová trať na Písečňáku ve verzi 1.8.1](DEVEL.md) · [Hrát online](https://krovak1.github.io/lomnice/hrat/)

Celý městys Lomnice u Tišnova, osada Veselí a Veselský chlum ve 3D. Odehrává se v něm detektivní RPG **Poslední představení**: šest kapitol, 293 úkolů a 141 obyvatel, kteří mají jméno, práci a denní režim, k tomu kolemjdoucí v ulicích. K tomu volná prohlídka bez úkolů. Postavy i události jsou vymyšlené.

Bez instalace v prohlížeči:

- Linux: `./spustit.sh`
- Windows: dvojklik na `spustit.bat`

Soubor `index.html` nejde otevřít přímo, prohlížeč mu bez lokálního serveru nedovolí načíst data. Internet potřeba není.

## Ovládání

| Klávesa | Akce |
|---|---|
| WASD a myš, Shift, mezerník | pohyb, běh, skok |
| E | promluvit, prohlédnout, sebrat, nastoupit, kopnout do míče, jízdní řád |
| ve fotbale E, pravé tlačítko nebo Shift + E | přihrát nebo odebrat míč; střela, podržením přidáš sílu |
| F nebo pravé tlačítko myši | detektivní instinkt: stopy, šlépěje a nálezy se rozsvítí |
| Esc | menu: úkoly, inventář, schopnosti, spis, lidé, odpočinek, ukládání |
| J, I, K, L, N | úkoly, inventář, schopnosti, spis, odpočinek |
| M | mapa, kliknutím rychlé cestování na objevená místa |
| X, B | baterka, policejní dron |
| 1 až 5, G | pistole, brokovnice, puška, nůž, pouta; stejná klávesa zbraň schová |
| levé, pravé tlačítko, R se zbraní | použít, mířit, nabít |
| levé, pravé tlačítko v souboji | úder, kryt |
| 1, 2, 3, V, T, H | ve volné prohlídce: chůze, dron, volná kamera, pohled na dron, čas, panely |
| F11 | celá obrazovka |

Dveře se otevírají samy. Na telefonu je vlevo pohyb, vpravo rozhled.

## Příběh a RPG

- Zkušenosti, úrovně a čtyři větve schopností. Vybavení vylepšuje kovář v sýpce, jídlo a masti se vaří doma nebo v hostinci.
- Hlavní příběh čeká, dokud nesplníš dost vedlejších úkolů. Vedlejší případy přidávají stopy do hlavního spisu.
- Výslechy: vyber výpověď a ukaž důkaz, který ji vyvrací. Závěry děláš sám a hra ti neřekne, že se pleteš.
- Nálezy v krajině se prodávají na trhu na náměstí (dopoledne), v hostincích a u překupníka.
- V hostinci se hraje oko, v sokolovně se boxuje, na fotbalovém i školním hřišti jde zahrát fotbálek (postav se doprostřed a zmáčkni `E`).
- Autobus jezdí jako okružní linka po Lomnici a na Veselí. Řídit jde každé auto i autobus.
- Výstroj: na lidi se střílet nedá. Výstřel do vzduchu zpomalí toho, kdo utíká, s pouty v ruce ho chytíš na větší dálku, s nožem nasbíráš víc hub a bylinek. Cvičit se dá na policejní střelnici.
- Parta v kuklách: kdo dostane zásah, vzdá se a čeká na pouta. Hajný Beneš vydává lovecký lístek, bez něj je lov pytláctví. Paintball se hraje tři na tři.
- Hledání nevěsty začíná u paní Vintrové. Jednou denně jde zalichotit a dát květinu, každá má ráda jinou. Chodit jde jen s jednou.
- Lidé si povídají mezi sebou. Když jdeš kolem, slyšíš je. Rozhovory jsou v `js/rpg/hovory.js`, povídání každého obyvatele v `js/rpg/povidani.js`.
- Esc zastaví hru a ukáže titulku s pokračováním, úkoly, mapou, uložením a nastavením. Druhé Esc vrátí do hry.
- Délka herního dne se nastavuje v Menu, Hra, Nastavení: 20 minut až 1 hodina, výchozí je 40 minut.
- Hra se ukládá sama, k tomu jsou tři ruční pozice.
- Soubory `js/rpg/kap*.js` prozrazují, kdo je vrah.

## Písečňák

Motokrosová dráha ve staré pískovně pod šibenicí. Místo a prudké stěny odpovídají výškovému modelu, vedení trati je navržené, původní plán dráhy se nedochoval. Výjezdy i sjezdy vedou rovně napříč jámou a za každou hranou je rovinka na dopad. Po trati jezdí pět jezdců, u startu stojí crosska k zapůjčení a stánek s lomnickým pivem a klobáskami. Závod na tři kola se spouští klávesou E u startovní brány.

## Lomnická lucerna

Noviny na webu se skládají samy každé pondělí, zásoba námětů stačí na dva roky. Číslo skládá `stranky/redakce.js`, vykresluje `stranky/noviny.js`. Texty: `namety*.js` a `rozvoj.js` (běžné zprávy), `velke*.js` (reportáže), `hlasna.js` (parodie na obecní zpravodaj), `lucerna.js` (zasedání, Napsali o nás, dopisy, recept a další drobnosti). Všechno je smyšlené, skutečné lidi do textů nepiš.

## Dabing

Repliky namluví české hlasy Edge TTS. Je potřeba internet a Python 3: `./dabing.sh`, na Windows `dabing.bat`. Nahrávky se uloží do `assets/dabing` a příště se dodělají jen nové. `vse.sh` ho spouští sám, přeskočíš ho pomocí `BEZ_DABINGU=1 ./vse.sh`. Po změně textů spusť nejdřív `node nastroje/texty.mjs`.

## Co je skutečné a co ne

- Skutečné: poloha a půdorysy budov, čísla domů, výšky a sklony střech, terén, silnice, cesty, turistické trasy, potoky, rybníky, poloha a výška stromů, barvy střech.
- Podle fotek: náměstí, kostel, radnice, zámek s věží, škola zvenku, morový sloup, průčelí Sokolovny, sýpka, restaurace a penzion Pod Sýpkou. Před zámkem je zelený park.
- Vymyšlené: vnitřky budov, barvy fasád a rozmístění oken u obyčejných domů.

## Co se ve městě děje

- Po silnicích i ulicích jezdí auta a autobusy, na křižovatkách odbočují a chodcům i hráči zastaví.
- 120 obyvatel chodí do práce, na trh, do hostince a domů a u toho opravdu něco dělají.
- Auta do sebe narážejí a odsouvají se, míče, bedny, sudy a popelnice se dají odkopnout nebo porazit.
- Autobusové nádraží má tři nástupiště, zastávky Družstevní, Žleby a škola jsou skutečné, ostatní jsou přidané kvůli okružní lince.
- V rybnících i ve školním bazénu se plave, `C` se potápí. Auto ve vodě uvázne.
- Zahrada a skleník za domovem jsou funkční: `E` zasadí, zalije a sklidí, `Q` změní plodinu, voda je v modrém sudu. Úroda roste i po vypnutí hry.

## Kvalita obrazu

Obsah hry je na počítači i telefonu stejný, liší se jen náročnost grafiky. V nastavení jde zvlášť měnit kvalita obrazu, dohled a textury; na slabším zařízení pomůžou nízké textury a krátký dohled.

Na počítači s dedikovanou grafikou se zapne Ultra, na integrované Střední, na telefonu režim Pro telefon. Změnit se dá v menu. Střední, Vysoká a Ultra mají kaskádové stíny, okluzi a postprocessing. Když grafika nestíhá, hra sama sníží rozlišení.

## Kde co upravit

- `js/verejne.js`: budovy s vnitřkem, `DOMOV` je výchozí dům hráče
- `js/domy.js`: obyčejné domy, barvy fasád (`FAS`)
- `js/nabytek.js`: nábytek
- `js/auta.js`: typy aut, parkování, provoz
- `js/teren.js`: povrchy a obloha
- `js/lide.js`: obyvatelé, `js/zahrada.js`: pěstování, `js/auta.js`: provoz
- `js/rpg/lidi.js`: obyvatelé, jejich práce a denní režim; `js/rpg/zivot.js` je rozmisťuje
- `js/rpg/kap1.js`, `kap3.js`: hlavní příběh; `vedlejsi.js`, `osobni.js`, `osobni2.js`: vedlejší úkoly
- `js/rpg/motor.js`: úkoly, výslechy, souboje, obchod; `stav.js`: věci a schopnosti; `ui.js`: HUD a menu
- `js/fyzika.js`: předměty a srážky, `js/obraz.js`: stíny a postprocessing
- `js/hra.js`: ovládání, čas, místa v nabídce
- `nastroje/priprav.py`: převod mapových dat ČÚZK do složky `data`, po něm `nastroje/chodniky.py`: chodníky, obrubníky a cesta z Obory, nakonec `nastroje/cross.py`: motokrosová dráha
- `js/cross.js`: Písečňák, crossové motorky, jezdci a závody

## Balíčky

`./vse.sh` ve větvi main nahraje změny na GitHub a vydá verzi. GitHub sestaví deb, rpm, exe a apk do Releases a nasadí web.

Web hry je na https://krovak1.github.io/lomnice/, hra v prohlížeči na https://krovak1.github.io/lomnice/hrat/ (první načtení má asi 55 MB). Web je ve složce `stranky`: texty v `index.html`, novinky v `novinky.js`, fotky ve `foto`. Nová verze bez popisu v `novinky.js` se na webu ukáže taky, jen bez podrobností.

Sestavení u sebe: `electron/sestav.sh` (deb, rpm), `electron\sestav.bat` (exe).

## Zdroje

Mapové podklady © ČÚZK (RÚIAN, ZABAGED, DMR 5G, DMP, Ortofoto ČR), CC BY 4.0, upraveno. Textury a modely stromů a nábytku Poly Haven, CC0. Zvířata [animaJS](https://github.com/maxliebscher/animaJS), © 2026 maxliebscher, MIT (data/zver-LICENSE.txt), pohyb vlastní. Modely aut a autobusů [3dcity.live](https://github.com/mvb78/3dcity-assets), Michael van Bonn, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), upraveno (převod `nastroje/auta.mjs`, barvy, měřítko). Postavy obyvatel [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), © 2020 Microsoft, licence MIT (`data/lide/LICENSE`), upraveno; převod je v `nastroje/lide`; všichni jsou smyšlení. Crossová motorka [Dirt Bike](https://tevy.dev/models/dirt-bike), tevy, CC0. three.js, MIT.

### Materiály ve verzi 1.7.0

Fotografické textury [Diagonal Parquet](https://polyhaven.com/a/diagonal_parquet), [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall), [Metal Plate](https://polyhaven.com/a/metal_plate) a [Wood Table 001](https://polyhaven.com/a/wood_table_001) pocházejí z Poly Haven (CC0). Školní rozhlas používá sedm syntetických českých replik vytvořených pomocí Sound.

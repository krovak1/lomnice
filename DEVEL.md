# Lomnice 3D 1.5.1-devel.2

Zkušební vydání pro větev developer. Má vlastní pozice a vlastní identifikátory instalací. Ve stabilní verzi nejdřív exportuj rozehranou hru do souboru. V nabídce Uložit a načíst ji můžeš importovat do volné pozice vývojové verze. Postup z JZD nepřenášej zpět do starší hry.

## Směna v JZD

V příběhovém režimu jdi k rybníku severně od Lomnice a na východ k místu JZD v Sedlišti. U zelené tabule stiskni E nebo klepni na Směny. Zelený traktor stojí 13 metrů na východ. Nastup a vystup přes E. Na počítači řiď pomocí WASD a brzdi mezerníkem. Na telefonu použij ovladač pohybu.

1. Vyzkoušej brzdy u skladu a vrať traktor na parkovací místo.
2. U tabule si vezmi další směnu. Posekej tři řádky v pořadí podle navigace.
3. Přijmi poslední směnu a postupně odvez oba balíky. Při nakládání a vykládání úplně zastav.

Vypravěč má pro tři směny 14 českých replik. Fungují i bez internetu. Při vypnutém zvuku zůstávají titulky. U tabule lze během směny zvolit „Sledovat a zopakovat zadání“ bez ztráty postupu.

Když traktor zůstane mimo dvůr, u tabule ho můžeš vrátit. Každá směna má vlastní odměnu.

## Co vyzkoušet

- Sedm krátkých 3D meziher s novým českým vypravěčem. První následuje po úkolu Kino bez filmu. Přeskočení kliknutím, klepnutím nebo mezerníkem. Vypnutí v nastavení.
- Všech 23 druhů nálezů má vlastní model. Hledej rezavé ozubené kolo, měděnou cívku, podkovu, houby a bylinky.
- Chodci si čtou, protahují se, telefonují, pijí kávu a zastavují se spolu. Postavy přizpůsobují úchop knize, násadě, tácu a prutu.
- Nové detaily výstroje, menší mlha, dřívější načítání textur lidí a plynulejší přechod mezi detaily terénu.
- Kontroly záloh, hlášení chyby při plném úložišti a oprava opakovaného sběru.

## Spuštění

ZIP rozbal celý. Na Fedoře spusť v rozbalené složce `bash spustit.sh`, ve Windows otevři `spustit.bat`. Hra se načte v prohlížeči. Linux potřebuje Python 3. Pro kontrolu dat použij `node nastroje/devel-test.mjs` s Node 22.12 nebo novějším.

Instalátory sestavuje GitHub Actions v úloze Balíčky na větvi developer. APK má samostatný identifikátor. Bez nastaveného podpisu použije sestavení dočasný klíč. V takovém případě před aktualizací zálohuj pozice.

// Obyvatelé ve hře. Všechna jména, povahy i osudy jsou vymyšlené, se skutečnými lidmi z Lomnice nemají nic společného.
// číslo postavy | zkratka | jméno | práce | kde pracuje | režim | co o sobě říká
// režimy: w pracovník služby (celou otevírací dobu na místě), v obyvatel Veselí, p práce, t trh, h hostinec, d důchod, z škola, s student, m s dětmi, f hospodář, o obchůzka, x podle příběhu
const TAB = `
0||Karel Dostál|řidič autobusu|bus|p|Jezdím na čas. To ostatní jezdí moc brzo.
1||Monika Hlaváčková|účetní na radnici|radnice|p|Čísla nelžou. Lžou ti, kdo je píšou.
2||Jaroslav Kubát|kovář a zámečník|syp|p|Železo mluví. Jen musíš mlátit dost dlouho.
3||Božena Vintrová|důchodkyně|nam|d|Já nic neviděla. Bylo to ve čtvrt na devět a měl hnědý kabát.
4||Filip Dostál|učeň|fab|s|Nejsem líný. Šetřím energii.
5||Renata Kubátová|poštovní úřednice|posta|p|Dopisy nečtu. Pohledy ano, na těch není obálka.
6||Luboš Hrdina|trenér fotbalu|kabiny|p|Prohráli jsme šestkrát. Pořád jsme ale druzí. Odspodu.
7||Dana Mertová|servírka|lomr|h|Pivo, polívka, drby. V tomhle pořadí.
8||Marek Sládek|hasič|hasici|p|Hoří málokdy. Kočky ze stromů denně.
9||Tereza Sládková|maminka s kočárkem|detske|m|Spala jsem dvě hodiny. Je to rekord.
10||Vojtěch Král|truhlář|syp|p|Dřevo si pamatuje. I to, co by nemělo.
11||Alena Peková|pekařka na trhu|trh|t|Vstávám ve tři. V tu dobu je město nejupřímnější.
12||Milan Peka|řezník na trhu|trh|t|Klobása je věc důvěry.
13||Zdeňka Hrdinová|ředitelka školy|skola|p|Všechno slyším. Hlavně když je ticho.
14||Antonín Vintr|důchodce, šachista|nam|d|Šachy jsou klidná hra. Dokud nehraješ s farářem.
15||Natálie Dostálová|žačka|skola|z|Zítra píšeme písemku. Doufám, že bude zločin.
16||Ivo Hlaváček|agronom|jzd|f|Déšť přijde. Otázka je, jestli se omluví.
17||Kristýna Kubátová|studentka|bus|s|Jednou odjedu do Brna. A budu se vracet na víkendy.
18||Aleš Beneš|hajný|les|o|V lese se nešeptá kvůli zvěři. Šeptá se kvůli lidem.
19||Květoslava Benešová|kořenářka na trhu|trh|t|Na všechno něco roste. I na hloupost, ale to je vzácné.
20||Dominik Král|automechanik|fab|p|Když to klepe, je to dobré. Horší je, když to přestane.
21||Iveta Králová|prodavačka v COOP|coop|p|Rohlíky došly. Drby ne.
22||Štěpán Mrázek|skladník|fab|p|Já jen nosím krabice. Co je v nich, to se neptám.
23||Marta Mrázková|důchodkyně|kostel|d|Modlím se za všechny. Za některé dvakrát.
24||Ondřej Vaculík|brankář|kabiny|s|Chytím všechno. Kromě rýmy.
25||Eliška Sládková|žačka|skola|z|Umím pískat na prsty! Chceš slyšet?
26||František Vaculík|včelař|dum|d|Včely mají jednu královnu a žádnou schůzi.
27||Hana Vaculíková|zdravotní sestra|lekar|p|Tlak máte dobrý. Horší je, co vám ho dělá.
28||Jakub Hrdina|student|skola|s|Filozofie? To je ptát se tak dlouho, až ostatní odejdou.
29|jol|Jolana Říhová|strážmistryně|policie|x|Šéfe, kafe je hotové. Zločin zatím ne.
30||Oldřich Pospíšil|bývalý zvoník|kostel|d|Zvonil jsem padesát let. Teď slyším jen ty zvony.
31||Marie Pospíšilová|kuchařka ve škole|skola|p|Kdo nejí koprovku, má co skrývat.
32||Josef Chalupa|bývalý strojník|fab|d|Ten lis jsem znal jménem. Říkal jsem mu Olga.
33||Simona Chalupová|kadeřnice|kad|p|Lidi mi řeknou všechno. Mám nůžky u jejich hlavy.
34||Zdeněk Hájek|hrobník|hrb|p|U mě si nikdo nikdy nestěžoval.
35||Anička Chalupová|žačka|skola|z|Mám tajný klub. Jsem v něm sama, ale je tajný.
36||Radek Šebek|topenář|orl|p|Trubky jsou jako lidi. Prasknou, když mrzne.
37||Jarmila Hájková|květinářka|trh|t|Růže kupují vinní. Kopretiny nevinní.
38||Tomáš Říha|zemědělec|jzd|f|Traktor je rodina. Taky ráno nechce vstávat.
39||Emilie Šebková|nejstarší tanečnice|orl|d|Tancovala jsem s celou obcí. Jeden tango uměl.
40||Matěj Šebek|kytarista|lomr|s|Umím čtyři akordy. Na punk je to o jeden víc.
41||Barbora Říhová|učitelka|skola|p|Děti jsou poctivé. Dokud je nezačneme vychovávat.
42||Vladimír Straka|bývalý listonoš|nam|d|Znám každý plot v obci. A každého psa za ním.
43||Lenka Straková|knihovnice|orl|p|Detektivky jsou na druhé polici. Vrah bývá na poslední stránce.
44|far|farář Jan Skoumal|farář|kostel|x|Pokoj vám. A kdyby nebyl, stavte se.
45||Veronika Hlaváčková|brigádnice|coop|s|Dělám tu jen na léto. Už třetí.
46||Bedřich Novotný|varhaník|kostel|d|Bach nespěchal. Proč bych měl já.
47|hro|Adéla Hronková|správkyně zámku|zamek|x|Zámek je jako stará dáma. Neptejte se na věk ani na stoupačky.
48|sta|Radim Pešek|starosta|radnice|x|Pásku mám nastříhanou předem. Pro jistotu.
49||Julie Králová|žačka|skola|z|Já budu taky policajtka. Nebo kůň.
50|zem|Petr Zeman|dědic statku|jzd|x|Půda se nededí. Půda se zaslouží.
51||Klára Strnadová|studentka|bus|s|Fotím opuštěná místa. U nás je to celkem snadné.
52||Hugo Strnad|sběratel hub|les|s|Kde rostou, neřeknu. Ani na policii.
53||Rozálie Strnadová|žačka|skola|z|Brácha říká, že v lese straší. Brácha se bojí slepic.
54||Vlastimil Strnad|lesník a řidič náklaďáku|les|p|Dřevo jede do Brna. Já jedu domů.
55||Viktorka Benešová|žačka|skola|z|Mám ježka. Jmenuje se Pan Bodlina.
56||Adam Beneš|učeň kuchař|psyp|h|Šéfe, já to nespálil. To je karamelizace.
57||Johana Mrázková|žačka|skola|z|Našla jsem včera sirku, provázek a zub. Můj to není.
58||Rudolf Matoušek|hodinář|dum|d|Čas se nedá opravit. Hodiny ano.
59||Irma Matoušková|švadlena|dum|p|Šaty dělají člověka. Já dělám šaty. Tak si to spočítejte.
60||Lukáš Bartoš|taxikář|bus|p|Do Tišnova dvě stě, do Brna šest set, mlčení zdarma.
61||Vlasta Bartošová|uklízečka na zámku|zamek|p|O lidech ví nejvíc koš.
62|sob|Hynek Sobotka|kronikář|orl|x|Kronika si počká. Ona na rozdíl od lidí umí čekat.
63||Lucie Hájková|servírka|psyp|h|Terasa, nebo dovnitř? Venku štípou, uvnitř zpívají.
64||Vít Matoušek|elektrikář|sokol|p|Kdo sahá, ten ví. Jednou.
65||Olga Matoušková|vedoucí divadelníků|sokol|p|Všichni hrají. Já jim aspoň dám kostým.
66||Pavel Jílek|vrátný ve fabrice|fab|n|V noci je klid. Teda byl.
67||Petra Jílková|veterinářka|jzd|p|Zvířata nelžou. Proto mám radši je.
68||Šimon Jílek|brigádník|coop|s|Skládám regály. Je to jako tetris, jen beze smyslu.
69||Nela Peková|cvičitelka a masérka|sokol|p|A rovná záda! I při výslechu!
70|kas|Rudolf Kasal|majitel fabriky|fab|x|Čas jsou peníze. Vy mi teď berete obojí.
71|sim|kapitánka Šímová|vyšetřovatelka z kraje|policie|x|Zase jste u toho.
72||Kryštof Peka|žák|skola|z|Táta je řezník. Nikdo mě ve třídě netahá za vlasy.
73||Sandra Kasalová|asistentka ve fabrice|fab|p|Strýček má dneska špatný den. Jako včera a zítra.
74||Patrik Novotný|rapper z Lomnice|nam|s|Mám rým na Lomnice. Nic. Fakt nic.
75||Amálie Novotná|žačka|skola|z|Hledám poklad. Mám i mapu. Kreslila jsem ji sama.
76||Tobiáš Říha|žák|skola|z|Na druhé hřiště nesmíme. Tak tam chodíme.
77||Denisa Vlková|studentka medicíny|bus|s|Kosti umím všechny. Jen nevím, kdy se spí.
78||Robert Vlk|instalatér|sokol|p|Vždycky to teče do sklepa. Voda i průšvihy.
79||Ludmila Vlková|recepční v penzionu|psyp|h|Hosté píšou do knihy všechno. Jen ne pravdu.
80|mer|Bohouš Merta|hostinský|lomr|x|Sedni, dej si. Špatné zprávy se nosí na plný žaludek.
81||Pavlína Jará|keramička na trhu|trh|t|Každý hrnek má chybu. Podle ní ho poznáš.
82||Alois Jarý|pamětník|nam|d|Osmdesát pět. Pamatuju všechno do roku osmdesát tři. Pak už to nestálo za to.
83||Sofie Jará|žačka|skola|z|Děda prý něco ví, ale babička mu šlape na nohu.
84||Václav Horáček|bývalý promítačův pomocník|kino|d|Film voní. Digitál nesmrdí ani nevoní, ten nic.
85||Kamila Horáčková|pečovatelka|dum|p|Staří lidé nejsou smutní. Jen čekají, kdo zazvoní.
86||Daniel Horáček|kameraman svateb|sokol|s|Natočil jsem dvacet svateb. Deset ještě platí.
87||Anežka Jará|studentka|bus|s|Dědovi věřím všechno. Kromě ryb.
88||Miroslav Tichý|ladič strojů|fab|p|Neptejte se mě. Já mám dvě děti.
89|kla|Klára Nová|restaurátorka|zamek|x|Pod každou barvou je starší barva.
90|van|doktor Emil Vaněk|lékař v důchodu|dum|x|Čtyřicet let jsem tu léčil. Půlka hřbitova mi děkovala.
91||Růžena Tichá|bývalá telefonistka|nam|d|Spojovala jsem hovory. Omylem i některé lidi.
92||Igor Tichý|rybář|ryb|o|Tiše. Kapr má lepší uši než manželka.
93||Gabriela Tichá|novinářka z Tišnova|nam|p|Píšu o všem. Tady to dřív znamenalo výstavu králíků.
94||Leoš Fiala|zahradník v parku|park|p|Tráva roste potichu. To se o radě městyse říct nedá.
95||Drahomíra Fialová|ovocnářka na trhu|trh|t|Jablka mají červa, protože jsou dobrá.
96||Martin Fiala|kurýr|bus|p|Balík u souseda. U kterého? No, u souseda.
97|pok|Libuše Pokorná|bývalá učitelka|dum|x|Sedněte si rovně. Myslí se páteří.
98||Vladan Kos|překupník|nam|x|Já nic neprodávám. Já se věcí jen zbavuju za peníze.
99||Magda Kosová|cukrářka|cukr|w|Větrník se nemá krájet. Větrník se má přepadnout.
100||Jiří Zelinka|hráč karet|lomr|s|Neumím prohrávat. Ale trénuju.
101||Madlenka Horáčková|žačka|skola|z|Když zavřu oči, tak mě taky nevidíš.
102||Pavel Zelinka|boxer|sokol|p|V ringu je to poctivé. Tam aspoň vidíš, kdo tě praští.
103||Aneta Zelinková|fotografka|nam|p|Usmějte se. Ne, takhle ne.
104||Stanislav Bureš|dělník|fab|p|Makám. Co jiného mi zbývá.
105||Kateřina Burešová|kuchařka|lomr|h|Do svíčkové nepatří zázvor. Tečka.
106||Kuba Bureš|žák|skola|z|Já nic nerozbil. A bylo to už rozbité.
107||Šárka Hrubešová|soudní zapisovatelka|radnice|p|Píšu rychleji, než lidi lžou. Skoro.
108||Matýsek Hrubeš|žák|skola|z|Mám pistoli na vodu. Můžu vám dělat posilu.
109||Ester Malá|jezdkyně na koni|jzd|p|Kůň ti odpustí hodně. Kobliha v kapse pomáhá.
110||Vojta Malý|žák|skola|z|V rybníku je auto. Fakt! Nikdo mi nevěří.
111||Izabela Kosová|houslistka|orl|s|Když hraju špatně, sousedi větrají. Když dobře, taky.
112||Honzík Kos|žák|skola|z|Táta říká, že nic nevím. Tak nic nevím.
113||Lída Burešová|žačka|skola|z|Chodím domů kolem fabriky. V noci tam svítí.
114|hav|strážník Havel|strážník z Lipové|policie|x|Občane! Teda šéfe. Zvyk.
115||Blažena Kasalová|matka majitele fabriky|dum|d|Můj syn je hodný. Jen o tom nikomu neříká.
116||Ctibor Zeman|bývalý předseda družstva|jzd|d|Za mě se oralo rovně. I to, co nemělo.
117||Hedvika Pešková|starostova žena|coop|p|Projev slyším vždycky první. Je to můj kříž.
118||Evžen Zach|muž v kabátě|bus|x|Jen čekám na autobus. Na který? Na příští.
119||Laura Marková|průvodkyně na zámku|zamek|p|Vlevo vidíte erb. Vpravo vidíte plíseň.
120||Tomáš Vondra|prodavač ve Flopu|flop|w|Dobrý den, tašku? Ne? Lidi už mají svoje. A pak v ní nosí ode mě zase tašku.
121||Jitka Vondrová|vedoucí potravin Flop|flop|w|Rohlíky vlevo, novinky u kasy. O novinky je větší zájem.
122||Petr Holub|kadeřník|kad|w|Jak to bude? Zkrátit, nebo jenom poslouchat?
123||Eva Zlámalová|lékárnice|lekarna|w|Na všechno něco máme. Jenom na zvědavost ne.
124||Miloš Kratochvíl|pokladní v kinosále|kino|w|Lístky mám, popcorn nemám. Křupal by moc nahlas.
125||Lenka Marečková|masérka|masaze|w|Ukažte ramena. Aha. Vy nosíte celý městys.
126||Ivan Macháček|praktický lékař|lekar|w|Další, prosím. A kdo tu byl první, to mezi sebou prosím nevyřizujte.
127||Zuzana Bílá|prodavačka v květinářství|kvet|w|Kytku na omluvu, nebo na radost? Na omluvu bývá větší.
128||Bohumil Vrána|správce střelnice|strelnice2|w|Sluchátka, brýle a mířit od sebe. Zbytek vás naučím.
129||Radmila Doležalová|úřednice na poště|posta|w|Balík vám najdu. Jenom mi neříkejte, že byl malý a hnědý. Všechny jsou malé a hnědé.
130||Jan Sedlák|chovatel slepic z Veselí|veseli|v|U nás ve Veselí je klid. Teda když mlčí kohout. A Anna.
131||Anna Sedláková|důchodkyně z Veselí|veseli|v|Na Chlum je to půl hodiny. Mně hodina, já se zastavuju na kus řeči.
132||František Dvořák|traktorista z Veselí|veseli|v|Tady potkáte víc traktorů než aut. A všechny znám jménem.
133||Martina Dvořáková|maminka z Veselí|veseli|v|Děti lítají venku od rána. Večer je poznám podle bláta.
134||Ladislav Sýkora|třídič zásilek na poště|posta|w|Třídím dopisy podle ulic. Pohledy podle toho, jak je tam hezky.
135||Věra Součková|podatelna na radnici|radnice|w|Razítko dostanete. Ale nejdřív formulář. Na razítko.
136||Vojtěch Kalina|správce vyhlídky na Chlumu|chlum|w|Pětset sedmdesát osm metrů. A každý z nich je v nohách znát.
137||Dagmar Veselá|pokladní v COOP|coop|w|Kartou, nebo drobnými? Prosím, řekněte kartou.
138|stac|Petr Šíma|pracovník stáčírny|varna|w|Lepím etikety.
139|technik|Věra Jandová|technička pivovaru|varna|w|Na tlak je potřeba dávat pozor.
140|sladek|Jan Švec|sládek|varna|w|Dnes máme práci až do večera.
`;
export const LIDI = TAB.trim().split('\n').map(r => { const [i, k, jm, prace, kde, rezim, rec] = r.split('|'); return { i: +i, k: k || 'i' + i, jm, prace, kde, rezim, rec }; });
export const KDO = Object.fromEntries(LIDI.map(o => [o.k, o]));
export const HLASY_NAVIC = { j: 'Ty', pat: 'patoložka Hájková', kol: 'Richard Kolman', tel: 'Hlas v telefonu', n: '' };
export const jmenoOs = k => HLASY_NAVIC[k] ?? KDO[k]?.jm ?? k;
// záchytná místa: jméno z mapy hry
export const MISTA = { radnice: 'Radnice', policie: 'Policie (na radnici)', kostel: 'Kostel uvnitř', predkostelem: 'Kostel', zamek: 'Nádvoří zámku', predzamkem: 'Zámek', ryt: 'Rytířský sál', kaple: 'Zámecká kaple', skola: 'Základní škola', coop: 'COOP', posta: 'Pošta', varna: 'Pivovar', hasici: 'Hasičská zbrojnice', kabiny: 'Fotbalové kabiny', hriste: 'Fotbalové hřiště', lomr: 'Lomnická restaurace', kad: 'Kadeřnictví', lekar: 'Ordinace', lekarna: 'Lékárna', masaze: 'Masáže', kvet: 'Květinářství', cekarna: 'Čekárna', flop: 'Potraviny Flop', cukr: 'Cukrárna', strelnice2: 'Střelnice Veselí', naves: 'Náves Veselí', paintpole: 'Paintballové hřiště', strelnice: 'Policejní střelnice', psyp: 'Pod sýpkou: lokál', syp: 'Sýpka uvnitř', jzd: 'JZD v Sedlišti', fab: 'Fabrika', kino: 'Kinosál', sokol: 'Sokolovna', orl: 'Sál Orlovny', hrb: 'Hřbitov', park: 'Zámecký park', nam: 'Morový sloup', detske: 'Dětské hřiště Školní', shri: 'Školní hřiště', bus: 'Autobusové nádraží', syna: 'Synagoga', zhrb: 'Židovský hřbitov', znam: 'Židovské náměstí', chlum: 'Veselský chlum (578 m)', veseli: 'Veselí', telo: 'Školní tělocvična', bazen: 'Školní bazén', zahrada: 'Zahrada u domova', domov: 'Domov', predomem: 'Před domem', polF: 'Polňačka k lesu u fabriky', polH: 'Polňačka od hřbitova', pesina: 'Pěšina z Poštovské na Nový Svět', sklenik: 'Skleník' };
// souřadnice navíc: [x, z]
export const BODY = { trh: [-5, 45], ryb: [-421, -846], les: [-452, 14], rybnikAuto: [-404, -880], nadrazi: [27, 124], mostek: [-120, 60] };
// co kdo dělá v kterou hodinu: [místo, činnost]; null = je doma za dveřmi
// do hospody chodí každý jen občas, jinak se jde ven mezi lidi
export function plan(o, h, den, os) { const r = plan0(o, h, den, os), n = o.i; if (!r) return !['z', 'm', 'x', 'w', 'v'].includes(o.rezim) && h > 11.8 && h < 14.2 ? n % 3 ? ['ulice', 'stoji'] : ['nam', 'mluvi'] : r; if (o.rezim == 'h' || r[0] != 'lomr' && r[0] != 'psyp' && !(r[0] == 'coop' && h > 15.5 && o.kde != 'coop')) return r; if (r[0] == 'coop') return n % 6 == 1 ? r : n % 6 == 3 ? ['flop', 'nakup'] : ['ulice', 'nakup']; if ((n + den) % 5 == 0) return r; return h < 14.5 ? n % 3 ? ['ulice', n % 2 ? 'telefon' : 'stoji'] : ['nam', 'mluvi'] : h > 21 ? null : n % 4 ? ['ulice', 'stoji'] : [n % 8 ? 'park' : 'nam', 'mluvi']; }
function plan0(o, h, den, os) {
  if(o.kde==='varna')return ['varna','prodava'];
  if(o.kde==='posta' && h>=7 && h<20) return ['posta','prodava'];
  if (o.rezim == 'w') { const [a, b] = { kino: [14, 22.5], cukr: [9, 19], kad: [8, 18], chlum: [9, 18], strelnice2: [9, 19] }[o.kde] || [7.2, 18]; return h >= a && h < b ? [o.kde, 'prodava'] : h > a - .8 && h < a || h >= b && h < Math.min(21.5, b + 2.2) ? ['ulice', 'stoji'] : null; }
  if (o.rezim == 'v') { const q = (o.i + den) % 4; return h < 6.8 || h > 21 ? null : h < 9 ? ['dum', 'zameta'] : h < 11.6 ? ['naves', q ? 'mluvi' : 'sedi'] : h < 13 ? ['dum', 'kope'] : h < 15.5 ? ['ulice', 'stoji'] : h < 17 ? ['dum', q ? 'kope' : 'zameta'] : ['naves', q ? 'sedi' : 'mluvi']; }
  const n = o.i, a = (n * 7 % 10) / 10, ned = den % 7 == 0, vik = ned || den % 7 == 6, v = os.vek, bar = n % 3 ? 'lomr' : 'psyp';
  if (h < 5.5 + a || h >= 21.5 + a) { if (o.rezim == 'n') return ['fab', 'stoji']; if (o.rezim == 'h' && h >= 21 && h < 23) return [o.kde, 'uklizi']; return null; }
  const dum = v < 14 ? 'hraje' : ['zameta', 'kope', 'telefon', 'cte', 'kope', 'stoji'][(n + den) % 6];
  switch (o.rezim) {
    case 't': return h < 7 ? null : h < 14 ? ['trh', 'prodava'] : h < 17 ? ['dum', dum] : h < 20 ? [bar, 'pije'] : null;
    case 'h': return h < 9.5 ? ['dum', dum] : [o.kde, n % 2 ? 'obsluha' : 'uklizi'];
    case 'z': if ((n + den) % 4 == 0 && h > 8.8 && h < 12.3) return ['detske', 'hraje']; // každý den si tam dopoledne hraje jiná parta
      if (vik || h > 13) return h < 14 ? null : h < 18.5 ? [n % 3 ? 'detske' : 'hriste', n % 3 ? 'hraje' : 'fotbal'] : h < 19.5 ? ['dum', 'hraje'] : null; return h < 7.4 ? ['dum', 'stoji'] : h < 8 ? null : h > 9.7 && h < 10.3 ? ['shri', 'hraje'] : ['skola', 'sedi'];
    case 's': return h < 8 ? null : h < 13 ? [o.kde, 'telefon'] : h < 17 ? [n % 4 ? 'park' : 'hriste', n % 4 ? 'sedi' : 'fotbal'] : h < 21 ? [bar, 'pije'] : null;
    case 'm': return h < 9 ? null : h < 12 ? ['detske', 'stoji'] : h < 14 ? ['coop', 'nakup'] : h < 18 ? ['park', 'sedi'] : null;
    case 'd': return h < 7 + a ? ['dum', 'zameta'] : h < 9.5 ? ['trh', 'nakup'] : h < 12 ? [o.kde == 'dum' ? 'dum' : o.kde, o.kde == 'dum' ? dum : n % 2 ? 'mluvi' : 'sedi'] : h < 14 ? null : h < 17 ? ['dum', dum] : h < 20 ? [n % 2 ? 'nam' : bar, n % 2 ? 'sedi' : 'pije'] : null;
    case 'f': return h < 11.5 ? [o.kde, 'kope'] : h < 13 ? ['psyp', 'pije'] : h < 17 ? [o.kde, 'prace'] : h < 20 ? ['dum', 'kope'] : null;
    case 'o': return h < 17 ? [o.kde, o.kde == 'ryb' ? 'rybari' : 'stoji'] : h < 20 ? [bar, 'pije'] : null;
    case 'n': return h < 14 ? null : h < 18 ? ['dum', dum] : ['fab', 'stoji'];
    default: {
      const C = { radnice: 'cte', posta: 'prodava', coop: 'prodava', skola: 'mluvi', hasici: 'uklizi', kabiny: 'stoji', fab: 'prace', syp: 'busi', hrb: 'kope', park: 'zameta', zamek: 'zameta', bus: 'telefon', kostel: 'cte', sokol: 'uklizi', orl: 'cte', dum: 'kope', nam: 'telefon', jzd: 'prace', les: 'stoji', kad: 'uklizi', lekar: 'stoji' };
      if (ned) return h < 9 ? null : h < 10.5 ? [n % 3 == 1 ? 'kostel' : 'dum', n % 3 == 1 ? 'sedi' : dum] : h < 12 ? [bar, 'pije'] : h < 14 ? null : h < 18 ? [n % 2 ? 'park' : 'hriste', n % 2 ? 'mluvi' : 'stoji'] : null;
      return h < 7.5 + a * .5 ? ['dum', dum] : h < 12 ? [o.kde, C[o.kde] || 'stoji'] : h < 13 ? [bar, 'pije'] : h < 16 + a ? [o.kde, C[o.kde] || 'stoji'] : h < 17.3 + a * .5 ? [n % 2 ? 'coop' : 'nam', n % 2 ? 'nakup' : 'mluvi'] : h < 19 ? ['dum', dum] : n % 5 < 3 ? [bar, n % 2 ? 'sedi' : 'pije'] : null; }
  }
}
// kde bývají lidé z příběhu, když je zrovna nepotřebuje scéna
export const PLANX = {
  jol: h => h < 7 || h > 21 ? ['policie', 'cte'] : ['policie', 'cte'], sim: () => null, hav: () => null, sob: h => h < 8 || h > 20 ? null : h < 12 ? ['orl', 'cte'] : h < 14 ? ['lomr', 'sedi'] : ['nam', 'cte'],
  far: h => h < 7 || h > 21 ? null : h < 12 ? ['kostel', 'cte'] : h < 15 ? ['hrb', 'stoji'] : ['predkostelem', 'mluvi'], hro: h => h < 7 || h > 20 ? null : ['zamek', 'telefon'], sta: h => h < 8 || h > 20 ? null : h < 16 ? ['radnice', 'telefon'] : ['nam', 'mluvi'],
  zem: h => h < 6 || h > 21 ? null : h < 18 ? ['jzd', 'prace'] : ['psyp', 'pije'], kas: h => h < 8 || h > 22 ? null : ['fab', 'telefon'], mer: h => h < 8 || h > 23 ? null : ['lomr', 'obsluha'], kla: h => h < 8 || h > 21 ? null : h < 17 ? ['zamek', 'cte'] : ['psyp', 'sedi'],
  van: h => h < 7 || h > 21 ? null : h < 10 ? ['park', 'cte'] : h < 16 ? ['dum', 'cte'] : ['nam', 'sedi'], pok: h => h < 8 || h > 20 ? null : h < 12 ? ['dum', 'kope'] : h < 16 ? ['nam', 'cte'] : ['dum', 'cte'], i98: h => h < 9 || h > 23 ? null : h < 18 ? ['bus', 'telefon'] : ['lomr', 'pije'], i118: h => h < 8 || h > 20 ? null : ['bus', 'cte'],
};

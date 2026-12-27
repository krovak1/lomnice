// Rozhovory lidí mezi sebou. Hrají samy, když jsou všichni mluvčí pohromadě a hráč je na doslech.
// # místo | kdy v příběhu (0 před vraždou, 1 po ní, 2 po druhé smrti, 3 po konci; prázdné = kdykoli)
import { LIDI } from './lidi.js';
const T = `
# posta
3: Tož to je zas fronta. Stojím tu od rána a su furt čtvrtá.
42: Dřív sem to roznesl za hodinu. A eště sem u třech lidí vypil kafe.
91: Dřív, dřív. Dřív se aspoň volalo. Včil všeci posílajó balíky.
5: Další, prosím! A paní Vintrová, vy jste přišla před pěti minutami.
3: Pět minut? V mým věku je to půl života!
# posta
117: Já mám jenom jednu známku. Jednu. Pustíte mě?
3: Jednu známku mám taky. A k temu složenku, důchod a balík od sestry.
33: Paní starostová, tady platí fronta i pro radnici.
117: To já vím. Já to manželovi vyřídím. Napíše o tom projev.
5: Jen to ne! Pojďte dopředu.
# posta
42: Za mě stála známka korunu. A pošťák měl čepicu.
91: A dneska stojí jak rohlík se šunkó.
33: A dojde to za tři dny. Pěšky bych tam byla včera.
5: Pane Straka, vy jste tu taky denně. Co dneska?
42: Nic. Jenom se dívám, jestli to děláš dobře.
# posta
3: Jedna přepážka! Na celé městys jedna přepážka!
91: Druhá je tam taky. Akorát v ní sedí fikus.
3: Ten fikus by to odbavil rychlejc.
5: Já vás slyším!
3: To su ráda. Tak hoďte sebó!
# posta
33: Kdo je poslední?
42: Já. Ale já nikam nespěchám, su v důchodu.
33: Tak mě pustíte?
42: Néé. To by byla škoda, zrovna sem si začal užívat.
# posta
117: Přišlo mi oznámení, že mi přijde oznámení.
5: To je v pořádku. To první je zdarma.
91: A to druhé?
5: To druhé nepřijde.
# posta | 1
3: A že prý byly dveře zamčené zevnitř!
91: Tady só taky zamčené. Od dvanácti do jedné. A taky je uvnitř živá duša a neotevře.
5: To mám polední pauzu!
42: Hynek tu dycky stál se mnó. Nikdá nepředběhl. Ani jednou.
# posta | 1
33: Víte, co říkal kraj? Že je to vražda.
117: To říkal i Radim. Než omdlel.
3: Já to říkala první! Eště předtím, než se to stalo!
42: Boženo, to radši neříké před šéfem.
# posta | 2
91: Dneska je tu ticho. Nikdo nenadává na frontu.
3: Já bych nadávala. Enom nemám sílu.
5: Tak já vás vezmu bez pořadí.
3: To néé. Fronta je fronta. Aspoň neco drží.
# posta | 3
3: Hodinu! Hodinu tu stojím!
42: Boženo, to je zas krása, co?
3: Je. Akorát mně to nekaž a nadávé taky.
5: Další, prosím! A děkuju vám. Všem.
# lekar
39: Já su objednaná na osm.
82: Já taky na osm.
30: COŽE? Já na osm!
116: Tak sme objednaní všeci na osm. To só zas pořádky.
27: Pane Zemane, vy jste objednaný na zítřek.
116: No právě. Přišel sem si zabrat místo.
# lekar
82: Mě bolí koleno, když má pršet.
39: Mě bolí, aji když nemá.
116: Mě nebolí nic. A to mě děsí nejvíc.
30: KOLIK? Dvě hodiny? Já už tu mám skoro trvalé pobyt!
27: Ticho, prosím. Měřím tlak a vy mi ho zvedáte.
# lekar
116: Za nás šel doktor po dědině a řekl: chcípneš, nechcípneš. A bylo.
39: A kdo nechcípl, ten tancoval.
82: Včil potřebuješ žádanku, abys mohl kašlat.
27: Žádanku na kašel dostanete u okénka číslo dvě.
82: A kde je okénko číslo dvě?
27: Zavřené. Má kašel.
# lekar
39: Kdo je tu poslední? Totiž ne jako navždycky. V pořadí.
116: Já. A nehnu se.
39: Já su tu enom pro recept. To je minutka!
116: Všeci só tu na minutku. Já už tu minutku sedím od rána.
# lekar
30: SESTŘIČKO! Já neslyším na pravé!
27: Ale já vám měřím levé.
30: CO?
27: LEVÉ!
30: Tož nekřičte, já nejsu hluché!
# lekar
82: Tady se aspoň člověk dozví, kdo má co.
39: Vintrová má tlak, Mrázková páteř a Straka lýtka.
116: A já?
39: Ty máš pravdu. To je nejhorší nemoc.
# lekar | 1
82: Celá čekárna chce prášky na spaní.
27: Nemám jich tolik. Zkuste meduňku.
116: Já nechcu spat. Já chcu vědět, kdo to udělal.
39: Já chcu vědět, s kým má hloupé člověk zamykat, když je sám.
# lekar | 2
39: Vidíš, nikdo se nepředbíhá.
116: Nikdo nikam nespěchá. To je podezřelý.
82: Já bych radši hádku.
30: Já taky. HÁDKU! To aspoň slyším.
# lekar | 3
116: Dvě hodiny! Dvě hodiny v téhle dvacetistupňové saharské čekárně!
27: Pane Zemane, vám už nic není. Vás už jsem pustila.
116: Já vim. Já tu čekám na Aloise. Ideme na jedno.
82: Tak pojď, dyť já už taky nic nemám. Enom žízeň.
# kostel
23: Viděla si, co měla Hedvika na hlavě?
3: Viděla! Dyť to vypadalo jak hnízdo. Aji s vajcama!
91: Ticho, farář se dívá.
3: Ať se dívá. On ju viděl taky.
23: Pánbů s náma. A s tó hlavó.
# kostel
39: Prý se ta mladá od Hlaváčků tahá s tím od Jílků.
3: S tím, co staví věže z kukuřice? No nazdar.
23: Je to hodné kluk. Zdraví.
3: To zdravil můj Tonda taky. A podívé se na něho.
# kostel
91: Já nerada někoho pomlóvám.
3: Já taky né.
39: Ani já.
91: ...
3: Ale ta Pešková má novó kabelku. A z čeho, když starosta stříhá enom pásky?
# kostel
23: Otče náš, jenž jsi na nebesích...
3: Marto, posuň se.
23: ...posvěť se jméno tvé, dyť mám plno místa...
3: Ale já nevidím na Pekovou.
23: ...přijď království tvé. Už vidíš?
3: Už. Ta zas přibrala.
# kostel
39: Já si pamatuju, jak se tu ženil Lojza Jaré. Měl jednu botu hnědó a jednu černó.
91: A Pavla dělala, že to nevidí.
39: Ona to nevidí dodneška.
23: To je láska, holky.
3: To só oči.
# kostel
3: Kolik dala Hronková do kasičky?
23: Papírový. Slyšela sem, že to necinklo.
91: To možná nedala nic.
3: Tak to je eště horší. Že to neudělala aspoň nahlas.
# kostel
91: A viděly ste, kdo šel večír z hospody?
39: Kdo?
91: Všeci.
3: To není drb, to je sčítání lidu.
# kostel | 0
3: Na zámku má byt večír hostina. Osm lidí. A nás nepozvali!
23: To je dobře. Já bych stejně nevěděla, co na sebe.
39: Já jo. Mám róbu z osmdesátýho třetího. Eště nemá skvrnu.
# kostel | 1
23: Já za Hynka zapálila dvě svíčky.
3: Jednu za něho a druhó?
23: Druhó za to, aby sme to nevěděly dřív než policajt.
91: To je hřích, Marto.
23: To je zkušenost, Růženo.
# kostel | 1
3: Já vám říkám, že to byla ženská.
39: Proč ženská?
3: Bo tam bylo uklizeno.
91: Tož to pak nebyla žádná od nás.
# kostel | 2
39: Dvě rakve za týden. To nebylo ani za války.
91: Neké holky chtěly aspoň drbat. Já už nemám o kom.
23: Tak sa pomodlíme. Pořádně. Bez poznámek.
3: ...
3: Amen. Bohóš měl aspoň hezké věnec.
# kostel | 3
3: A kdo by to do něho řekl! Já teda jo.
39: Boženo, tys to řekla o každým.
3: No tak sem se nemohla splést.
91: Hlavně že je ta Irenka doma.
23: Zapálím jednu bíló. A tentokrát ve dne.
# lomr
38: Podívé se na to. Zas zdražili. Včil už si dvakrát rozmyslím aji žízeň.
20: Hele, a výplata? Ta zas usla. Jak dycky.
8: Já říkám, že vláda by měla přijet a žít tady týden z mojí výplaty.
38: Tři dny. Štvrté by prosili o milost.
105: Nebo by zvýšili daň z proseb.
# lomr
104: Tamti só zloději.
60: A ti před něma byli co? Svatí?
104: Ti byli taky zloději, ale aspoň se u teho tvářili smutně.
78: Mně je to jedno, borci. Mně teče voda za každé vlády.
# lomr
60: Víš, co mě štve na politice? Všecko.
8: Tak běž kandidovat.
60: Já? Dyť já bych musel lhát.
104: Taxikář a lhát? To by byl povolební lochec!
# lomr
38: Mně je to jasný. Za všecko může Brusel.
78: Mně kapal kohótek dřív než byl Brusel.
38: Ale pomalejc!
20: Hele, dotaci na traktor sis ale vzal, že jo?
38: To je něco inšího. To mně dlužili.
# lomr
8: Máslo je za tolik, že si ho manželka zamyká.
104: U nás se maže okrajem nože. Tó druhó stranó.
105: V kuchyni se to pozná. Já včil vařím z lásky. Ta je eště furt zadarmo.
60: Počkej, až ji zdaní.
# lomr
20: Na fotbal bych jim taky něco řekl.
8: Na který? Na náš, nebo na ten v televizi?
20: Na oba. V telce kopou za miliony a neumijó to. U nás to neumijó aspoň zadarmo.
78: Já bych to z té půlky dal. Aji s hasákem v kapse.
# lomr
60: Dáme eště jeden škopek?
78: Ženě sem řekl, že idu na jedno.
60: Tak si dé jedno. A pak dalších pár, kerý neříkáš.
78: Borče, ty bys měl byt právník.
# lomr
104: Dřív stálo pivo dvě padesát.
38: A mzda taky.
104: Ale byla nálada!
38: Nebyla. Dyť sem u toho seděl s tebó.
# lomr
7: Pánové, ještě jednou? Nebo zaplatíte tamto z úterka?
60: Dano, ty dneska voníš!
7: To je guláš. A úterek dělá dvě stě čtyřicet.
60: Tak radši eště jednu. Ať se to zaokrouhlí.
# lomr
38: Já bych v parlamentu udělal pořádek. Vidlama.
8: Vidle nejsou povolený.
38: Tak to se nedivím, že to tam tak vypadá.
# lomr | 0
78: Šli byste na ten film? Bez zvuku?
60: Bez zvuku mám doma ženu, když přijdu pozdě.
104: Hele, já su radši tady. Tady je to se zvukem a s pěnou.
# lomr | 1
8: Já byl první u těch dveří po Jolaně. A řeknu vám, že to není na pivo.
104: Tak dé si panáka.
8: Ani na panáka to není.
60: Sednul si k nám Hynek jednou na Štědré den. Řekl dvě věty a obě byly k něčemu.
# lomr | 1
20: Tipuju Kasala.
104: Ticho, dyť je to můj šéf. ... Já taky.
78: Já tipuju, že to teče odněkaď, kde to nikdo nehledá.
60: To je moudrý. Seš opilé?
78: Eště ne. Proto.
# lomr | 2
105: Tady seděl. A řval na mě přes okýnko, že knedle só moc.
104: Knedle nikdy nejsó moc.
105: Já vim. A včil bych dala všecky knedle za to, aby zařval.
8: Tak na Bohóša.
60: Na Bohóša. A dneska platím já. Fakt.
# lomr | 3
60: Tak co, politici?
38: Zloději.
104: A fotbal?
20: Hrůza.
78: Borci, já su tak rád, že je zas všecko vzhůru nohama, jak má byt.
# psyp
16: Letos nezaprší. A když zaprší, tak ve žně.
54: V lese je sucho, že aji houba prosí o pivo.
92: V rybníku ubylo. Kapr se mně kouká do očí, ani nemusí vyplavat.
36: Mně teče všude. Ale to je radiátor, to vás nezachrání.
# psyp
54: Naftu zas zdražili.
16: A obilí zlevnilo.
54: Tak jezdi na obilí!
16: Dyť to dělám. Říká se temu lihovina.
# psyp
92: Dneska sem chytil takovýho sumca!
36: Ukaž.
92: Pustil sem ho.
36: Já sem včera taky opravil kotel. A taky sem ho pustil. A taky byl takové.
# psyp
36: Kdo to volil, že jo? Nikdo to nevolil a oni tam só.
54: Já teda k volbám šel.
36: A koho si hodil?
54: Lístek. Do urny. To je tajný.
16: Já to říkám furt. Polovica za to může a ta druhá taky.
# psyp
63: Tak co to bude, pánové?
92: Něco od ryby.
63: Máme svíčkovou.
92: Tak svíčkovou. Ale ať se tváří jak pstruh.
# psyp | 1
54: V lese vidíš, kdo tam nemá co dělat. Tady to nepoznáš.
16: V Sedlišti lítá policie jak vosy. Mám bláto na výslechu.
36: Moje zahradní hadica byla u výslechu. Vypovídala hezky.
92: Tiše. Ta slečna z trojky poslóchá.
# psyp | 2
16: U nás na dvoře se zamyká aji kurník.
54: Slepica za to nemůže.
16: Nemůže. Ale už mlčí taky.
# psyp | 3
92: Tak sem zas chytil sumca.
54: Ukaž.
92: Tady!
36: ... No ty jo. On ho má fakt.
16: Hosti, zapište to do kroniky!
# hriste
12: Pohni zadkem, Ondro! Dyť ten balón nekóše!
26: Nech ho, je to moje vnuk. Kóše. Mě kósl taky.
60: Rozhodčí! Brýle sem ti nechal v taxíku!
6: Nekřičte mi na ně! Od toho jsem tady já!
12: Tak křič líp!
# hriste
60: To byl ofsajd jak vrata!
104: Jaké ofsajd, dyť mu nikdo nepřihrál!
60: No právě! Aji to je ofsajd!
6: Chlapi, je to trénink.
60: Ofsajd je ofsajd, borče!
# hriste
8: Lom-ni-ce! Lom-ni-ce!
12: Dva jsme tu a řveme jak Brno!
8: Tak se přidé!
12: Já fandím potichu, já mám v puse klobásu.
# hriste
104: Já ve štyrycítce lítal po křídle jak drak.
12: Ty si lítal akorát na čerstvým trávníku. Po hubě.
104: Ale rychle!
26: To je pravda. To si pamatuju. Letěl krásně.
# hriste
6: Do stran! Hrajte do stran!
60: Dopředu, ne do stran! Dyť bránu nemajó na boku!
6: Já jsem trenér!
60: Já su plátce! Dal sem pětku do klobóku!
# hriste
26: Já se teda na ten fotbal nedívám.
12: Tak co tu děláš?
26: Hlídám, esli kluk nemá hlad.
8: Penalta! Tohle byla penalta! Já to viděl aji se zavřenýma!
# hriste
60: Podívé, ten kluk Bureš má nohu. Ten jednou půjde do Zbrojovky.
104: Dej pokoj. Ať hlavně napíše písemku.
60: V Zbrojovce píšou taky. Ale na záda.
# hriste
12: Kolik to je?
26: Nula ku třem.
12: Pro koho?
26: Pro náladu.
8: Pořád je to otevřený! Lom-ni-ce!
# hriste | 1
6: Kluci, minuta ticha za pana Sobotku.
104: ...
60: On nám dycky zapisoval výsledky. Aji ty hanebný. Zvlášť ty.
# hriste | 2
12: Dneska neřvu.
8: Já taky ne.
26: Tak hrajó potichu. Vidíš? Aji ten balón.
# hriste | 3
60: GÓÓÓL! Viděls to? VIDĚLS TO?
104: To byl moje kluk!
12: Klobásy zadarmo! Teda... za polovic!
6: A vy jste říkali do stran, co?
60: Já to říkal celou dobu!
# trh
95: Jabka! Poctivý jabka! Komu Fialovó drahotu?
12: Klobása! Tepluňká! Kdo chce jabko, ať ide do sadu!
95: Kdo chce klobásu, ať ide k doktorovi!
11: A já mám veky. Pro obě strany.
# trh
95: Za kolik ty hrnky?
81: Stopadesát.
95: Stopadesát! To je drahota!
81: A ty jabka?
95: To není to samý. Jabko musí vyrůst.
# trh
19: Na tlak hloh, na nervy třezalka.
12: Na hlad klobása.
19: Na tebe kopřiva. Ale zvenku.
# trh
37: Dneska kupovali tři chlapi růže. To je po výplatě, nebo po hádce.
11: Můj mně přinesl špekáčky. Svázal je mašlí.
37: To je taky kytica.
12: A nevadne!
# trh
81: Lidi si to osahají, obrátí, poťukají a řeknou: To umí aji moje dcera.
11: Mně říkají, že veka je včerejší. Já říkám: ne, to seš včerejší ty.
95: Já jim řeknu cenu. To je umlčí.
# trh
12: Zdražili střívka, zdražili pepř, zdražili aji provázek.
95: A já su na titulce, že je to Fialová drahota! Já za to, že se tak menuju, neplatím ani korunu navíc!
19: Prý je to v celé republice.
95: Tak ať to volajó po nich a né po mně!
# trh
3: Kolik só ty jabka?
95: Jak včera.
3: Včera byly drahý.
95: Tak vidíte, dneska aspoň nezdražily.
3: Dyť to je zlodějina. Dejte mně dvě kila.
# trh
14: Já bych enom ochutnal.
12: Pane Vintr, vy ochutnáváte od pondělka.
14: Já se rozhoduju zodpovědně.
# trh | 1
37: Prodala sem jedenáct věnců. Nebudu lhat, bylo by mně milejší, kdyby mně uschly.
11: Hynek u mě bral dycky patku. Že je na ní vidět, jak to začalo.
95: Já mu dala jabko. Do kapsy.
# trh | 2
12: Dneska sem dal Bohóšovu klobásu za výlohu. Nikdo si o ni neřekl.
11: Mám pro něho odložené chleba. Pořád.
37: Tak to dáme dohromady a doneseme Daně.
# trh | 3
95: Jabka! Dneska levnějc!
12: O kolik?
95: O chlup.
81: Zapište si datum. Drahomíra zlevnila.
# coop
117: Máslo mají za kolik? To je na váze zlato?
21: To je akce, paní Pešková.
117: Akce? To je přepadení!
45: Máme taky margarín.
117: Holčičko, já su starostova žena, né turista.
# coop
31: Kde só ty rohlíky?
21: Došly.
31: Dyť je štvrtá!
21: No právě. V osm byly.
31: Tož dejte aspoň včerejší. Děcka to nepoznajó. Děcka nepoznajó nic.
# coop
68: Podívej, Hradčany. Z hrášku.
45: Šimone, lidi si chtěj vzít hrášek.
68: Tak ať si vezmou Petřín. Ten je z kukuřice.
# coop
117: Víte, kdo si koupil dvě flašky vína? V pondělí!
21: Já u pokladny nic neříkám.
117: ...
21: Farář.
117: To je na mši.
21: To říkal taky.
# coop
31: Tahle fronta se nehýbe!
21: Mám jednu pokladnu a dvě ruce.
31: Já mám taky dvě a uvařím pro dvě stě lidí.
21: Tak pojďte sem!
31: Tak uhněte!
# coop | 1
45: Zase došly petlice.
21: A svíčky.
117: To je hrozný. Lidi se bojej. ... A nemáte aspoň jednu petlici pod pultem?
# coop | 3
21: Rohlíky só! Celá bedna!
31: Co s tím budu dělat? Já si přišla zanadávat!
# nam
3: Podívé, kdo ide.
14: Kdo?
3: Neotáčé se! Tak se otoč. Tak už ide pryč.
14: Tak kdo to byl?
3: Tos měl vidět.
# nam
42: Kam ten Kubát tak letí?
3: Na radnicu. Má tam nedoplatek.
42: Jak to víš?
3: Bo letí. Na přeplatek se chodí pomalu.
# nam
14: Šach.
42: Dyť nemáme šachovnicu.
14: Já to trénuju nasucho.
# nam
91: To bylo krásný, jak tu dřív jezdily povozy.
82: A smrdělo to.
91: Ale upřímně.
82: Včil tu jezdí auta. A smrdijó taky, akorát majó pojištění.
# nam
3: Tahle mládež furt kóká do toho mobilu.
42: My sme kókali do novin.
3: Ale v těch novinách se dal zabalit salám!
# nam
82: Včera sem zapomněl, proč sem šel ven.
14: A proč?
82: To mi řekni ty.
14: Na lavičku.
82: Vidíš. Tak to sem tady dobře.
# nam
3: V televizi zas ti dva řvali na sebe.
42: Kteří?
3: No ti! Jeden má pravdu a druhé taky a oba kecajó.
14: To je šach. Dva krále a žádná figura.
# nam
74: Jo, babi Vintrová, dej mi rým na Lomnice!
3: Zlomenice.
74: ... Ty jo. To je dobrý!
3: A teď utiké, než ti jednu udělám.
# nam | 0
3: Kroniká šel na zámek v sedm. V kravatě.
14: Tak to bude vážný.
42: On ju měl aji na mý svatbě. To taky bylo vážný.
# nam | 1
14: Tady sedával.
3: Já vim, Tondo.
42: Dycky se zvedl, když šla ženská. Aji kdyby to byl kůň.
14: Dneska nehrajem.
# nam | 1
3: Já to vidím takhle. Klíč byl uvnitř, že jo?
42: Jo.
3: Dveře zamčený.
42: Jo.
3: Tak kdo tam byl?
42: No Hynek.
3: Tak vidíš! ... Počkej, ale ten je mrtvé.
# nam | 2
91: Zamykáš?
3: Zamykám. A pak Tonda zjistí, že je venku.
14: Zvykl sem si. Mám tu deku.
# nam | 3
82: Tak já už možu mluvit.
3: Tak mluv.
82: ... Já nevim, co.
14: To je jedno. Hlavně že možeš.
# bus
17: Kdy to jede?
51: Před pěti minutama.
17: A kdy to přijede?
51: Taky.
# bus
77: Mám zkoušku z kostí.
87: Já mám zkoušku z češtiny.
17: Já mám zkoušku trpělivosti. Vláda slíbila nový autobusy, když jsem chodila do školky.
51: Fotila jsem ten starej. Měl víc rzi než já známek.
# bus
60: Do Tišnova za dvě stě! Neprší, netrčí, jede hned!
0: Lukáši, tohle je autobusová zastávka.
60: A tohle je volné trh, borče!
0: A tohle je klakson!
# bus
0: Já jedu přesně. To hodiny se předbíhají.
17: Hodiny jsou na věži.
0: No právě. Mají výhodu.
# bus
60: Karle, půjč desítku.
0: Dyť mně dlužíš od Vánoc.
60: No vidíš, tak už víš, že se to dá vydržet.
# bus | 1
87: Bojím se vracet večer sama.
77: Počkáme na tebe.
51: Všechny. Je nás dost na jednu poctivou zastávku.
# bus | 3
17: V Brně se mě ptali, odkud jsem. Řekla jsem z Lomnice a oni ztichli.
51: A pak?
17: Pak chtěli lístek do kina.
# skola
25: Kdo je na babu?
35: Já nehraju babu, já vyšetřuju babu.
76: Tak kdo to je?
35: Všichni. Kromě mě.
# skola
106: Já jsem včera vylezl na sýpku!
49: Kecáš!
106: No... na první schod. Ale strašně rychle.
# skola
41: Děti, kdo z vás psal na tabuli „paní učitelka je prima“?
76: To Kuba!
106: To nejsem já! Já napsal „paní učitelka“!
41: A kdo „je prima“?
# skola
108: Stát! Policie! Kontrola svačin!
72: Mám klobásu.
108: To je v pořádku. To je výkupné.
# skola
31: Kdo nesnědl koprovku?
15: Ta koprovka se hýbala!
31: To byla polívka! Koprovka stojí!
# skola | 1
35: Klub má novej případ. Vražda v zamčeným pokoji.
25: To je jako když se zamkneš na záchodě a pak nemáš papír?
35: Ne. To je horší.
76: To snad ani nejde.
# skola | 2
41: Dneska budeme jenom číst. Pohádku. Dobře končí.
15: A hned?
41: Hned na první stránce. Našla jsem takovou.
# skola | 3
106: Paní učitelko! Kuba hodil Matýska do louže!
108: Já jsem byl v utajení!
41: Děti! ... Já jsem tak ráda. Mazejte se umýt.
# detske
9: Spí ti?
41: Nemám děti. Mám jich dvacet osm. A nespí ani jedno.
9: Tak si sedni. Tady je to skoro spánek.
# detske
75: Tady! Tady to je! Kopej!
53: To je brouk!
75: To je hlídač pokladu!
53: To je Středa!
# detske
101: Já se schovám a vy mě hledejte.
55: Tak jo.
101: ...
55: Už víme, kde je?
53: Jo. Ale jí to neříkej. Ona má radost.
# detske
113: Moje kachna umí létat.
110: To je deštník.
113: Tak umí létat, když fouká.
# detske
110: V rybníku je potvora!
106: Jaká?
110: Zelená, velká a nehýbe se!
106: To je moje ségra ráno.
# fab
104: Slyšels to? Ten lis zas hučí.
88: To je dobrý. Horší je, když pláče.
22: Já ho zdravím. Říkám: dobré ráno, bestie.
104: A co ona?
22: Bere si rukavicu.
# fab
20: Hele, chlapi, kdo mi vzal devatenáctku klíč?
22: Já né. Já mám jenom krabice.
4: Já ho jen půjčil.
20: Komu?
4: Podlaze. Někde tam je.
# fab
4: Kdy je přestávka?
104: Včil začala směna.
4: No tak kdy?
104: Ty budeš ministr, chlapče. Ty máš na to talent.
# fab
88: Mzda bude patnáctýho.
104: Patnáctýho čeho?
88: To neřekl.
22: Já su rád, že řekl aspoň „bude“.
# fab
22: Víš, kolik bere ředitel ve štatlu?
20: Nechcu to vědět. Já mám dneska svačinu a chci ju udržet v sobě.
22: Tak já ti to napíšu na krabicu.
# fab
73: Pánové, strýček jde!
104: ...
20: ...
73: Tak nejde. To byla konvice.
4: Já málem začal pracovat!
# fab | 1
88: Volal kraj. Chtěj docházku z toho večera.
104: A co napíšeš?
88: Pravdu. ... Až zjistím, jestli na to mám.
# fab | 2
22: Včil jak hučí ten lis, tak se dycky otočím.
20: Já taky. A za mnou stojíš ty.
22: No a já se lekám tebe!
# fab | 3
104: Podívé. Kryt. Žluté.
22: Je hezčí než moje bývalá.
88: A víc drží.
# jzd
16: Zítra se seje.
38: Dyť bude pršet.
16: Proto. Ať to má co pit.
38: Zítra se sedí v hospodě. Ať mám co pit já.
# jzd
67: Která kráva kašle?
38: Ta vzadu.
67: To je Ctibor.
116: Tož to mně taky poslechněte, když už ste tady.
# jzd
109: Bella nechce skákat.
38: Moje kráva taky ne. A nikdo z toho nedělá vědu.
109: Vaše kráva nemá sedlo.
38: Ale měla by sebevědomí!
# jzd
116: Za nás se to oralo koňma.
16: Za vás se to oralo traktorem, strejdo. Já viděl fotky.
116: No ale ten traktor měl duši koňa!
# jzd
38: Podali sme si o dotaci. Dvaadvacet papírů.
16: A na co?
38: Na papír.
67: Kráva by to vyřešila snáz. Ta by to sežrala.
# jzd | 1
38: To že má byt vrah ze Sedliště? Dyť my bysme se tam ani netrefili.
16: Já se netrefím ani do Tišnova.
67: Policajti si vzali otisk holinky. Tak teď tu všichni chodí naboso.
# zamek
61: Lauro, zas ti turista sahal na brnění.
119: On říkal, že jen pozdravil rytíře.
61: Rytíř má ale otisk od zmrzliny.
119: Tak to je první jídlo za čtyři sta let. Nech mu ho.
# zamek
119: Vlevo vidíte erb, vpravo vidíte paní Bartošovou.
61: Paní Bartošová vidí bláto. A ví, čí je.
# zamek | 1
119: Ptali se mě, jestli jim ukážu ten sál.
61: A co ty?
119: Ukázala jsem jim východ.
61: Dobře děláš, holka.
# zamek | 3
61: Dneska jsem tam poprvé utírala prach a nebrečela.
119: Já tam otevřela okno. A nic. Jen vzduch.
# sokol
65: Ještě jednou a s citem! „Maryšo, co jsi to udělala?“
102: Maryšo, co si to udělala.
65: Pavle, tys to řekl, jako by rozlila mlíko!
102: Dyť mu dala jed do kafe! To je horší než mlíko!
# sokol
64: Tady ten jistič si nepamatuje nikdo.
65: Ale svítí!
64: To mě právě znepokojuje.
# sokol
69: A raz, a dva, a hluboký nádech!
102: Já dýchám od rána.
69: Tak teď s důvodem!
# sokol
78: Chodím sem na představení i na potrubí.
65: A co je lepší?
78: Potrubí má víc spádu.
# sokol | 3
65: V pátek se hraje! Kino i divadlo!
64: A kdo to osvítí?
65: Ty.
64: A kdo to zaplatí?
65: Osvícení je zadarmo.
# orl
39: Já bych tu mazurku eště dala.
46: Já bych ju eště zahrál. Enom pomalu.
39: Pomalu to neumím. Pomalu bych umřela.
# orl
111: Pane Novotný, je to tady cis, nebo c?
46: To je podle toho, kdo umřel.
43: Ticho, prosím. Tady se čte.
39: Tady se tancuje!
43: O patro výš.
39: Já su o patro výš, jenom to tady nejde poznat!
# orl
43: Vracíte to o tři týdny pozdě.
46: Bylo to dlouhý.
43: Je to jízdní řád.
46: No právě. Nemělo to konec.
# orl | 1
43: U Hynkova stolu nikdo nesedí. Ani jsem nemusela dávat cedulku.
46: Já mu tam nechal svoje brýle. Jeho si vzala policie. Tak kdyby chtěl číst.
# kad
33: Tak co to bude?
117: Něco, v čem vypadám na čtyřicet.
33: To máme jenom paruku.
103: Mně stačí ofina. Ať nevidím účet.
# kad
103: Hedviko, ty máš novou barvu?
117: Přírodní!
33: Přírodní číslo sedm.
# kad
33: Za masku, stříhání a foukání je to osm set.
117: Osm set! To mi mluvíte do duše, nebo do peněženky?
33: Do obojího. Drby jsou v ceně.
# kad | 0
117: Na ten večer na zámek potřebuju drdol, co vydrží i projev.
33: Jak dlouhý?
117: Drdol, nebo projev?
# kad | 1
103: Dneska nikdo nemluví.
33: Já slyším vlastní nůžky. To je hrůza, ony vržou.
117: Tak já začnu. ... Ne. Nejde to.
# kad | 3
33: Tak co je novýho?
117: Všechno!
103: Sundejte si kabát, tohle bude na trvalou.
# hrb
34: Pane faráři, máme volné místo u zdi.
44: To zní, jako byste mi ho nabízel.
34: Já to nabízím každému. Slevy nedělám.
# hrb | 1
44: Dneska jste kopal dlouho.
34: Pro Hynka rovně. Kopal bych i do zítřka, kdyby to pomohlo.
# hrb | 3
34: Na Vrbově hrobě už není kam dát svíčku.
44: Tak je dejte vedle. Vedle má taky někdo tmu.
# kostel
44: Pane Novotný, minule jste hrál moc smutně.
46: Byl to pohřeb.
44: To ano. Ale křest předtím taky.
# policie
29: Koukám do toho hlášení. Ukradl někdo starostovi pásku.
29: Tu, co stříhá. Tak otevíráme to otevření bez pásky.
# lomr
7: Ještě deset minut a začnu být nepříjemná.
# park
94: Neběhat po trávníku!
94: ... A neležet. ... A nemluvit na růže, já s nima mám rozpracovanou debatu.
# park
9: Ten park je teď jak ze škatulky.
94: To je z toho, že na něj řvu.
9: To doma zkusím taky.
# park
17: Budeš tu, až dostuduju?
40: Jo. Pod tímhle stromem. S kytarou a bez love.
17: To je nejhorší nabídka, jakou jsem kdy dostala.
40: A bereš to?
17: Uvidíme po čtvrtým akordu.
# park
45: Říkal ti Šimon něco?
51: Říkal, že máš dneska modrou mikinu.
45: To říkal i mně. Třikrát.
# ryb
92: Tiše.
92: ...
92: Dneska neberou. Včera taky nebrali. Ale to ticho, to ticho bere dycky.
# les
18: Ten hřib nechej. Ten je můj.
52: Jak to může být tvůj?
18: Hlídám ho od pondělí.
52: Já ho od neděle maluju.
# les
54: Aleši, tenhle strom mám pokácet?
18: Ten je zdravý.
54: A tamten?
18: Ten je taky zdravý. Ale nemám ho rád.
# *
3: Tonda zas zapomněl klobók.
14: Nezapomněl. Nechal sem ho doma schválně.
3: A proč?
14: To už sem zapomněl.
# *
12: Aleno, kde mám brýle?
11: Na hlavě.
12: A kde mám hlavu?
11: To se ptám už dvacet let.
# *
31: Oldo, máš zapnuté naslouchátko?
30: Je po štvrté!
31: Já se ptám na NASLOUCHÁTKO!
30: Nó, včil je to drahota všude.
# *
82: Pavlo, já su hladové.
81: Dyť jsi jedl před hodinou, tati.
82: To byla předehra.
# *
104: Kačo, večír bude co?
105: Ticho a brambory.
104: To zní jak víkend.
# *
58: Je tři čtvrtě.
59: Na co?
58: To je jedno. Hlavně že je.
# *
95: Leoši, zalils doma tu petržel?
94: Zalil jsem park.
95: V parku roste petržel?
94: Od včerejška ano.
# *
92: Růženo, bylo mi řečeno, že mám být tiše.
93: Kdo ti to řekl?
92: Kapr.
# *
78: Lído, kde je kýbl?
79: Já nejsem Lída, já jsem Ludmila. A kýbl je tam, kde to teče.
78: Tak který?
# *
98: Hele, mám pro tebe hodinky. Úplně nový.
60: Dyť só to moje!
98: No vidíš! Tak ti budou akorát!
# *
98: Čóro né, zboží jo. Nechceš deštník?
96: Neprší.
98: Proto je za polovic, borče. Až začne, tak je za plnó.
# *
100: Vsadím se, že do pěti minut začne pršet.
102: O kolik?
100: O facku.
102: ... To je blbé kšeft, brácho. To prohraješ, aji když vyhraješ.
# *
84: Tenkrát se do kina chodilo v obleku.
86: Dneska se do kina chodí v posteli, dědo.
84: To není kino, to je nemoc.
# *
40: Dáme zkoušku?
74: Jo, mám novej text. Je o kopcích.
40: Co se rýmuje na kopec?
74: Hromada věcí. Škopek. Vlastně jenom škopek.
# *
33: Tati, zas jsi byl ve fabrice?
32: Šel sem enom kolem.
33: Máš od Olgy olej na rukávu.
32: Rozlóčili sme se.
# *
65: Víte, kolik má Maryša replik?
64: Olgo, ty je říkáš aji ze spaní. Já už je umím taky.
# *
38: Barčo, já ti nesu kytku!
41: To je řepa.
38: Dyť kvete!
# *
9: Marku, dneska vstáváš ty.
8: Já jsem hasič, já vstávám k požáru.
9: Tak bude hořet.
# *
103: Ukaž se. Kdo ti udělal to oko?
102: Paní Šebková, mami. Na kurzu.
103: Tak se nehýbej, tohle je krásné světlo.
# *
26: Hanko, já su zdravé jak řípa.
27: Tak proč chodíš do čekárny, tati?
26: Majó tam lepší noviny než já doma.
# lekarna
23: Děvčico, dej mně něco na nohy.
77: Mast, nebo prášky?
23: Nové. Ale mast taky pomůže.
# lekarna
85: Tady je recept pro paní Blaženu. A tady pro pana Vintra.
77: Vy tu máte recepty pro půl městyse.
85: Já to roznáším jak pošťačka. Enom po mně chcó, abych jim to aji vysvětlila.
23: A co má Vintr?
85: Tajemství, Marto. A nízké tlak.
# lekarna
23: Třicet korun doplatek? Za to sem kdysi měla celé oběd!
77: Tenkrát ale nebyly tyhle kapky.
23: To nebyly. Nás nic nebolelo. Nebyl na to čas.
# masaze
69: Lehnout, uvolnit a nedržet dech.
78: Já nedržím dech. Já se bojím.
69: Celý život ležíte pod umyvadlem. Tohle je totéž, jen vám nic nekape na čelo.
# masaze
78: Au! Co to tam je?
69: To je vaše páteř. Seznamte se.
78: Těší mě. My dva jsme se dlóho neviděli.
# kvet
14: Potřebuju kytku pro Boženku. Ale ne moc velkou.
37: Výročí?
14: Omluva.
37: Tak to vemte tu velkou.
# kvet
14: Co vydrží nejdýl?
37: Kaktus.
14: A co vypadá, že sem na ni myslel?
37: Všechno kromě kaktusu.
# cekarna
91: Kam jedeš, Vladimíre?
42: Nikam. Je tu teplo a vidím, kdo přijede.
91: Já taky. Ale kdyby se někdo ptal, jedeme do Tišnova.
# cekarna
42: Za nás jezdil autobus třikrát denně a stačilo to.
91: Protože nikdo nikam nemusel.
42: A dneska všichni musí a nikdo neví kam.
# lekar
126: Tak kdo je první?
39: Já.
82: Já.
116: Já.
126: Dobře. Kdo je nemocný?
30: COŽE?
126: Pojďte dál, pane Pospíšile.
# posta
129: Ten balík nemůžu najít.
3: Je malé a hnědé.
129: To mi moc nepomohlo.
134: Našel jsem čtyřicet malých a hnědých.
3: Tak já si vyberu.
# posta
134: Radmilo, komu patří dopis bez čísla domu?
129: Podívej se, jak je napsaný. Křivě? Tak Dlouhá.
134: A kdyby rovně?
129: Tak je to z úřadu.
# flop
120: Hledáte něco?
61: Hledám, co sem zapomněla.
120: To máme ve třetím regálu.
97: Mladíku, na té cenovce chybí čárka.
121: Vidíš, Tomáši. Paní učitelka.
# flop
121: Kolik toho dneska zbylo?
120: Tři rohlíky a jeden zákazník.
121: Tak ho pozdrav a dej mu je.
# coop
137: Ještě něco k tomu?
79: Jenom klid.
137: Ten došel v pondělí.
# cukr
99: Větrník, nebo věneček?
59: Já držím linii.
95: Já taky. Rovnó k větrníku.
99: Tak dva.
# cukr
95: To sem neměla dávat ten třetí.
59: Kerý třetí? Ty máš čtyry papírky.
95: To só důkazy. Schovej je, je tu polda.
# lekarna
123: Třikrát denně po jídle.
23: A kolikrát mám jíst?
123: Třikrát, paní Mrázková.
23: To mně vyjde na devět.
# masaze
125: Kde to bolí?
36: Všude.
125: A kde nejvíc?
36: Tam, kde teď tlačíte.
# kad
122: Kolik mám ubrat?
39: Tak deset roků.
122: To je za příplatek.
33: Petře, dámě se neříká cena. Dámě se fouká.
# naves
131: Jede autobus.
130: Vím. Jede každé den.
131: Ale dneska někdo vystópil.
130: Kdo?
131: Řidič. Na cigáro.
# naves
132: Jane, tvoje slepice só zas u mě v záhonu.
130: To só na návštěvě.
132: Sežraly salát!
130: No vidíš, chutnalo jim.
# naves
133: Neviděli jste někdo děti?
131: Všecky, nebo enom tvoje?
133: Ty, co jsou od bláta.
131: Tak to všecky.
# chlum
136: Tamhle je Lomnice.
52: To vím, já z ní jdu.
136: Tak vidíte, jaký kus jste ušel.
17: A kde je sever?
136: Pořád tam, kde byl včera.
`;
export const HOVORY = []; { let h = null; for (const r of T.trim().split('\n')) { if (r[0] == '#') { const [m, f] = r.slice(1).split('|').map(s => s.trim()); h = { i: HOVORY.length, m, f: f || '', R: [], kdo: [] }; HOVORY.push(h); continue; } const j = r.indexOf(':'), k = LIDI[+r.slice(0, j)].k, t = r.slice(j + 1).trim(); h.R.push([k, t]); if (!h.kdo.includes(k)) h.kdo.push(k); } }
// společná setkání: [místo, činnost, dny (1 pondělí až 7 neděle), od, do, lidé]
const X = [
  ['lekar', 'prodava', '1234567', 7.4, 16.6, [27]], ['posta', 'prodava', '1234567', 7.8, 17.6, [5]], ['coop', 'prodava', '1234567', 7, 13, [21]], ['kad', 'prodava', '123456', 8, 17.6, [33]], ['lekarna', 'prodava', '12345', 12, 17, [77]], ['masaze', 'prodava', '12345', 13, 16.6, [69]],
  ['lekar', 'cekarna', '123456', 13, 15.9, [14, 23, 46]], ['masaze', 'sedi', '123456', 9, 10.6, [36]], ['cukr', 'sedi', '1234567', 14, 16, [59, 95]], ['cukr', 'sedi', '67', 10, 12, [9, 35]], ['flop', 'nakup', '1234567', 9, 10.8, [61, 97]], ['flop', 'nakup', '123456', 13.4, 15, [85, 32]], ['coop', 'nakup', '1234567', 9.6, 11, [79, 92]], ['kad', 'sedi', '123456', 9.4, 11, [39]], ['chlum', 'sedi', '1234567', 12.2, 15.4, [52, 17]], ['naves', 'hraje', '1234567', 14.4, 17.6, [113, 57]],
  ['posta', 'fronta', '12345', 8.6, 11.3, [3, 42, 91, 33, 117]], ['lekar', 'cekarna', '123456', 8.1, 11.2, [39, 82, 30, 116]], ['lekarna', 'nakup', '12345', 9, 11.4, [23, 85]], ['masaze', 'sedi', '12345', 13.2, 15, [78]], ['kvet', 'prodava', '12345', 8.4, 16.6, [37]], ['kvet', 'nakup', '12345', 10, 11.6, [14]], ['cekarna', 'sedi', '123456', 12, 14.4, [91, 42]],
  ['kostel', 'sedi', '1234567', 15.8, 17.5, [3, 23, 91, 39]], ['kostel', 'sedi', '7', 8.8, 10.6, [3, 23, 91, 39, 82, 81, 31, 30, 117, 59, 58, 79, 41]], ['nam', 'mluvi', '7', 10.6, 12, [3, 14, 42, 91, 82]], ['nam', 'sedi', '1234567', 17.6, 19.6, [3, 14, 42, 91, 82]], ['nam', 'telefon', '123456', 17.6, 18.6, [74]],
  ['lomr', 'sedi', '1234567', 17.7, 21.4, [8, 20, 38, 60, 78, 104]], ['lomr', 'sedi', '12345', 11.8, 13, [60, 78]], ['psyp', 'sedi', '1234567', 17.4, 21, [16, 54, 92, 36]],
  ['hriste', 'lajna', '1234567', 14.6, 16.9, [60, 12, 26, 104, 8, 6]], ['hriste', 'fotbal', '67', 14, 17, [24, 28, 40, 4, 22, 68, 100, 20, 106, 76]],
  ['bus', 'telefon', '12345', 6.6, 8.2, [51, 17, 77, 87, 60]], ['coop', 'nakup', '123456', 15.8, 17.4, [31, 117]], ['coop', 'prodava', '123456', 15.8, 17.4, [21, 45, 68]],
  ['kad', 'sedi', '123456', 13, 15.2, [117, 103]], ['kad', 'uklizi', '7', 11.6, 12, [33]],
  ['skola', 'mluvi', '12345', 11.6, 12.5, [31]], ['detske', 'sedi', '12345', 15, 17, [9, 41]], ['detske', 'hraje', '1234567', 14.2, 18, [75, 53, 101, 55, 113, 110, 106]],
  ['jzd', 'mluvi', '123456', 9, 11.4, [116, 16, 38, 67, 109]], ['sokol', 'mluvi', '12345', 17.5, 19.4, [65, 64, 102, 69]], ['sokol', 'mluvi', '12345', 9, 11.8, [78]], ['orl', 'mluvi', '123456', 13, 15.5, [39, 46, 111, 43]],
  ['park', 'sedi', '1234567', 14.6, 17, [17, 40, 45, 51]], ['les', 'stoji', '123456', 8.5, 11.5, [18, 52, 54]], ['hrb', 'kope', '1234567', 12.2, 15, [34]], ['fab', 'prace', '12345', 8, 11.6, [104, 88, 20, 22, 4]], ['fab', 'mluvi', '12345', 8, 11.6, [73]],
  ['nam', 'mluvi', '123456', 10, 11.6, [58, 59]], ['trh', 'nakup', '123456', 11.8, 13.4, [94]], ['nam', 'mluvi', '123456', 13, 14.5, [92, 93]], ['nam', 'mluvi', '123456', 15.4, 16.6, [102, 103]], ['sokol', 'mluvi', '123456', 14, 16, [84, 86]], ['nam', 'mluvi', '123456', 16.4, 17.5, [32, 33]], ['detske', 'mluvi', '1234567', 17, 17.65, [8, 9]], ['lekar', 'cekarna', '123456', 8.1, 11.2, [26]]];
const SK = {}; for (const [m, c, d, a, b, L] of X) L.forEach((n, por) => (SK[LIDI[n].k] ||= []).push([m, c, d, a, b, por]));
export const setkani = (k, h, den) => { const w = String((den + 6) % 7 + 1); for (const s of SK[k] || []) if (h >= s[3] && h < s[4] && s[2].includes(w)) return s; return null; };

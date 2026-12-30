# Loonontwikkeling · functioneel contract

## Registratie en versiebeheer

Eén persoon, euro’s als gehele centen voor geboekte bedragen, exacte decimalen voor tussenwaarden en contracturen. Datum zonder tijdzone voor kalenderfeiten, lokale Nederlandse kalender voor maand en jaar, UTC voor technische gebeurtenissen. Alle objecten krijgen een stabiel id, revisie, ouderversies, herkomst en eventueel verwijdergebeurtenis. Bewaar afgeleide uitkomsten met invoerrevisies, rekenversie en bronpakket. Geen wijziging in een apparaatinstelling mag een historische berekening veranderen.

| Object | Velden en invarianten |
|---|---|
| Dienstverband | Begindatum vanaf 2019-01-01 voor deze historie, optionele eindgrens, omschrijving en fiscale context. Eerdere dienstbetrekking krijgt een expliciete beginstand. Geen stil extrapoleren |
| Loonafspraak | Ingangsdatum, bruto maandloon voor de afgesproken uren, uren/week, reiskosten belast en onbelast, werknemerspensioen vóór of na heffing volgens bewijs, loonheffingskorting, fiscale profielversie, omschrijving. Geen twee actieve afspraken per ingangsdatum en dienstverband. Behoud de exacte kalenderdag.|
| Loonstrook | Tijdvak, betaaldatum, belastbaar loon, bruto componenten, werknemerspensioen, ingehouden loonheffing, overige inhoudingen, vergoedingen, werkelijk netto en verwijzingen naar ontvangsten. Een loonstrook kan meerdere transacties dekken en omgekeerd.|
| Ontvangst | Unieke betaling met datum, netto, bronreferentie en toewijzingen. Werkelijk inkomen telt elke ontvangst precies eenmaal. Splitsingen plus open restant moeten optellen tot de ontvangst. Geen toekomstige datum |
| Incidentele post | Vakantiegeld, dertiende maand, eindejaarsuitkering, bonus, winstuitkering, overwerk, ploegentoeslag, nabetaling of overige inkomsten. Ontvangstdatum, bruto, netto, gespecificeerde inhoudingen, toelichting, toewijzingen aan ontvangsten en desgewenst eerdere verdienperiode. Pas na ontvangst vastleggen |
| Begrotingskeuze | Uniek per maand, handmatig of verwijzing naar berekening of ontvangstset, gekozen bedrag, inclusief/exclusief incidenteel, bronrevisie, bevestigingsmoment. Bewaar voorgaande keuzes |
| Huishouden | Per geldigheidsinterval eigen bijdragebeleid, partner netto en bijdrage, verdelingsinstelling. Geen partnerloonstroken, pensioen of fiscale invoer |
| Analyse en scenario | Periodepaar, maatstaf, rekenbasis, invoerwijzigingen en bronversies. Tijdelijk in geheugen, alleen op verzoek apart bewaren. Nooit een betalings- of begrotingsrecord |

**Historische correctie.** Een afspraak geldt tot de eerstvolgende ingangsdatum exclusief. Bij wijziging in maart binnen januari–juni toont de app ‘Alleen maart’ of ‘Vanaf maart tot juli’. Alleen maart maakt een herstelgrens op 1 april met de oorspronkelijke waarden. De juli-afspraak blijft staan. Toon vooraf alle getroffen open maanden en reeds gebruikte bronnen. Corrigeer via nieuwe revisie. Bij een deelmaand geen aanname over werkdagen of proratering zonder loonstrook of officiële regel. Bij onderbreking expliciet onbekend of bevestigd geen dienstverband.

**Ontvangst invoeren.** Kies ‘Bij bestaande betaling’ of ‘Apart ontvangen’. Een strook van € 2.600 netto inclusief € 200 bonus geeft één ontvangst van € 2.600 en een specificatie van € 200. Een losse ontvangst van € 2.400 en een tweede van € 200 geven hetzelfde totaal. Verschillende bruto en netto componenten niet door elkaar optellen. Is het netto deel onbekend, toon ‘uitsplitsing ontbreekt’ en blokkeer een exclusief totaal. Dubbele referentie weigeren, gelijke datum en bedrag signaleren. Terugboeking als aparte gekoppelde correctie met teken. Geen opbouw, spreiding of automatische extra maand. Een nabetaling over december ontvangen in januari hoort in januari voor kasstromen.

## Eén rekenbasis voor lasten en loon

Houd drie kolommen gescheiden. Berekend volgt de afspraak en het belastingpakket. Ontvangen volgt betaaldatum. Simulatie heeft geen boekingsrecht. Een handmatig begrotingsbedrag blijft mogelijk zonder salarisadministratie.

1. Kies maand en ‘Gebruiken voor Vaste Lasten’. Toon huidig bedrag, berekend of ontvangen bedrag, componenten, incidentele keuze en verschil in bijdrage, verdeling en vrij bedrag. Standaard incidenteel uitsluiten bij structurele begroting. Geen simulatie als bron.
2. Bevestig het exacte bedrag en de maand. Hercontroleer bronrevisie en open status, vervang de ene actieve keuze atomair. Herhaalbevestiging verandert niets. Een gewijzigde bron krijgt ‘Opnieuw beoordelen’. Geen stille doorwerking. Geen tweede kopie in gedeelde inc.
3. Bij een afgesloten betrokken scope of onopgeloste sluiting de overname blokkeren. Nieuwe afsluitingen bevriezen ook inkomenskeuze, verdeelbeleid, bijdragen en rekenversie in een gekoppeld afzonderlijk bewijs. Een oude afsluiting zonder inkomen toont ‘inkomen onbekend’. Alleen na bewuste heropening een nieuwe afsluitversie maken. De originele blijft raadpleegbaar.

**Verdeling.** Volgens js/app.js sharedBij, effSplit, myPct en myContrib gaat de eigen instelling van de post voor. Anders eerst de verhouding van beide positieve bijdragen bij ingesteld gezamenlijk percentage (inkomen × percentage, anders ingevuld bedrag), dan de ingeschakelde verhouding van twee positieve inkomens, anders vast p1-percentage. Behoud hele procenten met Math.round voor het afgeleide p1-aandeel en complement voor p2. Een persoonlijk profielpercentage is historische terugval wanneer meta.contrib ontbreekt. Behoud verschil tussen ontbrekend, null en 0. In het nieuwe model expliciete partnerbijdrage met bron ‘ingevuld’ of ‘afgeleid’ en geldigheid. Geen wisseling van methode zonder preview. Een ontbrekend bedrag geeft uitleg bij de historische terugval. Geen nieuwe schatting zonder bevestiging.

**Rekenvoorbeeld.** Eigen netto 3.000, partner 2.000, ieder 40% inleg geeft 1.200 en 800 en een eigen standaarddeel van 60% voor p1. Eigen privélast 300, gezamenlijke rekening 1.500 en persoonlijk voorgeschoten gezamenlijke post 100 zonder afwijkende split. Begrotingslast bij inleg = 1.200 + 300 + 60 = 1.560. Vrij 1.440 en lastendruk 52%. Rekeningoverschot 500 apart tonen. Zonder inleg en met dezelfde verdeling is de last 300 + 900 + 60 = 1.260. Verrekening verandert de eerdere verdeelsleutel niet.

**Tijdsbasis.** De bestaande vaste maandlast gebruikt monthly voor actieve posten met frequentiedeler, zonder eenmalige posten. De bestaande maandlijst gebruikt displayedMonth, prijzen op datum, betalingsafwijkingen en gesloten rijen. Toon kasruimte na feitelijke uitgaven apart van begrotingsruimte. Een persoonlijke betaling is kasuitstroom voor de betaler, het aandeel is economische last. Overboeking naar de gezamenlijke rekening nooit nog eens naast volledige rekeninglasten aftrekken. Het nieuwe periodecontract hieronder vervangt datumafhankelijke aanroepen. Wat als leest dezelfde begrotingskeuze en berekent mods en add in een kopie. Toon verschil door loon en verschil door lasten afzonderlijk en vervolgens gecombineerd.

## Schermen en bediening

Open via Inkomen → Loonontwikkeling of de snelkoppeling Inzicht. Gebruik de vier domeinen uit README en een logische tabvolgorde. Terug brengt focus naar de oorspronkelijke knop. Geen loonbedragen op het vergrendelscherm. Onderstaande bedragen zijn fictief.

    iPhone · 390 × 844
    ‹ Inzicht       Loonontwikkeling
    [Overzicht ▾]   [mei 2024 ▾]
    Ontvangen                € 2.600
    waarvan bonus              € 200
    Berekend        gegevens ontbreken
    [Betaling toevoegen]
    [Gebruiken voor Vaste Lasten]
    Ontvangen per maand    [Tabel]
    jan ●━━━━● feb    apr ●━━━━● mei
    Maart ontbreekt        [Aanvullen]
    [bestaande onderste navigatie]

    iPad · 820 × 1180
    Loonontwikkeling    [Historie ▾] [2024 ▾]
    Afspraken             │ Wijziging per 1 maart
    01 jan   € 3.000      │ Bruto / uren / pensioen
    01 mrt   € 3.150  ›    │ Reiskosten / korting
    01 jul   € 3.300      │ [Alleen maart ▾]
    [+ Ontvangst]         │ [Bekijk gevolgen]
    Onder beide kolommen  │ Verschillen per maand

    Windows · 1440 × 900
    Zijbalk        │ Overzicht  Historie  Ontwikkeling  Koopkracht  Simulator
    Inzicht        │ [A jan–jun] [B jul–dec] [Bruto ▾] [Vergelijken]
      Loon         │ Huidig             Voorstel           Verschil
                   │ € 3.000            € 3.150             + € 150
                   │ Grafiek en tabel                     Invoer A/B
                   │ [Aannames] [Berekening]              [Herstellen]

| Onderdeel | Handeling en controle |
|---|---|
| Overzicht | Maand/jaar kiezen → bruto, netto berekend, ontvangen, inhoudingen, pensioen, incidenteel en vrij bekijken → via detail de bron en afwijking verklaren |
| Salarishistorie | Tijdlijn → afspraak toevoegen of corrigeren → bereik en gevolgen controleren → bewaren. Ontvangsten daaronder koppelen en verschillen verklaren |
| Loonontwikkeling | Kies perioden en reeks → euroverschil en procentuele groei, kosten en loon als index met gelijke start → tabel per maand met ontbrekende waarden |
| Koopkracht | Kies nominale reeks en CBS-versie → euro’s van 2019 en verschil → open CPI-bron en dekking. Ontbrekende index toont reden |
| Salarissimulator | Kies basis en variant → wijzig één of meer voorwaarden → bekijk bruto, netto, uurloon en vrij → herstel of bewaar scenario apart |

Op telefoon één kolom, invoer schermvullend met terug en bevestiging boven de veilige onderrand. Tablet staand lijst/detail, liggend met zijbalk. Windows tabtoets door filters, tabel en acties, Enter opent, Escape annuleert en herstelt focus. Bij vergroting terug naar één kolom. Gebruik bestaande tokens en zwart thema met afzonderlijk gecontroleerde contrasten (tekst 4,5:1, grafiek en focus 3:1), 44 px tikdoelen, invoer minimaal 16 px. Doorgetrokken lijnen met verschillende symbolen, directe labels en voldoende contrast. Onderbreek bij ontbrekende maand. Geen informatie uitsluitend met kleur of hover. Tabel met koppen, eenheid, bron en status via dezelfde selectie, schermlezer meldt filterresultaat. Test lange bedragen, 320 px en 200% zoom.

## Analyse en simulaties

- Sommeer stromen over dezelfde volledige perioden. Toon bij gaten alleen bekende som met dekking zoals 9/12. Vergelijk bij ongelijke duur de maandgemiddelden van expliciet geselecteerde volledige maanden. Afspraakniveau op peildatum apart van ontvangen jaarsom. Groei B − A en 100 × (B − A) / A uitsluitend bij positieve A voor het percentage.
- Bruto en netto per contractuur op maandbasis met uren/week × 52 / 12 als zichtbaar gemarkeerde normalisatie. Werkelijk per uur alleen met geregistreerde uren, dezelfde periode en expliciete keuze voor vergoedingen. Toon loonheffing gedeeld door positief fiscaal loon als effectieve inhoudingsdruk. Definitieve druk alleen met definitieve aanslag en passende grondslag. Vaste lasten delen door positief gekozen netto. Bij nul of onbekend geen ratio.
- Koopkracht in euro’s van 2019 = nominaal maandbedrag × gemiddelde CPI 2019 / maand-CPI uit dezelfde gekoppelde reeks. Jaarbedrag uit maandresultaten. Alleen vergelijkbare reeksen met gedocumenteerde basisovergang. Persoonlijke loonkoopkracht is geen CBS-huishoudkoopkracht. Laat wijziging in uren apart zien.
- Simulator start met bevroren basis. Verhoging in euro of procent, uren bij gelijk uurloon of gelijk maandbedrag, pensioen vast of volgens bewezen regeling, reisvergoeding en dagen afzonderlijk. Vergelijk twee pakketten op jaarbasis inclusief afzonderlijk gemarkeerde hypothetische extra’s. Toon verlof of andere niet gewaardeerde voorwaarden apart. Geen voorspelling als ontvangst boeken.
- Voor gewenst netto kies tijdvak, aannames en brutozoekband. Gebruik dezelfde voorwaartse berekening. Splits bij officiële grenzen, gebruik verkort zoeken alleen binnen aantoonbaar monotone intervallen en controleer kandidaat en aangrenzende centen. Bij plateaus laagste passende bruto tonen met bereik. Bij sprong toon beide buren, bij onbekende monotoniciteit geen gegarandeerd minimum. Voor koopkrachtbehoud eerst gewenst netto bepalen als basisnetto × doel-CPI / basis-CPI. Onbekende toekomstige CPI alleen als zichtbaar scenario. Toon benodigde verhoging ten opzichte van basisbruto. Zonder geldig pakket geen netto-uitkomst.

## Periodecontract voor begroting, kalender, kas en verrekening

Elke uitkomst krijgt als invoer eigenaar, geselecteerde periode met exclusieve eindgrens, peildatum, kalender- en rekenversie, gegevensrevisie, toestand per scope, scenario en keuze voor plan of realisatie. Alleen de schermstandaard mag vandaag gebruiken. Herhaling met dezelfde invoer moet op iedere systeemdatum hetzelfde resultaat geven. Gebruik voor historische reconstructie uitsluitend toen geldende feiten. Leg vast of het gaat om de destijds bekende stand of een expliciet gecorrigeerde reeks. Bevroren resultaten blijven apart.

| Huidig gedrag in js/app.js op de basis | Ontwerpeis |
|---|---|
| monthly, curAmount, isEnded (380–398) gebruiken de huidige datum | Kies prijs via amountAt voor het gekozen jaar en de maand. Neem de laatste geldende prijs. Zonder aantoonbare prijs ontbreekt het bedrag. Toets startYm en endedBy aan de gekozen maand, inclusief eindmaand bij stop. Periodiek gemiddelde deelt door 1, 3, 6 of 12. Eenmalig alleen in de betreffende maandlijst |
| amountFor en displayedMonth (397,512–523) | Vervaldag volgens frequentie, begrensd door maandlengte. p=true met a inclusief nul geeft het ingevoerde bedrag. Zonder a blijft het geplande bedrag op de lijst met label ‘afgevinkt, bedrag volgens planning’. Geen bewezen kasbedrag afleiden uit een vinkje. Eén gesloten top gebruikt alleen diens rows, null heropent. Bij meerdere toppen geen compleet totaal |
| effSplit, myPct en myContrib (437–463) | Selecteer per maand de toen geldende invoer en methode. Expliciete split geldt voor p1, p2 krijgt het complement, privé altijd 100%. Bij bekende vaste historische inleg geen actuele loonwijziging doorrekenen. Geen terugvulling met de huidige partnerbijdrage |
| setPaid (471–480) | Bij gezamenlijke persoonlijke betaling legt de app by, sh en amt vast. amt kan op de planning berusten. Bewaar dus ook bewijssoort, originele a, status en bron. Uitvinken wist die velden in het huidige model. Bewaar bij nieuwe correcties de oude gebeurtenis |
| settleState (482–497) leest ook betalingen van verdwenen posten | Positief saldo betekent dat p2 aan p1 moet betalen. Bij p1 als betaler tel amt × (100 − sh)/100 bij, bij p2 trek amt × sh/100 af. Verrekening vanaf p2 trekt af, vanaf p1 telt op. Behoud oorspronkelijke afronding op het eindsaldo. Markeer historische terugval op 50% of nul als onzeker. Geen kasbewijs of tweede last van maken |
| payPeriod en untilPay (603–625) | Bereken geplande loondagen met toen geldend profiel en feestdagenkalender rond de peildatum. Interval vanaf vorige geplande datum tot de volgende exclusief. Alleen eigen rekening en door eigenaar voorgeschoten gezamenlijke posten. Een betaling op de grens hoort bij het volgende interval. Zonder loondag geen voorspelling |
| scenCalc (3166–3179) gebruikt actuele bedragen en sluit toekomstige start niet expliciet uit | Filter bij elke scenariomaand op ingangsdatum, einde en frequentie vóór toepassing van wijzigingen. Verdeel alleen geldige periodieke bedragen. Nieuwe posten hebben een expliciet bereik. Maak het verschil met oude scenario-uitkomsten zichtbaar in de migratiepreview |

**Bewijsniveaus.** Een geplande uitgave, een betaalstatus, een overeengekomen aandeel en een werkelijke bankmutatie zijn vier afzonderlijke feiten. Bereken werkelijk kasoverschot uitsluitend uit gedateerde ontvangsten en bewezen uitgaande en inkomende rekeningmutaties met teken, inclusief werkelijk verrichte inleg en verrekening. Een gezamenlijke rekeningbetaling is geen tweede persoonlijke uitstroom. De economische verdeling gebruikt het aandeel, onafhankelijk van de betaler. Bij onbekende bedragen of ontbrekende transactiedatum alleen bekende deelsom en dekking. Voor de oude maandlijst blijft de vorige weergaveregel controleerbaar.

Bij verplaatsing tussen scopes behoudt de oorspronkelijke betaling de historische betaler, verdeelsleutel en saldo-impact, ook als het doel slechts p en u bevat. Verwijderen verandert eerder verrekende bedragen en afgesloten rijen niet. Zonder betrouwbare datum van een verrekening is het totale oude saldo mogelijk wel aantoonbaar maar een historische periodeverdeling niet. Houd oude en nieuwe saldoreconstructie naast elkaar. Een verschil vereist een besluit vóór activatie.

**Nul en onbekend.** De bestaande opslag income:a||null (1225) kan nul en leeg niet onderscheiden. Bewaar oorspronkelijke null als onbekend met reden en vraag bevestiging per geldigheidsinterval. Een nieuw expliciet nulinkomen telt als bekend, met eventueel negatieve vrije ruimte. Geen deling door nul. Een ontbrekende historische keuze blijft onbekend. Een herziening van de open scope mag de gesloten scope niet opnieuw waarderen. Blokkeer huishoudbrede overname als één betrokken scope gesloten is.

### Ontvangsten en specificaties

Werkelijk ontvangen in een periode = som van de nettobedragen met positief of negatief teken van unieke, geboekte ontvangsten met ontvangstdatum in die periode. Gebruik een stabiele transactie-id met rekeningcontext of een bij handmatige invoer toegekend id. Gelijke datum en bedrag zijn slechts een controlesignaal. Een specificatie of loonstrook levert nooit zelfstandig kasinkomen.

Een toewijzingsregel verbindt één ontvangst met één component van één strook of een losse post en bevat een bedrag, valuta, id en revisie. Eén strook van 2.000 kan zijn voldaan met 1.200 en 800 in verschillende maanden. Eén ontvangst van 2.300 kan twee stroken van 2.000 en 300 afdekken. Geen extra ouderbedrag naast de onderverdeling. Voorkom dubbele toewijzings-id’s en overschrijding van ontvangst of openstaand componentbedrag. Het nog niet verdeelde deel blijft expliciet open. Alleen bij volledige aansluiting mag een exclusieve selectie worden overgenomen. Het volledige kasbedrag blijft bij onvolledige specificatie wel zichtbaar.

Een echte terugboeking is een aparte negatieve ontvangst op de werkelijke datum met verwijzing naar het origineel. Beperk gekoppelde terugboekingen tot het nog niet teruggeboekte bedrag. Een administratieve fout leidt tot een vervangende versie van dezelfde gebeurtenis zonder fictieve tweede kasmutatie. Alleen één geldige versie telt per gekozen revisie. Een afgesloten keuze krijgt hoogstens een correctievoorstel.

**Deelmaand.** Snijd een maand op alle ingangs- en einddagen van dienstverband, afspraken en fiscale wijzigingen. Bij ingang op 16 maart loopt het eerste segment tot 16 maart exclusief. Toon per segment uren, grondslag en de bron van de verdeling. Bewaar bestaande tussentijdse grenzen, ook bij ‘Alleen maart’. Splits een historisch interval uitsluitend binnen het gekozen bereik. Een al aanwezige latere afspraak behoudt voorrang vanaf haar exacte dag. Zonder bewezen loonverdeling geen fictieve dagbreuk of tweemaal een maandkorting. Bereken de heffing per toepasselijk fiscaal tijdvak. Werkelijk ontvangen bedragen blijven beschikbaar.

## Simulator en bediening bij uitzonderingen

Zoek over de expliciete toegestane bruto-eurocenten. Toon contract, jaarpakket, band, stap en aannames bij de uitkomst. Maak de keuze vóór berekening zichtbaar.

- **Exact** geeft alleen bruto’s met precies het gewenste afgeronde netto. Toon alle gevonden intervallen inclusief plateaus. Bij een overgeslagen cent geen exacte oplossing.
- **Minimaal** geeft de kleinste bruto binnen het volledige bereik die ten minste het doel haalt. Toon overschot. Bij meerdere gescheiden oplossingen toon ook de andere bereiken.
- **Dichtstbij** minimaliseert de absolute nettoafwijking. Bij gelijke afstand beide alternatieven tonen, laagste bruto eerst, steeds met richting en verschil.

Test beide zijden van sprongen. Beoordeel elk bewezen monotoon segment afzonderlijk. Doorzoek niet-monotone restgebieden volledig op centniveau binnen een verantwoord begrensde band of geef ‘volledigheid niet vastgesteld’. Geen gegarandeerd optimum bij onvolledige dekking. Herbereken elke voorgestelde grens en aangrenzende cent voorwaarts buiten de zoekroutine met dezelfde vastgelegde invoer. Toets referentiegevallen apart aan een tweede, onafhankelijk bepaalde tabeluitkomst. Een afwijking blokkeert de uitkomst.

**Zwart** is een voorgestelde nieuwe modus naast automatisch, licht en donker. Pas na afzonderlijke kwalificatie van de gedeelde Core-tokens en bediening invoeren. Geen veronderstelde beschikbaarheid of lokale schilfork. Controleer focus, fouten, grafieksymbolen en contrast ook op een zwart vlak. Behoud toegang tot Maand, Lasten, Inzicht en Instellingen volgens de nieuwe routekaart. Migratie en herstel starten vanuit de kluiskeuze of Instellingen.

| Stroom | Invoer → controle → uitkomst |
|---|---|
| Correctie | Kies afspraak en datumbereik → bekijk oorspronkelijke en vervangende segmenten en gesloten maanden → bevestig alleen toegestane wijzigingen of annuleer |
| Ontvangst verdelen | Kies bankbedrag → selecteer stroken en componenten → toon toegewezen en restant → sla open verdeling op of rond sluitend af |
| Blokkade | Toon getroffen maand en oorzaak → open conflictdetail of broncontrole → herlees revisie vóór opnieuw bevestigen. Annuleren bewaart feiten |
| Migratieverschil | Filter op scope en categorie → vergelijk oude regel, doelregel en saldoverschil → kies herkomst met motivering of laat open. Activering blijft uit bij open posten |
| Herstel | Kies archiefpaar → controle in lege ruimte → toon identiteiten en verschillen → na heropening en bewijs apart activeren. Bij fout terug naar bestandskeuze zonder overschrijven |
| Bron ontbreekt | Toon jaar, ontbrekende editie en gevolg → open lokale bronstatus → toon alleen feiten en behoud invoer. Geen stil gebruik van aangrenzend jaar |

Telefoon toont de stappen na elkaar met behoud van selectie. Tablet toont selectie en detail naast elkaar. Windows toont ook een vaste vergelijking en toetsenbordbereikbare acties. Na annuleren focus terug naar de gekozen regel. Bij gewijzigde bron geen oude bevestiging hergebruiken.

## Financiële ontwerpproeven

| ID | Invoer | Verwacht |
|---|---|---|
| L01 | Eén betaling inclusief bonus | Geen dubbeltelling |
| L02 | Twee loonstroken in één betaling | Exacte toewijzing |
| L03 | Eén loonstrook in drie betalingen | Restant zichtbaar |
| L04 | Terugboeking een maand later | Oorspronkelijke ontvangst behouden |
| L05 | Wijziging op 15 maart en correctie alleen maart | April herstelt juiste afspraak |
| L06 | Historische wijziging naast afgesloten maand | Geen stille wijziging |
| L07 | Expliciet nulinkomen | Onderscheid met onbekend |
| L08 | Partnerbijdrage nul met bekend inkomen | Geen ongewenste fallback |
| L09 | Prijswijziging na betaling | Historische zekerheid correct getoond |
| L10 | Toekomstige last in Wat als | Zelfde ingangslogica als begroting |
| L11 | p2 met individuele verdeling en verrekening | Juiste richting en aandeel |
| L12 | Nabetaling over december ontvangen in januari | Kas- en fiscale perioden afzonderlijk |
| L13 | Werkelijke loondag verschilt van planning | Geen dubbele salarisperiode |
| L14 | Onbekend netto aandeel bonus | Geen verzonnen structureel netto |
| L15 | Twee transacties met dezelfde datum en bedrag | Waarschuwing met behoud van echte dubbelen |

### Beslismatrix per maand en financiële scope

Pas de tabel symmetrisch toe op privé en samen. Een wijziging raakt ook de andere scope zodra een gedeelde inkomenskeuze, verdeling of saldo verandert. Lees per scope de eigen afsluitrevisie. Een onafhankelijke open scope blijft bewerkbaar.

| Toestand | Historische weergave | Wijziging en gezamenlijke overname |
|---|---|---|
| Open | Bereken op gekozen revisie | Preview en bevestiging voor alle geraakte open scopes |
| Gesloten | Alleen bevroren rijen en toenmalig bewijs | Geen overname in deze scope. Bij gemengde stand alleen een onafhankelijk deel wijzigen |
| Heropend | Nieuwe tak met verwijzing naar oude afsluiting | Expliciet bereik en nieuwe bevestiging. Sluit opnieuw met behoud van beide versies |
| Conflict | Toon alle toppen, geen sluitend gecombineerd totaal | Blokkeer alle afhankelijke keuzes tot expliciete oplossing met alle ouders |

Controleer alle zestien combinaties. Gezamenlijk schrijven vereist voor beide scopes open of bewust heropend, dezelfde invoerrevisies als de preview en één ondeelbare keuze. Toon bij één gesloten scope een gemarkeerd samengesteld leestotaal alleen als beide delen bewezen zijn. Ontbrekend historisch inkomen blijft onbekend.

### Rekenvoorbeelden en grenzen uit de audit

- **L01–L04, L14–L15.** €2.600 inclusief €200 netto bonus en twee losse ontvangsten van €2.400 en €200 geven beide €2.600. Zonder bekende netto-uitsplitsing is structureel netto onbekend. Markeer gelijke datum en bedrag voor review. Houd beide identiteiten vast, tel een onzekere dubbeling niet als bevestigd totaal en tel twee bewezen transacties wel. Bij €2.000 op één strook en €800, €700 en €500 ontvangen is het restant achtereenvolgens €1.200, €500 en €0.
- **L05.** Bij €3.000 per 1 januari, €3.100 per 15 maart en €3.300 per 1 juli snijdt ‘alleen maart’ de oorspronkelijke grenzen op 1 maart, 15 maart en 1 april. Toon beide maartsegmenten afzonderlijk en laat de gebruiker het te corrigeren bereik bevestigen. Op 1 april geldt weer €3.100 tot 1 juli exclusief. Geen impliciete dagverdeling.
- **L07–L08.** Bewaar voor nieuwe partnerinleg bedrag, expliciet percentage of onbekend als afzonderlijke keuze. Een bevestigd bedrag van €0 blijft €0, ook bij bekend partnerinkomen. Bereken hiervoor geen vervangend bedrag uit inkomen of schatting. De verdeelsleutel voor economische lasten blijft een aparte keuze. Een vaste eigen inleg van 0% geeft €0 via de rekening, een ontbrekend percentage bij €1.000 en 60% geeft €600. Behoud historisch appgedrag apart bij conversie.
- **L09–L11.** Een prijswijziging bewijst geen betaald bedrag. Een toekomstige €120 telt pas vanaf de startmaand. Bij p1 €2.000 en p2 €3.000 met 40% inleg is het aandeel van eigenaar p2 in €1.000 gelijk aan €600. Bij p1 die €100 voorschiet met individuele p1-split 25% heeft p2 €75 schuld en p1 €75 te vorderen. Na verrekening door p2 van €75 is het saldo nul.
- **L12–L13.** Koppel de ontvangst aan de bedoelde geplande cyclus met een stabiele verwijzing. ‘Tot je loon’ toont de volgende plandatum en afzonderlijk de laatst bewezen ontvangst. Vervang de bijbehorende prognose alleen voor het toegewezen deel. Houd het restant open. Een verschoven of gedeelde betaling opent geen tweede plancyclus. Kas telt iedere deelbetaling op haar bankdatum. Bij ontbrekende koppeling geen automatische jaarlijkse of maandelijkse verschuiving.
- **VL9.** Bij gelijk uurloon wordt €3.000 voor 40 uur bij 32 uur €2.400, bij gelijk maandloon blijft het €3.000. Gebruik voor contractueel bruto-uurloon maandloon × 12 / (52 × positieve weekuren) uitsluitend bij gekozen 52-wekenbasis. Toon die basis en rond alleen de weergave af. Zonder geldige uren of bij ongedocumenteerde deelmaand geen afgeleid uurloon.


## Aanvullende varianten buiten de auditnummering

| ID | Situatie | Verwacht resultaat |
|---|---|---|
| EXTRA-L01 | Zelfde peilmaand bij twee systeemjaren en prijswijziging | Dezelfde historische prijs en totalen |
| EXTRA-L02 | p2, expliciet p1 35%, gezamenlijke 100 | Eigen aandeel 65 ongeacht standaard |
| EXTRA-L03 | p1 betaalt 90 bij sh 60 en plan 100, p2 verrekent 10 | Saldo +26, p2-aandeel 36, geen tweede last |
| EXTRA-L04 | Afgevinkt zonder a tegenover a=0 | Plan als terugval tegenover expliciet nul, geen verzonnen bankdatum |
| EXTRA-L05 | Verwijderd of verplaatst met statuskopie | Eén historische betaling, ongewijzigd saldo |
| EXTRA-L06 | Oud null, bevestigd nul en ontbrekende partnerinleg | Onbekend, bekend nul, onvolledig afzonderlijk, geen nuldeling |
| EXTRA-L07 | Privé gesloten, samen open, gewijzigde inkomens | Gesloten rijen gelijk, huishoudbrede overname geblokkeerd |
| EXTRA-L08 | Nieuwe verdeling vanaf juli en toekomstige scenariolast | Juni ongewijzigd, nieuwe last pas vanaf ingang |
| EXTRA-L09 | Geplande loondag 25, ontvangst 27, uitgave op grens | Planning behoudt eigen interval, kas op 27 |
| EXTRA-L10 | 2.600 inclusief 200 bonus met strook | 2.600 ontvangen, exclusief 2.400 |
| EXTRA-L11 | Eén strook, 1.200 in mei en 800 in juni | Per ontvangstdatum, samen 2.000 |
| EXTRA-L12 | Twee stroken bij één ontvangst van 2.300, dubbel id | Eenmaal 2.300, dubbele koppeling geweigerd |
| EXTRA-L13 | 300 ontvangen, volgende maand 50 terug, omschrijving gecorrigeerd | +300 en −50, correctie zonder extra kaspost |
| EXTRA-L14 | Wijzigingen op 16 en 24 maart, correctie tot 24 maart | Beide grenzen blijven, zonder verdelingsbewijs geen berekend maandnetto |
| EXTRA-L15 | Netto met plateau, sprong en daling in tweede interval | Drie zoekdoelen afzonderlijk voorwaarts gecontroleerd, geen echte registratie gewijzigd |

## Model 1A en financieel contract

De overdracht regel 16 meldt dat de brontekst ontbreekt. Zoekcontrole van aangeleverde projectstukken, lokale Git-historie van Markdown, kandidaat en issueverwijzingen leverde geen originele 1A of onafhankelijke nummering voor 11C op. De huidige app toont in js/app.js 437–463 en 1016–1052 bijdragen en een begroot rekeningverschil. Regels 481–494 berekenen onderlinge verrekening. Geen van deze bedragen is bewijs voor een werkelijk banksaldo. Het oorspronkelijke type per rekening kan hieruit niet worden vastgesteld. TMP01–05 zijn samengevat, 06–09 gereconstrueerd. Houd 10C en 11C als werkverwijzingen. Bij terugvinden van 1A eerst herkomst, datum, tekst en afwijkingen vergelijken. Geert heeft de hieronder beschreven hybride route bevestigd als uitgangspunt. De historische tekst blijft onbekend.

**Bevestigde basis voor 1A.** Betaal- en spaarrekeningen privé en samen ondersteunen beide methoden per rekening. Handmatig is toegestaan bij onvolledige mutaties, afgeleid alleen met bevestigd openingsanker en complete boekingsreeks. Hybride toont beide naast elkaar. Een hypotheekdeel is een schuld, een belegging een waardering. Externe partnerrekeningen en onbekend partnervermogen blijven buiten de administratie. Een eventueel kasboek of kredietrekening vereist een afzonderlijke typekeuze. Bewaar rekening-id, scope, eigendomsreeks, methode per interval, valuta EUR, anker met exact afsluitmoment, waarneming, transacties met teken en bron-id en afstemmingsbesluit. Een moduswissel start een nieuwe versie na preview.

Afgeleid saldo op t = bevestigd anker + som van geboekte mutaties na de ankergrens tot en met t. Gebruik volgnummer bij gelijke tijd. Verschil = handmatig waargenomen min afgeleid op dezelfde grens. Toon bij onvolledigheid laatste peildatum, dekking en onzekerheid. Geen automatische sluitpost. Onderzoek ontbrekende of dubbele mutaties. Sta na bevestiging een nieuw anker met reden toe zonder inkomen te boeken. Laat de eerdere afwijking zichtbaar. Blokkeer definitieve aansluiting en afhankelijke prognoses bij onopgeloste verschillen. Afgesloten perioden alleen via expliciete heropening, behoud beide versies en conflicttoppen.

**Eén bron per geldbeweging.** Een boeking heeft een stabiele identiteit met één of meer rekeningregels. SalaryRecord verwijst via toewijzingen naar unieke ontvangsten, SalaryCalculation blijft apart. Bewaar loonperiode, betaaldatum werkgever, bankdatum, fiscale verwerking en correctieperiode. Bewaar regulier voorstel, gekozen grondslag, bewijs en reden van vervanging. Een ontbrekende uitsplitsing geeft geen bewezen regulier bedrag. Een handmatige begrotingskeuze blijft gelabeld. Geen herwaardering na regelupdate. Bijdrageafspraak per persoon zonder overlap, maandgrondslag éénmaal toepassen, deelbetalingen koppelen met doelmaand en echte bankdatum. Voor wijzigingen binnen een maand expliciete verdeling, anders blokkeren. Behoud historisch effSplit en p2-complement. Een toekomstig percentage per persoon wijzigt geen historische verdeelsleutel.

**K1–K7 zijn nieuwe synthetische acceptatievoorbeelden, niet uitgevoerd.**

- K1. REG-13-01 en U04. Standaard €3.500 regulier min €1.400 verwacht (40%) geeft €2.100 structurele privéruimte vóór lasten. Alleen bij expliciete begrotingskeuze voor de ontvangstmaand telt de extra €500 mee en wordt de ruimte €2.600. De bijdragegrondslag blijft €3.500. Werkelijk ontvangen €4.000 min €900 betaald geeft een kasmutatie van +€3.100 en €500 nog open. Bij volledige betaling in dezelfde bankmaand is de kasmutatie +€2.600 en de bijdrage voldaan. De maand blijft open tot apart afsluitbesluit.
- K2. Anker €1.000, ontvangst €300 en uitgave €80 geven €1.220. Waarneming €1.200 geeft −€20 verschil, geen extra kasmutatie. Dubbele import blijft €1.220. Een aantoonbaar vergeten betaling van €20 sluit aan. Onbekend en expliciet nul blijven apart.
- K3. Gezamenlijk saldo €1.000 met 40% eigendom telt €400 in eigen vermogen en €1.000 in gezamenlijke weergave. Geen tweede Asset voor dezelfde rekening. Bij ontbrekend aandeel alleen bekende deelsom. Eigendom, draagplicht en administratieve indeling hebben aparte tijdlijnen.
- K4. Rente €750 en aflossing €500 geven bank −€1.250, schuld −€500 en nettovermogen −€750 bij gelijkblijvende waarde. Woning €450.000 × 50% minus schuld €280.000 × 40% geeft €113.000. Toon overwaarde uitsluitend als afleiding. Bewaar per leningdeel renteversies, aflossingsvorm en echte reststand. Waarden werkelijk, berekend of geschat met peildatum, bron en methode. Geen verplichte Cryptotracker.
- K5. Jaarpremie €1.200 in januari geeft €100 norm per maand en januari €1.200 kas. Vierwekelijks €120 × 13 / 12 geeft €130 norm. Genereer echte data met stap 28 dagen vanaf het anker, ook bij een veertiende datum in een kalenderjaar. Eenmalige posten niet structureel middelen. Boek eurocenten, reken percentages exact, rond niet-fiscaal op het eind naar dichtstbijzijnde cent, halve cent van nul af. Verdeel centrest deterministisch over grootste fracties, dan stabiel id. Fiscale bronregels hebben voorrang.
- K6. Reële groei 1,10 / 1,05 − 1 ≈ 4,76%. Bereken per maand met gemiddelde CPI van volledig gekozen basisjaar (standaard 2019) gedeeld door maandindex op bewezen gekoppelde reeks. Bevries revisie en tel maanden op. Spaarquote eigen perspectief = 100 × (ontvangen eigen netto inclusief unieke extra’s min eigen economische consumptie inclusief rente) / ontvangen eigen netto. Gebruik werkelijke periodebedragen en aandelen, geen normlasten, interne transfers, aflossing, vermogenswinsten of doelallocaties. €4.000 en €3.000 geeft 25%. Toon verlies als negatief. Bij onvolledigheid of niet-positieve noemer geen quote. Toon kasruimte apart.
- K7. €1.000 beschikbaar, doelen €600 en €300. Weiger extra €200. Bij daling naar €750 toon €150 tekort met prioriteitsvoorstel zonder stil herverdelen. Prognose start bij afgestemd saldo en telt toekomstige vervalregels, verwachte ontvangsten en leningdelen één keer. Vervang plan alleen voor gerealiseerd deel. Toon horizon, aannames, bronrevisie, minimumsaldo en eerste tekortdatum. Verander scenario’s zonder feiten te wijzigen.

### Gegevens en revisies voor VL6, VL10, VL11 en VL12

Onderstaande namen zijn werkvoorstellen. Sluit voor identificatie, revisies, conflicten en verwijderhistorie aan op de goedgekeurde Core-contracten.

- Rekeningen en lasten bewaren indeling, periode, frequentie, werkelijke betaaldatum en historische wijzigingen. Onderscheid privé, gezamenlijk en eigen aandeel. Volledig partnervermogen is onbekend.
- SalaryRecord bewaart betaaldatum, componenten, werkelijk totaal netto en regulier netto. SalaryCalculation koppelt regelversie, rekenversie, invoer, status en resultaat. Bewaar voorstel, gekozen grondslag en herkomst. Een update wijzigt geen eerder bevestigde maand.
- PartnerIncomeRecord, ContributionAgreement en ContributionPayment scheiden maandinkomen, percentages per persoon met geldigheid en echte betaling met datum en doelmaand. Vermijd overlappende afspraken. Meerdere betalingen mogen dezelfde grondslag niet dupliceren.
- Asset en AssetValuation bewaren bezit, herkomst, peildatum en waarde. Liability en LiabilityBalance bewaren leningdelen, resterende hoofdsom, rentehistorie en aflossingsvorm. Leg eigendoms- en schuldaandeel afzonderlijk vast per periode. Tel rekeningen slechts eenmaal.
- SavingsGoal en SavingsAllocation koppelen doelbedrag, datum, prioriteit en inleg aan bestaande saldi. Blokkeer dubbele toewijzing en toon tekorten na saldodaling.
- FiscalRuleSet, FiscalSource en InflationIndex bewaren jaar, geldigheid, versie, vindplaats, controles, vrijgavestatus, CPI-reeks en referentiebasis. Scheid openbare bronnen van persoonlijke invoer en opgeslagen scenario’s.

Voor iedere relatie geldt de sleutel van de persoonlijke administratie plus stabiel object-id, revisie, ouder(s), geldigheidsinterval [begin, einde) en verwijderhistorie. Geen verwijzing naar een andere kluis. Valideer dat sommen van toewijzingen nooit het beschikbare bedrag overschrijden. Bewaar koppelingen ook bij correcties. Bij gelijktijdige toewijzingen met samen een overschrijding beide versies in review houden. Bereken historische waarden op de laatste bewezen meting uiterlijk op de peildatum met zichtbare ouderdom. Geen extrapolatie zonder scenario. Aandelen per periode liggen tussen 0 en 100 procent. Tel bij activa en leningen uitsluitend het eigen bewezen aandeel voor het eigen perspectief.

Vaste en variabele uitgaven delen de boekingsidentiteit, categorie, rekening en bronregel. Variabele uitgaven worden alleen na expliciete begrotingskeuze structureel. Verwerk bij een teruggedraaide interne transfer beide tegenregels gekoppeld aan het origineel. Laat bij onvolledige koppeling geen definitief geconsolideerd totaal zien. In prognoses zijn reserveringen beperkingen op vrije liquiditeit. Een echte overboeking naar een eigen spaarrekening verandert de samengetelde kas niet. Houd bevestigde, berekende en geschatte waarden zichtbaar gescheiden.

## Rekeningcontract versie 1 · gemeenschappelijk voor alle domeinen

De aanvullende keuzes A–E van Geert werken de hybride basis 1A uit. Deze versie specificeert het ontwerp. Het contractnummer wijzigt geen opslagschema. K1 bepaalt de betekenis van de oorspronkelijke overdrachtsregel 74. Bij onbekende reguliere uitsplitsing blijft alleen de werkelijk geboekte kas zeker. Toon in de maandpreview per persoon grondslag, bewijs of aanname, geldigheidsversie, percentage, gekozen extra, verwacht, toegewezen, open en tegoed. Bewaar expliciete nul. Vraag opnieuw bevestiging bij gewijzigde invoer.

### Identiteit, ankers en aansluiting · R02/R04

Bewaar per EUR-boeking een stabiele groep-id met administratie, actieve revisie, ouders, bewijs, banktijd, lokale bankdag, volgnummer, regels in gehele centen met teken en bronverwijzingen. Unieke bronregel per rekening, bron en transactie-id. Registreer importbatch, regel en herkomstketen ook bij herimport. Een gewijzigde inhoud bij dezelfde sleutel is een revisieconflict. Identieke herhaling is idempotent. Verbind handmatige invoer en import uit een andere bron pas na bewezen matching of expliciete keuze. Bewaar ook werkelijk verschillende gelijke betalingen en alle bronverwijzingen. Bij twijfel geen sluitend saldo of automatische deduplicatie.

Een bevestigd anker omvat alle boekingen tot en met de grens (banktijd, volgnummer). Binnen dezelfde rekening geen concurrerende actieve ankers op dezelfde grens. Ontbrekende volgorde of strijdige stand vraagt review. Herankeren vereist verschillenoverzicht, verklaring, oude en nieuwe grens en bevestiging op dezelfde revisie. Herbereken bij late mutatie het getroffen historische segment tot het volgende bevestigde anker, toon het gewijzigde verschil en bewaar de oude discrepantie. Tel die mutatie nooit opnieuw in het saldo na dat anker.

### Perspectieven en verdeling · R03/R05

Gebruik per rapport één vastgelegde kring van rekeningen, persoon, peildatum en bronrevisies. De privé- en samenweergaven tonen elk hun eigen volledige bankregels. Consolidatie over beide toont elke rekening eenmaal. Een gekoppelde EUR-transfer heeft één bron- en één doelregel met tegengestelde hoofdsom, werkelijke bankdata en een afzonderlijke kostenregel. Bij verschillende dagen gaat de bewezen afboeking via één tussenpost tot aansluiting. Toon onderweg geboekt geld apart van beschikbaar banksaldo, met alleen bewezen rechthebbende. Bij ontbrekende ontvangst geen fictieve bijschrijving. Bij ontbrekend verband, afwijkend bedrag of onduidelijke eigendom blokkeert het betrokken totaal.

Elimineer de gekoppelde hoofdsom binnen de volledige kring. Bereken voor eigen vermogen elke rekeningregel met het eigendom op haar bankmoment. Verantwoord verschuiving in economisch aandeel afzonderlijk. Neem een vordering of schuld uitsluitend op bij eigen bewijs en koppel afwikkeling aan de oorspronkelijke claim. Een partnerbetaling van buiten is externe kas, geen eigen loon. Een bewezen vergoeding van voorgeschoten kosten verlaagt de nog niet verrekende eigen consumptie alleen voor zover die kosten daarin zaten. Is het aandeel al uitgesplitst, vereffen dan uitsluitend de vordering. Een onbekende verdeling blokkeert de definitieve quote.

Een betaalregel kan meerdere toewijzingen bevatten met persoon, afspraakversie, plan-id, doelmaand, eigen id en getekend bedrag. Gebruik voor de bijdrage positief voor voldaan en negatief voor teruggegeven, tegenover het teken op de betalende rekening. Na omzetting naar die richting is de bankregel exact de som van toewijzingen en onverdeeld restant. Alle delen volgen de richting van de mutatie en de som van absolute delen mag haar omvang niet overschrijden. Per doel maximaal het open bedrag toewijzen. Houd overschot als afzonderlijk krediet, nooit vanzelf naar de volgende maand. Vooruitbetaling vereist expliciet doel en bekende afspraak. Bevries grondslag, percentage en afronding per doelmaand. Een negatieve terugbetaling verwijst naar de originele verdeling en vermindert krediet of heropent het betreffende bedrag tot maximaal het nog niet teruggedraaide deel. Corrigeer beide zijden samen. Bankdatum blijft staan, ook bij later bijgewerkte doelstatus.

### Kalender, prognose en afsluiting · R06/R07/R17

Vierwekelijks betekent ankerdag plus 28 kalenderdagen per stap, prijs geldig op iedere vervaldag en een eenmalige uitzondering uitsluitend op die datum. De norm blijft prijs × 13 / 12 per versie. Bewaar rekenversie en rondeenheid per boekingsgroep. Verdeel absolute gehele centen naar beneden en wijs resterende centen toe op aflopende breuk, bij gelijkstand oplopend stabiel regel-id. Herstel daarna het teken. Draai bij reversals de oorspronkelijke centen terug. Historische eindafronding blijft reproduceerbaar en fiscale regels prevaleren.

Begin elke prognose met de afgestemde standen per peildatum. Identificeer een termijn uniek met plan-id en oorspronkelijke vervaldag, vervang alleen toegewezen delen door feiten. Bereken in bankvolgorde de lopende stand, het minimum inclusief opening en de eerste negatieve datum. Ontbreekt de volgorde binnen een dag, toon uitgaven eerst als conservatief scenario. Toon bij gaten alleen bekende delen. Projecteer per termijn bank, resterende hoofdsom na aflossing, rente en waardeverandering apart met versie, datum, amortisatievorm en eigendoms- of schuldaandeel. De kasbetaler bepaalt geen schuldaandeel. Waardeverloop buiten bewezen peildata is uitsluitend scenario. Geen aftrek of belasting simuleren uit vermogen. Bij X14 geeft volledige bewezen verlaging van eerder geheel meegerekende consumptie €2.300 en −15%, anders blijft het reeds juiste aandeel staan.

Bepaal vóór elke wijziging en samenvoeging de volledige verzameling afhankelijke perioden en scopes via rekening, ankersegment, transfer, afspraak, toewijzing, doel, aandeel, lening en gebruikte berekening. Sluit afhankelijkheden transitief inclusief latere beginsaldi en alle overlappende geldigheidsintervallen. Bewaar per afgesloten peildatum een onveranderlijke momentopname of herstelbare versieverbinding van alle feiten, ankers, bijdragen, rechten, waarderingen, dekking, invoer en rekenversies. Toon voor en na per geraakt saldo, quote en vermogen. Pas de zestien scopecombinaties ook over perioden toe. Bij conflict of ontbrekende basis blokkeren. Alleen expliciet heropende geraakte sluitingen mogen samen een opvolgversie krijgen. Bewaar destijds bekende én gecorrigeerde reeks. Een latere bankbetaling blijft als nieuw feit mogelijk zonder de oude sluiting te wijzigen.

### X01–X15 · synthetische ontwerpgevallen uit VL13-AUD-20261230-CC2B67D-645B §5

| ID | Invoer | Verwachte uitkomst |
|---|---|---|
| X01 | Op 1 januari 1.000 start, +300 unieke import; zelfde betaling via andere bron met ander referentienummer. Nog een echte betaling zelfde datum/bedrag. | Onzekere overlap review, behoud beide herkomsten; geen automatische 1.600 of onterechte dedup van echte derde betaling. R04. |
| X02 | Nieuw anker 1.200 na geconstateerd −20 verschil; later gevonden oude −20 vóór anker; daarna +100. | Huidig saldo 1.300, niet 1.280. Oude afwijking en nieuwe correctie aantoonbaar. Overschrijding banktijd/volgnummer grens precies eenmaal. R04/17. |
| X03 | €1.000 overboeken van 100% privé naar 40%-eigen gezamenlijke rekening. | 100%-rekeningconsolidatie 0; eigen gewogen saldo −600 zonder aparte bewezen vordering. Niet automatisch als loon/kosten registreren. Aandelen apart van kostenverdeling. R03. |
| X04 | €500 privé afgeboekt 31 jan, gezamenlijke ontvangst 1 feb, €2 fee. Ontvangst ontbreekt tijdelijk. | 31 jan echte uitgave privé 502; transit 500 zichtbaar, fee externe uitgave 2. Geen dubbele maandlast, geen onbewezen ontvangst. Terugboeking gekoppeld aan origineel; target maand apart. R03/05. |
| X05 | 40% van 3.500 jan verwacht 1.400; 900 jan, 600 feb met toewijzing 500 jan en 100 feb. Jan gesloten, terugbetaling −50 in maart. | Eén bankmutatie 600, jan afspraak 1.400 en voldaan 1.400 via doeltoewijzing; 100 voor feb, geen fictieve jan bankdatum; bij terugbetaling −50 verklaar doelmaand, openstelling/credit zonder wijzigen originele afgesloten cijfers. R05/17. |
| X06 | Twee offline apparaten voegen elk 600 doelallocatie toe uit 1.000; andere IDs. Ook twee deelbetalingen van 800 tegen dezelfde verplichting 1.200. | Elke tak afzonderlijk geldig; samen 1.200>1.000 en 1.600>1.200. Geen automatische acceptatie als beide objecten verschillen; beide takken behouden en conflict/deelsom. R02. |
| X07 | Twee componenttoewijzingen elk 70 van ontvangst 100; gelijktijdige wijziging eigenaarverdeling en afsluiting. | Geen 140 aan ontvangsten of wijziging bevroren aandeel, gezamenlijke validatie en revisiecontrole. R02/17. |
| X08 | €0,01 verdeeld 50/50; −€0,01 teruggenomen; p1/p2 historische 33/67 bij oud eindafrondingscontract. | Som exact 1 cent respectievelijk −1 cent, stabiele vooraf gekozen tie-break, omgekeerde toewijzing bij reversal; historische berekening enkel op eigen versie. R06. |
| X09 | Vierwekelijks 120 op 1 jan 2028; prijswijziging per 1 juli, één echte extra betaling. | Kalender genereert 14 datums zonder verzonnen 13e/14e normtermijn. Alleen toen geldende prijs per datum; normbedrag per geldige versie, feit apart, eenmalig niet structureel. R06. |
| X10 | Begroot saldo 1.000, uitgave −1.200 vóór verwachte ontvangst 1.000 dezelfde maand. | Eindsaldo 800 maar minimum −200 en eerste tekortdatum tonen; maart/medebetaler onvolledig blokkeert definitieve prognose, niet een zeker nettovermogen tonen. R07. |
| X11 | Woning 450k, schuld 280k, 50% bezit/40% schuld; aflossing door eigen bank, andere waarderingsdatum en ontbrekende eigendomshistorie. | Aflossing vermindert schuld en saldo in werkelijk perspectief; geen dubbeltelling overwaarde, niet doen alsof eigen schulddeel gelijk aan kasbetaler. Peildatum/versie en geschat scenario expliciet; onbekend aandeel alleen bekende deelsom. R03/07. |
| X12 | Gepland 1.000 ontvangst, bewezen 400 op eerste datum, 300 later; scenario A/B met ander percentage. | Prognose alleen open 300, feitelijke bedragen eenmaal, scenario geen fact-write; eerdere maand blijft reproduceerbaar en eigen bijdrage op juiste grondslag. R05/07/17. |
| X13 | Regulier netto onbekend in één 4.000-ontvangst, gebruiker kiest 3.500 als begrotingsaanname; partner netto 0 bevestigd. | 4.000 feitelijke kas zichtbaar, geen bewezen reguliere uitsplitsing; handmatige aanname expliciet, bijdrage als plan niet zekerheid. Geen ongewenste fallback bij nul. FG04/05, R01. |
| X14 | Positief netto 2.000, economische consumptie 2.500 en partnervergoeding van 200 voor voorgeschoten rekening. | Spaarquote −25% vóór bewezen toerekening van vergoeding. Geen partnerloon of dubbele netto-instroom; uitgaven-aandeel na toerekening apart. Bij noemer 0/negatief/onvolledig onbeschikbaar. R03/07. |
| X15 | Januari gesloten, in februari blijkt fout in januari-anker en eigendom sinds januari 1. | Originele afsluiting/ratio en peildatum reproduceerbaar; nieuwe correctievoorstel met getroffen reeksen en expliciete heropening; geen stille retroactieve update. R17. |

## Financiële contractproeven · aanvullende keuzes A–E

Deze preciseringen gelden ook voor K1, K6, X03–07, X10–14 en U04. Gebruik banktijd en volgnummer voor kas, economische geldigheid voor toerekening en de kennisrevisie voor wat op de afsluitdatum bekend was. Bewaar originele en herziene reeksen naast elkaar. Een nieuwe onafhankelijke bankregel kan worden bewaard terwijl definitieve toewijzingen geblokkeerd blijven.

| ID | Situatie | Verwachting |
|---|---|---|
| FIN-X16 | X06/07 met verschillende ID’s, gelijke datum en bedrag, gelijktijdige import en deelbetaling. Herhaal in twee tabs, na reset en herstel. | Twee claims op één bewezen betaling van 800 geven kas −800. Twee bewezen betalingen geven −1.600, maximaal 1.200 voldaan en 400 afzonderlijk tegoed. Twee onzekere waarnemingen blokkeren aansluiting. Behoud alle bewijzen en toon beide varianten. Na keuze elke bewezen regel exact eenmaal, limieten op allocaties per verplichting en component, atomaire vrijgave volgens T01. |
| FIN-X17 | Per rekening en leningdeel per interval 70% + 70%, deels onbekend en wijziging 40% naar 60% bij saldo 1.000 gevolgd door betaling 100. Transit 500 over maandgrens. | Som boven 100% blokkeert. Bij 40% bewezen en rest onbekend alleen eigen deelsom 400. Volledig vereist 100% met bewezen rechthebbenden. Herverdeling zonder kas geeft 400 + 200 = 600, gewogen mutatie −60 geeft 540. Bewijs rechten vóór en na transit, tel bank, transit en vordering nooit dubbel. |
| FIN-X18 | Januari 1.400 verplicht, bank −900. Februari −600 waarvan 500 januari en 100 februari. Maart +50 retour op januari. Sluit op 31 januari of pas na verwerking februari. | Bij eerste sluiting 900 voldaan en 500 open, bij late sluiting 1.400 voldaan. Januari-kas blijft −900. Na bewezen retour actuele doelstatus 1.350 en 50 open. Behoud snapshots. Retour 101 op februari-aandeel 100 of onzekere bestemming vereist review. Extra 200 zonder doel blijft krediet zonder inkomenspost of planverschuiving. Terugname van krediet verlaagt alleen krediet. |
| FIN-X19 | Privé 100, samen 1.000, privébetaling 200 zonder transferrecht. Varieer transit, reservering, vertraagde ontvangst, lening en kasbetaler. X12 met 700 van termijn 1.000 al in beginsaldo 1.000. | Kring 900, privé −100. Toon per rekening én kring het minimum en eerste tekortmoment. Geen automatische overdracht, transit niet beschikbaar, reservering eenmaal. Projecteer na ankergrens alleen resterende 300 tot 1.300 bij ontvangst. Zonder zekere datum achterstallig en alleen op gekozen scenariodatum. Reeds betaalde aflossing niet herhalen. |
| FIN-X20 | Netto 2.000, januari 2.500 inclusief 200 voorgeschoten, vergoeding in open februari. Test correcte vordering en foutief gesloten januari. Test apart leningopname of verkoop tegen boekwaarde 1.000 bij consumptie 1.500. | Bij vordering blijft januari 2.300 eigen en −15%, februari bank +200 en vordering −200 zonder consumptiewijziging. Bij fout blijft origineel −25%, voorstel −15% alleen via expliciete heropening. Lening verhoogt bank en schuld, verkoop verhoogt bank en verlaagt ander actief. Beide geven 25% spaarquote. Geen definitieve quote bij onbekende categorie, onbekend aandeel of onvolledige, nul- of negatieve noemer. |

FIN-02. Reconcilieer per peildatum de openingswaarde plus gewogen mutaties tegen het toen geldige aandeel, niet-geldelijke herverdeling, waardeverandering en verandering van bewezen vorderingen minus schuldverandering met de eindwaarde. Gebruik één vermogensobject per onderliggende waarde. Schuld volgt de verplichting onafhankelijk van de bankbetaler. Rente is kosten, aflossing verlaagt de hoofdsom. Bewijs een eventuele onderlinge claim afzonderlijk.

FIN-03. K1 geeft bij betaling van de resterende 500 in februari in januari +3.100 en in februari −500 voor deze posten, cumulatief +2.600. FIN-X18 bevat daarnaast 100 voor februari. Koppel iedere retour aan de oorspronkelijke toewijzing en begrens op het nog niet teruggedraaide bedrag. Een retour op een betaling wijzigt de actuele doelstatus, een onverdeeld voorschot pas na expliciete toewijzing.

FIN-04/05. Sorteer vanaf de afgestemde stand strikt na het laatste verwerkte paar banktijd en volgnummer. Toon onzekerheid bij ontbrekende volgorde. Koppel iedere termijn aan reeds geboekte delen. Bereken de economische quote per periode uitsluitend met gekwalificeerd eigen netto en eigen consumptie. Andere inkomenscategorieën vereisen expliciete productclassificatie door Geert. Geen fiscale gevolgtrekking.

Bij FIN-X17 is de eigen stand gelijk aan de objectstand maal het economische aandeel op peildatum. Bij herverdeling blijven bank, loon en consumptie ongewijzigd. Juridische hoofdelijke aansprakelijkheid wordt niet afgeleid uit economische aandelen. Bewijs tijdens transit ook de tussentijdse rechthebbende.

Bij X05 betekent −50 de afname van de toewijzing, tegenover een eigen bankfeit +50 in maart. Bij bewezen retour op februari daalt het februariaandeel van 100 naar 50, januari blijft voldaan. Controleer de cumulatieve retourgrens over alle takken. Toon naast elkaar de bevroren stand met oorspronkelijke kennisdatum en actuele doelstatus met nieuwe kennisdatum. Ook bij gesloten doelmaand de nieuwe bankmutatie registreren. Alleen een vervangende afsluiting vergt correctievoorstel en expliciete heropening van alle geraakte gesloten perioden.

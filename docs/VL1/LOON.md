# Loonontwikkeling · functioneel contract

## Registratie en versiebeheer

Eén persoon, euro’s als gehele centen voor geboekte bedragen, exacte decimalen voor tussenwaarden en contracturen. Datum zonder tijdzone voor kalenderfeiten, lokale Nederlandse kalender voor maand en jaar, UTC voor technische gebeurtenissen. Alle objecten krijgen een stabiel id, revisie, ouderversies, herkomst en eventueel verwijdergebeurtenis. Bewaar afgeleide uitkomsten met invoerrevisies, rekenversie en bronpakket. Geen wijziging in een apparaatinstelling mag een historische berekening veranderen.

| Object | Velden en invarianten |
|---|---|
| Dienstverband | Begindatum vanaf 2019-01-01 voor deze historie, optionele eindgrens, omschrijving en fiscale context. Eerdere dienstbetrekking krijgt een expliciete beginstand. Geen stil extrapoleren |
| Loonafspraak | Ingangsdatum, bruto maandloon voor de afgesproken uren, uren/week, reiskosten belast en onbelast, werknemerspensioen vóór of na heffing volgens bewijs, loonheffingskorting, fiscale profielversie, omschrijving. Geen twee actieve afspraken per ingangsdatum en dienstverband |
| Loonstrook | Tijdvak, betaaldatum, belastbaar loon, bruto componenten, werknemerspensioen, ingehouden loonheffing, overige inhoudingen, vergoedingen, werkelijk netto en verwijzingen naar ontvangsten. Een loonstrook kan meerdere transacties dekken |
| Ontvangst | Unieke betaling met datum, netto, bronreferentie en toewijzingen. Werkelijk inkomen telt elke ontvangst precies eenmaal. Splitsingen moeten optellen tot de ontvangst. Geen toekomstige datum |
| Incidentele post | Vakantiegeld, dertiende maand, eindejaarsuitkering, bonus, winstuitkering, overwerk, ploegentoeslag, nabetaling of overige inkomsten. Ontvangstdatum, bruto, netto, gespecificeerde inhoudingen, toelichting, ontvangst-id en desgewenst eerdere verdienperiode. Pas na ontvangst vastleggen |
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

**Tijdsbasis.** Vaste maandlast gebruikt monthly voor actieve posten met frequentiedeler, zonder eenmalige posten. Werkelijke maandweergave gebruikt displayedMonth, prijzen op datum, betalingsafwijkingen en gesloten rijen. Toon kasruimte na feitelijke uitgaven apart van begrotingsruimte. Een persoonlijke betaling is kasuitstroom voor de betaler, het aandeel is economische last. Overboeking naar de gezamenlijke rekening nooit nog eens naast volledige rekeninglasten aftrekken. Wat als leest dezelfde begrotingskeuze en berekent mods en add in een kopie. Toon verschil door loon en verschil door lasten afzonderlijk en vervolgens gecombineerd.

## Schermen en bediening

Eigen scherm via Inzicht → Loonontwikkeling. Op brede schermen ook een subitem onder Inzicht. Behoud bestaande vijf hoofdtoetsen en tabvolgorde. Terug brengt focus naar de oorspronkelijke knop. Geen loonbedragen op het vergrendelscherm. Onderstaande bedragen zijn fictief.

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
- Voor gewenst netto kies tijdvak, aannames en brutozoekband. Gebruik dezelfde voorwaartse berekening. Splits bij officiële grenzen, zoek alleen binnen aantoonbaar monotone intervallen en controleer kandidaat en aangrenzende centen. Bij plateaus laagste passende bruto tonen met bereik. Bij sprong toon beide buren, bij onbekende monotoniciteit geen gegarandeerd minimum. Voor koopkrachtbehoud eerst gewenst netto bepalen als basisnetto × doel-CPI / basis-CPI. Onbekende toekomstige CPI alleen als zichtbaar scenario. Toon benodigde verhoging ten opzichte van basisbruto. Zonder geldig pakket geen netto-uitkomst.

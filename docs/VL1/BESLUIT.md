# Besluitvorming en onafhankelijke beoordeling

## Voorgesteld programma

Gewichten tellen op tot 100%. Ze drukken geen gerealiseerde voortgang uit. Iedere rij vergt eigen technische beoordeling door iemand anders dan de schrijver, vastlegging op exacte commit en tree, en vervolgens het genoemde besluit van Geert. De fysieke kolom beschrijft toekomstige proeven op iPhone, iPad en Windows. VL1 beperkt zich tot ontwerp.

| Pakket | Resultaat en afhankelijkheid | Risico en harde acceptatiegrens | Automatisch | Fysiek | Review en besluit |
|---|---|---|---|---|---|
| VL1 5% | Inventaris, contracten, migratiematrix, schermen, bronregister en beslisteksten op exacte basis | Schijnzekerheid voorkomen. Alle eisen herleidbaar, ontbrekend bewijs expliciet en brononderzoek vóór volledige acceptatie afronden | Diff, paden, links, gewichten | Alleen plannen beoordelen | Onafhankelijke architect en fiscalist toetsen grenzen. Geert beslist over ontwerp en weging |
| VL2 15% | Na VL1 en #55 één nieuwe shell, opslag, toegang, offline sync, apparaatbeheer. Nog geen bronimport | Oude toegang tot loon uitsluiten. Nul writes op oud doel en herstelbare bevestigde edits | Identiteit, negatieve koppelproeven, CAS, reset, wachtwoord, tabbladen, update | Installatie, biometrie, wachtwoord, offline, twee eigen apparaten | Core- en privacyreview. Geert kiest origin, opslag en exacte pin |
| VL3 10% | Na VL2 bronlezer, twee back-ups, herstelproef, mapping, overzicht, hervatten en terugval | Geen onverklaarde verschillen of dubbele import. M01–16 slagen | Foutinspuiting en vergelijking door aparte lezer | Export naar bestanden, heropenen, opslagdruk en onderbreking | Onafhankelijke herstelrepetitie. Geert beslist over overgangsprocedure, echte migratie apart |
| VL4 10% | Na VL1 openbare bronpakketten per jaar en CPI met bewijs | Verouderde regels. Alle toegepaste waarden herleidbaar met versie, datum en tweede controle | Gaten, overlap, checksums en bronverschillen | Offline bronuitleg bij wisselen jaar | Fiscalist en gegevensbeheerder. Geert keurt jaren en uitzonderingen goed |
| VL5 15% | Na VL4 deterministische bruto-nettoberekening met stappen en begrenzing | Schijnprecisie. Geen onverklaarde tabelafwijking of resultaat buiten dekking | F1–F5 per editie, regressie oude versies | Uitleg op klein scherm, offline vergelijking | Andere rekenaar controleert onafhankelijke voorbeelden. Geert bepaalt betrouwbare scope |
| VL6 10% | Na VL2 afspraken, correcties, stroken en ontvangsten. VL5 alleen voor berekende uitkomst | Geen dubbele bonus, nul mutaties buiten gekozen bereik | Tijdlijn, splitsing, meerdere ontvangsten, gelijktijdige correcties | Invoer, komma, datum, hervatten na vergrendeling | Domeinreview met synthetische stroken. Geert bepaalt correctie- en ontvangstbeleid |
| VL7 10% | Na VL6 en berekeningscontract VL5 overzicht, historie, groei, vergelijking en tabel | Gaten en onleesbare cijfers. Tabel en grafiek identiek, geen overflow | Vaste klok, ontbrekende waarden, thema’s, schermformaten | VoiceOver, toetsenbord, zoom, zwart thema, rotatie | Toegankelijkheidsreview. Geert kiest navigatie en standaardreeksen |
| VL8 5% | Na VL4 en VL7 CPI en bedragen in euro’s van 2019 | Reeksbreuk. Geen uitkomst zonder koppelbewijs | F6 plus maand- en jaaraggregaten | Wissel perioden en controleer uitleg zonder netwerk | Onafhankelijke indexberekening. Geert kiest CPI-reeks en revisiebeleid |
| VL9 10% | Na VL5–6, voor koopkracht ook VL8. Voorwaarden A/B en inverse berekening | Onhaalbare doelen of mutaties. Geen wijziging in feiten en ieder gevonden bruto voorwaarts bevestigd | Grenzen, plateaus, urenwissel, onbereikbaar doel, snapshots vóór/na | Scenario naast basis, annuleren en herstellen | Onafhankelijke grensanalyse. Geert kiest aannames en zoekbereik |
| VL10 10% | Na VL2–9 begrotingskeuze, Wat als, afsluiten, integrale upgrade en acceptatiedossier | Geen dubbeltelling of gewijzigde afgesloten maand. Alle vereiste poorten op dezelfde kandidaat | Volledige Node/UI, pin, precache, migratie, upgrade, offline, export, gelijktijdigheid en prestatie | Volledige keten op drie platforms, tweede apparaat, herstel en terugval | Onafhankelijke eindacceptatie. Geert beslist apart over techniek, echte gegevens, merge en publicatie |

### Parallel werken met weinig overdrachten

- Na VL1 kunnen VL2 en VL4 onafhankelijk lopen. Reserveer respectievelijk shell/opslag en openbare bronbestanden. VL3 kan de synthetische brongevallen voorbereiden, VL5 de onafhankelijke tabelvoorbeelden. Geen gedeelde modelwijziging door twee schrijvers.
- Bundel VL2–3 voor één overdracht van migratiebewijs en VL4–5 voor één fiscaal dossier. Tussentijdse veiligheidsbeoordeling blijft vereist vóór gebruik van elk contract. VL6 kan met fictieve berekeningen naast VL5 lopen zodra het invoercontract vastligt.
- VL7–8 delen grafieken en tabelweergave onder één schrijver. VL9 kan afzonderlijk de scenario-engine beoordelen. Eén integratieschrijver voor navigatie en begrotingskoppeling in VL10. Houd gedeelde bestanden en semantische wijzigingen in één reservering.
- Gerichte lokale proeven tijdens ontwikkeling, push per afgerond onderdeel, geen handmatige dubbele CI. Verplichte automatische controles laten lopen. Op definitieve gewijzigde head opnieuw alle toepasselijke controles. Behoud 10%-prestatiereview, geen overdracht van historisch uitstel als PASS.

## Voorgestelde teksten voor latere append-only besluiten

Deze labels zijn bespreekpunten, geen toegekende D- of W-nummers. Behoud de [historische besluiten](../../DECISIONS.md), noteer later expliciet ingangsversie, formele acceptatie en vervangingsbereik. Voor oude administraties blijven de oude contracten gelden.

**A · Eigendom en inkomen, vervangt D1, D2 en het actieve tweekluismodel van D11–12 uitsluitend voor de nieuwe administratie.** “De nieuwe administratie heeft één eigenaar en één versleutelde kluis. Privé en samen bepalen kostenverdeling. De partner krijgt geen toegang. Alleen partnernetto en bijdrage zijn actieve partnerinvoer. Eigen loon en afgeleiden worden nooit teruggeschreven naar gedeelde opslag. De identiteit van elke bron blijft aantoonbaar.”

**B · Overgang en herstel, aanvulling op D6, beide D8-besluiten, D9, D10 en D13.** “Alleen een expliciet gekozen, volledig gecontroleerd Core-bronpaar mag na twee herstelproeven automatisch worden omgezet. Het nieuwe doel blijft afzonderlijk. Activatie vereist onafhankelijke vergelijking, terugleesbewijs en gebruikersbevestiging. Een mislukte opslag is geen succes. Oude kluizen blijven bewaard tot apart opruimakkoord. Geen impliciete legacy-import.”

**C · Toegang, vervangt voor het doel de bundel- en twee-codebepalingen van D14, D15, beide D16-besluiten en D21.** “Eén verse Core-koppeling geeft één eigen apparaat toegang tot de gehele persoonlijke kluis. Wachtwoord blijft herstelroute. Gebruik een eigen passkey-context. Geen hergebruik van oude codes, bundels, gedeelde sleutels of configuratie. Behoud replay-, verloop-, identiteits- en rollbackcontroles.”

**D · Historie en rekenen.** “Elke overname in de begroting vereist bron, periode, preview en bevestiging. Afgesloten perioden blijven reproduceerbaar. Ontvangst, berekening en scenario blijven gescheiden. Regelpakketten zijn onveranderlijk per versie. Ontbrekende gegevens blijven onbekend. Iedere conflictoplossing bewaart de oorspronkelijke varianten.”

**E · Core en release, behoud D20 en D23.** “De onderhoudspin blijft van kracht totdat een exact aangewezen officiële release en opslagroute afzonderlijk technisch en formeel zijn aanvaard. Geen lokale Core-wijzigingen. Nieuwe domeingegevens vereisen een nieuwe schemagrens en afdwingbare minimumversie. Afzonderlijke toestemming voor merge, publicatie en gegevensovergang blijft verplicht.”

### Documentatie die pas na aanvaarding verandert

| Eigenaar | Vereiste aanpassing |
|---|---|
| App | ARCHITECTUUR vervangt actieve storekaart, bootstrap, koppeling, berekeningen en herstel met A–E. Bewaar hoofdstuk bronmodel. README en handleiding scheiden installatie en migratie. ROADMAP blijft enige takenlijst, vaste W-nummers. CHANGELOG pas bij release |
| App-instructies | AGENTS en CLAUDE krijgen dezelfde tekst “Test het oude paar als bron en één persoonlijke doelkluis als afzonderlijke autorisatiegrens. Bewijs dat geen loon op oude routes verschijnt.” Behoud SheetJS lokaal, synthetische tests en geen toegang tot echte gegevens |
| PWA Regie | In project-instructions/Vaste-Lasten en EXCEPTIONS de twee-code-eis beperken tot bronmodus, nieuwe origin en één code expliciet aanwijzen na bewijs. Register, integratieplan en pinmatrix apart actualiseren. Geen generieke afspraak wijzigen via deze PR |
| Afhankelijkheden | #55 via D44. Laat toepasselijkheid Core #7/#11/#12 en ROADMAP #39–42 afzonderlijk vaststellen. Behoud WP5-AF01/02, VL-REL-01 blokkade release.py, W47/IR04/IR05, IR08 en open apparaatproeven. Geen nieuwe vrijstellingen |

## Gebundeld aan Geert

1. Aanvaard je de aparte installatie en nieuwe privébestemming als voorwaarde voor loongegevens, inclusief de extra overdracht via versleutelde bestanden?
2. Mag v1.13.0 met IndexedDB na antwoord op #55 als eerste kandidaat worden gekwalificeerd, met stop bij ontbrekend bewijs?
3. Aanvaard je verplichte schrijfstop, twee herstelbare bronkopieën, doelkopie, nul onverklaarde verschillen en terugval zonder terugschrijven? Beslis later afzonderlijk over opruiming.
4. Aanvaard je één begrotingskeuze per maand, standaard zonder incidentele betalingen, correcties met bereik en bevroren afsluitingen?
5. Aanvaard je Inzicht als ingang, loonkoopkracht op basis van CPI en blokkering van netto-uitkomsten zonder onderbouwd jaarpakket?
6. Aanvaard je de gewichten en bundeling en mogen A–E na onafhankelijke beoordeling worden uitgewerkt in formele besluiten? Dit verleent nog geen uitvoeringsmandaat.

## Kopieerbare opdracht voor onafhankelijke review

> Beoordeel uitsluitend VL1 in concept-PR #56, alleen-lezen op de volledige laatste SHA en tree uit Overdracht. Controleer eerst main, reserveringen, werkelijke diff en CI. Bij afwijking de toetsbasis melden. Gebruik de normref en lokale besluiten uit het dossier. Open nooit SyncData of echte gegevens. Geen code, centrale wijziging, merge of publicatie. Traceer opdracht §§1–15 naar bewijs per bestand en regel. Probeer op papier met fictieve p2-data, twee gelijke ids, één oude offline schrijver, een gesloten maand, crash na PUT, een inbegrepen bonus en ontbrekende CPI de voorgestelde garanties te weerleggen. Reken de voorbeelden onafhankelijk na. Controleer expliciet origin-isolatie, herstel zonder oude writers, Core-capabilities op tag, bron-URL en geldigheid per jaar, navigatie, toegankelijkheid, beslisteksten en afhankelijkheden. Geef per bevinding ernst, reproductie, gevolg en minimale correctie. Lever PASS, FAIL of NIET GETOETST per criterium, exacte refs, resterende blokkades en advies aan Geert. Een ontbrekende bron, mislukte CI of onbeproefd apparaat nooit als PASS registreren.

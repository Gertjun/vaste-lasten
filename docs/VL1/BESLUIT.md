# Besluitvorming en onafhankelijke beoordeling

## Bevestigde planningsbasis VL1–VL13

Geert aanvaardde de gewichten en integratiekeuzes D1–D7 binnen de eigen bevoegdheid. Dit zijn tijdelijke verwijzingen naar het integratievoorstel, los van genummerde besluiten in DECISIONS.md. Iedere fase vereist een eigen onafhankelijke technische beoordeling op exacte commit en tree en een afzonderlijk besluit van Geert. De fysieke kolom betreft technische testers. Alleen VL13 bevat Geerts persoonlijke gebruikersronde. Alle eerdere formele poorten blijven gelden tot een bevoegde wijziging.

| Pakket | Resultaat en afhankelijkheid | Risico en harde acceptatiegrens | Automatisch | Fysiek | Review en besluit |
|---|---|---|---|---|---|
| VL1 5% | Inventaris, contracten, migratiematrix, schermen, bronregister en beslisteksten op exacte basis | Schijnzekerheid voorkomen. Alle eisen herleidbaar, vindplaatsen en ontbrekend bewijs expliciet, kwalificatie per jaar apart in VL4 | Diff, paden, links, gewichten | Alleen plannen beoordelen | Onafhankelijke architect en fiscalist toetsen grenzen. Menselijke fiscalist legt eigen oordeel vast. Geert beslist over ontwerpacceptatie |
| VL2 12%, verdeeld in VL2a en VL2b | Na VL1, opvolgbesluit D34/D35, hostingbesluit, #55 en apart appakkoord één nieuwe shell, opslag, toegang, offline sync, apparaatbeheer. Eindpoort rekeningcontract 1 met K1–7, X01–15 en FIN-X16–20 vóór VL3 en modelgebruik. Nog geen bronimport | Oude toegang tot loon uitsluiten. Nul writes op oud doel en herstelbare bevestigde edits | S08–S17, identiteit, negatieve koppelproeven, CAS, reset, wachtwoord, tabbladen, update | Installatie, biometrie, wachtwoord, offline, twee eigen apparaten | Core- en privacyreview. Geert kiest origin, opslag en exacte pin |
| VL3 12% | Na VL2a bronlezer, kopie per apparaat, herstelproef, PROEF-1, mapping, overzicht, hervatten en terugval | Geen onverklaarde verschillen of dubbele import. M01–30 slagen | Foutinspuiting en vergelijking door aparte lezer | Export naar bestanden, heropenen, opslagdruk en onderbreking | Onafhankelijke herstelrepetitie. Geert beslist over overgangsprocedure, echte migratie apart |
| VL4 8% | Na VL1 openbare bronpakketten per jaar en CPI met bewijs | Verouderde regels. Alle toegepaste waarden herleidbaar met versie, datum en tweede controle | Gaten, overlap, checksums en bronverschillen | Offline bronuitleg bij wisselen jaar | Fiscalist en gegevensbeheerder. Geert keurt jaren en uitzonderingen goed |
| VL5 11% | Na VL4 deterministische bruto-nettoberekening met stappen en begrenzing | Schijnprecisie. Geen onverklaarde tabelafwijking of resultaat buiten dekking | F1–F5 en F7–F18 per editie waar toepasselijk, regressie oude versies | Uitleg op klein scherm, offline vergelijking | Andere rekenaar controleert onafhankelijke voorbeelden. Geert bepaalt betrouwbare scope |
| VL6 8% | Na VL2 afspraken, correcties, stroken en ontvangsten. VL5 alleen voor berekende uitkomst | Geen dubbele bonus, nul mutaties buiten gekozen bereik | L01–L15, tijdlijn, splitsing, meerdere ontvangsten, gelijktijdige correcties | Invoer, komma, datum, hervatten na vergrendeling | Domeinreview met synthetische stroken. Geert bepaalt correctie- en ontvangstbeleid |
| VL7 6% | Na VL6 en berekeningscontract VL5 overzicht, historie, groei, vergelijking en tabel | Gaten en onleesbare cijfers. Tabel en grafiek identiek, geen overflow | Vaste klok, ontbrekende waarden, thema’s, schermformaten | VoiceOver, toetsenbord, zoom, zwart thema, rotatie | Toegankelijkheidsreview. Geert kiest navigatie en standaardreeksen |
| VL8 4% | Na VL4 en VL7 CPI en bedragen in euro’s van 2019 | Reeksbreuk. Geen uitkomst zonder koppelbewijs | F6, F17 en F18 plus maand- en jaaraggregaten | Wissel perioden en controleer uitleg zonder netwerk | Onafhankelijke indexberekening. Geert kiest CPI-reeks en revisiebeleid |
| VL9 6% | Na VL5–6, voor koopkracht ook VL8. Voorwaarden A/B en inverse berekening | Onhaalbare doelen of mutaties. Geen wijziging in feiten en ieder gevonden bruto voorwaarts bevestigd | F16, EXTRA-L15, grenzen, plateaus, urenwissel, onbereikbaar doel, snapshots vóór/na | Scenario naast basis, annuleren en herstellen | Onafhankelijke grensanalyse. Geert kiest aannames en zoekbereik |
| VL10 8% | Na VL2a en VL3–9 begroting, kalender, rekeningkoppeling, Wat als en afsluitingen | Geen dubbeltelling of stille wijziging in gesloten scopes | K1–5, L01–15, M01–30, 16 scopecombinaties | Offline periode- en betaalcontrole | Financiële ketenreview en afzonderlijk integratiebesluit |
| VL11 8% | Na VL2 en rekeningcontract 1A. Bezit, schuld en historie | Geen dubbeltelling van saldo, aflossing of overwaarde | K2–4 en wijziging van aandeel | Offline waardering en herstart | Vermogensreview en modelbesluit |
| VL12 6% | Na VL10 en VL11 reserveringen en prognoses | Geen dubbele toewijzing of feitmutatie | K5–7, tekort en gelijktijdige allocatie | Offline scenario en herstel | Prognosereview en besluit over aannames |
| VL13 6% | Na VL2a en VL3–12 upgrade en integraal einddossier | Geen open blokkerende afwijking | Volledige regressie en P1 | Eén persoonlijke ronde U01–08 | Onafhankelijke eindreview. Geert beslist apart over techniek, echte gegevens, merge en publicatie |

### Verdeling van VL2 in twee fasen

Besluit van 2 januari 2027 over de volgorde. De verdeling 7% en 5% is een voorstel binnen de bevestigde 12%, het totaal blijft 100%. Het percentage telt per deel pas mee als dat deel klaar is. Waar elders ‘na VL2’ staat, geldt VL2a, behalve voor onderdelen die hieronder bij VL2b staan. VL13 kan worden afgerond voor het gebruik op één apparaat. Synchronisatie krijgt daarna een eigen eindtoets met besluit van Geert. VL2b is geen voorwaarde voor VL3 tot en met VL13 en krijgt geen stilzwijgende vrijgave door VL13.

| | VL2a · één apparaat · 7% | VL2b · synchronisatie · 5% |
|---|---|---|
| Inhoud | Schil, lokale kluis, wachtwoord, passkey, back-up en herstel, offline, rekeningcontract 1 | Aanbieder, bestemming, koppeling, intrekking, samenvoegen tussen apparaten |
| Centraal nodig | Opvolging van D34 punt 4 en D35 voor opslag, schil en login, een eigen webadres, officiële Core-uitgave met #39 en #40 | Daarnaast opvolging voor synchronisatie, aanbieder en herstel van #41, #42, #43 en #47 |
| Proeven | LOK-01–10, S15, EXTRA-S17, K1–7, X01–15 en FIN-X16–20 voor één apparaat met twee tabbladen | S08–S14, S16, S17, EXTRA-S08–S16, M13, M26, de tweede helft van M15, EXTRA-M30 voor de externe kant, U05 en X06/X07 tussen apparaten |
| Nog niet van toepassing | Proeven uit de rechterkolom staan op ‘uitgesteld naar VL2b’, niet op geslaagd. LOK-01 en LOK-02 tonen aan dat die routes echt dicht zijn | |

VL3, VL10 en VL13 herhalen alleen de proeven van de fase die dan bestaat. De grens voor bestandsomvang wordt in VL2a gemeten op back-up en herstel, en in VL2b opnieuw op de gekozen online opslag.

### Parallel werken met weinig overdrachten

- **Afzonderlijke optie voor VL4.** Geert kan uitsluitend publiek bronnenonderzoek op een eigen reservering autoriseren, ook als de opslagbesluiten nog ontbreken. Lever dan alleen herkomst, vindplaatsen, status en hiaten voor een onafhankelijke bronbeoordelaar. Geen loondata, extractie voor een engine, kluiswerk of vrijgave. Fysieke appproeven zijn voor deze bureaustap niet toepasselijk. Het volledige pakket en latere offlineproeven vragen een afzonderlijke startbeslissing. Deze correctieronde start geen van beide.
- Pas na hun eigen besluiten kunnen VL2 en VL4 onafhankelijk lopen. Reserveer respectievelijk shell/opslag en openbare bronbestanden. VL3 kan de synthetische brongevallen voorbereiden, VL5 de onafhankelijke tabelvoorbeelden. Geen gedeelde modelwijziging door twee schrijvers.
- Bundel VL2–3 voor één overdracht van migratiebewijs en VL4–5 voor één fiscaal dossier. Tussentijdse veiligheidsbeoordeling blijft vereist vóór gebruik van elk contract. VL6 kan met fictieve berekeningen naast VL5 lopen na vrijgave van invoercontract én rekeningcontract 1. De enige VL-appschrijver bevriest versie, compatibiliteitsdiff en synthetische gevallen K1–7, X01–15 en FIN-X16–20. Geert geeft de exacte versie pas vrij na onafhankelijke domein- en opslagtoets aan het einde van VL2, vóór VL3 en gebruik in VL6/10/11.
- VL7–8 delen grafieken en tabelweergave onder één schrijver. VL9 kan afzonderlijk de scenario-engine beoordelen. Eén integratieschrijver voor navigatie en begrotingskoppeling in VL10. Houd gedeelde bestanden en semantische wijzigingen in één reservering.
- Gerichte lokale proeven tijdens ontwikkeling, push per afgerond onderdeel, geen handmatige dubbele CI. Verplichte automatische controles laten lopen. Op definitieve gewijzigde head opnieuw alle toepasselijke controles. Behoud 10%-prestatiereview, geen overdracht van historisch uitstel als PASS.

### Voortgang en besluitgrenzen

VL1 inventariseert bronnen, verschillen, onzekerheid en blokkades. Volledige fiscale kwalificatie behoort bij VL4 en rekenvalidatie bij VL5. Geert bevestigde deze afbakening. Voorafgaand publiek bureauonderzoek vereist eigen reservering en mandaat.

Rapporteer per pakket en exacte tree drie aparte standen. **Gebouwd** betekent dat de afgesproken resultaten aanwezig zijn, met open controles vermeld. **Technisch beoordeeld** vereist een onafhankelijk rapport met oordeel en bewijs per criterium. **Formeel geaccepteerd** vereist een expliciet besluit van Geert over dezelfde versie. Vermeld negatieve oordelen en hertoets na wijzigingen. Tel gewichten per stand afzonderlijk, uitsluitend voor aantoonbaar voltooide respectievelijk positief beoordeelde of geaccepteerde pakketten. Tel de drie totalen nooit bij elkaar op. Geen ingebruikname of vrijgave afleiden uit deze standen.

Bundel ook VL6–8 en VL9–10 voor overdracht met behoud van de eigen poorten. Gebruik M01–M30 voor VL3 en VL10, S08–S17 voor VL2, VL3 en VL10, L01–L15 voor VL6, VL7, VL9 en VL10 en F7–F18 voor VL4, VL5, VL8 en VL9 naar toepasselijkheid. Motiveer iedere uitsluiting. Behoud de afzonderlijke EXTRA-varianten en historische proeven.

## Voorgestelde teksten voor latere append-only besluiten

Deze labels zijn bespreekpunten, geen toegekende D- of W-nummers. Behoud de [historische besluiten](../../DECISIONS.md), noteer later expliciet ingangsversie, formele acceptatie en vervangingsbereik. Voor oude administraties blijven de oude contracten gelden. Behoud lokaal D5–7 voor wachtwoordbeveiliging, bevestigde opslag en versleutelde toegang, D20 voor PR en akkoord, D22 voor historische branches en D23 voor de onderhoudspin. Beide D8-besluiten blijven gelden voor schone start en expliciete keuze. Voor het doel vereisen D9–10 een bewezen persoonlijke verbinding en geïsoleerd herstel vanaf het vergrendelscherm. Behoud de identiteit uit D11–12 als herkomst en de opslagbevestiging van D13. D14–15, beide D16-besluiten en D21 blijven bindend in bronmodus. Alleen C kan later de bundel, stapsgewijze login en twee codes vervangen.

**A · Eigendom en inkomen, vervangt D1, D2 en het actieve tweekluismodel van D11–12 uitsluitend voor de nieuwe administratie.** “De nieuwe administratie heeft één eigenaar en één versleutelde kluis. Privé en samen bepalen kostenverdeling. De partner krijgt geen toegang. Die gebruikte de oude app nog niet en verliest dus niets. Alleen partnernetto en bijdrage zijn actieve partnerinvoer. Eigen loon en afgeleiden worden nooit teruggeschreven naar gedeelde opslag. De identiteit van elke bron blijft aantoonbaar. Externe gegevensuitwisseling vereist aantoonbaar exclusieve privétoegang op iedere route. Een andere origin vraagt een afzonderlijk hostingbesluit.”

**B · Overgang en herstel, aanvulling op D6, beide D8-besluiten, D9, D10 en D13.** “Archiveer alle oorspronkelijke apparaatstanden vóór iedere mogelijke synchronisatiewrite. Blokkeer eerst de online toegang van de oude app. Alleen een gekozen Core-bronpaar met bewezen online blokkade en een onafhankelijk hersteld archief van ieder bekend apparaat mag automatisch worden omgezet. Archieven krijgen een eigen, niet gedeeld wachtwoord. Oude apparaten worden na activatie opnieuw vergeleken. Vóór echte gegevens slaagt een korte proef met verzonnen gegevens, inclusief terugzetten. De bestaande JSON-kopie voldoet niet. Het nieuwe doel blijft afzonderlijk. Activatie vereist onafhankelijke vergelijking, herstelde doelkopie, lokaal terugleesbewijs, gebruikersbevestiging en hervatbare vrijgave. Een mislukte opslag is geen succes. Oude kluizen blijven bewaard tot apart opruimakkoord. Geen impliciete legacy-import. Bij twijfel over herkomst of verwijderhistorie geen vrijgave. Externe publicatie pas na lokale vrijgave en bestemmingscontrole, met onafhankelijke inhoudscontrole na upload.”

**C · Toegang, vervangt voor het doel de bundel- en twee-codebepalingen van D14, D15, beide D16-besluiten en D21.** “Dit besluit geldt pas bij synchronisatie (VL2b). Tot die tijd is er één apparaat zonder koppeling. Koppel ieder eigen apparaat apart. De v3-code verleent volledige toegang. Controle op hergebruik is lokaal per apparaat. Bij verlies toegang intrekken en een nieuwe generatie met opnieuw geautoriseerde apparaten vereisen. Wachtwoord blijft herstelroute. Gebruik een eigen passkey-context. Geen hergebruik van oude codes, bundels, gedeelde sleutels of configuratie. Behoud replay-, verloop-, identiteits- en rollbackcontroles.”

**D · Historie en rekenen.** “Elke overname in de begroting vereist bron, periode, preview en bevestiging. Afgesloten perioden blijven reproduceerbaar. Alleen unieke ontvangsten bepalen de kasstroom. Begroting, berekening en scenario blijven gescheiden. Gebruik de vastgelegde peildatum, fiscale periode en bronrevisies. Regelpakketten zijn onveranderlijk per versie. Ontbrekende gegevens blijven onbekend. Iedere conflictoplossing bewaart de oorspronkelijke varianten.”

**E · Core en release, behoud D20 en D23.** “De onderhoudspin blijft van kracht totdat een exact aangewezen officiële release en opslagroute afzonderlijk technisch en formeel zijn aanvaard. D34.4 en D35 blijven van kracht tot uitdrukkelijke centrale opvolging voor VL. Geen lokale Core-wijzigingen. Zonder ondersteund contract voor alle bestemmingsroutes, activatie en herstel blijven de betrokken functies geblokkeerd. Nieuwe domeingegevens vereisen een nieuwe schemagrens en afdwingbare minimumversie. Afzonderlijke toestemming voor merge, publicatie en gegevensovergang blijft verplicht.”

### Documentatie die pas na aanvaarding verandert

| Eigenaar | Vereiste aanpassing |
|---|---|
| App | ARCHITECTUUR vervangt actieve storekaart, bootstrap, koppeling, berekeningen en herstel met A–E. Bewaar hoofdstuk bronmodel. README en handleiding scheiden installatie en migratie. ROADMAP blijft enige takenlijst, vaste W-nummers. CHANGELOG pas bij release |
| App-instructies | AGENTS en CLAUDE krijgen dezelfde tekst “Test het oude paar als bron en één persoonlijke doelkluis als afzonderlijke autorisatiegrens. Bewijs dat geen loon op oude routes verschijnt.” Behoud SheetJS lokaal, synthetische tests en geen toegang tot echte gegevens |
| PWA Regie | In project-instructions/Vaste-Lasten en EXCEPTIONS de twee-code-eis beperken tot bronmodus, nieuwe origin en één code expliciet aanwijzen na bewijs. Register, integratieplan en pinmatrix apart actualiseren. Geen generieke afspraak wijzigen via deze PR |
| Afhankelijkheden | #55 via D44. Houd Core ROADMAP #7/#11/#12, #39–46 en issue #96 afzonderlijk bij. Behoud WP5-AF01/02, VL-REL-01 blokkade release.py, W47/IR04/IR05 en open apparaatproeven. Geen nieuwe vrijstellingen |

## Ontwerpkeuzes en resterende bevoegdheden

Geert bevestigde op ontwerpniveau G01 één eigenaar met financiële labels, G02 eigen HTTPS-origin, G03 exclusief persoonlijk doel, G04 v1.13.0 alleen als onderzoekskandidaat, G05 centrale aanvulling D34/D35, G06 beginarchieven en herstel van beide bronnen en doel, G07 afzonderlijk openbaar onderzoek en G08 herweging en bundeling. Een lokale keuze voor G05 vervangt het centrale besluit niet.

- D1 en D2 leggen hybride rekeningstanden en maandkeuze vast volgens LOON. Concept A en D omvatten ook eigendomsreeksen, gekoppelde interne boekingen en de scheiding van feit, begroting en scenario.
- D3 vervangt de vijf primaire ingangen voor het doel door de vier domeinen in README met behoud van functies. Zwart vereist aparte kwalificatie.
- D4 en D5 verplaatsen persoonlijke acceptatie naar VL13 en regelen de weging en prestatiemeting. Technische fasetoetsen blijven staan.
- D6 voegt de terugvalevaluatie in MIGRATIE toe aan concept B. Verwijdering blijft een apart besluit.
- D7 vult C en E aan met REG-01, N05, beide centrale D18-besluiten, D34.4, D35.2 en een noodzakelijke nieuwe officiële Core-release. De onderzoekspin v1.13.0 volstaat niet.

De voorstellen A–E vereisen later eigen formele vastlegging. Geen uitvoering of pinwijziging. De centrale terugkoppeling staat als concept in README.


## Bestuurlijke toetsbasis en grenzen

[Normaanwijzing 9 december](https://github.com/Gertjun/PWA-Core/tree/6deafef6ffb1c30d7128018c91231f1fd9d675b1/docs/governance) met de toepasselijke latere besluiten. [Core-besluiten op de gecontroleerde main](https://github.com/Gertjun/PWA-Core/blob/b1636a6dca44657603d532986f37c3ee10630d61/DECISIONS.md), tree 291117f0e123d99dac0df71c92dc3e8f02d14c0a. Onderstaande nummers zijn centraal. A–E hierboven verwijzen naar de lokale geschiedenis.

| Besluit | Gevolg voor VL |
|---|---|
| Beide D18 | De gedeelde Pages-origin is bewust geaccepteerd voor de huidige apps. Een ander pad biedt geen afzonderlijke beveiligingsgrens. Een eigen origin vraagt nieuw akkoord. De historische koppelbouwstenen lezen met de latere protocolbesluiten |
| D23–25 | Gedeelde schil per app toetsen. Officiële koppelflow behouden. D25 wijzigt de nieuwe standaard en payload van D24 naar v3 zonder PIN. De bestaande twee VL-codes blijven verplicht in de bronroute |
| D28–30 | Optionele reconciliatie, historiebehoudend herstel en inhoudelijke preview hebben eigen bewijs en opt-in nodig. Geen toestemming afleiden uit Films of Project Tracker |
| D31–33 | Apparaatinstellingen, afbreken van verzoeken, revisiegebonden mutaties en transactionele IndexedDB afzonderlijk toetsen. De eerdere harmonisatie-instructies lezen met D34 en D39 |
| D34 punt 4, D35 | **Blokkade VL2.** VL behoudt bestaande schil, login, sync en opslag. Aan een toekomstige éénkluisapp ontwerpen verandert de huidige appstatus niet. Geen Core-uitzondering per app. Alleen expliciete centrale opvolging én apart appakkoord kunnen de betrokken wijziging openen. D35 vereist voor overgang een gecontroleerde versleutelde back-up. De uitzondering op apparaatproeven bij de Core-release geldt niet voor VL |
| D39 | Permanente ombouw naar Template vervallen. Template is startbasis voor nieuwe apps. De overige opslag- en integratiebesluiten blijven gelden |
| D42 en D49 | D42 onderscheidt ontwikkelmerge en ingebruikname en beschrijft de Films-proef op iPhone, iPad en Windows. [PR #117](https://github.com/Gertjun/PWA-Core/pull/117) op 85fe81178b4fb6e3f618563a5a1cb1eb17ba21d0 meldt akkoord op zelfstandig beoordelen van Project Tracker. Op 30 december 2026 was dat nog een concept. D49 staat sinds 2 januari 2027 op main van PWA-Core ([PR #123](https://github.com/Gertjun/PWA-Core/pull/123)). Project-Tracker mag zelfstandig als eerste over. Punt 3 bevestigt dat de overige apps, dus ook VL, hun huidige opslag behouden. Geen van beide routes autoriseert VL |
| D43–44 | Nieuwe instructiezinnen over Core-eigendom, Template en actuele registerbron. Generieke vragen via lokaal issue #55. De aanvullende vragen in README zijn een concept zonder externe verzending |
| D47–48 | [HANDOVER](https://github.com/Gertjun/PWA-Core/blob/b1636a6dca44657603d532986f37c3ee10630d61/docs/governance/HANDOVER.md) bij werkelijke overdracht. Core-uitgave 1.13.0 zonder apparaatproeven levert geen VL-bewijs of integratierecht |

Vergelijk [EXCEPTIONS regels 39–51](https://github.com/Gertjun/PWA-Core/blob/b1636a6dca44657603d532986f37c3ee10630d61/docs/governance/EXCEPTIONS.md#L39-L51) met [AGENTS.md](../../AGENTS.md) regel 79. IR08 voor externe documentatiekopieën is afgehandeld door buitengebruikstelling. Dat betekent geen inhoudelijke intrekking of externe synchronisatie. De centrale HTML- en UX-bronnen, strengere lokale normen en resterende afwijkingen blijven gelden. Geen wijzigingen in het centrale register of de lokale besluitengeschiedenis.

## Verwerking audit VL1-AUD-20261229-534A7D8E-R1

Oordeel op 3468f02de42fec60ced9b37d501553139c20e87e, tree 534a7d8e264af16be04a3f71942d9c05e326cf22. Techniek en afzonderlijk openbaar VL4-onderzoek kregen voorwaardelijke GO. Volledigheid, formele acceptatie en VL2 kregen NO-GO. Geen van deze oordelen wordt hier opgeheven.

De overdrachtseditie van het rapport is leidend. SHA-256 van de uitgepakte Markdown is e70121f0fa2c6f042cd204ddd5750f570d7a9b1f9caa4db209a9b306d95ca745. De eerdere thematische nummering en de bijbehorende telling vervallen. De eerste zes kolommen hieronder zijn letterlijk §5, inclusief historische vindplaatsen op de beoordeelde versie. De laatste twee kolommen beschrijven de historische reactie en regels op 3164802. De uitbreiding heeft een eigen matrix hieronder. Opgelost geldt uitsluitend voor de documentatie. Gedeeltelijk opgelost duidt op ontbrekend bewijs. Geblokkeerd verbiedt de betrokken uitvoering tot het vereiste contract of bewijs er is. Een open besluit vereist expliciete toestemming.

De 51 rijen uit §15 staan naast de oorspronkelijke 22 gevallen M01–M16 en F1–F6. Daarnaast blijven [S01–S07](../SYNC-CONCURRENCY-ACCEPTANCE.md) regels 35–45 gelden voor de bestaande kluizen. EXTRA- behoudt de 51 eerdere varianten uit 9c44a6a zonder ze als auditgevallen te tellen. De proeven zijn in deze correctie **NIET GETOETST**. M03 vereist eerst M17 én geïsoleerd archiefherstel.

| ID | Ernst | Bron, constatering en gevolg | Minimale correctie en herbeoordeling | Eigenaar | VL1 / vervolg | Status | Bewijs R1a en resterende grens |
|---|---|---|---|---|---|---|---|
| VL1-R01 | P0 | A33–37, B10, Core indexeddb-shell-host.js 1159–1179, 1196–1224. Instellingen laten openbare opslag en wijziging van bestemming toe. Een versleutelde kopie kan op oude gedeelde opslag belanden. | Dwing de privébestemming af bij eerste verbinding, wijziging, koppelen, herstel en sync. Toets S08–S10. | Regie/Core/app | Ja / VL2–3 | Geblokkeerd | README.md 95–105, 140–152. Geen externe route zonder afdwingbare controle en providerbewijs |
| VL1-R02 | P0 | M7–10, app.js 261–335, 2352–2371, 2405–2424. Sync vóór veiligstelling kan lokale varianten overschrijven, markeringen opruimen of inkomen delen. | Maak eerst alleen-lezen versleutelde apparaatkopieën. Vergelijk afwijkingen vóór convergentie. Toets M17. | App/Core | Ja / VL3 | Geblokkeerd | MIGRATIE.md 5–12, 76–89. Geen start zonder aantoonbaar alleen-lezen apparaatopname |
| VL1-R03 | P1 | A41–45, B10,53, Core-main DECISIONS 216–244,268–279,359–369. D34/D35 beperken opslag en schil. | Benoem expliciet de vereiste centrale aanvulling. Controleer het geaccepteerde besluit vóór uitvoering. | Geert/Regie | Ja / VL2–3 | Open besluit | BESLUIT.md 48, 72–88. Centrale opvolging en appakkoord ontbreken |
| VL1-R04 | P1 | M3–13, app.js 2791–2798,2835–2838, backup-restore.js 6–48. Export verliest velden en herstel wijzigt historie. | Definieer archiefformaat, toegestane interface, manifest en geïsoleerde herstelproef met onafhankelijke vergelijking. | App/Core | Ja / VL3 | Geblokkeerd | MIGRATIE.md 76–103. Ondersteunde archieflezer en herstelbewijs vereist |
| VL1-R05 | P1 | M8,13–14,47–49. Een tabslot of eindmanifest sluit latere externe wijzigingen niet uit. | Leg per brontype de afdwingbare schrijfstop, duur, bewijs en verantwoordelijke vast. Test M24. | App/Core/Geert | Ja / VL3 | Geblokkeerd | MIGRATIE.md 145–159. Geen overgang zonder continue bescherming per bron |
| VL1-R06 | P1 | A51, M26, app.js 283–335,3082–3088, Core deletions.js 4–12,62–123. Verschillende verwijdermodellen kunnen records laten herleven. | Maak een mapping per collectie en scheid archief van actieve metadata. Toets M22–M23 met echte appstructuren en fictieve waarden. | App/Core | Ja / VL3 | Opgelost | MIGRATIE.md 105–111, 160–169. Onbekende verwijdergrens blokkeert |
| VL1-R07 | P1 | A49–51, Core CONTRACTS 57, sync-factory.js 82–104, vault-factory.js 890–966. Twee merge-invoeren bewijzen geen gedeelde basis. PUT-bevestiging bewijst geen herlezing. | Bewaar gemeenschappelijke revisie en ouders. Onderscheid geüpload en onafhankelijk teruggelezen. Toets M26. | App/Core | Ja / VL2 | Geblokkeerd | README.md 114–122. Vereist aantoonbare voorouder en onafhankelijke inhoudscontrole |
| VL1-R08 | P1 | A35, M70–71, pair.js 257–317,395–404, Core indexeddb-vault-session.js 209–262. Replaycontrole geldt lokaal. | Benoem de werkelijke garantie. Eén geautoriseerd apparaat per code. Toets S11. | App/Core | Ja / VL2 | Opgelost | README.md 103–112. Lokale replaygrens en volledige toegang expliciet |
| VL1-R09 | P1 | M11–13,47, Core indexeddb-vault-session.js 118–187, indexeddb-app-context.js 70–83. Gecombineerde activatie van verwijzing, bewijs en generatie onbewezen. | Wijs één ondersteunde transactie aan of ontwerp herstelbare fasen. Onderbreek iedere duurzame stap. | App/Core | Ja / VL2–3 | Geblokkeerd | MIGRATIE.md 87–103, 158. Conditionele vrijgave en crashproeven vereist |
| VL1-R10 | P1 | M21–26, app.js 470–494,3082–3088,3129–3132. Verplaatsing laat oude en gedeeltelijke nieuwe betalingen achter. | Onderscheid historische betaling, actuele status, verplaatsing en echte dubbelen. Toets M18–M20. | App | Ja / VL3, VL10 | Opgelost | MIGRATIE.md 105–111, LOON.md 96–106. Statuskopie apart van kasbewijs |
| VL1-R11 | P1 | L30–34, app.js 380–398,449–465,512–522,942–951,3166–3179. Actuele datum, prijs en verdeling beïnvloeden historie. | Reken per periode met expliciete prijs-, verdeel-, inkomens- en afsluitversie. Herhaal met andere systeemdatum. | App | Ja / VL7, VL10 | Opgelost | LOON.md 88–106. Herhaal met vaste peildatum en andere klok |
| VL1-R12 | P1 | L34, M34–43, app.js 397,471–478,3155–3161. Betaalvinkje bewijst niet altijd werkelijk bedrag of bankdatum. | Label bevestigd, afgeleid en onbekend afzonderlijk. Test L09. | App/Geert | Ja / historische kasanalyse | Opgelost | LOON.md 95–104. Historisch bewijs per bedrag en datum |
| VL1-R13 | P1 | L11–14,20–28. Een inbegrepen bonus kan met een andere referentie opnieuw worden toegevoegd. | Alleen unieke ontvangsten tellen mee. Ondersteun splitsingen, deelbetalingen en terugboekingen. Test L01–L04, L14–L15. | App | Ja / VL6, VL10 | Opgelost | LOON.md 108–116, 174–176. Alleen geboekte unieke ontvangsten |
| VL1-R14 | P1 | F5–7,21–23,33. Officiële bronnen 2019–2021 ontbreken in de matrix. | Verwerk §9 en laat elke editie en geldigheid onafhankelijk controleren. | App/fiscalist | Ja volgens B9 / fiscale vrijgave | Gedeeltelijk opgelost | FISCAAL.md 17–76. Edities, juridische geldigheid en tweede controle open |
| VL1-R15 | P1 | L9–20, F50–56. Fiscale toerekening van correcties en nabetalingen onvolledig. | Leg loontijdvak, bankdatum, fiscale periode, correctietype, werkgever en editie apart vast. Test L12. | App/fiscalist | Ja / VL5 | Opgelost | FISCAAL.md 78–96. Bij ontbrekend fiscaal bewijs uitsluitend registratie |
| VL1-R16 | P2 | A35–37. Levenscyclus van generatie en toegang onvolledig. | Beschrijf verlies, vervanging, intrekking en herstel. Toets S12. | App/Core | Nee / VL2 | Geblokkeerd | README.md 107–112. Onafhankelijke generatiecontrole en intrekking vereist |
| VL1-R17 | P2 | A43–45, B48. ROADMAP #43–46 en issue #96 onvoldoende verwerkt. | Actualiseer afhankelijkheden en bepaal gevolgen voor autosync, fouten en capaciteit. | App/Core | Ja / VL2 | Opgelost | README.md 124–150. Planningsfouten, update en omvang als regressiepoorten |
| VL1-R18 | P2 | M27–28. Eén bestand zonder groeigrens. | Meet versleutelde omvang, piekopslag en herstel onder en boven de grens. | App | Nee / VL3 | Gedeeltelijk opgelost | README.md 124–138. Feitelijke grensmetingen en herstel onder druk volgen in VL3 |
| VL1-R19 | P2 | L9–18. Correctie alleen maart bij tussentijdse wijziging dubbelzinnig. | Definieer intervalgrenzen en toets L05. | App | Nee / VL6 | Opgelost | LOON.md 116, 177. Maartsegmenten en herstel op 1 april |
| VL1-R20 | P2 | L30, app.js 437–457,1221–1228. Historische nul kan null zijn. | Behoud onzekerheid en registreer nieuwe nullen expliciet. Test L07–L08. | App | Nee / VL3 | Opgelost | LOON.md 106, 178. Historisch onbekend blijft apart van nul |
| VL1-R21 | P2 | L28,34. Eén gesloten financiële scope kan de andere beïnvloeden. | Beslismatrix voor open, gesloten, heropend en conflict per scope. Toets L06. | App | Nee / VL10 | Opgelost | LOON.md 161–172. Zestien combinaties en afhankelijke wijzigingen |
| VL1-R22 | P2 | L82–86. Inverse berekening en uurloon missen grensregels. | Specificeer bereik, centen, meerdere oplossingen en onhaalbaarheid. Toets F16. | App/fiscalist | Nee / VL9 | Opgelost | LOON.md 80–86, 118–126, 181. Uurgrondslag en volledige zoekdekking |
| VL1-R23 | P2 | L38–78, app.js 227–237. Zwart is geen huidige appkeuze. | Ontwerp aparte modus of Core-adoptie. Test alle thema’s en contrasten. | App | Nee / VL7 | Open besluit | LOON.md 118–139. Zwart vereist afzonderlijke kwalificatie |
| VL1-R24 | P2 | B9–25. VL1 vereist bronafronding terwijl VL4 op VL1 wacht. | Scheid inventarisatie en kwalificatie. Vraag apart mandaat voor onderzoek. | Geert/app | Ja / formele start VL4 | Open besluit | BESLUIT.md 28–34. Geert beslist over afbakening en G07 |
| VL1-R25 | P2 | L34, app.js 596–623,925–938. Tot je loon mist aansluiting op ontvangsten. | Scheid loondag, feitelijke ontvangst en kasperiode. Toets L13. | App | Nee / VL10 | Opgelost | LOON.md 99, 180. Planperiode, ontvangst en restant gescheiden |
| VL1-R26 | P3 | A11, B48. IR08 kent tegenstrijdige statusvermeldingen. | Vergelijk EXCEPTIONS 39–51 en AGENTS 79. Bewaar onderliggende eisen. | App/Regie | Nee / geen | Opgelost | BESLUIT.md 88. Afhandeling beperkt tot kopieën |
| VL1-R27 | P3 | A15–22. Verkorte paden en globale testnamen. | Gebruik volledige paden en controleer verwijzingen. | App | Nee / geen | Opgelost | README.md 13–22. Paden en testbestanden op appbasis |
| VL1-R28 | P3 | B5–25. Voortgangsbegrippen onvoldoende gescheiden. | Onderscheid gebouwd, technisch beoordeeld en formeel geaccepteerd. | App/Geert | Nee / geen | Opgelost | BESLUIT.md 28–34. Drie afzonderlijke standen |

## Uitbreiding ten opzichte van VL1-R1a

Historische verwijzingen A, B, F, L en M betekenen README, BESLUIT, FISCAAL, LOON en MIGRATIE op commit 31648026ce2ced31bb629f84726bd678a6e906d4, tree c49bb46c004cd14757ea9e34c05ddd77c80c4aed. Alleen de aangewezen norm en latere toepasselijke besluiten gelden. Het register op Core b1636a6dca44657603d532986f37c3ee10630d61 bevestigt de pin en 3.10.3, maar mist het lokale ontwerpwerk. #54 en #55 zijn open. Template v1.7.1 op 26ea79857a9aef14dfdd0589ab88f5fa298ca6a9 gebruikt Core v1.12.3. D39 maakt Template een startbasis voor nieuwe apps. Toets elk gedeeld onderdeel op de later gekozen officiële pin.

## Beoordelingsimpact

| Bewijs | Blijft geldig binnen de oude scope | Gericht opnieuw toetsen |
|---|---|---|
| R1 en R2 | Alle 28 rijen B100–127, P0 ontwerp voldoende, uitvoering geblokkeerd, P1-stops intact | R01–10 en R16–18 bij nieuwe opslagtypen en groei. R11–13, R19–21 en R25 bij rekeningen, weken, splitsing, scope en bijdrage. R14–15 bij pakketupdates. R22–23 bij simulator en schil. R24 en R26–28 bij fasering, paden en besluiten |
| REG-VL1-20261230-C49B-8E71 | Centrale verenigbaarheid eerdere richting GO, acceptatie voorwaardelijk. VL2 en VL3 NO-GO | Alle acht antwoorden uit §5 blijven minimumeisen. Laat Regie gevolgen voor Template, cache, extra volume, rechten en praktijktiming beoordelen |
| VL1-FISC-AUD-20261230-3164802-9D72 | Vijf inhoudelijke GO’s voor oude grenzen. FG-01 menselijke fiscalist open. FG02 afbakening bevestigd | FG03 editie 2024 in quarantaine en bronhiaten, FG04 persoonsdekking, FG05 werkgeversdatum versus bankdatum, FG06 onafhankelijke uitkomsten. Hertoets regulier netto, simulatie en losse updates. Geen vermogensbelasting, hypotheekrenteaftrek of jaarlijkse inkomstenbelasting afleiden uit loonheffing |

Behoud historische oordelen op hun eigen commit. Laat per gewijzigde regel de oude en nieuwe betekenis naast elkaar beoordelen. Archiveer diff, refs, testversies, reviewer en open afwijkingen. Een nieuwe technische GO is nodig voor de uitgebreide scope. Fiscale grensreview door een onafhankelijke menselijke deskundige in Nederlandse loonheffingen met datum, deskundigheid, versie en eigen oordeel. Daarna beslist Geert afzonderlijk. Volledige bronkwalificatie in VL4 en rekenvalidatie in VL5 blijven apart.

De programmatabel hierboven bevat de volledige fasevoorwaarden, uitkomsten, individuele toetsen en reviewers. De nieuwe 20 punten voor VL11–13 komen uit VL2 −3, VL3 −3, VL4 −2, VL5 −3, VL6 −2, VL7 −2, VL9 −2 en VL10 −3. VL1 en VL8 blijven gelijk. Dit is een relatieve herweging, geen kostenbesparing. Houd veiligheidswerk apart geraamd. Herijk na Core-kwalificatie. VL11 kan na VL2 naast de loonroute werken op het vooraf bevroren rekeningcontract. Eén beheerder per gedeeld contract. Volledig VL4 na VL1 en mandaat, een beperkte eerdere openbare inventarisatie alleen na apart besluit en reservering. VL5 volgt per gekwalificeerd toepassingsgebied.

### Bewijs per werkpakket

De fysieke proeven in de eerste tabel blijven verplicht. Onderstaande voorwaarden vullen die tabel aan. Een centrale vrijgave vereist steeds een afzonderlijk bevoegd besluit.

| Fase | Minimale controle | Beoordelaar |
|---|---|---|
| VL1 | Uitgebreid ontwerp, besluiten en alle verschillen traceerbaar. D1–7 afgehandeld voor relevante scope, fiscale grens schriftelijk getoetst | Architect en menselijke fiscalist |
| VL2a en VL2b | Verdeling van de proeven volgens de [fasetabel](#verdeling-van-vl2-in-twee-fasen). Eindpoort contract 1 inclusief K1–7, X01–15 en FIN-X16–20. Na normbesluit, hosting, #55, nieuwe officiële pin en mandaat. Geen bronimport. Koude start, privébeleid, toegang, herstel, S08–17 en REG-01 aantonen | Core en privacy |
| VL3 | Na VL2a en bewezen online blokkade. ARCH-01–08, PROEF-1 vóór echte gegevens. M01–30, aparte bron- en doelherstelproeven, nul onverklaarde centen en idempotente hervatting | Herstelbeoordelaar |
| VL4 | Volledig pakket na VL1 en apart akkoord. Dubbele broncontrole, dekking en rechten per editie, blokkades aantoonbaar. F7–10 F17 | Fiscalist en bronbeheer |
| VL5 | Per gekwalificeerd VL4-bereik alle voorgeschreven afrondingen en onafhankelijke grensreferenties F1–5 F7–16 F18, geen onverklaard verschil | Onafhankelijke rekenaar |
| VL6 | Na VL2 en invoercontract. L01–15 en K1, geen dubbele kas of stille historische wijziging. VL5 voor berekende bedragen | Loon en financiën |
| VL7 | Na VL6 en VL5-contract. Tabel exact gelijk aan grafiek, gaten zichtbaar, focus, contrast en schermlezers | Toegankelijkheid |
| VL8 | Na VL4 en VL7. F6 F17 K6, geen vermenging van basis of revisie | Indexdeskundige |
| VL9 | Na VL5–6 en VL8 voor reële bedragen. F16, centgrenzen, plateau en voorwaartse verificatie, nul feitmutaties | Numerieke review |
| VL10 | Na VL2a en VL3–9. L01–15 M01–30 en K1–5, begroting, kalender, verrekening, 16 scopecombinaties, sluiting en scenario consistent | Financiële keten |
| VL11 | Na VL2 en gedeeld rekeningcontract uit VL1, onafhankelijk van VL10. K2–4 inclusief rentehistorie en percentages | Vermogensreview |
| VL12 | Na VL10 en VL11. K5–7, geen dubbele reservering, herleidbare saldoreeks en tekortmelding | Financiële prognosereview |
| VL13 | Na VL2a en VL3–12. Definitieve head door volledige regressie, herstel, P1, onafhankelijke eindtoets en U01–08. Geen open blokkerende afwijking | Onafhankelijke eindreview en Geert |

## Overgang van B18 naar één persoonlijke ronde

| Oud criterium VL10 | Behouden tijdens ontwikkeling | Eindbewijs in VL13 |
|---|---|---|
| Begroting, Wat als, maandafsluiting, geen dubbeltelling | VL10 met M07–09 en L01–15 | K1–7, U04 en U08 |
| Volledige Node/UI, pin en precache | Verplichte lokale en PR-controles op iedere toepasselijke kandidaat | Volledig opnieuw op exacte definitieve head |
| Migratie en echte upgradeproef met fictieve administratie | VL3 M01–30 op oude baseline, VL10 regressie | U06–08 plus upgrade en vergelijking vóór/na |
| Offline en export | VL2 en elk aansluitend pakket, ook XLSX | U02–03 en onafhankelijk herstel |
| Gelijktijdigheid en tweede apparaat | S01–17, V01–06, CR01–09, tabs, replay, opslagfouten | U05, convergentie op drie apparaten en herstart |
| Prestatie | Per fase meten en bestaande 10%-review behouden | P1 op definitieve versie naast historische baseline |
| Volledige keten, herstel en terugval op drie platforms | Technische apparaatproeven blijven verplicht waar voorgeschreven | U01–08 in één persoonlijk verslag, inclusief terugval |
| Onafhankelijke eindacceptatie en besluiten | Technische en onafhankelijke reviews per pakket | Eindrapport en aparte besluiten techniek, echte gegevens, merge, release en publicatie |

De totale testinventaris omvat 131 bestaande rijen en acht U-gevallen. Alle oorspronkelijke voorwaarden blijven gelden, inclusief 51 EXTRA-varianten, S01–07 en M17 en geïsoleerd archiefherstel vóór M03-convergentie. Historische V- en CR-routes blijven onder hun eigen contract buiten die telling. Behoud ROADMAP W43, W48, W49, W47, WP5-AF01/02, IR04/05, toepasselijke IR08-inhoud en VL-REL-01 inclusief release.py-blokkade. Een oude open praktijkpoort wordt nooit automatisch afgevinkt. Technische testers voeren tussentijds hardwareproeven uit. Als een eerdere norm Geert zelf vereist, vraag vóór die poort een expliciet vervangend besluit van de bevoegde eigenaar. Anders blijft de fase geblokkeerd.

**Eén dossier voor Geert.** Na technische controles en onafhankelijke voorbeoordeling één kandidaat met fictieve gegevens. U01–08 volgens de onderstaande tabel. Noteer per stap commit/tree, app-, pakket- en OS-versie, apparaat/browser, verwacht, werkelijk, bewijs zonder gegevens, geslaagd/mislukt/niet uitgevoerd en vervolgactie. Hertest na defect in hetzelfde dossier, herhaal alle geraakte stappen en technische checks op definitieve head. Alleen vrijgeven na volledige dekking en onafhankelijke afsluiting. Geen echte migratie als onderdeel van UAT.

**P1 · meetafspraak.** Normaal/groot respectievelijk 100/1.000 lasten, 1.000/20.000 prijzen, 120/600 loonregistraties, 10.000/100.000 mutaties, 500/10.000 waarderingen, 10/100 doelen en 25/500 scenario’s. Op vaste iPhone en iPad in Safari en geïnstalleerd, Windows Chrome en Edge. Leg modellen, OS, browser en synthetische set vooraf vast. Per combinatie 20 metingen, koud en warm apart, mediaan en p95 (19e geordende waarde). Voorstel p95 in seconden normaal/groot vanaf actie tot bedienbaar resultaat of duurzaam bevestigde opslag. Dashboard na ontgrendeling 1/3, schermwissel 0,3/1, berekening 0,2/1, grafiek 0,5/2, opslag 1/3. Meet geheugen, vijfjaarsgroei, versleutelde piek inclusief archieven, lokaal herstel, quota en echte transportgrens apart. Geen overschrijding wegmiddelen tussen apparaten. Bij afwijking onderzoek en hertoets vóór acceptatie.

### Persoonlijke proeven in VL13

| ID | Handeling | Verwachting |
|---|---|---|
| U01 | Test op iPhone en iPad in Safari en geïnstalleerd, Windows Chrome en Edge. Open alle acht schermen. | Zelfde cijfers en functies, geen overlap of afgekapte bedragen. Controleer beide iPad-standen, mobiel toetsenbord en Windows 100/125/150%. |
| U02 | Zet netwerk uit, sluit af, heropen, ontgrendel en wijzig loon en lasten. Sluit opnieuw af. | Wijzigingen blijven aanwezig, lokale status klopt. |
| U03 | Open offline historie, koopkracht, simulator en prognose. Exporteer back-up. | Aanwezige regels werken, ontbrekende bronnen herkenbaar, feiten ongewijzigd. |
| U04 | Voer de rekenvoorbeelden uit en wijzig een percentage vanaf een nieuwe maand. | Uitkomsten kloppen en historie blijft intact. K1 toont €2.100 structureel, €2.600 alleen bij gekozen extra, +€3.100 kas na €900 en €500 open. Geen automatische sluiting. |
| U05 | Wijzig op twee apparaten verschillende posten, daarna hetzelfde bedrag. Verbind opnieuw. | Beide onafhankelijke wijzigingen blijven, conflict zichtbaar, drie apparaten gelijk na oplossing. |
| U06 | Onderbreek proefmigratie, hervat, annuleer en herstel in een afgeschermde testomgeving. | Geen verlies, dubbele import of onbedoelde activering. |
| U07 | Open oude testversie na overstap en probeer wijzigingen aan te leveren. | Nieuwe administratie blijft beschermd. |
| U08 | Controleer oude en nieuwe saldi, historie en herstelverslag. | Geen onverklaard verschil. Werkelijke migratie vereist apart akkoord. |

### Dekkingscontrole

Voer U02 en U03 samen uit met een koude start en herstart na opslaan. Open daarbij alle acht schermen, ook vermogen en gezamenlijke rekeningen. Test een lokaal beschikbaar en een ontbrekend jaarpakket. Geen ontbrekende bron mag een feitelijke registratie verhinderen. Test S11 ook direct aan beide kanten van de lokale reservering volgens REG-01. K1–K7 en P1 zijn aanvullende eisen naast de 139 genummerde gevallen.

## Wijzigingsmatrix

Iedere rij vergelijkt de overdracht met de oude kandidaat. Open, voorstel en conflict zijn de uitgangssituatie. De ontwerpkeuzes hierboven gelden bij afwijking, inclusief het bevestigde hybride model, de nieuwe routekaart en het persoonlijke testmoment. Rijen 30–42 van de overdracht staan in de programmatabel. De 73 rijen uit de bijlage blijven letterlijk in de domeindocumenten. De volledige historische S01–07 staan in het gekoppelde synccontract. EXTRA blijft afzonderlijk. Geen van deze proeven is in deze ronde uitgevoerd.

Bronregels uit Vaste-Lasten-Overdracht-VL1-VL13.md, SHA-256 c94fae751b8e6a2f2528637dae3f5141d85502aba04d61f1d69aa1ab4df96fa4. Gegevensnamen zijn ontwerpvoorstellen. Regie 1–8 verwijst naar hoofdstuk 5 van REG-VL1-20261230-C49B-8E71. FG verwijst naar VL1-FISC-AUD-20261230-3164802-9D72.

| Overdracht regel | Eis uit overdracht | Status | Bestaand bewijs | Fase VL | Wijziging of behoud | Test | Afhankelijkheid | Hertoets / besluit |
|---|---|---|---|---|---|---|---|---|
| 14 | VL-TMP-01–05 volgens de eerdere samenvatting. Eén persoonlijke kluis voor Vaste Lasten, één beheerder, privé en gezamenlijk gescheiden, beperkte partnerregistratie, bijdragen over regulier netto en geen dubbele interne overboekingen. | Deels | A33–37 L22–34 | 2/6/10 | Eén eigenaar, privé en samen als labels. Beperk partner tot netto en bijdragen. Voeg eliminatie toe | L08 U04 K1 | Core identiteit | Financieel D2 |
| 15 | VL-TMP-06–09 zijn gereconstrueerde voorstellen. Administratieve indeling en eigendom apart bewaren, kasstromen afleiden uit centrale registraties, bedragen in eurocenten en historische standen behouden. | Voorstel | M105–111 L90 | 1/10/11 | 06–09 gereconstrueerd. Scheid eigendom, boeking, indeling en revisie. Centen, geen overschrijving | K2 U08 | Core revisies | Model D1 |
| 16 | 10 C hybride rekeningregistratie. De oorspronkelijke tekst van 1A ontbreekt. Verifieer welke rekeningen handmatige standen, afgeleide standen of beide ondersteunen en hoe verschillen worden afgehandeld. Tel een ingevoerde stand nooit als extra ontvangst. | Open | js/app.js 481–494,1016–1052 | 1/10/11 | 10C hybride saldi, geen kasboeking uit waarneming | K1–K3 | 1A ontbreekt | Model D1 |
| 17 | 11 C regulier netto automatisch voorstellen en handmatig kunnen bevestigen of vervangen. Nummering van dit besluit nog verifiëren. | Deels | L22–30,108–114 | 6 | 11C voorlopig label. Voorstel per maand uit bewezen regulier netto met expliciete bevestiging of vervanging | L01–04 L14 | VL5 voor berekend | FG05 D2 |
| 18 | 12 C werkelijke, berekende en geschatte vermogenswaarden onderscheiden. Geen verplichte koppeling met Cryptotracker. | Nieuw | L80–86 alleen inkomen | 11 | Waarde als werkelijk, berekend of geschat met bron en datum. Geen verplichte Cryptotracker | K4 | Eigen kluis | Financieel |
| 19 | 13 C werkelijke kasstromen en genormaliseerde maandlasten naast elkaar. | Deels | L88–106 | 10 | Kalender en structurele maandlast parallel, voeg vierwekelijks toe | K5 | Kalender | Financieel |
| 20 | 14 C afzonderlijke gecontroleerde gegevensupdates waar mogelijk. Offline werking na installatie en inrichting is verplicht. | Deels | F86–96 A124–139 | 2/4/5 | Optionele afzonderlijke pakketupdate met lokale terugval | F18 U02–03 | Core worker | Regie 8 |
| 21 | 15 C vier hoofddomeinen op compacte schermen, directe toegang op grotere schermen binnen de Template. | Conflict | L36–78,128 | 2/7 | Vier domeinen in plaats van vijf hoofdingangen, behoud functies | U01 | Core D23 Template | UX D3 |
| 22 | 16 C begeleide migratie op één apparaat. De veiligheidsvolgorde verderop vervangt het eerdere voorstel om eerst te synchroniseren. | Gedekt | M5–16 | 3 | Eén coördinator, apparaatkopieën altijd eerst | M17 U06 | Regie 3–4 | Opslag |
| 23 | 17 A één gebruikersacceptatieronde aan het einde. Technische controles en onafhankelijke reviews blijven tussentijds plaatsvinden. | Wijziging | B5–18 | 13 | Alleen persoonlijke ronde verplaatsen, technische bewijzen behouden | U01–08 | Lokale poorten | D4 |
| 24 | 18 B behoud VL1–VL10 en voeg VL11–VL13 toe. De gewichten zijn voorlopige planningswaarden. Formele vrijgaven blijven afzonderlijke besluiten. | Wijziging | B5–34 | 1/13 | 18B behoud nummers, voeg 11–13 toe en herweeg | Som 100 | G08 | D5 |
| 44 | Verplaats de integrale acceptatie uit VL10 naar VL13 met een expliciete verwijzing per bestaand criterium. Bewaar alle technische fasecontroles. Als eerdere gebruikersproeven formeel verplicht zijn, leg wijziging van die eis voor. Vink uitgestelde proeven niet als geslaagd af. | Wijziging | B18 | 10/13 | Splits domeinintegratie en eindacceptatie volgens rapport | U01–08 | CI | D4 |
| 50 | 1 Dashboard &#124; Periode en perspectief kiezen. Inkomsten, verplichtingen, ruimte, ratio’s en trends herleiden tot bronregels. Benoem ontbrekende gegevens. | Deels | L36–78 | 7/10 | Periode en perspectief tot bronregel, dekking en ratios | U01 K6 | Shell | UX |
| 51 | 2 Privé financiën &#124; Rekeningen, vaste lasten, prijswijzigingen en variabele uitgaven beheren. Toon betaaldatum en maandequivalent apart. | Nieuw | L88–106 | 10 | Rekeningregister en variabele uitgaven met werkelijke datum | K2 K5 | 1A | D1 |
| 52 | 3 Maandelijkse loonregistratie &#124; Meerdere betalingen per maand. Bruto, pensioen, reisvergoeding, overige inhoudingen, vakantiegeld, bonus en werkelijk netto. Toon verschil met berekening. | Deels | L3–20,108–116 | 6 | Toon per maand stroken, inhoudingen, betalingen en berekend verschil met reden | L01–05 L12 | VL5 | FG04–05 |
| 53 | 4 Gezamenlijke financiën &#124; Gezamenlijke rekeningen en lasten. Per persoon regulier netto, percentage, verwacht, betaald en verschil. Partner uitsluitend netto en bijdragegegevens. | Deels | L30–32 | 6/10 | Per persoon verwacht, betaald en verschil per doelmaand | K1 L08 | Privacy | D2 |
| 54 | 5 Loonontwikkeling &#124; Vanaf 2019 bruto en netto vergelijken, met of zonder incidentele posten. Maak gaten zichtbaar in tabel en grafiek. | Gedekt | L36–86 | 7 | Vanaf 2019 filter incidenten alleen bij bewijs. Lijnen onderbreken bij gaten | L14 U01 | Lokale grafiek | UX regressie |
| 55 | 6 Koopkracht &#124; Nominaal en reëel per maand en jaar, CPI-bron, basisjaar en ontbrekende perioden tonen. | Deels | F38–42 L84 | 8 | Optioneel basisjaar met vastgelegde reeks en dekking | F6 F17 K6 | CPI | Indexreview |
| 56 | 7 Salarissimulator &#124; Bevroren uitgangssituatie, procent of bedrag, uren, pensioen, reisdagen en incidentele posten. Toon effect op netto, bijdrage en privé. Controleer inverse uitkomst voorwaarts. | Deels | L85–86,118–126 | 9 | Voeg effect per bijdrage en privé toe aan bevroren A/B | F16 U04 | VL5 | Numeriek |
| 57 | 8 Prognose en vermogen &#124; Geplande betalingen, saldoverloop, vermogen, eigendom, woning, schulden en spaardoelen. Toon peildatum, aannames en herkomst per waarde. | Nieuw | B18 geen vermogen | 11/12 | Eén gedeeld scherm met planning en vermogen, herkomst zichtbaar | K3–K7 | Rekeningcontract | Financieel |
| 59 | Overzicht opent 1, 2 en 4. Inkomen opent 3, 5 en 6. Planning opent 7 en de prognose van 8. Vermogen opent de overige onderdelen van 8. Deel één administratie. Houd instellingen in de standaardschil. Gebruik lokale grafieken, lettertypen en pictogrammen. Behoud het zwarte thema en Nederlandse notatie. Deze schermbeschrijvingen consolideren de beschikbare ontwerptekst. Controleer oorspronkelijke detailontwerpen bij afwijkingen. | Conflict | L128 A78 | 2/7/12 | Herrouteer Inzicht en Instellingen, zwart nog te kwalificeren | U01–03 | Template en Core | D3 |
| 63 | Onderstaande namen zijn werkvoorstellen. Sluit voor identificatie, revisies, conflicten en verwijderhistorie aan op de goedgekeurde Core-contracten. | Gedekt | A67–122 M105–111 | 2–12 | Gebruik stabiele id, revisieouders en verwijdergrens voor ieder nieuw type | S03–07 | Core | Regie 5 |
| 65 | Rekeningen en lasten bewaren indeling, periode, frequentie, werkelijke betaaldatum en historische wijzigingen. Onderscheid privé, gezamenlijk en eigen aandeel. Volledig partnervermogen is onbekend. | Deels | L94–106 | 10/11 | Bewaar werkelijk betaalmoment los van frequentie, scope en aandeel | L09 K2 | 1A | D1 |
| 66 | SalaryRecord bewaart betaaldatum, componenten, werkelijk totaal netto en regulier netto. SalaryCalculation koppelt regelversie, rekenversie, invoer, status en resultaat. Bewaar voorstel, gekozen grondslag en herkomst. Een update wijzigt geen eerder bevestigde maand. | Conflict | L108–116 F78–84 | 5/6 | SalaryRecord als aansluiting op unieke ontvangsten, geen tweede kasbron. Calculation onveranderlijk | L01–04 L15 | Pakketversie | FG05 |
| 67 | PartnerIncomeRecord, ContributionAgreement en ContributionPayment scheiden maandinkomen, percentages per persoon met geldigheid en echte betaling met datum en doelmaand. Vermijd overlappende afspraken. Meerdere betalingen mogen dezelfde grondslag niet dupliceren. | Nieuw | L30,178 | 6/10 | Inkomen, afspraak en betaling apart. Overlap blokkeren, deelbetaling toewijzen | K1 L08 | Maandrevisie | D2 |
| 68 | Asset en AssetValuation bewaren bezit, herkomst, peildatum en waarde. Liability en LiabilityBalance bewaren leningdelen, resterende hoofdsom, rentehistorie en aflossingsvorm. Leg eigendoms- en schuldaandeel afzonderlijk vast per periode. Tel rekeningen slechts eenmaal. | Nieuw | M105 identiteit | 11 | Bezit en schuld per deel met aparte historische aandelen, rente en waardering | K4 | Core historie | Financieel |
| 69 | SavingsGoal en SavingsAllocation koppelen doelbedrag, datum, prioriteit en inleg aan bestaande saldi. Blokkeer dubbele toewijzing en toon tekorten na saldodaling. | Nieuw | B18 geen doelen | 12 | Doelallocatie verwijst naar saldo, tekort bij daling, geen extra bezit | K7 | VL11 | Financieel |
| 70 | FiscalRuleSet, FiscalSource en InflationIndex bewaren jaar, geldigheid, versie, vindplaats, controles, vrijgavestatus, CPI-reeks en referentiebasis. Scheid openbare bronnen van persoonlijke invoer en opgeslagen scenario’s. | Gedekt | F62–96 | 4/5/8 | Openbare regels, bronnen en CPI los van kluis en scenario. Geen persoonsgegevens in aanvraag | F7 F8 F17 F18 | Pakketbeheer | FG03–06 |
| 74 | € 3.500 regulier netto, € 500 extra, 40% &#124; € 1.400 bijdrage, € 2.600 privé vóór overige lasten. Extra inkomen alleen in ontvangstmaand. | Deels | L30–32 | 6/10 | Incidenteel uitsluiten uit bijdragebasis | U04 K1 | Regulier netto | D2 |
| 75 | € 1.200 jaarpremie in januari &#124; € 100 structureel per maand en € 1.200 werkelijke betaling in januari. Nooit optellen. | Gedekt | L94–102 | 10 | Toon twee gezichtspunten | M07 K5 | Kalender | Regressie |
| 76 | € 120 per vier weken &#124; € 130 per maand op basis van 13 termijnen. Gebruik echte kalender voor liquiditeit. | Nieuw | L94 | 10 | 13 termijnen voor norm en werkelijke vervaldagen voor kas | K5 | Kalender | Financieel |
| 77 | € 750 rente en € 500 aflossing &#124; Bank −€ 1.250, schuld −€ 500, nettovermogen −€ 750. | Nieuw | B18 | 11 | Splits rente en aflossing | K4 | Leningdeel | Financieel |
| 78 | Woning € 450.000 voor 50%, schuld € 280.000 voor 40% &#124; Eigen nettoaandeel € 113.000. Overwaarde niet opnieuw meetellen. | Nieuw | B18 | 11 | Geen dubbele overwaarde | K4 | Aandelen | Financieel |
| 79 | Loon +10%, prijsniveau +5% &#124; Reële groei 1,10 / 1,05 − 1 ≈ 4,76%. | Gedekt | L84 | 8 | Deel groeifactoren met dezelfde indexbasis | K6 | CPI | Indexreview |
| 80 | Onbekende waarde, ontbrekende index of noemer nul &#124; Onbeschikbaar met reden. Geen verzonnen nulwaarde. | Gedekt | L82–84,106 | 7–12 | Blokkeer onbekende totalen en ongeldige ratio’s, toon dekking | K6 | Validatie | FG04 |
| 82 | Gebruik centrale afronding met toepasselijke fiscale uitzonderingen. Bewaar afgesloten maanden. Scheid feiten, begroting en scenario’s. Interne bijdragen tellen als uitgaand binnen privé en inkomend binnen gezamenlijk. Elimineer beide zijden bij consolidatie. Definieer vóór bouw de precieze teller en noemer van de spaarquote. | Deels | L28–34,161–172 F88 | 10/12 | Elimineer gekoppelde interne boekingen en definieer quote | K1 K6 | Afsluiting | D2 |
| 86 | 1. Inventariseer vóór gewoon openen, ontgrendelen of synchroniseren alle apparaten, oude versies, tabbladen, rechten en lokale varianten. Stel iedere oorspronkelijke stand veilig vóór mogelijke synchronisatieschrijfacties. Blokkeer bij een onverklaarde ontbrekende bron. | Gedekt | M7–8 | 3 | Geen schrijvende start voor archivering | M17 M27 | Core bronlezer | Regie 3 |
| 87 | 2. Bewijs dat oude schrijvers geen wijzigingen kunnen doorvoeren. Controleer de nieuwe persoonlijke bestemming en sluit oude gedeelde of openbare bestemmingen uit. Een tabbladslot alleen volstaat niet. | Gedekt | M145–159 A95–105 | 2/3 | Blokkeer bij onbewezen stop of bestemming | M24 S08–10 | Provider | Regie 2–3 |
| 88 | 3. Bewaar beide originele kluizen en alle afwijkende varianten. Verifieer versleutelde back-ups met een herstelproef. Vergelijk conflicten vóór samenvoegen. Gebruik geen verliesgevende export. | Gedekt | M87–103 | 3 | Varianten en eindarchieven onafhankelijk herstellen | M04 M28 | Core | Regie 3 |
| 89 | 4. Maak op één apparaat een afzonderlijke kandidaat. Behoud historie, eigendom, verwijzingen en verwijdermarkeringen. Herkoppel botsende ID’s. Meld mogelijke dubbelen. Controleer per record, periode, saldo en totaal. | Deels | M18–45,105–111 | 3 | Breid controle uit met bewijs van rekening en aandeel, onbekend niet invullen | M18–23 U08 | 1A | D1 |
| 90 | 5. Toon verschillen en vraag expliciete activeringsbevestiging. Onderbreking, gewijzigde bron, onvoldoende ruimte of mislukte controle laat de oorspronkelijke situatie intact. Herhalen mag geen duplicaten veroorzaken. | Gedekt | M91–103 | 3 | Vrijgavebewijs, bij onderbreking geen tweede doel | M25 M30 | Core | Regie 4 |
| 91 | 6. Sluit overige apparaten gecontroleerd aan. Bewaar oude bronnen alleen-lezen gedurende een nog vast te leggen herstelperiode. Stel bij terugkeer ook alle nieuwe wijzigingen veilig. Wis niets automatisch. | Open | M47–51 | 3/13 | Geen automatisch wissen, hersteltermijn als evaluatiemoment | M16 U07 | Generatie | D6 |
| 93 | Na volledige installatie en inrichting moeten alle acht schermen, lokale toegang, opslaan, heropenen, berekeningen met aanwezige gekwalificeerde bronnen en back-upexport zonder netwerk werken. Test ook na volledig afsluiten. Ontbrekende dekking blokkeert alleen de betreffende berekening. Lever vrijgegeven jaarpakketten vanaf 2019 lokaal mee. Controleer herkomst, integriteit en compatibiliteit vóór activering van updates. Behoud de vorige geldige versie bij fouten. Verzend geen persoonlijke invoer bij openbare updates. | Uitbreiding | A124–152 F86–96 | 2–13 | Offline koude start, acht schermen, lokale pakketversies en export | U02 U03 F18 | Core worker | Regie 8 |
| 95 | Onderscheid lokaal opgeslagen, synchronisatie wacht, gesynchroniseerd, conflict en opslagfout. Toon laatste succesvolle synchronisatie. Test ook instellingen tijdens geplande synchronisatie. Bij concurrerende wijzigingen aan dezelfde waarde blijven basis en beide varianten beschikbaar. Automatisch combineren mag alleen bij bewezen verenigbaarheid. Synchronisatie vervangt geen herstelkopie. | Deels | A114–122 | 2/10 | Vijf statussen en tijd laatste inhoudelijk bevestigde GET | M26 S14 U05 | Core CAS | Regie 5 |
| 99 | Gebruik eerst fictieve gegevens. Houd één gebruikersronde met één verslag. Registreer per proef versie, apparaat, verwacht en werkelijk resultaat, bewijs, geslaagd/mislukt/niet uitgevoerd en vervolgactie. Een hertest van een defect blijft onderdeel van hetzelfde dossier. | Wijziging | B18 | 13 | Eén dossier met hertest op definitieve kandidaat | U01–08 | Praktijkpoorten | D4 |
| 103 | U01 &#124; Test op iPhone en iPad in Safari en geïnstalleerd, Windows Chrome en Edge. Open alle acht schermen. &#124; Zelfde cijfers en functies, geen overlap of afgekapte bedragen. Controleer beide iPad-standen, mobiel toetsenbord en Windows 100/125/150%. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U01 | Vrijgavekandidaat | D4 |
| 104 | U02 &#124; Zet netwerk uit, sluit af, heropen, ontgrendel en wijzig loon en lasten. Sluit opnieuw af. &#124; Wijzigingen blijven aanwezig, lokale status klopt. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U02 | Vrijgavekandidaat | D4 |
| 105 | U03 &#124; Open offline historie, koopkracht, simulator en prognose. Exporteer back-up. &#124; Aanwezige regels werken, ontbrekende bronnen herkenbaar, feiten ongewijzigd. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U03 | Vrijgavekandidaat | D4 |
| 106 | U04 &#124; Voer de rekenvoorbeelden uit en wijzig een percentage vanaf een nieuwe maand. &#124; Uitkomsten kloppen en historie blijft intact. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U04 | Vrijgavekandidaat | D4 |
| 107 | U05 &#124; Wijzig op twee apparaten verschillende posten, daarna hetzelfde bedrag. Verbind opnieuw. &#124; Beide onafhankelijke wijzigingen blijven, conflict zichtbaar, drie apparaten gelijk na oplossing. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U05 | Vrijgavekandidaat | D4 |
| 108 | U06 &#124; Onderbreek proefmigratie, hervat, annuleer en herstel in een afgeschermde testomgeving. &#124; Geen verlies, dubbele import of onbedoelde activering. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U06 | Vrijgavekandidaat | D4 |
| 109 | U07 &#124; Open oude testversie na overstap en probeer wijzigingen aan te leveren. &#124; Nieuwe administratie blijft beschermd. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U07 | Vrijgavekandidaat | D4 |
| 110 | U08 &#124; Controleer oude en nieuwe saldi, historie en herstelverslag. &#124; Geen onverklaard verschil. Werkelijke migratie vereist apart akkoord. | Nieuw | B18 M53–74 | 13 | Eén gebruikersronde naast technische regressie | U08 | Vrijgavekandidaat | D4 |
| 112 | Automatiseer daarnaast opslagfouten, beschadigde bronnen, sessieverloop, verwijderconflicten, onvolledige updates, fiscale grenswaarden en regressies. Laat ontwerp, fiscaliteit, opslag, schermen en eindresultaat gericht onafhankelijk beoordelen. Behoud bestaande strengere eisen. | Gedekt | B9–26 | 2–13 | Automatiseer fouten en behoud onafhankelijke controles | S01–17 F1–18 | CI | Alle reviewers |
| 114 | Voorlopige prestatieproef normaal/groot met 100/1.000 lasten, 1.000/20.000 prijswijzigingen, 120/600 loonregistraties, 10.000/100.000 mutaties, 500/10.000 waarderingen, 10/100 doelen en 25/500 scenario’s. Richtwaarden in seconden voor dashboard na ontgrendeling 1/3, schermwissel 0,3/1, berekening 0,2/1, grafiek 0,5/2 en opslag 1/3. Leg meetmethode en apparaten vóór acceptatie vast. | Nieuw | B26 A126–128 | 2/13 | Twee volumeklassen en vaste meetprocedure naast 10%-review | P1 | Quota | D5 |
| 118 | VL1-R2-20261230-C49BB46C-7F31.md en PWA-Regie-VL1-R1a-20261230-C49B-8E71.md betreffen een eerdere kandidaat. Controleer bij toepassing op de nieuwe versie wat aantoonbaar gelijk is gebleven. | Gedekt | B90–127 | 1 | Bind oude conclusies aan exacte versie | Diff | R1 R2 Regie | D5 |
| 119 | VL1-FISC-AUD-20261230-3164802-9D72.md beoordeelt de fiscale afbakening inhoudelijk positief onder voorwaarde. Onafhankelijk deskundig fiscaal oordeel en afzonderlijke ontwerpacceptatie blijven open. Onderscheid loonheffing en jaarlijkse inkomstenbelasting. Geen feitelijke uitkomst buiten bewezen dekking. | Gedekt | F62 B9 | 1/4/5 | Menselijke grensbeoordeling blijft open | F1–18 | Fiscalist | FG01 |
| 120 | Controleer #55, N05, D34.4/D35, hosting, persoonlijke bestemming, opslagcontract, Core-release en appmandaat vóór VL2. Controleer schrijfstop en herstel vóór VL3. De eerder genoemde IndexedDB-keuze is een voorkeur. | Gedekt | A95–152 B72–88 | 2/3 | Nieuwe officiële release en normbesluit verplicht, IndexedDB voorkeur | S08–17 M01–30 | Regie 1–8 | D7 |
| 121 | Bevestig oorspronkelijke rekeningregels, exacte schermdetails, gewijzigde testmomenten, gewichten en hersteltermijn in het wijzigingsvoorstel. Dit dossier bevat geen uitgevoerde testresultaten. | Open | B5–34 | 1 | Bundel resterende keuzen, geen stilzwijgende aannames | D1–7 | Geert | D1–7 |

## Correctieronde op cc2b67d · VL13-AUD-20261230-CC2B67D-645B

De 59 bronregels hierboven blijven de vergelijking met de eerdere overdracht. Deze aanvulling bepaalt de actuele uitleg. Geert bevestigde A–E van het correctieplan (los van de gelijknamige conceptbesluiten). Alle gewichten en keuzes D1–7 en G01–08 blijven behouden. REG-13-01 verduidelijkt regels 17, 66–67, 74, 82 en 106 via K1/U04. REG-13-02 vult 63, 68–69, 95, 107 en 112 aan. Regels 16, 30–42, 44, 50–59, 65, 75–80, 86–93, 99 en 114 krijgen aanvullende eisen via de onderstaande poorten en de domeindocumenten. Historische oordelen gelden uitsluitend op hun eigen versies.

### Contractpoort VL2

De exclusief gereserveerde VL-appschrijver is de enige eigenaar van rekeningcontract 1. Leg wijzigingen als nieuwe contractversie met compatibiliteit en regressiediff voor. Ontwerp in VL1, technische realisatie pas aan het einde van afzonderlijk geautoriseerd VL2 na infrastructuurcontrole, zonder import of schermbouw. Laat onafhankelijke domein- en opslagbeoordelaars K1–7, X01–15 en FIN-X16–20 met synthetische fixtures, conflicten en onderbrekingen tegen dezelfde versie toetsen. Geert beslist over vrijgave na positief bewijs. Tot die tijd geen gebruik door VL6, VL10 of VL11. VL3 houdt bronmapping apart. Parallel werk aan VL10 en VL11 alleen voor onafhankelijke delen na hun eigen voorgangers. VL12 vereist beide resultaten. VL13 herhaalt de volledige keten. Geen nieuwe fase of extra gewicht.

### Toepasselijkheid · REG-13-02

Elke nieuwe opslagsoort erft de relevante foutproeven. Selecteer vóór iedere uitvoeringsfase per id, opslagsoort, contractversie en kandidaat de varianten met eigenaar, motivering van uitsluiting en vereist bewijs. Geen ongedocumenteerde vrijstelling. Het register omvat 139 behouden gevallen en 15 aanvullende X-gevallen plus vijf FIN-X-gevallen (159 hoofdproeven). K1–7, P1 en de oorspronkelijke V/CR-regressies blijven apart. Alle nieuwe uitvoeringen staan open.

| Gegevens of route | Fase en eigenaar | Minimale herhaling naast oorspronkelijke tests |
|---|---|---|
| Toegang, generatie, bestemming, worker en herstel | VL2,3,6–13 app en Core | S01–17, EXTRA-S08–17 op iedere toepasselijke oude én persoonlijke doelroute per beveiligingsgrens. S11 inclusief REG-01. Lokale pakketinstallatie VL4–5 apart F7–18 |
| Tweebronnenimport en historie | VL3,10,13 migratietester | M01–30 en EXTRA-M17–30, V01–06, CR01–09. M17 plus geïsoleerde herstelproef vóór M03 |
| Loon, bijdragen en rekeninggroepen | VL6,10,13 domeintester | L01–15, EXTRA-L01–15, M08–11/26, S01–17, X01–09/12–15, FIN-X16/18 |
| Historie, index en simulator | VL4,5,7–9,13 rekenreviewer | F1–18, EXTRA-F7–18, L01–15 en EXTRA-L naar bereik, X09/12/13. Geen kluiswrite voor zuivere berekening |
| Waarderingen, leningen, eigendom, schuldstanden | VL11 en VL13 opslagtester | Per type S01–17 en EXTRA-S, M04/05/09–11/13/26/30, EXTRA-M21/23–25/28–30, CR01–09, K2–4, X02–04/07/11/15, FIN-X17/19/20 |
| Doel, allocatie, prognose en reservering | VL12 en VL13 opslagtester | Per type dezelfde opslagreeks als VL11 plus K5–7, X05–07/10/12/14–15 en FIN-X16–20. Twee offline allocaties €600 uit €1.000 geven €200 overschrijding. Bewaar beide versies en blokkeer samenvoegen |
| Integrale eindkandidaat | VL13 onafhankelijke testers en Geert | Alle toepasselijke oorspronkelijke en aanvullende ketens inclusief V/CR, K/X, P1, daarna één persoonlijke ronde U01–08 |

VL11/12 herhalen per type bewaren, heropenen, tweezijdige mutatie, verwijderen, verkeerd doel, quota, offline herstart, synchronisatie en herstel. Beproef X06 tevens met verschillende id’s en na herstel. Pas brongebonden gevallen alleen toe op bronroutes, analoge conflicten op het nieuwe doel. Behoud strengere eisen en bewijs ook bij technische hertest op de eindversie.

De contracttoets in VL2 geldt voor elk K-, X- en FIN-X-geval zonder import, schermbouw of fiscale engine. Dit is een afzonderlijke voorwaarde naast alle latere toepasselijke proeven. Herhaal in VL10 alle gevallen geïntegreerd, inclusief X09 kalender en FIN-X18 met U04 als latere persoonlijke toets in VL13. Toets in VL6 inkomen en betalingen, VL11 vermogensobjecten, VL12 prognoses en VL13 de keten. Herhaal per nieuwe opslagsoort de toepasselijke S/M/EXTRA- en herstelvarianten.

### Historische poorten

Bronnen zijn ROADMAP, AGENTS, DECISIONS, docs/SYNC-CONCURRENCY-ACCEPTANCE.md en de formeel aangewezen governance met EXCEPTIONS. T betekent technisch, F fysiek, G persoonlijk besluit of proef door Geert. Alle onderstaande eisen blokkeren hun toepasselijke overgang zonder kandidaatbewijs of expliciet bevoegd vervangingsbesluit. Leg per proef ref, versie, apparaat, verwacht en werkelijk resultaat, afwijking, tester en bewijs vast. Geen oude PASS overdragen.

| Poort en eerdere stand | Moment en eigenaar | Bewijs op kandidaat |
|---|---|---|
| W6 basis iPhone Safari en Windows Edge, PRF-matrix open | VL2/13 F toegangstester | Herinstallatie, herkoppeling, PRF en wachtwoordfallback per apparaat |
| W43 basis en S06 fysiek deels aangetoond, rest open | VL2/3/10/13 T/F synctester | S01–07, V01–06, CR01–09 inclusief derde kluis gesloten |
| W44 ROADMAP 23–24 oude route 13/13, afsluiting open | VL2/13 T/F app | Twee tabs zonder verlies of herleving, ook native Core |
| W45 ROADMAP 23–24 oude route 8/8 en 13/13, afsluiting open | VL2/3/13 T app | Bundel, echte synthetische lasten en blokkade oude clients |
| W46 ROADMAP 25 en tests/README 44 legacy UI dekt Core onvoldoende | VL2/7/10–13 T UI-tester | Core-mode naast legacy, vergrendelen en ontgrendelen, twee tabs en routes uit README |
| W47 en IR04 ROADMAP 12–17 strikte CSP en fysieke verificatie open | VL2/13 T/F beveiliging en apparaattester | Controleer lokale fonts, SheetJS en externe scripts, CSP bij QR, export, sync, schermen en offline herstart |
| W48 ROADMAP 22 tweecodepraktijk open | Technische apparaatproef vóór echte gegevens (VL3). Persoonlijk deel mag na livegang, in VL13 · F app | Bronbaseline, twee apart geautoriseerde codes zonder PIN of wachtwoord, v2-compatibiliteit, tekst, verkeerde kluis, verval, replay, tweede fout, rollback, passkey |
| W49 ROADMAP 21 3.10.3 praktijk open | Technische apparaatproef vóór echte gegevens (VL3). Persoonlijk deel mag na livegang, in VL13 · F app | iPhone, iPad en Windows, upgrade vanaf 3.10.2, last wijzigen en direct wachtwoord wijzigen, herstart, met nieuw wachtwoord last controleren, tweede apparaat, offline herstart |
| D20, D21 en DATA_NEEDS geldend | Elke PR G Geert, VL2/3/13 T/F app | Afzonderlijk akkoord per exacte kandidaat, twee bronautorisaties en oudere-clientbarrière |
| WP5-AF01/02 bestaande afwijkingen | VL2/13 T/F Regie en app | #7/11/12 schil en koppeling op officiële pin |
| IR05 open ketenrisico | Iedere CI en VL13 T beheer | Controleer dependency-integriteit, geen volledige hashlock afleiden uit Playwright-pin |
| IR08 kopieën afgehandeld, inhoud geldt | VL2/7/13 T/F UX | HTML, toegankelijkheid en schermregressie |
| IMP-D4 specifiek historisch, T0–T4 en H-poorten behouden | Elke toepasselijke fase T/F app en Regie | Bronupdate zonder wissen, volledige toepasselijke controles vóór overgang |
| IMP-T5 uitsluitend historisch uitstel | Vóór toepasselijke vrijgave G Geert | Geen overdracht van uitstel, persoonlijk bewijs of expliciet vervangend besluit |
| WP9.6 en WP9.10 open volgens EXCEPTIONS 6deafef6, T5 uitgesteld en niet uitgevoerd | VL13 en vrijgave T/F Regie | WP9.10 wacht op werkelijk bewijs. Oorspronkelijke voorwaarden per ref, geen vrijstelling |
| VL-REL-01 geblokkeerd en T6 toekomstig | Release en na afzonderlijke publicatie T/G beheer en Geert | Geen release.py via geblokkeerde route. Controleer gepubliceerde bytes en opstart pas bij toegestane uitgave |

W44/45 vereisen aparte historische releaseafsluiting na toestemming. W48 en W49 eerst afzonderlijk op de eigen historische basis, daarna toepasselijke doelregressie. Alle doelpoorten blijven open. D20 vereist bij vrijgave één versiecommit, lokale en verplichte controles op de exacte kandidaat en afzonderlijke besluiten voor acceptatie, merge en publicatie. Persoonsgebonden eisen blijven op hun oorspronkelijke moment tenzij bevoegd opgevolgd. Voor de persoonlijke delen van W48 en W49 is dat gebeurd met het besluit van 1 januari 2027. Vóór echte gegevens blijven verplicht: de technische apparaatproeven, de onafhankelijke beoordeling, een geslaagde PROEF-1 en apart akkoord van Geert.

P1 gebruikt vooraf onafhankelijk vastgelegde synthetische sets met hash, vaste apparaatmodellen, OS, browser en installatiemodus. Meet koude netwerkloze start tot vergrendelscherm, ontgrendeling zonder menselijke invoertijd en dashboard na ontgrendeling apart. Rapporteer per combinatie alle 20 ruwe tijden, fouten, mediaan, p95 en bytes inclusief piek, quota-uitval en teruggelezen herstel. Vergelijk met dezelfde baseline en behoud de bestaande 10%-review. Toets iedere eerder genoemde grens per apparaat afzonderlijk. Mislukte koude start, gegevensverlies, onverklaarde regressie of overschrijding vereist herstel en hertoets. De waarschuwing op 80% bewijst geen veilige capaciteit.

### Traceermatrix van de correctie

Status betreft documentatie. Alle uitvoering en onafhankelijke hertoets staan open. De nieuwe Excel-overdracht staat buiten de repository.

| ID | Ontwerpantwoord en bewijs | Eigenaar en resterende poort |
|---|---|---|
| VL13-R01 | LOON K1, U04, X13, REG-13-01 | Financiën, herbereken grondslag |
| VL13-R02 | README gezamenlijke validatie, X06–07 | Core en app, atomaire groepscontrole |
| VL13-R03 | LOON perspectieven, X03–04/11/14 | Financiën, bewijs van eigendom |
| VL13-R04 | LOON ankers, X01–02 | App, overlap en grenscontrole |
| VL13-R05 | LOON verdeling, X05/12 | Financiën, toewijzing en reversals |
| VL13-R06 | LOON kalender, X08–09 | Rekenreview, centbehoud |
| VL13-R07 | LOON prognose, X10–14 | Financiën, minimum en quote |
| VL13-R08 | MIGRATIE M03, Excel S01–07 | QA, vergelijk bronvelden en historie |
| VL13-R09 | Contractpoort VL2 | App en onafhankelijke reviewers, vrijgave open |
| VL13-R10 | Historische poorten en toepasselijkheid, REG-13-02 | Testeigenaars, praktijkbewijs open |
| VL13-R11 | Overdracht PR #56 en concept Regie | Schrijver voor PR, centrale registratie open bij Regie |
| VL13-R12 | README bestemming en generatie | Regie en Geert, norm, hosting en nieuwe release open |
| VL13-R13 | MIGRATIE vrijgave per operatie | App en Core, bronveiligheid open |
| VL13-R14 | FISCAAL menselijke grensbeoordeling | Fiscalist FG-01 en Geert, open |
| VL13-R15 | FISCAAL pakketacceptatie, README offline en P1 | Core en app, herkomst en metingen open |
| VL13-R16 | README functie naar scherm | UX, hardware en detailcontrole open |
| VL13-R17 | LOON afsluiting, X15 | Financiën, alle scopecombinaties |

Herbeoordeel alleen deze correcties en aantoonbare regressies op exacte head en tree. Behoud de eerdere oordelen binnen hun oorspronkelijke bereik. Formele voortgang blijft nul. Geen start VL2 of VL3. De nieuwe officiële Core-release is noodzakelijk en op zichzelf onvoldoende.

## Aanvullende correctie vanaf befab1d

Geert bevestigde de vijf aanvullende productkeuzes A–E van het correctieplan binnen zijn bevoegdheid. Deze verwijzingen wijzigen geen gelijknamige historische besluiten. Onderstaande ontwerpantwoorden wachten op onafhankelijke beoordeling. De 59 oorspronkelijke matrixregels behouden hun historische betekenis.

| Bevinding | Bewijs en proef | Resterende toets |
|---|---|---|
| FIN-01 + T01 | LOON FIN-X16, README T01, MIGRATIE M26 | App en Core, feitenbehoud en beveiligde conflictuitwisseling |
| FIN-02 | LOON FIN-X17, X03/04/11 | Vermogensreview, alle rechthebbenden |
| FIN-03 | LOON FIN-X18, K1/X05/U04 | Financiële review, doelstatus en afsluitdatum |
| FIN-04 | LOON FIN-X19, X10/12 | Prognosereview per rekening en kring |
| FIN-05 | LOON FIN-X20, K6/X14 | Financiële review, classificatie en perioden |
| T02 + REG-13-03 | VL2-contractpoort, Excel Proeven en K en P, X09 in VL10 | QA en Regie, vergelijk fasen en versie |
| T03 + REG-13-04 | Historische poorten en Excel Poorten | QA en Regie, vergelijk open status met EXCEPTIONS |
| T04 | README aanvullende acties en regressies | UX, vindbaarheid en veilige export |

## Verwerking herbeoordeling van 2 januari 2027

Onafhankelijke herbeoordeling van `01a65e96ca8a5d4a03c17929d6cd24b7b1bcc74a`: richting GO, acceptatie en bouwen NO-GO. Geert nam daarna de besluiten in lokaal [D24](../../DECISIONS.md). Claude nam de taak over van [PR #56](https://github.com/Gertjun/vaste-lasten/pull/56#issuecomment-8303737662). De antwoorden hieronder zijn door de schrijver ingevuld en zijn op `d2be5d7` onafhankelijk getoetst met GO. Geert accepteerde het ontwerp daarna in lokaal [D25](../../DECISIONS.md). FG-01 blijft open. Oudere tabellen in dit bestand houden hun historische tekst. Waar zij een volledige schrijfstop of convergentie via de oude synchronisatie noemen, geldt deze tabel. Dat geldt ook voor oudere passages in README, LOON en MIGRATIE.

| Bevinding | Antwoord | Plaats | Wat open blijft |
|---|---|---|---|
| N1 partner | Gebruikte de app nog niet, geen verlies en geen medewerking nodig. Gevolg benoemd | README, Partner. MIGRATIE stap 1 | Controle op andere toegang vlak vóór de overstap, AGENTS bij uitvoering |
| N2 schrijfstop (ook R05) | Online blokkeren, per apparaat een kopie, achteraf vergelijken. Lokale wijziging op een oud apparaat is aanvaard risico | MIGRATIE, stappen 2, 3, 4, 9 en 10 en Online blokkade | Bevroren versie en gedrag op iPhone zijn niet beproefd. Gedeeld token moet Geert nagaan |
| N3 online opslag (ook R01, R16) | Gesplitst in VL2a en VL2b. GitHub-teksten zijn geen keuze. Geen beheerrecht voor de app in de overstap | README, Twee fasen. Hierboven bij VL2 | Hele ontwerp van VL2b, inclusief aanbieder en onafhankelijk apparaatregister |
| N4 archieven | Eén eigen archiefwachtwoord voor alle archieven, oude kluizen houden daarbinnen hun eigen slot | MIGRATIE, Archiefwachtwoord, ARCH-01–08 | Bouw en proeven |
| N5 weg terug | Aparte publicatieplek, oud adres blijft, voorbereide terugvalversie, nieuw token nodig | MIGRATIE, Weg terug en P8 | Keuze van het webadres en proef op het oude adres |
| N6 latere besluiten | Overgeslagen gebruikersproef, D49 en Core-PR #124 verwerkt. PROEF-1 toegevoegd | D24, hieronder en README | Zie lezing hieronder |
| N7 bewijsstukken | Staan al in GitHub, op een aparte branch. Vindplaats en controlegetal vastgelegd | Hieronder | Toetsing door de beoordelaar. De branch mag niet weg vóór acceptatie |
| N8 één wachtwoord | Waarschuwing, bevestiging en extra invoer bij aanmaken | README, Twee fasen, LOK-08 | Bouw en proef |

**Overgeslagen gebruikersproef.** Geert sloeg op 1 januari 2027 de fysieke gebruikersacceptatie vóór de komende livegang over ([issue #61](https://github.com/Gertjun/vaste-lasten/issues/61#issuecomment-8289981352)). De status is **niet uitgevoerd**, niet geslaagd. Lezing in dit ontwerp: U01–U08 en de persoonlijke delen van W48 en W49 hoeven niet vooraf te gaan aan die livegang en kunnen daarna in VL13 worden vastgelegd. Het besluit gaat niet over het overzetten van gegevens. Daarvoor geldt PROEF-1 wel als voorwaarde. Technische apparaatproeven, automatische controles en onafhankelijke beoordeling blijven verplicht. Het moment van de echte overstap verandert hierdoor niet vanzelf. Het programma houdt die beslissing bij VL13, eerder kan alleen met een eigen besluit van Geert.

**Bewijsstukken (N7).** De eerdere rapporten R1, R2, Regie, fiscaal, VL13-AUD, de technische en financiële hertoets en het Excel-register met 159 proeven staan in [VL13-01a65e9.zip](https://github.com/Gertjun/vaste-lasten/blob/70815537a746a8ac4f38958b6b2689df48ab4525/VL13-01a65e9.zip) op branch `overdracht/vl13-01a65e9`, commit `70815537a746a8ac4f38958b6b2689df48ab4525`. SHA-256 van de zip is `2b5a87d0f9d53dea35253fb665a20bf41329b4ae96fd5b9395d79721b39fa6c2`. De rapporten staan in `Bronnen/`, het register is `VL13-Testregister.xlsx`. ARCH-01–08, LOK-01–10 en PROEF-1 staan nog niet in dat register en worden bij de start van VL2a toegevoegd. Het getal 159 geldt dus voor de stand van 30 december 2026.

### Herstelpunten uit de toets van c549d79

De onafhankelijke toets van PR #63 op `c549d7933c1b6067b6c756a73a2aa5e25b483147` gaf GO op de richting en NO-GO op acceptatie tot vier punten zijn hersteld. De hertoets op `d2be5d71356403c81cdff327a481a91e066dcc20` sloot alle vier en gaf GO op ontwerpacceptatie.

| Punt | Antwoord | Plaats |
|---|---|---|
| B1 bewijs van de blokkade | Vóór de kopie alleen via de tokenlijst op GitHub, geen oud apparaat openen. PROEF-1 aangepast | MIGRATIE, Online blokkade, P2, P3 en P7 |
| B2 bevroren versie | Eigen stap 3 met apart akkoord, gevolgen en controle per apparaat. Handelwijze bij een oude cache | MIGRATIE, stappen 3 en 4, Keuzescherm verschijnt niet |
| B3 browseropslag | Beginscherm verplicht op iPhone en iPad, status van blijvende opslag zichtbaar, nooit stil een lege kluis. WebKit-regel aan de bron getoetst | README, Opslag in de browser, LOK-09 en LOK-10 |
| B4 oude regels | Online autoriteit beperkt tot VL2b, convergentie en schrijfstop aangepast, W48 en W49 gelijkgetrokken | MIGRATIE, Vrijgave per operatie. README, offlinecontract en Conceptterugkoppeling. Hierboven bij Historische poorten |

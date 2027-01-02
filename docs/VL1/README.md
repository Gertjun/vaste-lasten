# VL1 · Persoonlijke administratie, loon, planning en vermogen

Uitgebreide ontwerpkandidaat VL1–VL13 op basis van VL1-R1a. Geert bevestigde de planningsbasis, het hybride rekeningmodel en de lokale ontwerpkeuzes. Op 2 januari 2027 kwamen daar vier besluiten over de overstap bij: [eerst één apparaat](#twee-fasen--eerst-één-apparaat), online blokkeren met vergelijking achteraf, een korte proef vooraf en geen gevolgen voor de partner. **Status:** ontwerp geaccepteerd door Geert op 2 januari 2027, op commit `d2be5d7` ([D25](../../DECISIONS.md)). FG-01, het oordeel van een menselijke fiscalist over het loondeel, staat open. Daarom is pakket VL1 nog niet voltooid. Geen mandaat voor VL2–13. Zie [programma, beoordeling en wijzigingsmatrix](BESLUIT.md), [rekeningcontract en rekenvoorbeelden](LOON.md), [migratie](MIGRATIE.md) en [fiscale grenzen](FISCAAL.md).

## Controlebasis

[App](https://github.com/Gertjun/vaste-lasten/tree/829ac326cbcd52391bd1ef22a2e4d41cef4db2d0) tree a8c59912e0852d609e7b4359e83a7074f460c862, 3.10.3. Main gelijk aan opdracht. Open PR #51 alleen setup-node, geen overige open issues vóór reservering, governance/wp5-apps op 11f12d59 en Dependabot op 14cdf5ba. Geen app-release via Releases aangetroffen. Twee groene runs op basis, waaronder [52391612931](https://github.com/Gertjun/vaste-lasten/actions/runs/52391612931). README Stand liep achter op het register. Geen uitspraak over installatie op apparaten.

[Regie](https://github.com/Gertjun/PWA-Core/tree/b1636a6dca44657603d532986f37c3ee10630d61/docs/governance) · HANDOVER, DEVELOPMENT-REGISTER, PARALLEL-DEVELOPMENT, CORE-INTEGRATION-PLAN en project-instructions/Vaste-Lasten. Geen actieve VL-reservering gevonden. [Reservering #54](https://github.com/Gertjun/vaste-lasten/issues/54) geldt lokaal voor ChatGPT VL1-20261229-6ceef08a. Geen centrale registratie geclaimd. R1a vervolgt dezelfde reservering zonder schrijverswissel op concept-PR #56 vanaf 9c44a6a264038119c5cbf25c12b1619d01542615, tree 9c4cb4b51e27b01714eb769023a20aa2a250ca8e. #55 blijft open. App-main en Core-main zijn ongewijzigd.

[Norm 9 december](https://github.com/Gertjun/PWA-Core/tree/6deafef6ffb1c30d7128018c91231f1fd9d675b1/docs/governance) tree e088a617d583dc9827bd6c9fabbfe6715a0f07a3 volgens PROGRAMMA-STATUS, met D43/D44 en overdracht D47. INDEX, WORKFLOW, EXCEPTIONS en sources voor UX/HTML samen toepassen met strengere lokale AGENTS, CLAUDE en besluiten. Historische kandidaatkoppen geven geen vrijstelling. IR08 is afgehandeld voor externe documentatiekopieën. De HTML- en UX-eisen blijven gelden, zie AGENTS.md slot en [COORDINATION-VALIDATION](https://github.com/Gertjun/PWA-Core/blob/b1636a6dca44657603d532986f37c3ee10630d61/docs/governance-program/COORDINATION-VALIDATION.md#L116).

## Huidige grenzen en te vervangen afhankelijkheden

| Vindplaats op basis | Gedrag nu | Ontwerp en regressiebewijs |
|---|---|---|
| js/multi-vault-adapter.js, js/vastelasten-core.js | Default pwa-core-v1/samen.json en eigen-p1.json of eigen-p2.json, benoemde workspace met eigen paden en prefixes. Drie mogelijke domeinen, twee actief. Schema 1–4, startYm vanaf 3, monthClosures vanaf 4 | Alleen geselecteerde combinatie lezen. Controleer workspace, eigenaar en domein afzonderlijk. Behoud tests/multi-vault-adapter.test.mjs, tests/empty-core-setup.test.mjs, tests/empty-core-runtime.test.mjs, tests/vastelasten-core.test.mjs als bronproeven |
| js/app.js, index.html | Kluiskeuze, gebruiker, twee wachtwoorden, oude synchronisatie en lokale voorbeelden. shareMyIncome kopieert prof.income naar samen.inc bij start/sync | Nieuwe start zonder partnerlogin, gedeelde inkomenswrite, oude instellingen of legacy-import. Ook geen indirecte write bij pagehide, herstel of automatisch opslaan |
| js/bundle-biometric.js, js/vastelasten-core.js, js/core/pair.js en oudere adapter js/device-pairing.js | Persoonsbundel, twee v3-codes, workspacecontrole en v2-route | Eén nieuwe apparaatregistratie en één code per koppeling. Oude codes uitsluitend in oude context. tests/device-pairing.test.mjs, tests/password-change.test.mjs uitbreiden |
| js/backup-restore.js, js/conflict-review.js, js/month-close.js | Herstel per actief paar, reviewtaken en besluiten, onveranderlijke afsluitingen per domein | Eén hersteltransactie, twee financiële scopes. Behoud reviewgeschiedenis en alle ouders. tests/backup-restore.test.mjs, tests/conflict-review-merge.test.mjs, tests/core-review-sync.integration.test.mjs, tests/deletion-acceptance.test.mjs |
| js/app.js, ARCHITECTUUR.md, docs/SYNC-CONCURRENCY-ACCEPTANCE.md | Per store opslaan, wijzigingen, wachtrij, tabbladen, geschiedenis, verdeelsleutel, scenario en export | Eén revisie, consistente leesversie voor alle schermen. tests/sync-store.test.mjs, tests/core-sync-scheduling.test.mjs, tests/equal-timestamp-merge-probe.test.mjs en tests/ui/test_bijdrage.py en tests/ui/test_tabbladen.py |
| sw.js, manifest.webmanifest, docs/PWA-PILOT-FASE-4.md | Offline shell, versies, update en cache-isolatie | Alleen statische assets cachen. tests/cache-isolation.test.mjs, tests/ui/test_verse_precache.py en tests/ui/upgrade_pilot.py met echte oude baseline en synthetische inhoud |

## Doelarchitectuur

Eén actieve administratie per installatie. Bij meerdere administraties eerst expliciet één paar kiezen. De overige blijven onaangeroerd. Privé en samen zijn financiële labels binnen één autorisatiegrens. Wie de doelkluis opent ziet alles. Partner is uitsluitend een rekenrol met netto maandinkomen en bijdrage. Historische betaler en verrekeningen blijven leesbaar.

    Eigen apparaat → nieuwe Core-sessie → domeinvalidatie → versleutelde lokale kluis
                                             ↓                       ↕
                                   weergave en berekening     versleutelde back-up (fase 1)
                                                              één privébestand (fase 2)
    Bronpaar → alleen-lezen momentopnamen → gecontroleerde import → nieuwe kluis

Voorstel na afzonderlijke afwijking van het huidige hostingbesluit D18. Kies voor gevoelige nieuwe gegevens een afzonderlijke vertrouwde HTTPS-origin en PWA-identiteit, met eigen scope, manifest-id, opslagprefix, serviceworker en passkey-context. Een pad op dezelfde origin beschermt niet tegen oude scripts. Dit vraagt een nieuwe installatie en overdracht via versleutelde bestanden. Hosting vereist apart besluit. Geen oude origin toegang via berichten, URL-parameters of gedeelde scripts. Geen gevoelige gegevens in logs, cache, titel, meldingen, telemetrie of standaard XLSX/CSV. Verberg scherm bij vergrendeling en maak afgeleide gegevens in geheugen vrij.

Nieuwe willekeurige vaultId en sleutel via officiële Core, nieuw uniek wachtwoord, apparaat-id per installatie, generatie per herstart van de administratie na herstel. Bind app, vaultId, generatie, domein en ondersteund schema aan gevalideerde inhoud. In fase 2 één nieuw privédoel met eigen minimale rechten en één bestand per actieve kluis, bijvoorbeeld `personal/<vaultId>/vault.json`. Weiger bestaande onbekende inhoud, oude accounts met gedeelde toegang en oude tokens. Geen dubbele synchronisatie. Nieuwe koppeling uitsluitend vanaf ontgrendeld eigen apparaat met verse Core v3-code, zichtbare bestemmingscontrole, lokale controle op eerder gebruik per ontvangend apparaat, verloop en bevestiging op leeg doel. Code geeft volledige toegang. Weiger afwijkende identiteit, lokaal herkende herhaling en bezette bestemming. Handmatig koppelen met nieuw wachtwoord blijft mogelijk. Passkey na succesvolle opening per apparaat inschrijven, wachtwoord en herstelkopie blijven nodig.

Oude apparaten kunnen oude gedeelde gegevens blijven lezen of wijzigen, ook na ontkoppeling. Een verlopen code of nieuw wachtwoord wist geen kopieën. Controleer toegangsrechten van de nieuwe opslag vóór upload. Bij twijfel uitsluitend lokaal blijven. Bij verlies toegang tot nieuw doel intrekken, synchronisatie pauzeren en na herstelcontrole naar verse sleutels en bestemming overgaan. Geen loon naar oude kluizen, ook niet bij terugval.

### Twee fasen · eerst één apparaat

Besluit van Geert op 2 januari 2027, zie lokaal [D24](../../DECISIONS.md). Dit gaat vóór teksten verderop die al van synchronisatie uitgaan.

| | Fase 1 · VL2a | Fase 2 · VL2b |
|---|---|---|
| Wat | Eén kluis op één apparaat, met een versleutelde back-up als bestand | Synchronisatie tussen eigen apparaten |
| Online opslag | Geen. Geen token, koppeling of verzoek met gegevens. Alleen de eigen appbestanden en goedgekeurde openbare updates | Nog te kiezen en apart te ontwerpen |
| Start | Na de centrale besluiten over opslag, schil en webadres en apart akkoord | Na een eigen ontwerp, beoordeling en akkoord |
| Gevolg | Andere apparaten hebben geen actuele gegevens. De oude app laat daar alleen de oude stand zien | Andere apparaten sluiten aan op de nieuwe kluis |

**Uitgesteld naar fase 2.** ‘Persoonlijke bestemming’, koppeling en intrekking, ‘Gemeenschappelijke basis en externe zekerheid’, T01 voor uitwisseling tussen apparaten en alle teksten over repository, branch, SHA, GET en PUT. Die teksten zijn eerder voor GitHub uitgewerkt en zijn geen keuze voor GitHub. Geert gaf op 1 januari 2027 de voorkeur aan iCloud en daarna Google Drive ([issue #55](https://github.com/Gertjun/vaste-lasten/issues/55#issuecomment-8290836016)). iCloud vraagt volgens het vervolgonderzoek een aparte CloudKit-app. Er is nog geen aanbieder gekozen. Fase 2 moet ook oplossen wie buiten de kluis bijhoudt welke apparaten nog mogen meedoen, en mag geen beheerrechten van de app eisen om dat te controleren.

**Al nodig in fase 1.** Kluis-id, generatie, operatie-id’s, revisies met ouders en verwijdermarkeringen zonder automatische opschoning. Zo kan synchronisatie later worden toegevoegd zonder de gegevens opnieuw om te zetten. Ook twee tabbladen op hetzelfde apparaat moeten in fase 1 veilig werken.

**Back-up in fase 1.** Zonder synchronisatie is de back-up de enige kopie buiten het apparaat.

- De back-up is één versleuteld bestand met de volledige kluis, inclusief historie, afsluitingen, verwijdermarkeringen en onbekende velden. Hij opent met het kluiswachtwoord van het moment waarop hij is gemaakt.
- De app telt een back-up pas als gecontroleerd nadat het bewaarde bestand opnieuw is gekozen en geopend. Het delen of opslaan van een bestand alleen is geen bewijs.
- Toon op het overzicht ‘Alleen op dit apparaat’, de datum van de laatste gecontroleerde back-up en het aantal wijzigingen daarna. Voorstel: herinneren na 7 dagen met wijzigingen, een blijvende melding na 14 dagen. Invoer wordt niet geblokkeerd.
- Vraag altijd een gecontroleerde back-up direct na activatie, vóór een app-update met een nieuw gegevensformaat, vóór een wachtwoordwijziging en vóór herstel. Maak na een wachtwoordwijziging meteen een nieuwe.
- Bewaar hem buiten het apparaat. De oude gegevensopslag op GitHub is daarvoor niet toegestaan.

**Opslag in de browser.** De kluis staat in browseropslag en die kan verdwijnen zonder dat je iets wist. Volgens [WebKit](https://webkit.org/tracking-prevention/) wist Safari opslag die een website met JavaScript maakt na zeven dagen zonder gebruik van die website. Een app op het beginscherm is daarvan uitgezonderd en heeft eigen opslag, los van Safari. Voor blijvende opslag moet de app toestemming vragen. WebKit beslist daar [zelf over](https://webkit.org/blog/14403/updates-to-storage-policy/) en let onder meer op of de app vanaf het beginscherm is geopend. De bron is geraadpleegd via een opgeslagen kopie van 1 januari 2027 (UTC). Het gedrag op de eigen apparaten is nog niet beproefd.

- Op iPhone en iPad is installatie op het beginscherm verplicht. In een gewoon Safari-tabblad maakt of herstelt de app geen kluis voor echte gegevens en legt zij uit hoe je installeert.
- De app vraagt om blijvende opslag en toont of die is toegekend. Is dat niet zo, dan blijft een waarschuwing staan en vraagt de app vóór de eerste echte invoer een gecontroleerde back-up en een uitdrukkelijke bevestiging.
- Ontbreekt de kluis terwijl er wel een spoor van is, dan meldt de app verlies en biedt zij herstel aan. Is alles weg, ook dat spoor, dan kan de app verlies niet van een nieuwe installatie onderscheiden. Daarom toont een lege start altijd eerst de keuze ‘Back-up terugzetten’ of ‘Nieuwe kluis’. De app maakt nooit vanzelf een lege kluis.
- Blijvende opslag vervangt geen back-up. De app verwijderen of websitegegevens wissen verwijdert ook de kluis.

**Ander apparaat of verlies.** Zet de laatste back-up terug op een leeg apparaat. De app toont de datum, waarschuwt dat latere wijzigingen ontbreken en laat bevestigen dat het vorige apparaat niet meer wordt gebruikt. Het herstel krijgt een nieuwe generatie. Zonder online controle kan de app niet verhinderen dat het oude apparaat toch verder wordt gebruikt. Komen er zo twee versies, dan voegt de app ze nooit vanzelf samen en toont zij de verschillen.

**Eén wachtwoord voor alles.** Loon, vermogen en lasten hangen aan één wachtwoord. Is dat kwijt en werkt ook de passkey niet, dan zijn de kluis en alle back-ups onleesbaar. Niemand kan dat herstellen. De app zegt dat bij het aanmaken, vraagt te bevestigen dat het wachtwoord buiten de app is bewaard en laat het daarna nog één keer invoeren vanaf een vergrendeld scherm. Een passkey is gemak en vervangt het wachtwoord niet. Het [archiefwachtwoord](MIGRATIE.md#archiefwachtwoord) is een ander wachtwoord.

| ID | Proef in fase 1 | Verwacht |
|---|---|---|
| LOK-01 | Alle schermen, opslaan, herstel en update met netwerkopname | Geen enkel verzoek met gegevens, token of kluis-id |
| LOK-02 | Synchronisatie of koppeling openen via menu, oude code, link of back-up | Niet beschikbaar, geen configuratie opgeslagen |
| LOK-03 | Back-up op leeg apparaat herstellen | Volledig gelijk, nieuwe generatie, waarschuwing over het oude apparaat |
| LOK-04 | Back-up van vóór een wachtwoordwijziging openen | Alleen het oude wachtwoord werkt, de app legt dat uit |
| LOK-05 | Bestand delen maar niet terugkiezen | Niet gemeld als gecontroleerde back-up |
| LOK-06 | Twee uiteengelopen kopieën van dezelfde kluis | Geen automatische samenvoeging, verschillen zichtbaar |
| LOK-07 | Twee tabbladen wijzigen tegelijk | Niets stil overschreven |
| LOK-08 | Kluis aanmaken zonder bevestigd wachtwoord | Geen invoer van echte gegevens mogelijk |
| LOK-09 | Blijvende opslag weigeren, en op iPhone en iPad openen in een gewoon Safari-tabblad | Waarschuwing blijft zichtbaar, back-up en bevestiging vereist. In het tabblad geen kluis voor echte gegevens |
| LOK-10 | Opslag deels en volledig wissen, daarna online en offline starten | Nooit stil een nieuwe lege kluis. Herstel uit back-up aangeboden en volledig gelijk |

Welke bestaande proeven bij welke fase horen staat in [BESLUIT](BESLUIT.md#verdeling-van-vl2-in-twee-fasen).

### Partner

De partner gebruikte de oude app nog niet. Er gaat dus geen toegang of invoer verloren en er is geen tweede persoon die aan de overstap moet meewerken. Gevolg van het ontwerp: alleen Geert houdt gezamenlijke lasten en verrekeningen bij. De partner heeft geen toegang tot de nieuwe kluis en ziet geen actuele stand, tenzij Geert die zelf laat zien. Partnernetto en bijdrage voert Geert in. Later toch eigen toegang voor de partner is een nieuw ontwerp, want wie deze kluis opent ziet ook loon en vermogen. De regel in [AGENTS](../../AGENTS.md) dat de app wordt gedeeld blijft gelden voor de huidige app en wordt pas bij de uitvoering aangepast. Vóór de overstap volgt de controle uit [MIGRATIE](MIGRATIE.md#overstap-op-één-leidend-apparaat), stap 1.

### Opslagkeuze en blokkades

[Pin v1.6.1](https://github.com/Gertjun/PWA-Core/tree/2ad6c6db9eb578568f93f2795d79b3550a94b18a) met manifest SHA-256 efc99990a697783019d5c60b3f95ccdb4c6195bd44aa7a7b0b4c663336aa5d22 blijft basis voor bronlezing en regressie volgens CONTRACTS, DECISIONS, PLATFORM-ACCEPTANCE en RELEASING. De huidige localStorage-route beperkt grotere historie en atomair omschakelen. D23 betrof de wachtwoordreparatie.

D34 punt 4 en D35 blokkeren ingebruikname en wijziging van de VL-schil, login, synchronisatie en opslag. Onderzoeksvoorkeur voor afzonderlijk te kwalificeren [v1.13.0](https://github.com/Gertjun/PWA-Core/tree/f43e8dd2a3f9df7f39903bddf8de02995612f4ff) met officiële IndexedDB-shell. v1.12.0 introduceert de opt-in, v1.12.2 corrigeert planning, v1.12.3 is vergelijkingsbasis voor v1.13.0 met minder herhaalde validatie. Validator moet zuiver en deterministisch zijn, zonder klok, netwerk of UI. Syncplan één keer gebruiken. Geen automatische terugval naar localStorage. Meet opslagpiek met twee kopieën, herstel en groei. Zonder ruimte of aantoonbaar correcte transacties geen overstap.

[PWA-Core PR #124](https://github.com/Gertjun/PWA-Core/pull/124) is op 2 januari 2027 gemerged als `8ae2f7e` (kandidaat 1.14.0, PWA-Core D50). Die herstelt #39, #40, #41, #43 en #47, en #42 deels. Er is nog geen uitgave met deze herstelpunten. Voor fase 1 zijn #39 en #40 vereist, voor fase 2 ook de andere. De keuze van de officiële uitgave volgt later.

[Regievraag #55](https://github.com/Gertjun/vaste-lasten/issues/55) vóór VL2. D48 heeft geen fysiek bewijs voor deze app. Herhaal Core ROADMAP #39–42 rond mislukte wachtwoordwijziging, reset tijdens opslaan, afmelden vóór eerste sync en afwijkende externe wachtwoordgegevens. Eis ongewijzigde oude toegang bij mislukking, geen herleving, geen verloren laatste apparaat en geen stil vervangen van toegang. Bij afwijking officiële oplossing afwachten. Geen lokale Core-fork of afgeleide toestemming voor pinwijziging.

### Schrijven, samenvoegen en herstellen

Elk commando draagt basisrevisie, unieke operatie-id en generatie. Controleer die binnen de lokale transactie met de actieve sessie. Bevestig lokaal pas na duurzame opslag van inhoud en wachtstatus. Bij afzonderlijke bevestigingen blijft de bewerking wachtend tot beide bewijzen na herstart overeenkomen. Zie [hervatting bij migratie](MIGRATIE.md). Verouderd tabblad herleest en beoordeelt opnieuw. Offline blijft lokaal bevestigd zichtbaar als wachtend. Remote eerst lezen, identiteit en minimumversie toetsen, bij vervanging alleen conditioneel met actuele SHA schrijven. Bij conflict opnieuw lezen en drieweg vergelijken. Bevestig alleen de verzonden revisie na teruglezen. Nieuwere edits blijven wachten. Blokkeer onbekende generatie of teruglopende historie tot herstelbeoordeling.

Identieke operaties eenmaal toepassen, onafhankelijke objecten combineren. Afwijkende versies van dezelfde registratie, delete tegen edit, overlappende loonintervallen of twee beslissingen worden expliciete review met beide varianten en ouders. Geen definitief totaal bij open conflict. Bewaar verwijdermarkeringen inclusief historie zonder tijdgestuurde pruning totdat alle relevante apparaten aantoonbaar voorbij die revisie zijn en een apart bewaarbeleid is goedgekeurd. De oude 180-dagenregel kan reeds verdwenen markeringen niet terughalen.

Herstel in afzonderlijke ruimte met wachtwoord, preview, huidige veiligheidskopie en revisiecontrole. Herstel als nieuwe versie met herkomst. Bij volledige vervanging nieuwe generatie en herkoppeling. Geen oude pending writes overnemen. Update uitsluitend na bevestigde opslag en kluissluiting, bij controllerwissel writes stoppen en opnieuw valideren. IMP-D4 behouden, nooit cache of kluis wissen. Nieuw domein met expliciet hoger schema en minApp op eerste geschikte release, ook vóór lokale write, import en sync controleren. DATA_NEEDS 3.1.0 alleen als historische grens interpreteren.

## Leesroute en afbakening

| Opdracht | Bewijs in deze kandidaat |
|---|---|
| §§1–5 | Deze inventarisatie, technische keuze en toegangsgrenzen |
| §6 | [Overgang, controleoverzicht en M01–30 en S08–17](MIGRATIE.md) |
| §§7, 9–11 | [Loonmodel, schermen, simulator en financiële integratie](LOON.md) |
| §8 | [Jaarmatrix en referentieproeven](FISCAAL.md) · geverifieerde publicaties en open bronvragen per jaar |
| §§12–15 | [Programma, vervangingsteksten, besluiten en reviewopdracht](BESLUIT.md) en [actuele overdracht met exacte refs](https://github.com/Gertjun/vaste-lasten/pull/56) |

Geen gereedmelding voor uitvoering. Vereist zijn onder meer afronding van de primaire broncontrole, onafhankelijke beoordeling, antwoord op de Core-vragen en afzonderlijke besluitvorming. Alle toekomstige testmatrices beschrijven acceptatie-eisen, geen behaalde uitkomsten.

## Contracttoets VL1-R1a

De twee kolommen beschrijven wat op de exacte ref aanwezig is. **C** betekent gedocumenteerd Core-contract, **I** een waargenomen implementatiedetail zonder zelfstandige contractgarantie en **—** geen aangetoonde voorziening voor dit doel. **A** is appwerk, **G** is een vraag aan Regie om een generiek contract of uitbreiding, **?** vergt bewijs. Geen van deze aanduidingen is toestemming tot integratie.

| Officiële ref | Commit | SHA-256 van core-manifest.json, lokaal nagerekend op Git-object |
|---|---|---|
| [v1.6.1](https://github.com/Gertjun/PWA-Core/tree/2ad6c6db9eb578568f93f2795d79b3550a94b18a/js/core) | 2ad6c6db9eb578568f93f2795d79b3550a94b18a | efc99990a697783019d5c60b3f95ccdb4c6195bd44aa7a7b0b4c663336aa5d22 |
| [v1.13.0](https://github.com/Gertjun/PWA-Core/tree/f43e8dd2a3f9df7f39903bddf8de02995612f4ff/js/core) | f43e8dd2a3f9df7f39903bddf8de02995612f4ff | 3544ff6b9286156756e6db704b7e2b1f4be56fb9ce6696256be90acb4c61fa46 |

| Functie | 1.6.1 | 1.13.0 | Nog vereist |
|---|---|---|---|
| Shell, navigatie, stijlen | C gedeelde componenten | C ook IndexedDB-keuze | A #7 toetsen na centrale toestemming, ? zwart thema |
| Lokale kluis en offline opslag | C Storage, VL gebruikt twee | C optionele IndexedDB per kluis | A eigen identiteit, ? quota, herstart en update |
| Wachtwoord, passkey, terugval | C per kluis, VL-bundel lokaal | C per kluis | A nieuwe inschrijving, ? #39–42 en platformproeven |
| Koppeling v2/v3 | C één v3-sleutel per code | C idem, I IndexedDB-invoer | A #11/12, G bestemming vóór eerste verbinding, ? intrekking |
| Wijzigingscontrole | C lokale revisie en flush | C bewaakte mutaties, I duurzame revisie in sessie | A herlezen bij conflict, ? bewijs over tabbladen, geen grens tussen origins |
| Remote synchronisatie | C ophalen, merge, voorwaardelijke PUT | C idem met gevalideerd plan | A basis en inhoudscontrole, G haak voor teruglezen vóór definitieve appmelding |
| Persoonlijk bestemmingsbeleid | — | — openbare keuze mogelijk | G uniforme blokkade op alle routes, ? privé en exclusiviteit |
| Gemeenschappelijke voorouder | — tweezijdige merge | — plan levert geen bewezen derde invoer | A versiegeschiedenis, ? herstel van ontbrekende basis |
| Verwijderingen | C Core-register | C Core-register | A eigen del-vertaling en behoud, G waar contract tekortschiet |
| Back-up en herstel | C herstel per kluis | C optionele reconciliatie, historie en preview | A archieven en controle, ? volledige reconstructie van beide bronnen |
| Staging, hervatten en activatie | — voor twee bronnen | I één bron of verse snapshot | A gescheiden activering, G ondersteunde hervatting vóór vrijgave |
| Instellingen en verzoeken | C kluisinstellingen | C optionele appmutator en lifecycle | A intrekken acties bij sessiewissel, G beleid mag niet te omzeilen zijn |
| Update en verlies van database | I VL-serviceworker | I IndexedDB-host en herstelstatus | A versiematrix, ? controllerwissel en verlies zonder herinitialisatie |
| Meerdelig transport | — | — | Eén bestand aanhouden, bij overschrijding blokkeren. G #46 apart |

**Bronnen bij de tabel.** Vergelijk docs/CONTRACTS.md op beide refs. In js/core van v1.13.0 toont indexeddb-shell-host.js:1159–1216 bewerkbare eigenaar, repository, branch, pad en publicOkay. indexeddb-vault-session.js:154–182 bereidt één snapshot voor en activeert die binnen dezelfde procedure. indexeddb-vault-storage.js:215–248 vergelijkt bron en revisie en leest staging terug. indexeddb-app-context.js:36–100 begrenst mutaties en callbacks. Een schermcallback is geen opslagbevestiging. sync-factory.js:77–105 gebruikt putFile en markSynced. vault-factory.js:837–850,890 e.v. beheert syncmetadata en plannen. deletions.js:4–13,71–94 vergelijkt pad, id en tijd. pair.js:254–315 bewaart de gebruikte codes in de lokale context. Ook op 1.6.1 gebruikt sync-factory.js:82 putFile, kent vault-factory.js markSynced en planValidatedSync, werkt deletions.js:4–13 met deleted en updatedAt en schrijft pair.js:285–314 lokaal. Die overeenkomsten bewijzen geen uitwisselbaarheid van de schillen. Zie [MIGRATIE](MIGRATIE.md) voor de appvertaling.

### Persoonlijke bestemming als harde voorwaarde

*Fase 2. Uitgewerkt voor GitHub, nog geen keuze van de aanbieder.*

Een privérepository kan medegebruikers hebben. Bind na gecontroleerde inrichting de geverifieerde persoonlijke account-id, unieke repository-id, canonieke eigenaar, vaste branch en exact genormaliseerd pad aan app-id, vaultId en generatie. Controleer onafhankelijk beheerrechten, privéstatus en uitsluitend goedgekeurde toegang, inclusief medewerkers, teams, gekoppelde apps en gedeelde machtigingen. Alleen de eigenaar mag lezen en schrijven. Gebruik minimaal noodzakelijke, nieuw verleende rechten. Een onbekende rechtenlijst, organisatie met niet te beoordelen toegang of ontoereikende inzage geeft geen positief bewijs.

Eén verplichte controle in de verbindingslaag vóór iedere gegevensaanvraag en opnieuw vóór elke write. Alleen strikt noodzakelijke bestemmingsmetadata mag vooraf worden opgevraagd. Pas toe op instellen, wijzigen, handmatig ophalen, eerste upload, v2/v3-import en uitgifte, wachtwoordwijziging, achtergrondwerk, retries, hervatting, herstel uit bestand of historie, reset en herverbinding. Controleer ook reeds bewaarde instellingen. Code of back-up mag geen bestemming autoriseren. Weiger publieke keuze ook met aanvinkvak, omleiding, andere id, afwijkende branch, padalias, oude gedeelde bestemming en onvolledig bewijs. Geen door de gebruiker te omzeilen waarschuwing.

Bind een controle aan sessie, configuratierevisie en operatie. Bij wijziging lopend werk intrekken, wachtrij isoleren en zekerheid opnieuw opbouwen. Bij netwerkuitval alleen lokaal doorwerken als opslag gezond is. Toon reden en laatste bevestiging. Een providerwijziging tussen controle en PUT is niet atomair uit te sluiten met losse API-aanroepen. Eis aantoonbare beperking aan providerzijde of expliciet nieuw risicobesluit vóór externe ingebruikname. Anders uitsluitend lokaal. Bij vermoeden van blootstelling geen verdere writes, bewaar herstelkopieën en herbeoordeel sleutels, apparaten en bestemming.

Controle van uitsluitend het instellingenformulier laat andere routes open. In indexeddb-vault-session.js:129–165 kan extern herstel zelf een client maken en autoSync instellen. Regels 214–235 verwerken de bestemming uit een koppelcode en halen zelf het bestand op. De controle moet ook vóór deze aanroepen zitten. De appcontext alleen is hiervoor niet aantoonbaar voldoende.

**Koppeling.** Een v3-code bevat toegang tot de volledige kluis. Lokale replayregistratie beschermt niet tegen gebruik op een ander apparaat of na verlies van lokale historie. Toon vóór uitgifte die waarschuwing, controleer de ontvanger, maak per apparaat een nieuwe code, ruim fragment en weergave op en onderscheid lokale reservering van succesvolle activering volgens REG-01 hieronder. Verloop beëindigt de acceptatieperiode, niet reeds verkregen toegang. Bij twijfel geen nieuwe uitgifte en de verliesprocedure volgen.

### Generatie, verlies en intrekking

*Fase 2. Voor verlies en herstel op één apparaat geldt [fase 1](#twee-fasen--eerst-één-apparaat).*

1. Bind de eerste vrijgave aan één actieve generatie en een register van toegelaten apparaten. Gebruik de v3-code gedurende de drie minuten als volledige toegang. S11 moet het lokale karakter van replaycontrole aantonen. Eén ontvanger per uitgifte is een gebruiksregel. Bij een eis van wereldwijde eenmaligheid koppeling blokkeren tot er een ondersteund contract is.
2. Bij vervanging eerst wijzigingen inclusief verwijderhistorie veiligstellen en teruglezen. Schrijf het vervangende apparaat opnieuw in. Sluit de oude toegang af. Bij verlies of vermoedelijke kopie alle externe routes pauzeren, machtigingen intrekken en een gecontroleerde kopie herstellen met nieuwe sleutels, generatie, bestemming en apparaatinschrijvingen.
3. Een herstelpreview blijft geïsoleerd. Promoveer alleen na controle van herkomst, verschillen en herstelkopie. Verifieer de actuele generatie onafhankelijk van het te openen bestand. Weiger oude configuraties, codes, wachtrijen, teruggezette snapshots en offline terugkerende apparaten op de nieuwe route. Zonder actuele bevestiging geen heraansluiting. Een oude offline kopie blijft mogelijk leesbaar. Intrekking wist haar niet.
4. Ontbreekt een ondersteunde betrouwbare generatiecontrole bij introductie van een nieuw apparaat, dan blijven koppeling en herstel naar de actieve route geblokkeerd. S12 test ook terugzetten van het lokale register. S13 vereist duurzaam behoud van onbevestigde verwijderingen vóór afmelding.

### Gemeenschappelijke basis en externe zekerheid

*Fase 2. De lokale revisies en ouders zijn al in fase 1 nodig.*

Bewaar versleuteld de laatst inhoudelijk geverifieerde gedeelde toestand met domeinrevisie, ouder-id’s, inhoudshash, vaultId, generatie, schema en externe bestands-SHA. Elke lokale wijziging verwijst naar haar basis. Onderhoud een versiegeschiedenis met voldoende inhoud of herleidbare verschillen om de laatste unieke gemeenschappelijke voorouder van beide takken te reconstrueren. Controleer herkomst en integriteit. De laatste download of SHA alleen volstaat niet. Bij ontbrekende, meervoudige of onverenigbare basis geen automatische merge of upload. Toon beide takken en herstel de basis uit gecontroleerde historie of vraag een expliciete keuze met archief van beide versies.

Vergelijk lokaal en extern elk met die basis. Ongewijzigd aan één kant neemt de andere kant over, gelijke mutaties eenmaal, conflicten zoals hierboven. Bewaar beide ouders van een samenvoeging. Houd de basis vast bij uitval. Vervang die pas na bevestigde herlezing. Geen opruiming zolang een ondersteund apparaat die basis nodig heeft.

Maak alleen aan bij bewezen afwezigheid en gebruik geen vervangende PUT na een onduidelijke fout. Een nieuwe SHA bevestigt de providerrespons. Lees daarna onafhankelijk via een verse GET op de goedgekeurde bestemming zonder cache, vergelijk SHA en verwachte envelophash, open de ontvangen envelop lokaal en controleer identiteit, generatie, schema en revisie tegen de verzonden momentopname. Bij verschil of verloren antwoord blijft de appstatus ‘Controle nodig’. Herlees vóór retry en behandel een nieuwere externe versie als aparte tak. Bewaar een eigen duurzaam controlebewijs wanneer Core al markSynced uitvoert. Bij ontbrekende ondersteunde toegang tot dit bewijs blokkeert onlinegebruik.

Leg vóór verzending de exacte uitgaande revisie vast. Bij M26 blijft een latere lokale wijziging een afzonderlijk kind. Een passende GET bevestigt uitsluitend de verzonden ouder. De latere revisie blijft in de wachtrij. Bij een afwijkende GET eerst afstamming controleren en beide takken behouden.

### Opslagbegroting en open Core-punten

Meet per apparaat de bytes van lokale bronkopieën, archief, tijdelijke conversie, doel, controleherstel, voorouderhistorie, journaal en nog niet bevestigde versie. Bereken per opslaglocatie de maximale gelijktijdige som over alle fasen inclusief indexen, tijdelijke transactiekopieën en versleuteling. Meet werkgeheugen apart voor decoderen en netwerkcodering. Tel externe bestanden alleen op hun eigen medium. Houd ruimte voor minimaal één volledige extra doeltransactie en meet werkelijke quotafouten. Een quota-inschatting is geen reservering. Test lege, typische en grootste synthetische administratie met vijf jaar extra groei uit maandelijkse mutaties, historie, verwijderingen en bijlagen. Toon ruimte per fase vóór start en opnieuw vóór activatie.

Hanteer als ontwerpvoorstel waarschuwing vanaf 80% van de kleinste **bewezen** transport- of apparaatgrens. ROADMAP #46 noemt 100 MB voor de GitHub-route. Test ook lagere lees-, schrijf- en responsgrenzen, base64-overhead en providerlimieten. Meet de exacte verzonden omvang en de verwachte groei. Bij onbekende veilige grens of onvoldoende ruimte geen migratie naar de getroffen route. Bij groei van een bestaande kluis export en herstel bereikbaar houden, verdere groei begrenzen, geen stille opschoning of opsplitsing. Beheer toont omvang, groei, oudste wachtende revisie en herstelstatus.

| Regiepunt | Vereist bewijs op de gekozen release |
|---|---|
| #7, #11, #12 uit Core ROADMAP | Gezamenlijke schil en createNav, officiële pairing-ui met padvalidatie, synthetische browserketen en echte QR/tekstproeven op alle drie platforms. Behoud juiste en beschadigde lokale kluizen, gedeeltelijke foutafhandeling bij twee broncodes, foute sleutel, QR-fragmentopruiming, v2 en handmatige route. Test camera, Safari en geïnstalleerde PWA, nieuwe en bestaande passkey, terugval, herinstallatie en offline gebruik. Geen vrijstelling via één kluis |
| #39, #40 | Na mislukte wachtwoordwijziging ook bij volgende save oude toegang intact. Reset en parallelle write mogen geen kluis laten herleven |
| #41, #42 | Geen laatste apparaat afmelden met onbevestigde verwijdering. Afwijkende wachtwoordgegevens apart beoordelen vóór overname |
| #43 | Meet onnodige volledige uploads bij afwisselende apparaten, dataverbruik en historiegroei. Geen ongecontroleerde herhaallus |
| #44, #45 | Vaste veilige foutmeldingen per oorzaak. Na netwerkfout alleen terug naar bewezen gezonde lokale toestand. Bij onzekerheid afschermen en herstel tonen |
| #46 | Grensproeven onder, op en boven ondersteunde omvang. Multipart valt buiten dit ontwerp |
| [Issue #96](https://github.com/Gertjun/PWA-Core/issues/96) | Open bij controle. v1.12.2 bevat een planningscorrectie. Hertest na geweigerde edit, instellingenwijziging en tabwissel dat eerder gepland werk behouden blijft, zonder spontane of verkeerde upload |

### Aanvulling voor #55 · concept, niet geplaatst

Vraag Regie per punt om de exacte ondersteunde API, tag, grenzen, negatieve proeven en eigenaar van een eventueel hiaat.

1. Welk expliciet opvolgbesluit op D34.4, D35 en D18 is nodig voor VL, inclusief de overgang van de eigen schil naar #7 en #11? Hoe blijft #12 van kracht?
2. Waar kan Core verplicht en zonder override alle bestemmingstoegangen binden, inclusief geïmporteerde configuraties, automatische retries en wijziging tijdens een aanvraag? Welke providergarantie blijft nodig?
3. Hoe kan de bronlezer twee oorspronkelijke enveloppen en staging zonder registratie, save of sync exporteren? Hoe sluit de online blokkade daarop aan en hoe bewaart hij oude verwijderhistorie zonder oude autorisaties te activeren?
4. Kan een voorbereid doel offline en onbruikbaar voor normale bediening blijven tot de expliciete vrijgave, ook na een crash? Welke herstelactie geldt tussen databasecommit en marker?
5. Welke ondersteunde route levert versieouders, een onafhankelijke GET na PUT, vergelijking met de verzonden revisie en veilig herstel bij verloren bevestiging?
6. Welke garanties bestaan voor lokale replay, apparaatverlies en heruitgifte? Welke regressies en capaciteitstests dekken #39–46 en #96? Geef open punten afzonderlijk terug. Geen verzoek tot implementatie.

7. Kan de officiële host een vooraf gecontroleerde generatie afdwingen bij herstel op een leeg apparaat, oude sessies uitsluiten en een herstelpreview zonder overschrijven of registratie openen? Hoe blijft bij S14 het geplande werk zichtbaar en bij S17 de lokale sleutel intact?
8. Welke combinatie van page-sjabloon, validatePayload, GET_VERSION, minimale appversie en volledige precache is ondersteund? Eis bij controllerwissel tijdens opslag een voltooide of aantoonbaar teruggedraaide transactie, daarna hercontrole van app-, schema- en opslagversie vóór hervatting. Geen automatische nieuwe initialisatie bij incompatibiliteit.

## Schermen en offlinecontract

Gekozen navigatie voor de nieuwe doelmodus. Compact vier domeinen. Overzicht opent dashboard 1, privé 2 en samen 4, met Maand en Lasten direct bereikbaar als deelweergaven. Inkomen opent loonregistratie 3, ontwikkeling 5 en koopkracht 6. Planning opent simulator 7 en prognose 8. Vermogen opent dezelfde gegevens van 8 met bezit, schulden en doelen. Instellingen blijft in de standaardschil. Behoud Inzicht als herkenbare snelkoppeling naar analyses en oude routes via veilige doorverwijzing met periode en filter. Op brede schermen directe links naar alle acht. Toets detailontwerpen vóór UX-bouw aan D23–25 en de oorspronkelijke UX- en HTML-normen. Zwart is in de referentie een nieuw te kwalificeren thema. Test ook automatisch, licht, donker, NL-notatie, doorgetrokken lijnen met gaten, identieke tabellen, toetsenbord, VoiceOver, focus, contrast, 44 px, 320 px en 200% zoom.

**Harde vrijgave-eis vanaf volledige installatie en inrichting.** Bewijs op ieder platform met geblokkeerd netwerk én koude herstart lokale ontgrendeling met wachtwoord en ondersteunde passkey, alle acht schermen, invoer, bewaren, sluiten, opnieuw lezen, berekeningen, grafieken, scenario, doelen, versleutelde export en geïsoleerde herstelpreview. Lokale SheetJS en offline XLSX behouden zonder gevoelige standaardexport. Geen externe fonts, scripts, iconen, analytics of netwerkafhankelijkheid. Cache alleen statische middelen. Persoonlijke gegevens inclusief scenario’s uitsluitend versleuteld. Bundel vrijgegeven pakketten vanaf 2019 voor zover gekwalificeerd. Ontbrekende dekking blokkeert alleen afhankelijke berekeningen. Test ook ontbrekende cache, sessieverloop, quotafout, onderbroken update en workerwissel. Geen lege herinitialisatie.

Netwerkfuncties zoals externe synchronisatie, eerste koppeling en bronupdates wachten zichtbaar. Toon lokaal opgeslagen, synchronisatie wacht, gesynchroniseerd, conflict of opslagfout en laatste inhoudelijk bevestigde tijd. Behoud versleutelde wachtrij over herstart. Bij terugkeer eerst bestemming, generatie en revisiebasis verifiëren. Alleen onafhankelijke wijzigingen combineren, anders basis en beide varianten tonen. Een PUT-SHA alleen geeft geen succes. In fase 2 (VL2b) bij onbereikbare autoriteit geen nieuwe toegang of activatie. In fase 1 gelden de lokale controles uit [Twee fasen](#twee-fasen--eerst-één-apparaat). Lokale bestaande toegang kan offline niet op afstand worden ingetrokken.

Apart updatekanaal voor openbare gegevens alleen na ondersteund integriteits- en herkomstcontract. Geen persoonlijke invoer verzenden. Controleer uitgever, hash, rechten, schema, engine, geldigheid en volledige inhoud in tijdelijke opslag. Activeer als één versie na teruglezen. Bewaar vorige werkende set en historische afhankelijkheden. Bij mislukking vorige set actief houden. Zonder ondersteund los kanaal uitsluitend via gekwalificeerde app-release. Geen uitvoerbare code via pakketupdates.

### Schermcontracten

| Scherm | Bediening en controle |
|---|---|
| 1 Dashboard | Periode en perspectief kiezen. Inkomsten, verplichtingen, ruimte, ratio’s en trends herleiden tot bronregels. Benoem ontbrekende gegevens. |
| 2 Privé financiën | Rekeningen, vaste lasten, prijswijzigingen en variabele uitgaven beheren. Toon betaaldatum en maandequivalent apart. |
| 3 Maandelijkse loonregistratie | Meerdere betalingen per maand. Bruto, pensioen, reisvergoeding, overige inhoudingen, vakantiegeld, bonus en werkelijk netto. Toon verschil met berekening. |
| 4 Gezamenlijke financiën | Gezamenlijke rekeningen en lasten. Per persoon regulier netto, percentage, verwacht, betaald en verschil. Partner uitsluitend netto en bijdragegegevens. |
| 5 Loonontwikkeling | Vanaf 2019 bruto en netto vergelijken, met of zonder incidentele posten. Maak gaten zichtbaar in tabel en grafiek. |
| 6 Koopkracht | Nominaal en reëel per maand en jaar, CPI-bron, basisjaar en ontbrekende perioden tonen. |
| 7 Salarissimulator | Bevroren uitgangssituatie, procent of bedrag, uren, pensioen, reisdagen en incidentele posten. Toon effect op netto, bijdrage en privé. Controleer inverse uitkomst voorwaarts. |
| 8 Prognose en vermogen | Geplande betalingen, saldoverloop, vermogen, eigendom, woning, schulden en spaardoelen. Toon peildatum, aannames en herkomst per waarde. |

Elke route behoudt periode en perspectief bij terugkeer, met focus op de oorspronkelijke regel. Zorg voor een bruikbare lege toestand, fout met herstelactie en zichtbare onvolledigheid per bron. Brede snelkoppelingen openen dezelfde functies en gebruiken dezelfde revisie als compact. Bij conflict terug naar de vergelijking, nooit stil een waarde kiezen. Het oude menu blijft voor bronmodus intact.

### Conceptterugkoppeling voor PWA Regie · niet verzonden

Graag de centrale peiling voor Vaste Lasten in overeenstemming brengen met #54–56. De bestaande schrijver en pin blijven gelijk. Beoordeel de normaanvulling, nieuwe navigatie, gegevensvolumes, onafhankelijke pakketupdates, offline koude start en de verschuiving van persoonlijke acceptatie naar VL13. Geef per vraag hierboven het besluit, de verantwoordelijke, officiële release en vereiste bewijsstukken. Bevestig welke proeven eerder persoonlijk verplicht blijven en wie een wijziging mag goedkeuren.

Regierapport §5 blijft integraal van kracht. (1) Centrale toestemming vóór VL2, #7/#11/#12 open. (2) Controleer identiteit, exclusieve rechten, privéstatus en vaste bestemming op alle routes inclusief herstel, codes en retries. Geen publieke of vroegere gedeelde bestemming. Bij onzekerheid geen externe toegang. (3) Vóór gewoon openen alle beschikbare oorspronkelijke apparaatstanden versleuteld archiveren, na een bewezen online blokkade. Verschillen afgeschermd vergelijken en als keuze meenemen, niet samenvoegen via de oude synchronisatie. Archieven apart herstellen en oude apparaten achteraf opnieuw vergelijken. Dit wijkt door het besluit van 2 januari 2027 af van de eerdere eis om alle schrijvers aantoonbaar te stoppen. Leg die afwijking aan Regie voor. (4) Eén coördinator, identiteit en omkeerbare mapping, quarantaine, doelherstel, nul onverklaarde verschillen, keuze en conditionele lokale vrijgave. Daarna pas gecontroleerde externe publicatie en overige apparaten. (5) Bewijs gemeenschappelijke voorouder en revisieouders, inhoudelijke GET na PUT, behoud latere mutaties en verwijderhistorie. (6) REG-01 corrigeert A105 voor kwalificatie. Lokale code kan al vóór activateFresh of stageAfterReset gereserveerd zijn. Test S11 met uitval aan beide zijden, herstart, dezelfde staging en nieuw geautoriseerd herstelmiddel. Reservering nooit wissen. V3 geeft volledige toegang, replay alleen lokaal. Behoud roadmap #39–46 en issue #96. (7) Onafhankelijke generatie, verlies, intrekking en herstel zonder overschrijven. (8) Officieel page-sjabloon, validatePayload, GET_VERSION, precache, minimumversie en onderbrekingsveilige workerwissel. Pas concept C en E later aan. Behoud broncontracten D14–15, beide D16 en D21, D22 en eerdere veiligheidsvoorwaarden.

REG-01 geldt ook bij uitval vóór en na activateFresh en bij reset vóór stageAfterReset. Registreer een geslaagde installatie pas na aantoonbare vrijgave. Verbruik van een gereserveerde code kan eerder plaatsvinden. Vereis een centraal ondersteunde definitie en hervatting van exact dezelfde staging of een nieuw geautoriseerd middel. De huidige onderzoekskandidaat levert nog geen bewijs voor deze eindtoestand.

## Gezamenlijke validatie en offline bewijs · R02/R12/R13/R15

Valideer per revisie de volledige samenhang van de gegevens vóór normale lezing als feit, vrijgave, lokaal bevestigen, herstel, samenvoegen en PUT. Bouw vanuit de gemeenschappelijke basis beide takken op. Controleer ook bij verschillende id’s de gecombineerde toestand tegen rekeningcontract 1 in LOON. Vereis unieke ankers en bronregels, niet-overlappende afspraken en aandelen, geldige referenties en verwijdergrenzen, sluitende tegenboekingen of expliciete transit, centbehoud, toewijzingslimieten per ontvangst, verplichting en beschikbaar saldo, en intacte afsluitingen. Een latere bewezen saldodaling geeft een zichtbaar tekort en blokkeert nieuwe allocatie. Twee tegelijk toegevoegde allocaties boven de grens vormen daarentegen een conflict.

Publiceer een samengestelde groep uitsluitend als geheel bij ongewijzigde basisrevisie. Bij een gewijzigde basis opnieuw valideren. Bij strijd beide takken en basis versleuteld isoleren, laatste geldige stand herkenbaar houden, definitieve betrokken totalen en gewone verzending van de ongeldige groep blokkeren. Toon de afzonderlijke varianten en gevolgen. Herhaal alle controles na expliciete keuze, herstart en herstel. Geen laatste-schrijver-wint. X06 en X07 gelden ook na onderbreking en tussen twee tabbladen.

Geert en Regie moeten vóór VL2a de hosting aanwijzen, en vóór VL2b de providerwaarborg tegen rechtenwijziging tijdens een aanvraag en de onafhankelijk vertrouwde beheerder van actuele generatie en intrekking. Leg vast wie intrekt, wie actualiteit bevestigt en hoe verlies van die bron wordt afgehandeld. Zonder bewijs in VL2b geen externe payload, nieuwe installatie via koppeling of heractivatie via de online opslag. Bestaande lokale toegang blijft offline mogelijk. Een lokale preview verleent geen nieuwe rechten.

Toets per release een complete inventaris met versie en integriteit van HTML, CSS, scripts, worker, manifest, iconen, lettertypen, grafieken, exportbibliotheek en lokale regels, indexen en engines. Test geforceerde offline herstart, verlopen sessie, verwijderde cache, onvolledige installatie, quota en controllerwissel vóór, tijdens en na opslag. Houd de vorige complete set beschikbaar tot heropeningsbewijs. Bij onverenigbare of ontbrekende essentiële componenten geen lege administratie of stille netwerkafhankelijkheid. Toon herstelroute, bewaar versleutelde gegevens en blokkeer vrijgave bij falende offlineproef.

## Functie naar scherm en regressie · R16

| Bestaande functie | Doel en actie | Te herhalen bewijs |
|---|---|---|
| Overzicht, periode, filter, Tot je loon | 1 kies rekening en perspectief, open bronregel | L10–13, terug met periode en focus |
| Maand en Lasten | 2 privé of 4 samen, lijst, zoeken, sorteren en bewerken | M07–09 en U01 |
| Prijs, categorie, begin, einde, frequentie en opzegtermijn | 2/4 wijzig vanaf datum, bekijk historie en eerstvolgende opzegdag | M07, X09, maandgrens en schrikkeldag |
| Betaalvinkje en afwijkend bedrag | 2/4 bevestig, corrigeer of trek terug | L09, M08, nul en onbekend apart |
| Verplaatsen en verwijderen | 2/4 open historie en voorkom dubbele betaling | M18–23, S04 |
| Inleg, individuele verdeling, voorschot en verrekening | 4 kies betaler, doelmaand en tegenboeking | L08/11, X03–05, X14 |
| Maandafsluiting en conflictreview | 2/4 vergelijk toppen, heropen of kies versie | M09, CR01–09, X15 |
| Inkomensprofiel en loondag | 3 kies afspraak, ontvangsten en plan | L01–08, L12–15, X13 |
| Inzicht, trends, vergelijking | 1/5/6 kies reeks, tabel en index | U01, F6/17, gaten en gelijke cijfers |
| Wat als en oude scenario’s | 7 importeer bewezen variant in kopie, vergelijk en herstel | L10, F16, X12, onbegrepen variant alleen in archief |
| Planning, saldi en doelen | 8 inspecteer verloop, eigendom en tekort | K2–7, X06/10/11 |
| Export en lokale back-up | Instellingen kies bereik, CSV, XLSX of versleutelde kopie, heropen offline | U03/08, M04/30 |
| Werkruimte, koppeling, wachtwoord, passkey en apparaten | Kluiskeuze en Instellingen, bron en doel gescheiden | W6/48/49, S08–17, V01–06 |
| Sync, geschiedenis, herstel en update | Instellingen, toon wachtrij, preview en opnieuw proberen | S01–07, M13/26, U05–07 |
| Thema, navigatie en weergave | Instellingen, wissel thema en schermbreedte | U01/02, contrast en focus |

Herhaal per rij leeg, gevuld, gesloten, conflict en offline waar toepasselijk. Leg uitzonderingen vast. Geen bewerking achter een blokkade. Controleer ook terugknop, selectie, schermlezer, toetsenbord, foutfocus en gelijke toegankelijke tabellen volgens het schermcontract.

## T01 · bewijs bij conflicten

*Fase 1 geldt voor tabbladen op één apparaat. Uitwisseling tussen apparaten hoort bij fase 2.*

Houd drie versies gescheiden. Bewaar de laatste geldige financiële stand met revisie. Sla de ongeldige kandidaat duurzaam in lokale versleutelde quarantaine op. Maak voor beoordeling een apart beveiligd object met conflict-ID, gemeenschappelijke basis, beide takken, ouderrevisies, bronbewijzen en later de keuze met revisie. Alleen een aantoonbaar ondersteund Core-contract mag dit object na actuele bestemmings-, generatie- en bevoegdheidscontrole via de privéroute uitwisselen. Geen gewone PUT van een ongeldige groep. Ontbreekt het contract of de bevestiging, toon blijvend ‘conflict lokaal bewaard, synchronisatie geblokkeerd’ en bied geïsoleerd herstel uit de beveiligde kopie en opnieuw controleren aan. Houd de laatste geldige stand herkenbaar. Geen succesmelding of opruiming vóór onafhankelijke herlezing en overeenstemming op beide apparaten.

Bij onzekere uitkomst eerst teruglezen op operatie-ID. Bewaar latere lokale wijzigingen als eigen revisie. Herbereken bij gewijzigde ouders de preview en vraag opnieuw akkoord. Bewijs blijft behouden ongeacht de gekozen tak (FIN-X16). Een verouderde client mag geen revisie overschrijven. De app valideert feiten en verdelingen, Core moet atomaire opslag, revisiecontrole en veilig transport ondersteunen.

Herhaal bij X06–07, S03–07, S14, M26, CR03/04/08/09 en U05 twee reserveringen van 600 uit 1.000, twee claims van 800 op 1.200, twee ankers op dezelfde grens, gelijktijdige wijzigingen aan verschillende tegenregels van transfer of terugboeking en onafhankelijke wijzigingen aan dezelfde afsluiting of eigendomshistorie. Toets beide volgordes, onderbreking, herstart, oude client, nieuwe lokale invoer tijdens onzekere uitkomst en expliciete keuze. Vereis beide varianten na herstel, correcte blokkade en na oplossing gelijke geldige uitkomst zonder dubbele feiten.

## T04 · aanvullende acties en regressies

App en UX toetsen onderstaande routes offline, klein en breed, met toetsenbord en schermlezer, ook na herstart en bij vergrendeling. Behoud de bestaande acht schermen en navigatie.

| Route | Actie en verwacht bewijs | Moment |
|---|---|---|
| Lasten → Nieuwe last | Primaire actie bereikbaar op 320 px en bij 200% zoom. Maak eenmalige en terugkerende last, beëindig en controleer historie | VL7/10/13 U01 |
| Overzicht → contracten en lasten | Open aandacht vereisend contract. Controleer datum voorbij, nog te betalen en betaald op grensdatum, filter en terugkeer zonder dubbele of verdwenen post | VL7/10/13 U01 |
| Instellingen → Gegevens → CSV export | Kies bereik, controleer autorisatie, waarschuw voor leesbaar bestand. Test tekst met formuleprefix, aanhalingstekens, scheidingstekens, regels en centen. Controleer veilige celweergave en uitsluitend gekozen gegevens offline | VL7/10/13 U03/08 |
| Instellingen → Gegevens → import en herstel | Test oude ondersteunde formaten en XLSX afzonderlijk met synthetische bestanden, preview, annuleren en fout zonder overschrijven. Gewone JSON bewijst geen verliesvrije migratie. Vervanging vereist veilig overgangsbesluit | VL3/7/13 M04/30 |
| Instellingen → uiterlijk en navigatie | Wijzig accent op één apparaat, ander ongewijzigd. Controleer actieve sectie, focus, terugkeer, instellingenstatus en contrast in officiële schil | VL2/7/13 U01/08 |

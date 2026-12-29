# VL1 · Eén persoonlijke kluis en loonontwikkeling

Ontwerpkandidaat van 29 december 2026. Uitsluitend synthetische voorbeelden. Alle nieuwe contracten zijn voorstellen. De bestaande regels blijven gelden tot afzonderlijke aanvaarding. Geen uitvoeringsopdracht voor VL2–10.

## Controlebasis

[App](https://github.com/Gertjun/vaste-lasten/tree/829ac326cbcd52391bd1ef22a2e4d41cef4db2d0) tree a8c59912e0852d609e7b4359e83a7074f460c862, 3.10.3. Main gelijk aan opdracht. Open PR #51 alleen setup-node, geen overige open issues vóór reservering, governance/wp5-apps op 11f12d59 en Dependabot op 14cdf5ba. Geen app-release via Releases aangetroffen. Twee groene runs op basis, waaronder [52391612931](https://github.com/Gertjun/vaste-lasten/actions/runs/52391612931). README Stand liep achter op het register. Geen uitspraak over installatie op apparaten.

[Regie](https://github.com/Gertjun/PWA-Core/tree/b1636a6dca44657603d532986f37c3ee10630d61/docs/governance) · HANDOVER, DEVELOPMENT-REGISTER, PARALLEL-DEVELOPMENT, CORE-INTEGRATION-PLAN en project-instructions/Vaste-Lasten. Geen actieve VL-reservering gevonden. [Reservering #54](https://github.com/Gertjun/vaste-lasten/issues/54) geldt lokaal voor ChatGPT VL1-20261229-6ceef08a. Geen centrale registratie geclaimd.

[Norm 9 december](https://github.com/Gertjun/PWA-Core/tree/6deafef6ffb1c30d7128018c91231f1fd9d675b1/docs/governance) tree e088a617d583dc9827bd6c9fabbfe6715a0f07a3 volgens PROGRAMMA-STATUS, met D43/D44 en overdracht D47. INDEX, WORKFLOW, EXCEPTIONS en sources voor UX/HTML samen toepassen met strengere lokale AGENTS, CLAUDE en besluiten. Historische kandidaatkoppen geven geen vrijstelling. IR08 externe kopieën blijven open.

## Huidige grenzen en te vervangen afhankelijkheden

| Vindplaats op basis | Gedrag nu | Ontwerp en regressiebewijs |
|---|---|---|
| js/multi-vault-adapter.js, vastelasten-core.js | Default pwa-core-v1/samen.json en eigen-p1.json of eigen-p2.json, benoemde workspace met eigen paden en prefixes. Drie mogelijke domeinen, twee actief. Schema 1–4, startYm vanaf 3, monthClosures vanaf 4 | Alleen geselecteerde combinatie lezen. Controleer workspace, eigenaar en domein afzonderlijk. Tests multi-vault-adapter, empty-core-setup/runtime, vastelasten-core behouden als bronproeven |
| js/app.js, index.html | Kluiskeuze, gebruiker, twee wachtwoorden, oude synchronisatie en lokale voorbeelden. shareMyIncome kopieert prof.income naar samen.inc bij start/sync | Nieuwe start zonder partnerlogin, gedeelde inkomenswrite, oude instellingen of legacy-import. Ook geen indirecte write bij pagehide, herstel of automatisch opslaan |
| bundle-biometric.js, device-pairing.js | Persoonsbundel, twee v3-codes, workspacecontrole en v2-route | Eén nieuwe apparaatregistratie en één code. Oude codes uitsluitend in oude context. device-pairing en password-change uitbreiden |
| backup-restore.js, conflict-review.js, month-close.js | Herstel per actief paar, reviewtaken en besluiten, onveranderlijke afsluitingen per domein | Eén hersteltransactie, twee financiële scopes. Behoud reviewgeschiedenis en alle ouders. backup-restore, conflict-review-merge, core-review-sync.integration, deletion-acceptance |
| js/app.js, ARCHITECTUUR, docs/SYNC-CONCURRENCY-ACCEPTANCE.md | Per store opslaan, wijzigingen, wachtrij, tabbladen, geschiedenis, verdeelsleutel, scenario en export | Eén revisie, consistente leesversie voor alle schermen. sync-store, core-sync-scheduling, equal-timestamp-merge-probe en UI voor bijdragen en tabbladen |
| sw.js, manifest.webmanifest, docs/PWA-PILOT-FASE-4.md | Offline shell, versies, update en cache-isolatie | Alleen statische assets cachen. cache-isolation, test_verse_precache en upgrade_pilot met echte oude baseline en synthetische inhoud |

## Doelarchitectuur

Eén actieve administratie per installatie. Bij meerdere administraties eerst expliciet één paar kiezen. De overige blijven onaangeroerd. Privé en samen zijn financiële labels binnen één autorisatiegrens. Wie de doelkluis opent ziet alles. Partner is uitsluitend een rekenrol met netto maandinkomen en bijdrage. Historische betaler en verrekeningen blijven leesbaar.

    Eigen apparaat → nieuwe Core-sessie → domeinvalidatie → versleutelde lokale kluis
                                             ↓                       ↕
                                   weergave en berekening     één privébestand
    Bronpaar → alleen-lezen momentopnamen → gecontroleerde import → nieuwe kluis

Kies voor gevoelige nieuwe gegevens een afzonderlijke vertrouwde HTTPS-origin en PWA-identiteit, met eigen scope, manifest-id, opslagprefix, serviceworker en passkey-context. Een pad op dezelfde origin beschermt niet tegen oude scripts. Ontwerp kost een nieuwe installatie en overdracht via versleutelde bestanden. Hosting vereist apart besluit. Geen oude origin toegang via berichten, URL-parameters of gedeelde scripts. Geen gevoelige gegevens in logs, cache, titel, meldingen, telemetrie of standaard XLSX/CSV. Verberg scherm bij vergrendeling en maak afgeleide gegevens in geheugen vrij.

Nieuwe willekeurige vaultId en sleutel via officiële Core, nieuw uniek wachtwoord, apparaat-id per installatie, generatie per herstart van de administratie na herstel. Bind app, vaultId, generatie, domein en ondersteund schema aan gevalideerde inhoud. Eén nieuw privédoel met eigen minimale rechten en één bestand per actieve kluis, bijvoorbeeld personal/<vaultId>/vault.json. Weiger bestaande onbekende inhoud, oude accounts met gedeelde toegang en oude tokens. Geen dubbele synchronisatie. Nieuwe koppeling uitsluitend vanaf ontgrendeld eigen apparaat met verse Core v3-code, zichtbare bestemmingscontrole, eenmalig gebruik, verloop en bevestiging op leeg doel. Code geeft volledige toegang. Weiger afwijkende identiteit, replay en bezette bestemming. Handmatig koppelen met nieuw wachtwoord blijft mogelijk. Passkey na succesvolle opening per apparaat inschrijven, wachtwoord en herstelkopie blijven nodig.

Oude apparaten kunnen oude gedeelde gegevens blijven lezen of wijzigen, ook na ontkoppeling. Een verlopen code of nieuw wachtwoord wist geen kopieën. Controleer toegangsrechten van de nieuwe opslag vóór upload. Bij twijfel uitsluitend lokaal blijven. Bij verlies toegang tot nieuw doel intrekken, synchronisatie pauzeren en na herstelcontrole naar verse sleutels en bestemming overgaan. Geen loon naar oude kluizen, ook niet bij terugval.

### Opslagkeuze en blokkades

[Pin v1.6.1](https://github.com/Gertjun/PWA-Core/tree/2ad6c6db9eb578568f93f2795d79b3550a94b18a) met manifest SHA-256 efc99990a697783019d5c60b3f95ccdb4c6195bd44aa7a7b0b4c663336aa5d22 blijft basis voor bronlezing en regressie volgens CONTRACTS, DECISIONS, PLATFORM-ACCEPTANCE en RELEASING. De huidige localStorage-route beperkt grotere historie en atomair omschakelen. D23 betrof de wachtwoordreparatie.

Voorkeur voor afzonderlijk te kwalificeren [v1.13.0](https://github.com/Gertjun/PWA-Core/tree/f43e8dd2a3f9df7f39903bddf8de02995612f4ff) met officiële IndexedDB-shell. v1.12.0 introduceert de opt-in, v1.12.2 corrigeert planning, v1.12.3 is vergelijkingsbasis voor v1.13.0 met minder herhaalde validatie. Validator moet zuiver en deterministisch zijn, zonder klok, netwerk of UI. Syncplan één keer gebruiken. Geen automatische terugval naar localStorage. Meet opslagpiek met twee kopieën, herstel en groei. Zonder ruimte of aantoonbaar correcte transacties geen overstap.

[Regievraag #55](https://github.com/Gertjun/vaste-lasten/issues/55) vóór VL2. D48 heeft geen fysiek bewijs voor deze app. Herhaal Core ROADMAP #39–42 rond mislukte wachtwoordwijziging, reset tijdens opslaan, afmelden vóór eerste sync en afwijkende externe wachtwoordgegevens. Eis ongewijzigde oude toegang bij mislukking, geen herleving, geen verloren laatste apparaat en geen stil vervangen van toegang. Bij afwijking officiële oplossing afwachten. Geen lokale Core-fork of afgeleide toestemming voor pinwijziging.

### Schrijven, samenvoegen en herstellen

Elk commando draagt basisrevisie, unieke operatie-id en generatie. Controleer die binnen de lokale transactie met de actieve sessie. Schrijf versleutelde inhoud en wachtstatus duurzaam vóór succesmelding. Verouderd tabblad herleest en beoordeelt opnieuw. Offline blijft lokaal bevestigd zichtbaar als wachtend. Remote eerst lezen, identiteit en minimumversie toetsen, alleen conditioneel met actuele SHA schrijven. Bij conflict opnieuw lezen en drieweg vergelijken. Bevestig alleen de verzonden revisie na teruglezen. Nieuwere edits blijven wachten. Blokkeer onbekende generatie of teruglopende historie tot herstelbeoordeling.

Identieke operaties eenmaal toepassen, onafhankelijke objecten combineren. Afwijkende versies van dezelfde registratie, delete tegen edit, overlappende loonintervallen of twee beslissingen worden expliciete review met beide varianten en ouders. Geen definitief totaal bij open conflict. Bewaar verwijdermarkeringen inclusief historie zonder tijdgestuurde pruning totdat alle relevante apparaten aantoonbaar voorbij die revisie zijn en een apart bewaarbeleid is goedgekeurd. De oude 180-dagenregel kan reeds verdwenen markeringen niet terughalen.

Herstel in afzonderlijke ruimte met wachtwoord, preview, huidige veiligheidskopie en revisiecontrole. Herstel als nieuwe versie met herkomst. Bij volledige vervanging nieuwe generatie en herkoppeling. Geen oude pending writes overnemen. Update uitsluitend na bevestigde opslag en kluissluiting, bij controllerwissel writes stoppen en opnieuw valideren. IMP-D4 behouden, nooit cache of kluis wissen. Nieuw domein met expliciet hoger schema en minApp op eerste geschikte release, ook vóór lokale write, import en sync controleren. DATA_NEEDS 3.1.0 alleen als historische grens interpreteren.

## Leesroute en afbakening

| Opdracht | Bewijs in deze kandidaat |
|---|---|
| §§1–5 | Deze inventarisatie, technische keuze en toegangsgrenzen |
| §6 | [Overgang, controleoverzicht en M01–16](MIGRATIE.md) |
| §§7, 9–11 | [Loonmodel, schermen, simulator en financiële integratie](LOON.md) |
| §8 | [Jaarmatrix en referentieproeven](FISCAAL.md) · geverifieerde publicaties en open bronvragen per jaar |
| §§12–15 | [Programma, vervangingsteksten, besluiten en reviewopdracht](BESLUIT.md) en [actuele overdracht met exacte refs](https://github.com/Gertjun/vaste-lasten/pull/56) |

Geen gereedmelding voor uitvoering. Vereist zijn onder meer afronding van de primaire broncontrole, onafhankelijke beoordeling, antwoord op de Core-vragen en afzonderlijke besluitvorming. Alle toekomstige testmatrices beschrijven acceptatie-eisen, geen behaalde uitkomsten.

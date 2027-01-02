# DECISIONS – Vaste Lasten

> **Dit bestand (verleden):** waarom iets zo gekozen is.
> **Niet hier:** wat er per versie veranderde → [`CHANGELOG.md`](CHANGELOG.md); hoe het nu in elkaar zit → [`ARCHITECTUUR.md`](ARCHITECTUUR.md); wat er nog moet → [`ROADMAP.md`](ROADMAP.md).

Besluiten die een volgende sessie moet kennen. Oude besluiten pas je niet aan; een nieuw besluit vervangt een oud ("vervangt D3").

### D1 – Gezamenlijk en eigen apart versleuteld (okt 2026)
- **Besluit:** twee soorten bestanden: `samen.json` met het gezamenlijke wachtwoord, en per persoon `eigen-<p>.json` met een eigen wachtwoord.
- **Waarom:** eigen lasten blijven onzichtbaar voor de partner; alles blijft geheim voor de buitenwereld.

### D2 – Inkomens zijn gedeeld (nov 2026, 2.28.0)
- **Besluit:** ingevulde inkomens staan in het gezamenlijke bestand; de app rekent het aandeel in de gezamenlijke lasten uit op basis van wat ieder overmaakt (ieder 75% van het netto-inkomen). Eigen vaste lasten = die bijdrage plus eigen kosten, niet het aandeel in de gezamenlijke lasten.
- **Waarom:** Geert en Wies kennen elkaars inkomen al.

### D3 – Elke wijziging een versie (okt 2026)
- **Besluit:** eigen versienummer per wijziging, met changelog, wishlist en het versienummer in de bestandsnaam van een download.

### D4 – Claude pusht zelf (okt 2026)
- **Besluit:** Claude haalt de code aan het begin uit `Gertjun/vaste-lasten` en pusht nieuwe versies zelf naar `main`.

### D5 – PBKDF2 600.000 rondes voor nieuwe wachtwoorden (10 nov 2026, 2.29.0)
- **Besluit:** nieuwe salts (wachtwoord wijzigen, nieuwe koppeling) gebruiken 600.000 rondes; bestaande bestanden houden 310.000 tot het wachtwoord gewijzigd wordt. Het aantal staat per bestand in `kdf.iter` en per apparaat in `cfg.iter`.
- **Waarom:** gelijk beveiligingsniveau als de andere apps, zonder dat Wies' apparaat meteen moet bijwerken. Alleen bij een wachtwoordwijziging moet het andere apparaat eerst bijgewerkt zijn.

### D6 – Synchronisatie moet falen zonder bevestigde opslag (12 nov 2026, 2.29.1)
- **Besluit:** na vier mislukte schrijfconflicten geeft `syncStore()` een foutmelding. De app mag de status Gesynchroniseerd alleen tonen wanneer de gegevens aantoonbaar gelijk zijn aan GitHub of de schrijfactie is bevestigd.
- **Waarom:** een niet-bevestigde wijziging mag nooit als succesvol gesynchroniseerd worden gepresenteerd.


### D7 – GitHub-token lokaal versleuteld bewaren (12 nov 2026, 2.29.2)
- **Besluit:** de GitHub-token staat niet in de leesbare configuratie in `localStorage`, maar wordt met AES-GCM versleuteld in IndexedDB bewaard. De encryptiesleutel is niet-exporteerbaar en staat apart in IndexedDB. Bestaande koppelingen migreren automatisch; ontkoppelen wist beide records.
- **Waarom:** voorkomen dat de token bij gewone inspectie van `localStorage` direct zichtbaar is. Dit beschermt niet tegen kwaadaardige scripts die binnen dezelfde oorsprong draaien; IndexedDB en de sleutel zijn dan via de app-context te gebruiken.


### D8 – Schone start zonder legacy-import (16 nov 2026, 3.2.0 in voorbereiding)
- **Besluit:** Vaste Lasten wordt voor de nieuwe start opgebouwd uit drie lege PWA-Core-kluizen. Het eerste apparaat maakt shared + eigen aan; het tweede apparaat sluit aan op shared en maakt alleen de eigen persoonlijke kluis aan.
- **Waarom:** de gebruiker voert de lasten opnieuw handmatig in. Oude lokale en remote legacygegevens worden niet gemigreerd. Ze blijven behouden tot beide apparaten en de drie nieuwe kluizen zijn gecontroleerd; opruiming gebeurt daarna afzonderlijk.
- **Veiligheidsgrens:** bestaande niet-lege Core-kluizen worden geweigerd. Geen automatische reset, overschrijving of legacy-import.


### D8 – Eerst expliciet een kluis kiezen (16 nov 2026, 3.3.0)
- **Besluit:** zonder actieve GitHub Sync toont Vaste Lasten eerst een kluiskeuze: een bestaande kluis koppelen via synchronisatie-instellingen of een nieuwe lokale PWA-Core-kluis aanmaken.
- **Besluit:** een lokale-only kluis bestaat uit een afzonderlijke gedeelde en persoonlijke Core-kluis, beide versleuteld op dit apparaat. Ze synchroniseren niet automatisch naar andere apparaten.
- **Veiligheid:** een lege start leest of importeert geen oude legacygegevens en weigert bestaande niet-lege Core-kluizen; gedeeltelijk aangemaakte lege kluizen blijven hervatbaar.


### D9 – Lokale Core-kluis veilig aan GitHub koppelen (17 nov 2026, 3.4.0)
- Besluit: een lokale-only kluis wordt niet opnieuw aangemaakt bij koppelen. De bestaande versleutelde kluisbestanden worden met hun bestaande datasleutels gepubliceerd.
- Veiligheid: een remote Core-bestand mag alleen worden hergebruikt als de SHA al lokaal als eigen publicatie is bevestigd en het bestand met de lokale datasleutel kan worden ontsleuteld. Onbekende of afwijkende remote bestanden worden geweigerd; ze worden niet samengevoegd of overschreven.
- Hervatten: na een gedeeltelijke upload mag de gebruiker opnieuw proberen; reeds bevestigde bestanden worden gecontroleerd en ontbrekende bestanden gepubliceerd.
- Tweede apparaat: de gedeelde remote kluis is verplicht; alleen de gekozen persoonlijke kluis wordt geïmporteerd of, als die nog niet bestaat, leeg aangemaakt. Legacybestanden blijven onaangeraakt.


### D10 – Herstelroute vanaf het Core-vergrendelscherm (17 nov 2026, 3.5.0)
- **Besluit:** vanaf het vergrendelscherm is het altijd mogelijk terug te keren naar de kluisinstellingen, ook als de huidige wachtwoorden niet meer werken.
- **Veiligheid:** alleen teruggaan naar instellen wist niets. Het vervangen van lokale Core-kluizen vereist een afzonderlijke bevestiging en wist uitsluitend de lokale drie Core-kluizen plus de lokale passkey-koppeling op dat apparaat. Remote GitHub-bestanden en gegevens op andere apparaten blijven onaangeroerd.
- **Waarom:** een gebruiker mag niet permanent vastlopen op een vergrendelscherm wanneer een wachtwoord of repositorykoppeling niet meer werkt.


### D11 – Meerdere benoemde gegevenskluizen (17 nov 2026, 3.6.0)
- **Besluit:** de gebruiker kan meerdere administraties naast elkaar bewaren en kiezen op naam. Iedere administratie bevat intern dezelfde drie domeinen: gezamenlijk, persoonlijk p1 en persoonlijk p2.
- **Opslag:** lokale administraties krijgen per workspace een eigen lokale opslagprefix. Online administraties krijgen per workspace een eigen padnamespace in de gekozen privérepository en een deelbare kluiscode om dezelfde administratie op een ander apparaat te koppelen.
- **Compatibiliteit:** de bestaande standaardadministratie blijft op de bestaande lokale prefixes en GitHub-paden staan; de profielnaam en workspace-identificatie veranderen de cryptografische sleutels of bestaande ciphertext niet.
- **Herstel:** teruggaan naar de kluiskeuze wist niets. Een bevestigde lokale reset is beperkt tot de gekozen workspace op dit apparaat; andere workspaces en remote bestanden blijven behouden.


### D12 – Workspace-identiteit en administratiekeuze bij opstarten (17 nov 2026, PR #13)
- **Keuze:** bij iedere nieuwe app-start toont de PWA eerst de lijst met bestaande administraties. De laatst gebruikte administratie wordt niet automatisch geopend; de gebruiker kiest expliciet.
- **Identiteit:** benoemde workspaces bewaren hun workspace-ID ook als metadata binnen de versleutelde domeinpayload. Bij openen, koppelen, synchroniseren en hervatten wordt gecontroleerd of de payload bij de gekozen workspace hoort.
- **Compatibiliteit:** de standaardadministratie behoudt de bestaande payloadstructuur zonder workspace-ID. Namen blijven uitsluitend presentatiemetadata en worden niet gebruikt voor sleutelafleiding.
- **Veiligheid:** een bestand dat onder een andere workspace-namespace terechtkomt, wordt geweigerd, ook wanneer de wachtwoorden toevallig gelijk zijn. Er wordt niets naar de remote repository geschreven.
- **Runtimebeheer:** bij het wisselen of resetten worden de drie workspacegebonden vault-instanties expliciet vrijgegeven. Lokale gegevens blijven bij gewoon wisselen behouden; de opslagprefixen kunnen daarna veilig opnieuw worden geopend.


### D13 – Back-upherstel bevestigt Core-opslag (17 nov 2026)
- **Besluit:** het terugzetten van een back-up in PWA-Core bouwt eerst een afzonderlijke nieuwe state op en wacht daarna op `persistState` én `flushLocal` voor de twee actieve kluizen.
- **Succesmelding:** de app meldt pas dat de back-up lokaal is opgeslagen nadat beide opslagbewerkingen zijn bevestigd. Online synchronisatie volgt via de bestaande synchronisatieroute; lokale opslag wordt niet voorgesteld als remote bevestiging.
- **Foutafhandeling:** een opslagfout wordt niet als ongeldige back-up gemeld. Bij een mogelijke gedeeltelijke opslag blijft de Core-runtime leidend en wordt de fout expliciet getoond; de gebruiker houdt de kluizen ontgrendeld en kan opnieuw proberen.


### D14 – QR-koppeling tussen apparaten (17 nov 2026, 3.7.0 in voorbereiding)
- **Besluit:** een tweede apparaat mag de bestaande benoemde PWA-Core-workspace via een QR-code koppelen. De QR-code draagt de workspace-identiteit, administratienaam, GitHub-eigenaar/repository, gebruikersrol en GitHub-token over.
- **Beveiliging:** alle overdrachtsgegevens worden met AES-256-GCM versleuteld. De sleutel wordt met PBKDF2-SHA-256 (600.000 rondes) afgeleid uit beide kluiswachtwoorden plus een willekeurige salt. De QR-code bevat nooit leesbare wachtwoorden of token.
- **Geldigheid:** QR-codes verlopen na drie minuten en een nonce voorkomt hergebruik op hetzelfde ontvangende apparaat. Er is geen centrale server; daarom is dit geen globale eenmalige code. De code blijft alleen bruikbaar zolang hij geldig is en de twee wachtwoorden bekend zijn.
- **Opslag:** na koppelen wordt de GitHub-token opnieuw lokaal versleuteld opgeslagen met de bestaande apparaatspecifieke, niet-exporteerbare IndexedDB-sleutel. De QR-code bevat geen gegevens van de persoonlijke kluis van de andere gebruiker.
- **Grenzen:** koppelen importeert alleen de bestaande workspace via de bestaande fail-closed `connectExisting`-route. Bestaande lokale of remote kluizen worden niet gereset of overschreven; legacybestanden blijven onaangeraakt.


### D15 – WebAuthn-identificaties voor Vaste Lasten-bundels (17 nov 2026, 3.8.2)
- **Besluit:** de aparte Vaste Lasten-bundel gebruikt de gedeelde PWA-Core-functies voor compacte WebAuthn userHandles met expliciete scope `bundle`. Vault-passkeys blijven scope `vault` gebruiken.
- **Compatibiliteit:** bestaande Vaste Lasten-bundelpasskeys met een legacy `storagePrefix:`-handle of de eerder geïntroduceerde `vl1-<hash>:`-handle blijven herkenbaar. Herkoppelen accepteert alleen de eigen bundel, de actieve gedeelde kluis en de actieve persoonlijke kluis; de kluis van de andere persoon en andere apps blijven geweigerd.
- **Cryptografie:** PRF-label/zout, HKDF-context, credential-ID, opgeslagen wrappingrecord, bundelsleutel en bestaande kluis-DEK's worden niet gewijzigd of opnieuw afgeleid. De wijziging raakt uitsluitend de WebAuthn userHandle-identificatie en validatie.


### D16 – Gedeelde Core-apparaatkoppeling zonder kluisgegevens (18 november 2026)
- **Besluit:** Vaste Lasten gebruikt PWA-Core v1.3.0 `PWA-CORE-PAIR-2`. De QR-envelop bevat uitsluitend owner, repo, branch, path en token. De workspace-identiteit volgt uit het GitHub-pad; administratienaam en gebruikersrol worden op het ontvangende apparaat apart gekozen.
- **Gevolg:** gezamenlijke en persoonlijke wachtwoorden worden op het nieuwe apparaat afzonderlijk ingevoerd. Geen kluisinhoud, wachtwoord of rol wordt via de QR-code verstuurd. De drie gescheiden kluizen en toegangsgrenzen blijven intact.
- **Waarom:** de koppeling hoeft alleen GitHub Sync te configureren; de bestaande Core-connect-route haalt daarna de juiste versleutelde bestanden op en vraagt de lokale wachtwoorden.

### D16 – Stapsgewijs inloggen in Vaste Lasten (18 nov 2026)
- **Besluit:** het vergrendelscherm vraagt eerst uitsluitend om het persoonlijke wachtwoord. Pas na een geslaagde controle wordt het gezamenlijke wachtwoord gevraagd. De normale sessie opent daarna nog steeds beide actieve kluizen als één sessie. De laatst gebruikte administratie wordt direct voorgeselecteerd; **Andere kluis kiezen** en **Nieuwe kluis** blijven beschikbaar als secundaire acties.
- **Controle:** de eerste stap ontsleutelt alleen de persoonlijke lokale of remote envelope in geheugen. Ze importeert, schrijft of opent geen kluis en benadert het gezamenlijke domein niet. Een bestaande passkey blijft beide actieve kluizen in één handeling ontgrendelen.
- **Waarom:** een rustiger, uniformer startscherm zonder wachtwoorden samen te voegen of de privacygrens tussen gezamenlijk en persoonlijk te verzwakken.

### D17 – Documenten naar verleden, heden en toekomst (20 nov 2026)
- **Besluit:** vier bestanden houden de app bij. Heden: `README.md`, met een blok "Stand" (vervangt `NOTES.md`; geen sessielog meer). Toekomst: `ROADMAP.md`, de enige takenlijst (vervangt `WISHLIST.md`); punten houden hun nummer, ook in de app. Verleden: `CHANGELOG.md` (wat, met achter de versie de nummers van de gebouwde punten; de lijst "Gerealiseerd" vervalt) en `DECISIONS.md` (waarom). Een wijziging alleen aan deze documenten krijgt geen nieuwe appversie. Vervangt het deel van D3 over de wishlist. (Het commentaar bij `WISHLIST` in `index.html` noemt nog `WISHLIST.md`; dat gaat mee bij de volgende appversie.)
- **Waarom:** NOTES, WISHLIST en de changelog herhaalden elkaar en liepen uit de pas (NOTES noemde PR #30 en #31 niet). Dezelfde indeling geldt voor al Geerts projecten.

### D18 – Map backup/ opgeruimd (20 nov 2026)
- **Besluit:** de kopieën van vóór de overstap naar PWA-Core (`backup/`, 112 bestanden) zijn verwijderd. De overstap is klaar en Git bewaart elke eerdere versie. `_config.yml` sluit `backup/` nog uit van GitHub Pages, voor het geval er ooit weer zo'n map komt.

### D19 – Uniforme opbouw van de repository (20 nov 2026)
- **Besluit:** Vaste Lasten volgt dezelfde indeling als Geerts andere apps (zoals Cryptotracker). Documenten: `README.md` (wat de app doet en het blok Stand), `ARCHITECTUUR.md` (nieuw: opbouw, datamodel, rekenregels, conventies en stijl; vervangt `vaste-lasten-architectuur.md` en het stijldeel van `vaste-lasten-werkafspraken.md` uit het claude.ai-project), `ROADMAP.md`, `CHANGELOG.md`, `DECISIONS.md` en `CLAUDE.md`. In het claude.ai-project staan kopieën onder `claude/README.md`, `claude/ARCHITECTUUR.md`, `claude/ROADMAP.md` en `claude/DECISIONS.md`. Vult D17 aan.
- **Roadmapnummers:** de punten heten voortaan W1, W3 enzovoort; het getal is gelijk gebleven (`#41` is nu W41). In de app staan ze nog als `#`-nummers tot de volgende versie (W42).
- **Testtools in de repository:** de 30 Playwright-tests in Python die alleen in het claude.ai-project stonden (`claude/tools/test_*.py`) staan nu in `tests/ui/`, met `_vl.py` voor de gedeelde instellingen en `alle_tests.py` als runner. Ze draaien op GitHub mee. Verouderde verwachtingen zijn aangepast aan wat bewust veranderde (PR #30: zijbalk 236/68 px, omslagpunt 1000 px, werkvlak maximaal 1100 px; `DATA_NEEDS` 3.1.0); drie tests die vastlopen op gedrag van de oude synchronisatie staan als bekend probleem in de runner (W44, W45).
- **Hulpscripts:** `build.py`, `release.py`, `herstel_werkomgeving.py` en `publiceer.py` uit de oude werkmap vervallen. Er is geen aparte `app.js`/`app.html` meer om terug te zetten of te bouwen, en rechtstreeks naar `main` publiceren past niet bij D20. In de plaats komen `tools/release.py` (versie, ingebouwde changelog en wishlist, `sw.js`, `version.json`, `CHANGELOG.md` en `ROADMAP.md` in één keer; met `--zip` de zip met het versienummer) en `tools/wish.py`.
- **Nummering:** D8 en D16 komen elk twee keer voor. Die blijven staan zoals ze zijn; verwijs ernaar met nummer en titel. De tweede D16 (Stapsgewijs inloggen) stond bovenaan het bestand en is zonder tekstwijziging naar zijn plek verhuisd.
- **Niet nu:** de code uit `index.html` halen (`js/app.js`, `css/app.css`) met een strikte CSP, zoals de andere apps. Dat raakt de app zelf en wacht op een keuze van Geert (W47).
- **Waarom:** Geert wil al zijn apps op dezelfde manier opgebouwd. De tests stonden alleen in de projectkennis, draaiden niet op GitHub en moesten elke sessie worden overgetypt.

### D20 – Wijzigingen via een pull request, pas na akkoord naar `main` (20 nov 2026, vervangt D4)
- **Besluit:** Claude zet elke wijziging op een eigen branch (`claude/...`) en biedt die aan als pull request. Eerst draaien de tests lokaal (`node --test tests/*.test.mjs` en `python3 tests/ui/alle_tests.py`), daarna op GitHub. Mergen, een versie uitbrengen (`tools/release.py`) en publiceren gebeuren pas na een afzonderlijk, expliciet akkoord van Geert. Alleen documenten gewijzigd: geen nieuwe appversie, wel een pull request.
- **Waarom:** zo staat het in de projectinstructies en zo werkt het bij de andere apps (Cryptotracker D64). D4 (Claude pusht zelf naar `main`) was nooit vervangen.
- **Niet gekozen:** rechtstreeks naar `main` pushen (D4).

### D21 – Twee afzonderlijke Core v3-koppelcodes (25 nov 2026)
- Besluit: één code per actieve kluis, zonder PIN of wachtwoord. Beide moeten dezelfde workspace en GitHub-configuratie hebben; de persoonlijke code bepaalt de gebruiker. Geen overdracht van de andere persoonlijke kluis. Geen protocolwijziging in Core.
- Beide codes geven volledige toegang; drie minuten acceptatieduur is geen intrekking van gekopieerde sleutels. Beide kluizen vooraf controleren, bestaande lokale kluizen weigeren en geen remote wijzigingen uitvoeren tijdens import. Bij fout lokale opslag herstellen. Handmatige koppeling behouden.

### D22 – Historische beveiligingsbranches consolideren (1 dec 2026)
- Historische ontwerpen van 12 november (`bda841bc6391d6161905120f862b24ef4d5e7501`, `bb1aa0c0e96cc0e78c71d16d6a60e740cbcdb4c7`) vereisten gescheiden vertrouwelijkheid, herstel na herinstallatie, offline gebruik, meerdere apparaten en veilige migratie. PWA-Core is inmiddels leidend; passkeys zijn niet de enige herstelroute. Encryptie binnen dezelfde origin beschermt niet tegen kwaadaardige scripts op die origin; CSP blijft afzonderlijk belangrijk.
- De losse PRF-pagina blijft uitsluitend een synthetische test, zonder productiegegevens of netwerk. Browserdetectie, wissen van tijdelijke PRF-uitvoer bij fouten en isolatietests worden behouden. De oorspronkelijke PRF-invoer blijft bewust ongewijzigd voor compatibiliteit met bestaande testherstelbestanden; de oude voorgestelde 32-byte invoer wordt niet overgenomen. Geen claim van nieuwe fysieke acceptatie.

### D23 – Wachtwoordreparatie via Core v1.6.1, niet via de nieuwste Core (28 dec 2026)
- **Besluit:** Vaste Lasten 3.10.3 neemt de onderhoudsuitgave PWA-Core v1.6.1 over. Van de Core-bestanden wijzigt alleen `js/core/vault-factory.js`. Geert koos op 28 december 2026 voor het voorbereiden; merge en publicatie vragen apart akkoord.
- **Waarom:** de fout kan gegevens kosten en moet er snel uit. Een overstap naar Core v1.12.x brengt veel meer wijzigingen mee en vraagt een eigen beoordeling.
- **`DATA_NEEDS` blijft 3.1.0:** kluisformaat en schema veranderen niet, dus een apparaat dat nog 3.10.2 heeft, kan via de Core-kluizen veilig blijven synchroniseren. Voor de oude synchronisatie van vóór de Core-kluizen blijven de bestaande versiegrenzen gelden. Dat apparaat houdt zelf wel de fout tot het is bijgewerkt.
- **Update haalt bestanden vers op:** `sw.js` slaat bij de installatie de browsercache over (`cache: 'reload'`), zoals de andere apps. GitHub Pages laat bestanden 10 minuten bewaren; daardoor kon een apparaat 3.10.3 tonen met nog het oude kluisbestand. Gevonden in de onafhankelijke beoordeling van PR #53.
- **Versie met de hand verhoogd:** `tools/release.py` is geblokkeerd (AGENTS, WP5A-R02) en is niet gebruikt. `js/app.js`, `sw.js`, `version.json` en `CHANGELOG.md` zijn rechtstreeks aangepast en onderling gecontroleerd. Dit geldt alleen voor 3.10.3 en heft de blokkade niet op.
- **Upgradeproef:** `tests/ui/upgrade_pilot.py` leest de versies nu uit de baseline en de kandidaat, zodat de proef bij elke volgende versie bruikbaar is. De controles zelf zijn gelijk gebleven.

### D24 – Overstap naar één kluis: eerst één apparaat, online blokkeren en een korte proef (2 jan 2027)
Dit is lokaal D24 van Vaste Lasten, niet D24 van PWA-Core. Het legt keuzes voor het ontwerp vast. Bouwen, echte gegevens overzetten, mergen en uitbrengen vragen elk apart akkoord van Geert.

- **Partner:** de partner gebruikte de app nog niet. Er gaat door de overstap niets verloren en er is geen tweede gebruiker die moet meewerken.
- **Oude apparaten:** de oude app wordt online geblokkeerd, van elk apparaat komt een kopie en achteraf volgt een vergelijking. Er hoeft niet te worden bewezen dat de oude app nergens meer start. **Waarom:** dat is op een gewone iPhone niet te bewijzen. Het gevolg is dat een oud apparaat lokaal nog kan wijzigen. Dat komt pas bij de vergelijking aan het licht.
- **Synchronisatie:** eerst één kluis op één apparaat, synchronisatie later als eigen onderdeel. **Gevolg:** tot die tijd is de versleutelde back-up de enige kopie buiten dat apparaat.
- **Proef:** vóór het overzetten van echte gegevens één korte proef met verzonnen gegevens, inclusief terugzetten. Status: niet uitgevoerd.
- **Uitvoerder:** Claude past het ontwerp aan in plaats van ChatGPT.
- **Eerder besluit, hier alsnog vastgelegd:** op 1 januari 2027 sloeg Geert de fysieke gebruikersacceptatie vóór de komende livegang over ([issue #61](https://github.com/Gertjun/vaste-lasten/issues/61#issuecomment-8289981352)). Status: niet uitgevoerd. Automatische controles en onafhankelijke beoordeling blijven verplicht. Het geeft geen toestemming voor echte gegevens, migratie, merge of publicatie.
- **Nog geen besluit:** online opslag, webadres van de nieuwe app, centrale toestemming voor andere opslag (PWA-Core D34 en D35) en de menselijke fiscalist voor het loondeel. Het eigen wachtwoord voor de archieven is een ontwerpvoorstel, zie [MIGRATIE](docs/VL1/MIGRATIE.md#archiefwachtwoord).
- **Nog van kracht:** D1, D2, D11, D12, D14, D15 en D21 voor de huidige app.
- **Niet mergen:** PR #58, #60 en #62. De beoordeling en het ontwikkelregister van PWA-Core wijzen erop dat die proeven gegevens leesbaar bewaren, terwijl `main` wordt gepubliceerd.

### D25 – Ontwerp voor één kluis geaccepteerd als basis voor het vervolg (2 jan 2027)
Dit is lokaal D25 van Vaste Lasten, niet D25 van PWA-Core.

- **Besluit:** Geert accepteerde op 2 januari 2027 het ontwerp in [PR #63](https://github.com/Gertjun/vaste-lasten/pull/63) op commit `d2be5d71356403c81cdff327a481a91e066dcc20`, tree `27c4f9453337b8c49740a71fd83170d3823b835b`. De onafhankelijke hertoets van die commit gaf GO. Dit is het ontwerp uit D24, met de tien stappen voor de overstap.
- **Gevolg:** het ontwerp ligt vast als basis voor het vervolg. Een inhoudelijke wijziging vraagt een nieuwe beoordeling.
- **Niet afgerond:** voor het loondeel is het oordeel van een onafhankelijke menselijke fiscalist (FG-01) nog nodig. Pakket VL1 telt daarom nog niet als voltooid.
- **Geen akkoord voor:** bouwen, gegevens overzetten, mergen of uitgeven. Elk daarvan vraagt apart akkoord.
- **Nog te beslissen vóór het bouwen:** het webadres van de nieuwe app en de centrale toestemming voor andere opslag (PWA-Core D34 en D35).
- **Niet getest:** er is niets gebouwd en niets op apparaten beproefd.

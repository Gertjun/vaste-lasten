# Changelog – wat er per versie veranderde

> **Dit bestand (verleden):** per versie wat er voor de gebruiker veranderde, nieuwste bovenaan, met achter de versie de roadmappunten die erin zijn gebouwd.
> **Niet hier:** waarom → [`DECISIONS.md`](DECISIONS.md); wat er nog moet → [`ROADMAP.md`](ROADMAP.md).

## 3.10.4 — kandidaat (niet gepubliceerd)

- Hersteld: een apparaat met volle opslag kon na heropenen nieuwere gegevens op GitHub overschrijven met zijn oude stand. Dat gebeurt niet meer, in de gezamenlijke en in de persoonlijke kluis. Blijft de opslag vol, dan lukt online ontgrendelen niet en verandert er niets op GitHub; offline openen blijft werken.
- **Let op:** meldde een apparaat eerder een volle opslag of "Ontgrendelen mislukte en de sessie kon niet veilig worden vrijgegeven." en is de app daarna gesloten, dan herstelt deze update dat apparaat niet. Doe daar dan dit:
  1. Zet internet uit vóór je ontgrendelt. Online ontgrendelen zet de oude stand meteen op GitHub.
  2. Open de app, ontgrendel en maak een back-up als er op dit apparaat wijzigingen staan die nergens anders staan.
  3. Sluit de app en open hem opnieuw, nog steeds zonder internet en zonder te ontgrendelen. Kies *Kies kluis* en daarna *Lokale kluizen van deze administratie vervangen*. Dit wist alleen de kluizen op dit apparaat.
  4. Zet internet aan, kies dezelfde administratie en ontgrendel. De app haalt de gegevens van GitHub op.
  5. Zet de back-up alleen terug als je hem nodig hebt. Terugzetten voegt samen, maar staat een last op beide plekken, dan wint de versie uit de back-up.
- PWA-Core v1.6.2 (was v1.6.1), de spoeduitgave met alleen deze reparatie. Kluisformaat, gegevensschema en `DATA_NEEDS` blijven gelijk. Een apparaat met 3.10.3 kan blijven synchroniseren, maar houdt de fout tot het is bijgewerkt.

## 3.10.3 — 28 december 2026

- Hersteld: je wachtwoord wijzigen terwijl er nog een wijziging werd opgeslagen, kon die wijziging verloren laten gaan. De app bewaart nu altijd de nieuwste gegevens, in de gezamenlijke en in de persoonlijke kluis.
- Hersteld: bij het bijwerken haalt de app alle bestanden vers op. Voorheen kon een apparaat het nieuwe versienummer tonen en toch een oud bestand bewaren, als het dat minder dan 10 minuten eerder had opgehaald.
- PWA-Core v1.6.1 (was v1.6.0), de onderhoudsuitgave met alleen deze reparatie. Kluisformaat, gegevensschema en `DATA_NEEDS` blijven gelijk; een apparaat dat nog 3.10.2 heeft, kan gewoon blijven synchroniseren. Vergrendelen of een back-up terugzetten tijdens een wachtwoordwijziging breekt die wijziging nu af met een melding.

## 3.10.2 — ontwikkelkandidaat

- Synchronisatiedetails voor de gezamenlijke en de actieve persoonlijke kluis.
- Core 1.6.0, app-scripts uitsluitend same-origin; SheetJS 0.20.3 lokaal met licentie, offlinecache en geverifieerde export. Ingangsmaand en maandafsluiting verhogen uitsluitend betrokken kluis naar schema 3/4; eerdere schema-2-clients stoppen veilig. D4 update-instructie in README. Technisch gevalideerde broncommit `6d3c4078e6ddca34d53f4c6e239683d8b43b0bb0`: [CI #915](https://github.com/Gertjun/vaste-lasten/actions/runs/47203375358) groen (169/169 Node, 1132 UI OK, nul fouten/bekende uitzonderingen, echte upgrade, offline XLSX-export en 40 vergelijkende samples). [Portfolio-compatibiliteit #3](https://github.com/Gertjun/PWA-Core/actions/runs/47211374216) geslaagd op dezelfde broncommit. Geen fysieke acceptatie of publicatie.

## 3.10.1 — 25 november 2026

- Hersteld: de Core-menu- en loginopmaak wordt uitsluitend binnen deze schermen toegepast. Regressietests controleren nu de toegepaste menu- en loginopmaak.

## 3.10.0 — 25 november 2026

- Landingspagina, inlogscherm en instellingen in Core-modus geharmoniseerd met de andere PWA-apps. Afzonderlijke pagina's voor beveiliging en back-up; bestaande multi-kluisfunctionaliteit behouden.

## 3.9.1 — 25 november 2026

- Hersteld: grafiekklasse `vl-chart-stack` voorkomt dat Core QR-vensters tot 30 pixels worden versmald.

## 3.9.0 — 25 november 2026

- PWA-Core v1.4.0: twee QR- of tekstcodes voor beide actieve kluizen, zonder PIN of wachtwoord. Bestaande gegevens en kluispaden behouden.

## 3.8.5 — 18 november 2026
- Beveiliging: de QR-koppeling gebruikt PWA-Core v1.3.0 en draagt uitsluitend GitHub Sync-instellingen over. Kluisgegevens en wachtwoorden worden niet meegestuurd; de gebruiker en wachtwoorden worden op het nieuwe apparaat apart gekozen en ingevoerd.

## 3.8.4 — 18 november 2026
- Vereenvoudigd: het inlogscherm vraagt eerst alleen om je eigen wachtwoord. Pas na een succesvolle controle verschijnt het gezamenlijke wachtwoord.
- Verbeterd: één knop **Inloggen** kiest automatisch voor online ontgrendelen en synchroniseren, of lokaal ontgrendelen wanneer de app offline of lokaal-only is. De laatst gebruikte administratie wordt direct voorgeselecteerd.
- Verbeterd: passkey blijft éénstaps toegang tot beide actieve kluizen; **Andere kluis kiezen** en **Nieuwe kluis** zijn aparte, kleinere acties.
- Beveiliging: de eerste controle ontsleutelt uitsluitend de persoonlijke envelope in geheugen. De persoonlijke kluis wordt niet geopend of gewijzigd; het gezamenlijke domein wordt pas bij de tweede stap benaderd.

## 3.8.3 — 18 november 2026
- Technisch: bijgewerkt naar de immutable PWA-Core v1.2.2-release. De verwijderafhandeling van Vaste Lasten gebruikt de eigen gegevensvelden `del` en `u`; regressietests controleren rechtstreeks de bestaande app-samenvoegfunctie: een aantoonbaar nieuwere hercreatie blijft behouden, terwijl een gelijke timestamp door de verwijdering wordt geblokkeerd.

## 3.8.2 — 17 november 2026
- Verbeterd: Vaste Lasten gebruikt PWA-Core v1.2.1 voor WebAuthn-passkeys. Nieuwe bundle-passkeys hebben een eigen Core-scope; oude `storagePrefix:`- en `vl1-...`-passkeys blijven herkenbaar.
- Beveiliging: PRF-zout, HKDF-context, credential-ID's, verpakte bundelsleutel en kluissleutels blijven ongewijzigd.

## 3.8.1 — 17 november 2026
- Opgelost: nieuwe passkeys gebruiken een compacte WebAuthn-gebruikersidentificatie. Ook lange workspacenamen blijven binnen de limiet van 64 bytes; opnieuw koppelen herkent deze nieuwe identificatie.

## 3.8.0 — 17 november 2026
- Verbeterd: de QR-koppeling gebruikt nu de generieke, geteste apparaatkoppeling uit PWA-Core v1.2.0. Vaste Lasten valideert zelf de administratiegegevens; Core verzorgt de versleuteling, geldigheidscontrole en replaybescherming.
- Beveiliging: de QR-overdracht is cryptografisch aan Vaste Lasten gebonden. De gebruikte-code-markering wordt pas opgeslagen nadat het koppelen van de kluizen is geslaagd.

## 3.7.0 — 17 november 2026
- Nieuw: een tweede apparaat koppelen door een QR-code vanaf de laptop te scannen. De workspace, administratie, GitHub-repository en GitHub-token worden als één versleuteld pakket overgedragen; de twee kluiswachtwoorden zijn nodig op beide apparaten.
- Beveiliging: de QR-code bevat geen leesbare wachtwoorden of token, verloopt na drie minuten en kan op hetzelfde ontvangende apparaat maar één keer worden gebruikt. De token wordt na koppelen weer met de apparaatspecifieke sleutel in IndexedDB opgeslagen.

## 3.6.3 — 17 november 2026
- Verbeterd: een fout door een afwijkende workspace-identiteit toont nu het betrokken kluisdomein en de verwachte en aangetroffen kluiscode. Zo is zichtbaar of de code ontbreekt of naar een andere administratie verwijst.
- Beveiliging: de validatie blijft strikt; er wordt niets automatisch aangepast of overschreven.

## 3.6.2 — 17 november 2026
- Opgelost: back-upherstel en andere volledige state-opslagen behouden nu de workspace-identiteit van benoemde administraties. Core accepteert de inhoud daardoor in de juiste kluis, terwijl gegevens uit een andere administratie geweigerd blijven.
- Nieuw: regressietests controleren zowel benoemde administraties als behoud van de bestaande standaardadministratie.

## 3.6.1 — 17 november 2026
- Opgelost: een back-up terugzetten in PWA-Core wacht nu op bevestigde lokale opslag in beide actieve kluizen voordat de app succes meldt.
- Verbeterd: een opslagfout wordt apart gemeld en niet langer verward met een ongeldige back-up.

## 3.6.0 — 17 november 2026
- Nieuw: meerdere benoemde administraties naast elkaar. Kies bij het openen welke kluis je wilt gebruiken; iedere administratie heeft een eigen naam en een duidelijk label voor lokaal of online.
- Nieuw: maak een nieuwe administratie lokaal aan (alleen op dit apparaat) of online in een privé-GitHub-repository. Online administraties krijgen eigen bestanden en een deelbare kluiscode om op een ander apparaat dezelfde administratie te koppelen.
- Beveiliging: elke administratie heeft een eigen lokale opslagprefix en, online, een eigen padnamespace. De bestaande standaardadministratie behoudt exact haar oude lokale opslagprefixen, passkey-identificaties en GitHub-paden.
- Herstel: vanuit het vergrendelscherm kun je terug naar de kluiskeuze zonder gegevens te wissen. Een bevestigde lokale reset raakt alleen de gekozen administratie op dit apparaat; andere administraties en GitHub-bestanden blijven behouden.

## 3.5.0 — 17 november 2026
- Nieuw: vanaf het vergrendelscherm kun je terug naar het scherm om een bestaande of nieuwe kluis in te stellen, ook als de wachtwoorden niet werken.
- Beveiliging: teruggaan naar instellen verwijdert niets. Lokale Core-kluizen vervangen vereist een aparte bevestiging; alleen de lokale kluizen en passkey-koppeling op dit apparaat worden gewist. GitHub-bestanden en gegevens op andere apparaten blijven behouden.

## 3.4.0 — 17 november 2026
- Nieuw: een bestaande lokale PWA-Core-kluis kan veilig aan GitHub Sync worden gekoppeld; de versleutelde gegevens en wachtwoorden blijven behouden.
- Nieuw: op een tweede apparaat kun je rechtstreeks een bestaande PWA-Core-kluis koppelen. De gedeelde kluis wordt opgehaald en alleen de persoonlijke kluis van de gekozen gebruiker wordt geopend of zo nodig leeg aangemaakt.
- Beveiliging: bestaande onbekende GitHub-bestanden worden nooit overschreven. Een gedeeltelijke eerste publicatie kan na SHA-controle veilig worden hervat; oude legacybestanden worden niet gelezen of gewijzigd.

## 3.3.0 — 16 november 2026
- Nieuw: de app vraagt bij een niet-gekoppelde installatie eerst om een bewuste kluiskeuze: een bestaande kluis koppelen via GitHub Sync of een nieuwe lokale kluis aanmaken.
- Nieuw: een volledig nieuwe lokale PWA-Core-start werkt zonder GitHub Sync; gedeelde en persoonlijke gegevens blijven afzonderlijk versleuteld op dit apparaat.
- Beveiliging: lokale lege kluizen worden nooit over bestaande niet-lege lokale kluizen heen geschreven; gedeeltelijke aanmaak kan veilig worden hervat.

## 3.2.0 — 16 november 2026 · #40
- Nieuw: veilige schone start van Vaste Lasten met drie onafhankelijke lege PWA-Core-kluizen. Het eerste apparaat maakt de gedeelde en eigen kluis aan; het tweede apparaat sluit aan op de gedeelde kluis en maakt alleen de eigen persoonlijke kluis aan.
- Beveiliging: bestaande Core-kluizen met inhoud worden geweigerd; er is geen automatische reset of overschrijving. Oude lokale en remote gegevens worden niet geïmporteerd of verwijderd.
- Verbeterd: na een schone start worden oude lokale gegevens expliciet buiten de automatische legacy-samenvoeging gehouden totdat de afzonderlijke opruimstap is uitgevoerd.

## 3.1.1 — 16 november 2026
- Opgelost: fictieve voorbeeldlasten worden bij het koppelen en samenvoegen volledig uit de lokale toestand gefilterd en kunnen geen conflictbeoordelingen veroorzaken.
- Verbeterd: eerder opgeslagen reviewtaken die uitsluitend uit voorbeeldlasten bestaan, worden veilig opgeschoond zonder echte conflicten te verwijderen.

## 3.1.0 — 16 november 2026
- Nieuw: gelijktijdige wijzigingen met dezelfde wijzigingstijd worden bewaard als reviewconflict; kies zelf welke versie leidend wordt.
- Nieuw: openstaande conflicten en beslissingen worden per versleutelde kluis gesynchroniseerd en blijven behouden bij offline apparaten.
- Verbeterd: voorlopige tie-breakers zijn deterministisch; gelijktijdige, verschillende gebruikerskeuzes leiden tot een nieuw reviewconflict.

## 3.0.0 — 14 november 2026
- Nieuw: Vaste Lasten gebruikt PWA-Core v1.1.0 met drie onafhankelijke, versleutelde kluizen: gezamenlijk, persoonlijk voor persoon 1 en persoonlijk voor persoon 2.
- Nieuw: gegevens worden op het apparaat versleuteld opgeslagen en per actieve kluis gesynchroniseerd. Offline ontgrendelen en werken blijft mogelijk.
- Nieuw: één biometrische actie met een apparaatgebonden passkeybundel ontgrendelt de twee actieve kluizen (gedeeld en persoonlijk). De app-eigen bundelsleutel gebruikt expliciete Web Crypto-wraprechten; de kluizen behouden elk hun eigen datasleutel en de PWA-Core v1.1.0-modules blijven ongewijzigd. De persoonlijke kluis van de andere gebruiker wordt niet geopend. Na herinstallatie kan de bestaande passkey opnieuw worden gekoppeld.
- Verbeterd: de migratie synchroniseert eerst de bestaande gegevens, plaatst daarna een updatebarrière voor oudere appversies en behoudt de legacybestanden als terugvaloptie.
- Let op: migreer ieder apparaat afzonderlijk met de bestaande gezamenlijke en eigen wachtwoorden. Gebruik op alle apparaten dezelfde Core-wachtwoorden. Oudere appversies worden na de eerste migratie geblokkeerd totdat ze zijn bijgewerkt.
- Opgelost: handmatig vergrendelen wacht nu op reeds gestarte lokale opslagbewerkingen, zodat er geen save na het vergrendelen probeert door te lopen.
- Verbeterd: een mislukte lokale opslag blokkeert synchroniseren en vergrendelen totdat een latere volledige opslag succesvol is afgerond.

## 2.29.3 — 12 november 2026
- Opgelost: een ontbrekende komma in de ingebouwde changelog is hersteld. Hierdoor kan de app-JavaScript weer correct worden ingelezen.
- Nieuw: CI controleert voortaan of de ingebouwde changelog geldige JSON is.

## 2.29.2 — 12 november 2026
- Verbeterd: de GitHub-token staat niet meer leesbaar in de lokale configuratie. De app bewaart hem versleuteld in IndexedDB met AES-GCM en een niet-exporteerbare sleutel.
- Verbeterd: bestaande koppelingen worden bij het openen automatisch naar de nieuwe tokenopslag overgezet. Ontkoppelen wist ook de token en de lokale sleutel.
- Nieuw: automatische controles voor het versleuteld opslaan, ontsleutelen en opruimen van de token.

## 2.29.1 — 12 november 2026
- Opgelost: synchroniseren meldt nu een fout als GitHub een wijziging na vier pogingen nog niet heeft bevestigd. De app toont dan niet langer ten onrechte 'Gesynchroniseerd'.
- Nieuw: automatische tests controleren de uitkomsten van synchroniseren bij conflicten en herhaalde pogingen.


Alle wijzigingen aan Vaste Lasten, de nieuwste bovenaan.

Versienummers hebben de vorm `MAJOR.MINOR.PATCH`:
- **MAJOR** omhoog bij een wijziging waarbij je iets moet doen, zoals opnieuw koppelen of alle apparaten tegelijk bijwerken.
- **MINOR** omhoog bij een nieuwe functie.
- **PATCH** omhoog bij een kleine verbetering of foutoplossing.

## 2.29.0 — 10 november 2026
- Verbeterd: sterkere versleuteling, net als in je andere apps. Een nieuw wachtwoord (bij Wachtwoord wijzigen of een nieuwe koppeling) wordt voortaan met 600.000 rondes omgezet in een sleutel, in plaats van 310.000. Dat maakt raden ruim twee keer zo traag.
- Verbeterd: je huidige bestanden en wachtwoorden blijven gewoon werken. Elk bestand onthoudt zelf met hoeveel rondes het versleuteld is.
- Let op: werk eerst ook het apparaat van Wies bij voordat een van jullie het gezamenlijke wachtwoord wijzigt. Een oudere versie kan een bestand met het nieuwe aantal rondes niet openen en zegt dan dat het wachtwoord niet klopt. Na bijwerken werkt het weer; er gaat niets verloren.

## 2.28.1 — 10 november 2026
- Verbeterd: de wishlist heeft bij #6 Vergrendelen met Face ID een extra eis: verwijder je de app en installeer je hem opnieuw, bijvoorbeeld voor een nieuw icoon, dan werkt je bestaande passkey meteen weer en hoef je geen nieuwe aan te maken.

## 2.28.0 — 10 november 2026 · #39
- Nieuw: maken jullie ieder een vast percentage over naar de gezamenlijke rekening, dan rekent de app jullie aandeel in de gezamenlijke lasten zelf uit op basis van wat ieder overmaakt. Maak jij € 3.123,56 over en Wies € 1.678,00, dan is jouw aandeel 65%. Dat werkt ook met een ingevuld bedrag voor je partner.
- Verbeterd: het berekende aandeel geldt overal waar het vaste percentage gold: de labels Samen · jij, Inzicht, Wat als en verrekenen. Een eigen verdeling bij een last blijft voorgaan.
- Verbeterd: jullie inkomens zijn voortaan zichtbaar voor elkaar. Het vinkje Deel mijn inkomen is weg; een ingevuld inkomen staat versleuteld in jullie gezamenlijke bestand, zodat beide apparaten met dezelfde bedragen rekenen. Je eigen lasten blijven alleen voor jou.
- Let op: werk ook het apparaat van je partner bij. Een oudere versie rekent nog met het vaste percentage.

## 2.27.0 — 10 november 2026 · #38
- Nieuw: deelt je partner het inkomen niet, vul dan zelf in hoeveel je partner per maand naar de gezamenlijke rekening overmaakt. Dat doe je onder Instellingen → Huishouden → Verdeling. Het blok Gezamenlijke rekening rekent daar dan mee, met het label Ingevuld.
- Verbeterd: het ingevulde bedrag is gedeeld, dus je partner ziet het ook en kan het aanpassen. Deelt je partner later het inkomen, dan rekent de app weer met het afgesproken percentage daarvan.
- Opgelost: een bedrag met een punt als duizendtal, zoals 1.800, werd gelezen als € 1,80. Nu is het € 1.800,00, in alle bedragvelden. Een bedrag als 152.35 blijft € 152,35.

## 2.26.1 — 10 november 2026
- Verbeterd: de handleiding (README.md) zegt nu dat je het percentage voor de gezamenlijke rekening bij Verdeling invult, en dat dat percentage gedeeld is en je inkomen niet.

## 2.26.0 — 10 november 2026
- Nieuw: het percentage van jullie netto inkomen dat ieder naar de gezamenlijke rekening overmaakt, stel je nu samen in onder Instellingen → Huishouden → Verdeling. Het geldt voor jullie allebei; je hoeft het maar één keer in te vullen.
- Nieuw: het blok Gezamenlijke rekening in het Overzicht toont dan wat ieder overmaakt, en of dat samen genoeg is voor de gezamenlijke lasten: wat er per maand overblijft of hoeveel er tekortkomt.
- Verbeterd: het bedrag van je partner zie je zodra je partner het inkomen deelt onder Inkomen. Je eigen inkomen blijft privé tot je zelf kiest voor delen.
- Let op: had je in 2.25.0 een percentage ingevuld bij Inkomen, dan staat dat nu bij Verdeling. Tik daar op Verdeling opslaan, dan geldt het ook voor je partner.

## 2.25.0 — 10 november 2026 · #37
- Nieuw: maken jullie elk een vast deel van je netto inkomen over naar de gezamenlijke rekening, vul dat percentage dan in bij Instellingen → Huishouden → Inkomen, bijvoorbeeld 75. Inzicht rekent je vaste lasten dan als die bijdrage plus je eigen lasten, in plaats van je deel van de gezamenlijke lasten.
- Verbeterd: onder Inkomen en wat overblijft zie je hoe je vaste lasten zijn opgebouwd: je bijdrage aan de gezamenlijke rekening en je eigen lasten. Wat als rekent vrij te besteden op dezelfde manier.
- Verbeterd: de bijdrage staat net als je inkomen alleen in je eigen versleutelde bestand. Laat je het veld leeg, dan blijft alles zoals het was.

## 2.24.4 — 9 november 2026 · #36
- Verbeterd: op de laptop en de iPad liggend staat de knop Nieuwe last in de zijbalk, onder de naam van de app en boven Overzicht. Ingeklapt is het een plusknop.
- Verbeterd: de synchronisatiestatus staat in de zijbalk direct onder het versienummer. Ingeklapt zie je hem als gekleurde stip; wijs hem aan voor de status. Boven het werkvlak staat nu alleen de naam van het onderdeel.
- Opgelost: op de iPad liggend stond het pictogram van de app in de ingeklapte zijbalk niet precies in het midden.

## 2.24.3 — 9 november 2026 · #35
- Verbeterd: de code voor de overstap van versie 1 naar 2 uit oktober is opgeruimd, want alle apparaten zijn al over. Een back-up van vóór die tijd kun je nog steeds terugzetten.

## 2.24.2 — 9 november 2026 · #34
- Verbeterd: overbodige regels uit het sjabloon waarmee de app ooit begon, zijn opgeruimd. Je ziet geen verschil.

## 2.24.1 — 9 november 2026 · #33
- Verbeterd: opmaak die nergens meer gebruikt werd, is uit de app gehaald. Je ziet geen verschil.

## 2.24.0 — 5 november 2026 · #32
- Nieuw: Wachtwoord wijzigen onder Instellingen → Synchronisatie. Kies het gezamenlijke of je eigen wachtwoord, vul het huidige in en twee keer het nieuwe. De app versleutelt je gegevens in GitHub opnieuw met het nieuwe wachtwoord.
- Nieuw: is een wachtwoord op een ander apparaat gewijzigd, dan vraagt de app één keer om het nieuwe wachtwoord, alleen dat ene. Wat je op dat apparaat had gewijzigd blijft bewaard.
- Verbeterd: een vorige versie van vóór een wachtwoordwijziging kun je nog terugzetten op apparaten die toen al gekoppeld waren.
- Let op: werk eerst alle apparaten bij, ook die van je partner, voordat je het gezamenlijke wachtwoord wijzigt. Een oudere versie vraagt je anders om te ontkoppelen en opnieuw te koppelen.

## 2.23.3 — 5 november 2026 · #31
- Verbeterd: op de laptop staan de blokken in Instellingen netjes in een raster. Blokken naast elkaar zijn even hoog en hun knoppen, zoals Inkomen opslaan en Loondag opslaan, staan onderaan op één lijn.
- Opgelost: bij Over de app stond het blok Op je startscherm iets lager dan het blok met de versie.

## 2.23.2 — 5 november 2026 · #30
- Verbeterd: op de laptop staat Instellingen nu als een lijst. Links de koppen Synchronisatie, Huishouden, Weergave, Gegevens en Over de app, met een korte omschrijving en de status; rechts, over twee kolommen, de blokken van de kop die je kiest. Op een breed scherm staan die blokken naast elkaar. De app onthoudt je keuze per apparaat.
- Verbeterd: op de iPhone en de iPad staand blijft Instellingen zoals het was, met groepen die je in- en uitklapt.

## 2.23.1 — 5 november 2026 · #29
- Verbeterd: de labels Samen en Eigen zijn beter van elkaar te onderscheiden. Samen is nu gevuld in je accentkleur, Eigen blijft omlijnd. Dat werkt in elke accentkleur, ook Leisteen, en in licht en donker.

## 2.23.0 — 4 november 2026 · #28
- Verbeterd: op de laptop en de iPad liggend is de zijbalk een eigen vlak over de volle hoogte van het scherm, smaller en rustiger, met de versie onder de naam. Op de iPhone en de iPad staand blijft alles zoals het was.
- Nieuw: boven het werkvlak staat nu de naam van het onderdeel, met rechts de synchronisatiestatus en de knop Nieuwe last.
- Nieuw: klap de zijbalk in met het pijltje bovenin of de toets [. Je ziet dan alleen de pictogrammen en het werkvlak wordt breder; wijs een pictogram aan om de naam te zien. De app onthoudt je keuze per apparaat.

## 2.22.2 — 4 november 2026 · #27
- Opgelost: op de laptop sprongen de groepen in Instellingen naar een andere kolom als je er een in- of uitklapte. Elke groep heeft nu een vaste plek: Synchronisatie en Huishouden links, Weergave, Gegevens en Over de app rechts, en op een breed scherm Huishouden in een eigen kolom ertussen. Uitklappen maakt alleen die kolom langer.

## 2.22.1 — 30 oktober 2026 · #26
- Verbeterd: in Maand en het Overzicht zijn alle afschrijvingen even hoog, ook als er geen jouw deel onder het bedrag staat. Een heel lange naam wordt na twee regels afgekort; tik erop om hem helemaal te zien.

## 2.22.0 — 30 oktober 2026 · #25
- Nieuw: tik in Lasten op het gekleurde bolletje voor een categorie om meteen een andere kleur te kiezen. De blokken en het bolletje krijgen direct de nieuwe kleur, en je partner ziet hem ook.
- Verbeterd: de kleurvakjes bij Instellingen → Huishouden → Categorieën zijn groter, zodat je ze op de iPhone makkelijker raakt.

## 2.21.1 — 30 oktober 2026 · #24
- Verbeterd: in Lasten krijgt elk blok een lichte tint van de kleur van zijn categorie, net als het bolletje bij de categorie. Zo zie je in één oogopslag waar een last bij hoort, ook als je op bedrag of naam sorteert.

## 2.21.0 — 30 oktober 2026
- Nieuw: Vorige versie herstellen onder Instellingen → Synchronisatie. Elke synchronisatie bewaart een versie in GitHub; kies een moment en zet je gezamenlijke of eigen lasten, afvinkjes, categorieën, verrekeningen en scenario's terug zoals ze toen waren. Ook op het apparaat van je partner.
- Verbeterd: terugzetten is zelf ook een nieuwe versie, dus je kunt het weer ongedaan maken. Namen, verdeling, inkomen en loondag blijven zoals ze nu zijn.

## 2.20.0 — 30 oktober 2026
- Nieuw: je gegevens onthouden welke versie van de app ze minstens nodig hebben. Heeft een ander apparaat ze opgeslagen met een nieuwere versie, dan vraagt de app eerst om bij te werken, met een knop Nu bijwerken. Tot die tijd synchroniseert hij niet en kun je niets wijzigen, zodat een oudere versie niets verkeerd kan opslaan.
- Let op: werk alle apparaten bij, ook dat van je partner. Deze bescherming werkt pas op apparaten met versie 2.20.0 of nieuwer.

## 2.19.0 — 30 oktober 2026
- Nieuw: bij het koppelen kies je een wachtwoord van minstens 12 tekens dat niet makkelijk te raden is. Een meter laat zien of het Zwak, Redelijk of Sterk is. Een wachtzin van vier losse woorden, zoals fiets regen koffie lantaarn, is sterk en makkelijk te onthouden.
- Nieuw: tik op het oogje naast een wachtwoordveld om te zien wat je typt.
- Verbeterd: je huidige wachtwoorden blijven gewoon werken, ook op een nieuw apparaat. De strengere eis geldt alleen voor een nieuw wachtwoord.

## 2.18.5 — 30 oktober 2026
- Verbeterd: op de iPhone en iPad opent een back-up, Excel-bestand of CSV nu het deelmenu. Kies Bewaar in Bestanden of AirDrop naar je laptop; je loopt niet meer vast in een voorbeeldscherm. Op de laptop blijft het een gewone download.

## 2.18.4 — 30 oktober 2026
- Verbeterd: de app onthoudt welke lasten, categorieën, verrekeningen en scenario's je hebt verwijderd, zodat ze niet terugkomen via een ander apparaat. Die aantekeningen worden nu na 180 dagen opgeruimd, zodat je gegevens niet blijven groeien.
- Let op: heeft een apparaat langer dan een half jaar niet gesynchroniseerd, open het dan eerst en laat het bijwerken. Anders kan een last die je in die tijd hebt verwijderd terugkomen.

## 2.18.3 — 30 oktober 2026
- Verbeterd: de app wacht na een wijziging tien seconden voordat hij synchroniseert. Vink je vijf lasten achter elkaar af, dan gaat dat in één keer naar GitHub in plaats van in vijf aparte opslagmomenten, zodat je data-repository niet onnodig groeit.
- Verbeterd: verlaat je de app of ga je naar een ander tabblad, dan synchroniseert hij meteen. Zolang een wijziging wacht, staat er Wacht op synchroniseren.

## 2.18.2 — 30 oktober 2026
- Opgelost: had je de app in twee tabbladen of vensters open, bijvoorbeeld op je laptop, dan kon het ene tabblad de wijzigingen van het andere overschrijven. Tabbladen nemen elkaars wijzigingen nu direct over.
- Verbeterd: de app vraagt de browser je gegevens blijvend te bewaren, zodat iOS ze niet opruimt als er weinig ruimte is. Onder Instellingen → Gegevens zie je of dat gelukt is.

## 2.18.1 — 30 oktober 2026 · #23
- Verbeterd: op een breed scherm, zoals een laptop of externe monitor, gebruikt de app nu de volle breedte. De zijbalk is wat smaller.
- Verbeterd: op een heel breed scherm staat het Overzicht in drie kolommen, zodat je alles in één keer ziet.

## 2.18.0 — 29 oktober 2026 · #22
- Nieuw: stel onder Instellingen → Huishouden je loondag in. Valt die in het weekend of op een feestdag, dan rekent de app met de werkdag ervoor, zoals vrijdag 23 oktober in plaats van zondag 25 oktober.
- Nieuw: Tot je loon in het Overzicht. Je ziet hoeveel er tot je volgende loon nog van je eigen rekening afgaat: je eigen lasten en gezamenlijke lasten die je zelf betaalt. Gezamenlijke lasten van de gezamenlijke rekening tellen niet mee.
- Verbeterd: met een loondag loopt Eerstvolgende in het Overzicht door tot je volgende loon, in plaats van twee weken vooruit.
- Verbeterd: je loondag staat net als je inkomen alleen in je eigen versleutelde bestand.

## 2.17.0 — 29 oktober 2026 · #21
- Nieuw: thema's. Kies onder Instellingen → Weergave tussen Automatisch, Licht en Donker. Automatisch volgt je iPhone, iPad of laptop.
- Nieuw: een accentkleur: Petrol, Blauw, Paars, Terracotta of Leisteen. Knoppen, tabbladen en het label Samen kleuren mee; de kleuren van categorieën, grafieken en meldingen blijven gelijk.
- Verbeterd: je thema geldt alleen voor het apparaat waarop je het kiest, zodat je partner haar eigen keuze houdt.

## 2.16.1 — 29 oktober 2026 · #20
- Verbeterd: eigen lasten hebben nu ook een label, Eigen, net zoals gezamenlijke lasten het label Samen hebben. In Maand, het Overzicht en Lasten zie je zo meteen wat van jou alleen is.

## 2.16.0 — 29 oktober 2026 · #19
- Nieuw: het tabblad Inzicht, tussen Lasten en Instellingen. Daar staan de jaargrafiek, de vergelijking met vorig jaar, per categorie, inkomen en wat overblijft, en Wat als. Het filter Alles, Gezamenlijk, Eigen werkt er ook.
- Verbeterd: het Overzicht is korter en laat zien wat er nu moet gebeuren: contracten die aandacht vragen, deze maand, de afschrijvingen om af te vinken, de gezamenlijke rekening en verrekenen.
- Verbeterd: het Overzicht heeft een huisje als pictogram; Inzicht krijgt de grafiek. Op de laptop openen de toetsen 1 tot en met 5 de onderdelen.

## 2.15.1 — 29 oktober 2026 · #18
- Verbeterd: Instellingen is ingedeeld in vier groepen die je in- en uitklapt: Synchronisatie, Huishouden, Gegevens en Over de app. De app onthoudt welke je open hebt.
- Verbeterd: Synchronisatie staat bovenaan, met in de kop of je gekoppeld bent. Is er een wachtwoord nodig, dan klapt de groep vanzelf open.
- Verbeterd: exporteren en back-up staan samen onder Gegevens.

## 2.15.0 — 29 oktober 2026 · #17
- Nieuw: Datum voorbij. Lasten waarvan de datum geweest is en die je nog niet hebt afgevinkt, staan in Maand en het Overzicht apart bovenaan. Zo zie je meteen wat je nog moet controleren.
- Nieuw: aan het eind van de maand toont het Overzicht bij Eerstvolgende ook de afschrijvingen van de komende twee weken in de volgende maand. Die kun je daar meteen afvinken.
- Nieuw: in de eerste twee weken van een maand zie je ook wat er van eind vorige maand nog niet is afgevinkt.

## 2.14.4 — 29 oktober 2026 · #16
- Verbeterd: afschrijvingen in Maand en het Overzicht nemen minder ruimte in. Naam en bedrag staan bovenaan, met jouw deel onder het bedrag, en de labels over de volle breedte eronder. Op de iPhone zie je zo veel meer lasten tegelijk.
- Verbeterd: het label Nog afvinken is weg; het lege vinkje zegt hetzelfde.

## 2.14.3 — 29 oktober 2026 · #15
- Verbeterd: op de iPhone en iPad staat de knop Nieuwe last bij Lasten, naast het zoekveld. Hij zweeft niet meer over de afschrijvingen, zodat je elk vinkje kunt raken. Op de laptop staat hij zoals altijd in de zijbalk.

## 2.14.2 — 29 oktober 2026
- Verbeterd: de knoppen Alles, Gezamenlijk en Eigen staan nu bij de inhoud waar ze op werken: bij Maand naast de maandkiezer, bij Overzicht en Lasten bovenaan. Bij Instellingen verdwijnen ze, omdat ze daar niets doen.

## 2.14.1 — 27 oktober 2026
- Verbeterd: de handleiding in de download heet nu README.md in plaats van LEESMIJ.md, zodat GitHub hem op de pagina van je repository toont. Het oude bestand LEESMIJ.md kun je uit de repository verwijderen.

## 2.14.0 — 27 oktober 2026 · #7
- Nieuw: exporteren onder Instellingen → Exporteren. Het Excel-bestand bevat al je lasten, alle afschrijvingen van het gekozen jaar met gepland en werkelijk bedrag, een overzicht per maand en per categorie.
- Nieuw: een CSV met alle afschrijvingen van een jaar, met puntkomma's en komma's zodat Excel in het Nederlands hem goed opent.
- Verbeterd: bij Wat als staat de knop Weg op de telefoon naast het bedrag.

## 2.13.0 — 27 oktober 2026 · #13
- Nieuw: Wat als in het Overzicht. Reken een verandering door zonder je lasten aan te passen: een ander bedrag voor bestaande lasten, lasten die vervallen of nieuwe lasten erbij.
- Nieuw: je ziet direct het verschil in totale vaste lasten, jouw deel, de inleg per persoon en, als je je inkomen hebt ingevuld, wat je vrij te besteden hebt. Scenario's bewaar je met een naam; ze staan in je eigen bestand en zijn alleen voor jou zichtbaar.
- Opgelost: op de iPhone was de pagina bij Overzicht en Instellingen iets breder dan het scherm, waardoor Safari een beetje uitzoomde. Dat kwam door verborgen tooltips in de grafiek en de keuzerondjes bij de standaardverdeling.

## 2.12.0 — 27 oktober 2026 · #14
- Nieuw: het Overzicht vergelijkt je kosten met vorig jaar: hoeveel procent duurder of goedkoper, de grootste stijgers en dalers per last en de verschillen per categorie.
- Nieuw: de jaargrafiek toont vorig jaar als gestippelde omtrek achter elke balk, zodra er verschil is.

## 2.11.0 — 27 oktober 2026 · #10
- Nieuw: tik in Maand of Overzicht op het bedrag van een afschrijving om het werkelijk afgeschreven bedrag in te vullen, bijvoorbeeld bij een variabele rekening. De last wordt dan meteen afgevinkt en het geplande bedrag staat doorgestreept ernaast.
- Nieuw: Eenmalig bij Hoe vaak, voor een afrekening, naheffing of andere afschrijving die één keer voorkomt. Die telt mee in de maand zelf en in het jaar, maar niet als vaste last per maand. Bij Lasten staan ze onder Eenmalig.
- Nieuw: Maand en het Overzicht tonen gepland tegenover werkelijk als die verschillen. De jaargrafiek en het verrekenen rekenen met het werkelijke bedrag.
- Let op: werk alle apparaten bij, ook dat van je partner. Een versie ouder dan 2.11.0 toont een eenmalige post als maandelijkse last.

## 2.10.0 — 27 oktober 2026 · #4
- Nieuw: kies bij een gezamenlijke last wie hem betaalt: de gezamenlijke rekening, of één van jullie van een eigen rekening.
- Nieuw: het Overzicht houdt bij wat de ander moet bijdragen, bijvoorbeeld Anne betaalt jou € 572,50, met de laatste betalingen. Met Markeer als verrekend zet je het saldo op nul; dat kun je ongedaan maken.
- Nieuw: bij het afvinken legt de app vast wie betaalde, het bedrag en de verdeling op dat moment. Latere wijzigingen aan de last veranderen het saldo dus niet.
- Verbeterd: de inleg op de gezamenlijke rekening telt alleen lasten die van die rekening gaan.

## 2.9.0 — 27 oktober 2026 · #2
- Nieuw: vul onder Instellingen → Huishouden je netto inkomen in. Het staat versleuteld in je eigen bestand en is alleen voor jou zichtbaar.
- Nieuw: het Overzicht toont welk deel van je inkomen naar vaste lasten gaat en wat er per maand vrij te besteden is.
- Nieuw: gezamenlijke lasten naar inkomen verdelen. Delen jullie allebei je inkomen, dan berekent de app de standaardverdeling automatisch. Tot die tijd geldt het vaste percentage.
- Verbeterd: de namen van categorieën in Instellingen staan in gewone tekstkleur.

## 2.8.0 — 27 oktober 2026 · #12
- Nieuw: eigen categorieën. Onder Instellingen → Huishouden voeg je categorieën toe, zoals Kinderopvang of Huisdieren, en wijzig je de naam en kleur van elke categorie. Ze worden gedeeld met je partner.
- Nieuw: een categorie verwijderen kan ook; de lasten erin gaan dan naar Overig.
- Verbeterd: nieuwe kleuren voor de categorieën, die ook voor kleurenblinden goed van elkaar te onderscheiden zijn.
- Let op: werk alle apparaten bij, ook dat van je partner. Een versie ouder dan 2.6.2 toont de eigen categorieën als Overig.

## 2.7.0 — 27 oktober 2026 · #8
- Nieuw: zoeken in Lasten op naam, notitie of contract- en polisnummer. Hoofdletters en accenten maken niet uit, en de zoekterm wordt gemarkeerd.
- Nieuw: sorteren in Lasten per categorie, op bedrag, naam, dag van afschrijving of einddatum van het contract. Je keuze wordt onthouden.
- Nieuw: sneltoets / om op de laptop direct te zoeken; Esc maakt het zoekveld leeg.

## 2.6.2 — 27 oktober 2026 · #9
- Verbeterd: het blok Per categorie in het Overzicht volgt het filter, net als het kostenblok. Bij Alles en Gezamenlijk tellen gezamenlijke lasten volledig mee, bij Eigen zie je je eigen kosten. De percentages tellen op tot 100%.
- Verbeterd: de app bewaart voortaan gegevens die een nieuwere versie toevoegt, ook op een apparaat dat nog niet is bijgewerkt. Zo raak je bij volgende uitbreidingen niets kwijt.
- Verbeterd: wishlistpunten houden een vast nummer, ook in de app.

## 2.6.1 — 27 oktober 2026
- Verbeterd: de balken in de kostengrafiek van het Overzicht tonen in groen wat in die maand is betaald en in blauw wat nog open staat, met een legenda. De tooltip en de schermlezer noemen beide bedragen.
- Verbeterd: de wishlist heeft vijf nieuwe punten (10 tot en met 14).

## 2.6.0 — 26 oktober 2026
- Nieuw: prijswijzigingen met ingangsdatum. Pas je het bedrag van een bestaande last aan, dan kies je vanaf welke maand het nieuwe bedrag geldt; eerdere maanden houden het oude bedrag. Ook een aangekondigde verhoging per januari kun je alvast invoeren.
- Nieuw: de prijsgeschiedenis per last staat in het formulier, met de mogelijkheid een wijziging te verwijderen.
- Nieuw: bij Lasten zie je een komende prijswijziging en hoeveel een last ten opzichte van vorig jaar is gestegen of gedaald. De jaargrafiek en de maandlijsten rekenen per maand met het juiste bedrag.
- Let op: werk alle apparaten bij, ook dat van je partner. Een oudere versie toont alleen het huidige bedrag en kan de prijsgeschiedenis wissen als je daar een last bewerkt.

## 2.5.0 — 26 oktober 2026
- Nieuw: per last een einddatum, opzegtermijn, contract- of polisnummer en de website van de aanbieder, onder Contract en looptijd in het formulier.
- Nieuw: het Overzicht waarschuwt bij contracten die binnen twee maanden opgezegd moeten worden of aflopen, en bij een contract dat net is verlopen.
- Nieuw: kies Stopt na de einddatum voor een last die daarna vervalt, zoals een afgeloste lening. Na die maand telt hij niet meer mee en staat hij bij Lasten onder Beëindigd.
- Let op: werk alle apparaten bij, ook dat van je partner. Een oudere versie kan de contractgegevens wissen als je daar een last bewerkt.

## 2.4.1 — 26 oktober 2026
- Verbeterd: het kostenblok in het Overzicht volgt het filter. Bij Alles heet het Totale kosten, bij Gezamenlijk Gezamenlijke kosten en bij Eigen Jouw kosten. De bedragen en de jaargrafiek tellen gezamenlijke lasten dan volledig mee; daaronder staat wat jouw deel daarvan is.

## 2.4.0 — 26 oktober 2026
- Nieuw: vier onderdelen in een logischere volgorde: Overzicht, Maand, Lasten en Instellingen. De app opent op het Overzicht.
- Nieuw: het Overzicht toont de stand van deze maand, de eerstvolgende afschrijvingen om meteen af te vinken, jouw kosten met een jaargrafiek per maand, de gezamenlijke rekening en de verdeling per categorie.
- Nieuw: Instellingen bundelt huishouden (namen en verdeling), dit apparaat en synchronisatie, back-up en informatie over de app.
- Verbeterd: de maandkiezer en de maandsamenvatting staan alleen nog bij Maand, waar de maand ertoe doet. De samenvatting toont jouw deel van die maand in plaats van een jaargemiddelde.
- Verbeterd: tik op de naam van een last in Maand of Overzicht om hem te bewerken.
- Verbeterd: het filter Alles, Gezamenlijk, Eigen verdwijnt bij Instellingen, waar het niets doet.

## 2.3.0 — 26 oktober 2026
- Nieuw: het versienummer staat klein naast de naam, linksboven. Tik erop om te zien wat er veranderde.
- Nieuw: staat er een nieuwere versie klaar, dan verandert het label in Update beschikbaar. Tik erop en de app werkt zichzelf bij; je hoeft hem niet meer af te sluiten en opnieuw te openen.
- Nieuw: het bestand version.json, waarmee de app controleert of er een nieuwe versie is. Upload het voortaan mee.

## 2.2.0 — 26 oktober 2026
- Nieuw: bij Hoe vaak kun je kiezen voor Per half jaar. Je kiest de eerste maand van afschrijving; de last komt daarna elke zes maanden terug.
- Nieuw: het versienummer en deze lijst met wijzigingen staan in de app onder Overzicht.
- Let op: werk alle apparaten bij, ook dat van je partner. Een oudere versie toont halfjaarlijkse lasten maar één keer per jaar.

## 2.1.0 — 26 oktober 2026
- Nieuw: indeling per schermgrootte. iPhone: tabbladen in een balk onderin en grotere tikvlakken. iPad staand: brede samenvatting en twee kolommen. iPad liggend en laptop: vaste zijbalk met een werkvlak van twee tot drie kolommen.
- Nieuw: Deze maand is gesplitst in Nog te betalen en Betaald, elk met aantal en totaal.
- Nieuw: sneltoetsen op de laptop: N nieuwe last, pijltjes voor de maand, 1 2 3 voor de tabbladen.
- Verbeterd: invoervelden zoomen op de iPhone niet meer in.

## 2.0.0 — 21 oktober 2026
- Nieuw: elke last is Eigen of Gezamenlijk, met per last een eigen verdeling of de standaardverdeling.
- Nieuw: filter Alles, Gezamenlijk of Eigen op alle schermen.
- Nieuw: overzicht van de maandelijkse inleg per persoon op de gezamenlijke rekening.
- Nieuw: synchronisatie gesplitst in een gezamenlijk bestand en een eigen bestand per persoon, elk met een eigen wachtwoord. Je partner ziet jouw eigen lasten niet.
- Let op: opnieuw koppelen nodig. Bestaande lasten staan daarna onder Eigen.

## 1.1.0 — 15 oktober 2026
- Nieuw: synchronisatie tussen apparaten via een privé GitHub-repository, versleuteld met een wachtwoord.

## 1.0.0 — 15 oktober 2026
- Eerste versie: vaste lasten per maand, kwartaal of jaar bijhouden, per maand afvinken, overzicht per categorie, back-up en installeren als app.

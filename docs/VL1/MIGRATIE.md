# Van twee bronnen naar één persoonlijke administratie

Toekomstig protocol voor VL3. Geen bestaande importknop veronderstellen. De huidige mergeBackupState en persistBackupState zijn geen bewijs dat een volledige, verliesvrije archiefexport bestaat. De bronlezer moet expliciet op de ondersteunde oude versie zijn gevalideerd. Voer tests uitsluitend met fictieve lokale bestanden en gesimuleerde opslag uit.

Aangepast op 2 januari 2027 aan de besluiten van Geert, zie lokaal [D24](../../DECISIONS.md). De oude app wordt online geblokkeerd, elk apparaat krijgt een kopie en achteraf volgt een vergelijking. De nieuwe kluis draait eerst op één apparaat, zonder synchronisatie. Alles hieronder is ontwerp en nog niet beproefd.

## Overstap op één leidend apparaat

Volgorde: voorbereiden, online blokkeren, bevroren versie uitgeven, kopiëren, herstel testen, vergelijken, omzetten, controleren, activeren, achteraf vergelijken. Stap 2 tot en met 10 mogen met echte gegevens pas beginnen als de [korte proef](#korte-proef-vóór-de-echte-overstap--proef-1) is geslaagd en Geert daarna apart akkoord geeft. Vanaf stap 3 kan de oude app niets meer opslaan en tot stap 9 is er nog geen nieuwe kluis in gebruik. Plan stap 2 tot en met 9 daarom kort achter elkaar en noteer wijzigingen in die tijd buiten de app. Breek je af, dan geldt de [weg terug](#weg-terug-naar-de-oude-app).

1. **Voorbereiden.** Maak een lijst van alle apparaten, browsers en geïnstalleerde apps waarop de oude app is gebruikt, met de administratie en rol (p1 of p2). De partner gebruikte de app nog niet, dus Geert is de enige schrijver. Controleer dat ook: geen ander apparaat of andere persoon met toegang tot de gezamenlijke kluis, en geen gevulde tweede persoonlijke kluis. Blijkt er toch een andere schrijver of een gevulde kluis te zijn, dan stopt de overstap en beslist Geert. Kies één leidend apparaat. Gebruik de oude app vanaf nu niet meer voor invoer.
2. **Online blokkeren.** Trek op GitHub de toegang van de oude app in, vóórdat een apparaat voor de kopie wordt geopend. De voorwaarden en het bewijs staan in [Online blokkade](#online-blokkade-en-vergelijking-achteraf). Download daarna als eigenaar de actuele versleutelde bestanden van de gekozen administratie en noteer per bestand de laatste wijziging. De blokkade gaat vóór de kopie, omdat de oude app bij openen of ontgrendelen kan synchroniseren.
3. **Bevroren versie uitgeven.** Geert geeft hiervoor apart akkoord, na een geslaagde PROEF-1. Publiceer de bevroren versie op het oude adres en controleer op het adres zelf dat de juiste versie wordt aangeboden. Open daarvoor nog geen apparaat waarop de oude app is gebruikt. Gevolg: elk apparaat dat deze versie laadt, kan in de oude app alleen nog bekijken of een kopie maken.
4. **Per apparaat een kopie maken.** Open de oude app met netwerk en controleer eerst of het keuzescherm van de bevroren versie verschijnt. Zo niet, volg dan [Keuzescherm verschijnt niet](#keuzescherm-verschijnt-niet). Gebruik de bronlezer op het oude adres, vóór normaal starten en zonder te ontgrendelen. Neem de beide versleutelde bronkluizen, hun revisies, de wachtstatus, eventuele oude tussenopslag en conflicthistorie ongewijzigd op. Open nooit een andere persoonlijke kluis. Neem geen tokens, passkeys, sleutels of synchronisatie-instellingen mee. Elke kopie is een versleuteld archief volgens [Archiefwachtwoord](#archiefwachtwoord). Een apparaat zonder netwerk is geen lege bron. Ontbreekt de kopie van een bekend apparaat, dan volgt geen activatie, tenzij Geert voor dat apparaat vastlegt dat het weg of defect is en het mogelijke verlies aanvaardt.
5. **Herstel testen.** Laat ieder archief opnieuw kiezen uit de plek waar het is bewaard. Open het in lege, afgeschermde opslag zonder netwerk, eerst met het archiefwachtwoord en daarna elke bronkluis met het eigen oude wachtwoord. Vergelijk alle records, onbekende velden, verwijzingen, historie en totalen met het manifest. Controleer ook een oude revisie als die aanwezig is. Bij één verschil stoppen. Bewaar elk archief op twee plekken, waarvan minstens één buiten het apparaat.
6. **Vergelijken vóór omzetten.** Vergelijk de kopieën van alle apparaten en de bestanden van GitHub in een afgeschermde ruimte, zonder iets naar de bron te schrijven. Een vergelijking van alleen tijden volstaat niet. Leg per verschil de herkomst vast. Verschillen gaan als zichtbare keuze mee naar de nieuwe kluis en worden niet meer via de oude synchronisatie samengevoegd. De oorspronkelijke kopieën blijven ongewijzigd.
7. **Omzetten.** Maak op het nieuwe adres een nieuw lokaal doel in voorbereiding, met een eigen wachtwoord. Breng de archieven over als bestand. Verwerk ze volgens de tabel hieronder en laat twijfelgevallen naast elkaar zien. Herhalen met dezelfde bronnen en keuzes geeft hetzelfde resultaat. Nog geen invoer van loon.
8. **Controleren.** Heropen het doel en voer de controle hieronder onafhankelijk uit. Maak een versleutelde back-up van het doel en herstel die in lege opslag. Toon bronnen, doel, alle afwijkingen en de weg terug. Pas bij nul onverklaarde verschillen en nul open vragen wordt ‘Overstap controleren’ actief, daarna afzonderlijk ‘Deze persoonlijke kluis gebruiken’. Annuleren laat de bronnen ongemoeid.
9. **Activeren.** Controleer vlak vóór activatie dat de online blokkade nog geldt, dat de bestanden op GitHub sinds stap 2 niet zijn gewijzigd en dat een nieuwe kopie van het leidende apparaat dezelfde inhoud heeft. Bij een verschil terug naar stap 6. Volg het hervatprotocol hieronder, heropen en valideer. De app toont ‘Alleen op dit apparaat’. Er is in deze fase geen synchronisatie, koppeling of token.
10. **Achteraf vergelijken.** Maak binnen 14 dagen na activatie op elk ander oud apparaat een tweede kopie en vergelijk die met de eerste. Herhaal dat vóór de terugvalevaluatie en vóór een apparaat wordt opgeruimd. Zie hieronder wat er met een verschil gebeurt. De oude installaties blijven staan. Niets wordt automatisch verwijderd.

### Wat de oude app op de apparaten nog kan

Op een gewone iPhone is niet te bewijzen dat de oude app nergens meer start. Het ontwerp vraagt dat niet meer. Een oud apparaat kan lokaal nog iets wijzigen, maar die wijziging komt niet meer online en niet in de nieuwe kluis. Ze blijft op dat apparaat staan tot de vergelijking achteraf haar laat zien. Dat risico is met het besluit van 2 januari 2027 aanvaard. Wordt een apparaat vóór die vergelijking gewist, dan is een latere wijziging weg.

Voor de bronlezer is een laatste versie van de oude app op het oude adres nodig, de **bevroren versie**. Die uitgave is stap 3 en vraagt een eigen akkoord. Ze moet:

- vóór het laden van `js/app.js` vragen of je een kopie wilt maken of alleen wilt bekijken;
- nooit synchroniseren en bij bekijken niets opslaan;
- alleen de gekozen administratie lezen;
- op iPhone en iPad werken vanuit de geïnstalleerde app zelf. Ga er niet van uit dat Safari dezelfde lokale gegevens ziet als de app op het beginscherm. Maak dus een kopie van beide als beide zijn gebruikt.

In de huidige code haalt `sw.js` (r71–83) de startpagina eerst van het netwerk. In kluismodus laadt `js/app.js` (r176–202) vóór ontgrendelen geen lasten en schrijft het de kluizen niet. In de oude modus zonder kluizen ruimt de start wel op, deelt hij het inkomen, slaat hij op en synchroniseert hij (r191, r3392–3394). Daarom blokkeren we eerst en staat de keuze vóór `js/app.js`. Of een apparaat met een oude versie in de cache meteen het nieuwe startscherm toont, moet de proef aantonen.

### Keuzescherm verschijnt niet

Een apparaat met een oude versie in de cache kan nog de gewone app tonen. Dat is pas te zien bij het openen.

1. Ontgrendel niet, voer niets in en sluit de app meteen. Wis geen cache of websitegegevens en verwijder de app niet, want dan verdwijnt ook de bron.
2. Controleer de netwerkverbinding en open de app opnieuw. Sluit op een computer eerst alle andere tabbladen van de oude app.
3. Verschijnt het keuzescherm nu wel, maak dan de kopie en zet in het manifest dat de gewone app eerst is gestart. In kluismodus zijn de kluizen dan zonder ontgrendelen niet gewijzigd. In de oude modus kan de start al hebben opgeruimd en opgeslagen. Vergelijk die kopie daarom extra met de bestanden van GitHub en de andere apparaten en noem het mogelijke verschil in het verslag.
4. Verschijnt het na twee pogingen nog niet, stop dan met dit apparaat. Geen kopie via een andere weg en geen activatie, tot de oorzaak bekend is of Geert het mogelijke verlies voor dit apparaat vastlegt.

## Toewijzing en historie

| Bron | Doel en controle |
|---|---|
| workspace, me, p1/p2 | Leg oorspronkelijke rol vast. Bij p2 alle verdelingen vanuit p1 blijven interpreteren en pas bij weergave omkeren. Geen profiel of login voor de partner aanmaken |
| items in beide stores | Sleutel uit bronidentiteit, soort en stabiel id. Financiële scope privé of samen uit store. Behoud prijzen, startYm, eenmalige en periodieke instellingen, betaaldata, contracteinde, opzegtermijn, notities en betaler |
| paid[maand][id] | Herschrijf verwijzingen met dezelfde sleutelkaart. Behoud p, u, a inclusief nul, by, sh, amt en ontbrekende waarden. Herbereken historische aandelen nooit uit actuele gegevens |
| cats, settle, scen | Behoud categorie-id, kleur, volgorde en standaardverwijzingen, richting en bedrag van verrekeningen, scenario-id, mods, add en volgorde. Dubbelzinnig scenario-id eerst laten aanwijzen |
| meta, inc, prof | Bewaar oorspronkelijke waarden afgeschermd voor bewijs, zonder daarvan een actief partnerprofiel te maken. Actief alleen eigen budget, loondag, verdeelbeleid, partnernetto en bijdrage met datum en bron. Historische namen alleen waar nodig voor archief. Conflicterende eigen bedragen of geschatte versus feitelijke bijdrage naast elkaar tonen. Geen verzonnen salarisperioden |
| monthClosures | Per scope en maand de volledige gebeurtenisgraaf bewaren met id, ouders, tijd en exacte rows of null voor heropening. Originele rijvorm ongewijzigd, koppeling buiten de rij. Meerdere toppen vereisen review. Geen afsluiting van de andere scope afleiden |
| del, inline del, conflicten, besluiten | Bewaar tijd, oorspronkelijke varianten, verwijzingen en beslisketen. Gelijke verwijdertijd blokkeert herleving. Latere hercreatie alleen met aantoonbare herkomst. Reeds opgeschoonde geschiedenis als beperking vermelden |
| ref, url, note en bestanden | Geen zelfstandige bijlagenverzameling gevonden in het onderzochte model. Behoud tekst en verwijzingen zonder ze te openen. Inventariseer eventuele ingesloten bestanden op type, lengte, hash en eigenaar. Behoud bytes versleuteld, controleer na teruglezen. Losse externe bestanden blijven extern. Ontbrekende vereiste bytes of te groot voor één bestand blokkeren, geen stille afsplitsing |
| Onbekende velden, minApp, schema | Originele objecten verliesvrij in versleutelde bronsectie bewaren, met pad naar doel. Onbekende verplichte semantiek of nieuwere versie blokkeert. Geen uitvoerbare interpretatie. Voorbeelden expliciet tellen en buiten actieve administratie houden |

Dezelfde bron, soort, id, revisie en inhoud vormt één import. Zelfde sleutel met andere inhoud is een conflict. Gelijke omschrijving, bedrag of id over beide scopes bewijst geen dubbeling. Standaard beide behouden en markeren voor controle als er een inhoudelijke overeenkomst is. Bij bevestigde dubbeling één actief exemplaar, beide herkomsten en compensatieregel vastleggen. Nooit stil salderen.

## Controleoverzicht · fictief voor mei 2024

| Categorie en scope | Aantal voor → na | Gepland | Werkelijk betaald | Open gepland | Eigen aandeel op maandlijst |
|---|---|---:|---:|---:|---:|
| Wonen samen, aandeel 60% | 1 → 1 | 1.000 | 1.000 | 0 | 600 |
| Energie samen, aandeel 60% | 1 → 1 | 100 | 90 | 0 | 54 |
| Vervoer privé | 1 → 1 | 50 | 0 | 50 | 50 |
| Totaal | 3 → 3 | 1.150 | 1.090 | 50 | 704 |

De maandlijst gebruikt werkelijk waar betaald met afwijking en anders gepland, dus 1.140. Voor en na moeten per kolom gelijk zijn. Dit eigen aandeel is geen rekeninginleg. Toon per verschil oorspronkelijke regel, doelregel, oorzaak en keuze. Laat filteren op jaar, maand, categorie en scope. Toon apart aantallen verwijderd, gearchiveerd, conflicten, geopende en gesloten versies, bestandsbytes, weesverwijzingen en bedrag van verrekeningen per richting.

Vergelijk alle expliciete perioden vanaf oudste brongegeven, inclusief toekomstige prijsgrenzen, afsluitingen en eenmalige posten. Voor onbegrensde reeksen vergelijk ook de regel zelf en een volledige jaarcyclus na de laatste grens. Tel per groep vóór = actief na + verklaarde uitsluitingen, zowel aantal als bedragen met teken. Controleer ook elke rij om compenserende fouten te vinden. Gebruik oude afronding op hetzelfde aggregatieniveau, controleer centenverschillen afzonderlijk. Onverklaard verschil, ook één cent, blokkeert. Een ontbrekende periode blijft onbekend.

## Onderbreking en terugval

Versleuteld journaal met bronpaar, gecontroleerde revisies en hashes, mappingversie, doel-id, beslissingen, laatst bevestigde fase en bewijs per stap. Eén lopende operatie per bronpaar. Hervat uitsluitend na ontgrendelen en hercontrole van de laatste duurzame fase. Gewijzigde bron of mapping maakt de preview ongeldig. Een tweede run met dezelfde sleutel opent bestaande voortgang of het resultaat. Bij verdwenen journaal eerst doel en kopieën identificeren, geen automatische nieuwe import.

Vóór activatie blijven bronnen leidend. Een ingetrokken token is volgens [GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/token-expiration-and-revocation) niet te herstellen. Terug naar de oude app vraagt daarom een nieuw token en een versie van de oude app die weer mag opslaan. Zie [weg terug](#weg-terug-naar-de-oude-app). Na activatie eerst alle nieuwe wijzigingen lokaal veiligstellen, apparaten stilzetten, doel volledig exporteren en herstel testen. Toon welke mutaties sinds de overstap ontbreken in het oude model. Alleen na afzonderlijke bevestiging de originele omgeving heropenen op de gecontroleerde stand. Houd het doel apart voor later herstel. Geen automatische terugvertaling, geen loon terugschrijven. Bij divergentie beide takken bewaren en handmatig vergelijken. Oude apparaten met latere bronwijzigingen leveren alleen een nieuw gecontroleerd verschilvoorstel. Opruimen vergt eigen opdracht.

## Testmatrix voor VL3 en VL10

Herhaal M01–M30 en waar toepasselijk S08–S17 met p1 en p2, default en benoemd, lokaal en gesimuleerd online. Onderbreek vóór en na elke duurzame stap door afsluiten, stroomverlies en herstart. Bewijs telkens ongewijzigde bronhashes, geen ongeautoriseerde netwerkactie, nul dubbelingen, juiste fase en herstelbaarheid. Op iPhone, iPad en Windows ook achtergrond, opslagdruk en offline herstart testen.

| ID | Invoer of fout | Vereist resultaat |
|---|---|---|
| M01 | Leeg paar, ontbrekende bron, verwisselde eigenaar of workspace | Alleen aantoonbaar correct paar door |
| M02 | Schema 1–4, onbekend hoger schema, legacy en voorbeelden | Ondersteunde combinatie behoudt betekenis, andere route stopt |
| M03 | Offline schrijver, wachtende save, twee tabs, externe wijziging tijdens export | Eerst M17 en geïsoleerd archiefherstel, daarna vergelijken en kiezen in de afgeschermde ruimte. Geen samenvoeging via de oude synchronisatie. Bewijs vervalt bij wijziging |
| M04 | Verkeerd wachtwoord, beschadiging, afgekapt bestand, één kopie kwijt | Geen staging zonder twee herstelde bronnen |
| M05 | Identieke herhaling, botsende ids, zelfde last in twee scopes | Idempotent, beide scopes intact, twijfel zichtbaar |
| M06 | Verwijderd op gelijke tijd, hercreatie, 181 dagen offline, ontbrekende historie | Geen stil herstel of pruning, beperkingen expliciet |
| M07 | Prijswissel, schrikkeldag, kwartaal, jaar, eenmalig, einddatum | Oude maandlijst en gemiddelde apart gelijk |
| M08 | Nulbetaling, p2, eigen split, voorschot en verrekening | Rijen en saldi per richting gelijk |
| M09 | Gesloten privé, open samen, heropenen, twee toppen, ontbrekende ouder | Geen verlies van graaf, conflict of blokkade |
| M10 | Onbekend genest veld, bestand, gebroken verwijzing, te weinig ruimte | Exact terugleesbaar of stop met hersteloptie |
| M11 | Eén cent afwijking, verschoven categorie, compenserende fout | Lokaliseren en blokkeren |
| M12 | Annuleren, dubbel bevestigen, crash tijdens markering | Nul of één actieve doelversie, nooit twee |
| M13 | Netwerk weg vóór PUT, antwoord kwijt na PUT, externe SHA gewijzigd | Eerst teruglezen, eigen versie herkennen of conflict |
| M14 | Oude code, gedeeld apparaat, verkeerde origin, oude client of cache | Geen doeltoegang, salaris of write op oude bestemming |
| M15 | Tweede apparaat, verlopen code, installatie met bestaande data, passkey faalt | Alleen leeg eigen doel koppelen, wachtwoordroute werkt |
| M16 | Rollback na loonmutatie, nieuwe bronedit, herstel oude back-up | Doelkopie herstelbaar, geen loon in bron, geen overschrijving |

## Waarom een aparte bronlezer nodig is

| Huidige route op 829ac326 | Gevolg voor het ontwerp |
|---|---|
| js/app.js:191,261–335 | Start en merge kunnen opschonen. Voorbeelden en bijbehorende reviewgegevens worden gefilterd. Gelijke conflicterende tijden leveren een voorlopige keuze en review. Neem de ruwe stand eerder op |
| js/app.js:2352–2371,2405–2424,3339 | Ontgrendeling kan verbinden, bij default legacy-inhoud samenvoegen, opslaan en het inkomen kopiëren. Ook pagehide kan sync starten. Offline openen van de normale app is onvoldoende |
| js/app.js:2791–2798,2835–2838 en tests/ui/test_core_perioden.py:185–194 | JSON via bestand of klembord verliest schema, domain, __pwaSync en monthClosures. De test verwacht dit. Sluit deze route uit als migratiebewijs |
| js/app.js:2940–2963 en js/backup-restore.js:6–44 | Herstel wijzigt u en example, betrekt bestaande betalingen en afsluitingen, verwijdert del voor teruggezette posten en kan opnieuw sync plannen. Een proef op het bronapparaat kan ontbrekende inhoud maskeren |
| js/vastelasten-core.js:228–249, js/multi-vault-adapter.js:38–134 | Seriële flush per actieve kluis, Core beheert eigen metadata. Schema, domein en workspace blijven per bron te toetsen. Geen atomair paarbewijs |
| js/month-close.js:1–55, js/conflict-review.js:49–110 | Valideer exacte rijvelden, ouders, tijdvolgorde en alle toppen. Behoud pending, records, beslissingen en conflicterende keuzes als versies, zonder automatische beslechting |

### Archief en hervatting

De versleuteling staat in [Archiefwachtwoord](#archiefwachtwoord). Neem per archief een geauthenticeerd, versleuteld manifest op met formaatversie, bronrol, workspace, apparaatpseudoniem, capture-id, bestandslengtes, bronrevisies, integriteitswaarden van originele enveloppen en gekoppelde onderdelen. Bewaar ook een getypeerde inventaris van onbekende velden, gebeurtenissen en verwijzingen. Een ontbrekend onderdeel is een fout. Houd niet-vertrouwde velden als afgeschermde archiefbytes buiten actieve Core-verwerking. Laat in een leeg tijdelijk profiel zonder verbinding de feitelijke bestanden opnieuw selecteren, met het archiefwachtwoord openen en daarna elke bronkluis met het eigen oude wachtwoord. Verifieer de bytes en daarna de betekenis met een onafhankelijke lezer die geen merge, pruning, registratie of tijdstempelupdate uitvoert. Sluit en heropen ook de geïsoleerde herstelruimte. Een bron met uitsluitend passkeytoegang en zonder bewezen zelfstandig herstel blijft geblokkeerd.

### Archiefwachtwoord

Dit sluit bevinding N4. De oude tussenopslag kan leesbaar zijn en bevat privé en samen door elkaar (`js/app.js` r2405–2425). Ook de gezamenlijke kluis bevat het eigen inkomen, want `shareMyIncome` (r440) kopieert het daarheen. Daarom geldt één regel voor alle archieven, zonder uitzondering voor ‘alleen gezamenlijk’.

1. **Eigen wachtwoord.** Alle archieven van deze overstap krijgen één nieuw archiefwachtwoord, dat alleen Geert kent. Het is niet het gezamenlijke wachtwoord, niet het oude persoonlijke wachtwoord en niet het wachtwoord van de nieuwe kluis. Minstens 12 tekens en de bestaande sterktecontrole.
2. **Controle bij het kiezen.** De bronlezer probeert het gekozen wachtwoord op de aanwezige oude kluizen. Opent er één, dan weigert hij het. Ontbreekt een oude kluis om tegen te toetsen, dan zegt hij dat en vraagt hij om bevestiging. Bij de nieuwe kluis geldt dezelfde controle tegen het geopende archief.
3. **Versleuteling.** Gebruik de officiële Core-functies: een willekeurige datasleutel per archief, versleuteld met een sleutel uit het archiefwachtwoord. Geen eigen cryptografie. Alles met inhoud, ook het manifest, zit binnen de versleuteling. Erbuiten staan alleen de formaatversie en de gegevens die nodig zijn om te openen. De bestandsnaam bevat geen administratienaam, rol of bedrag.
4. **Dubbel slot.** De oorspronkelijke versleutelde kluizen gaan ongewijzigd in het archief. Om ze te lezen heb je dus het archiefwachtwoord én het oude wachtwoord nodig. Oude tussenopslag heeft alleen het archiefwachtwoord als slot.
5. **Leesbare tussenopslag.** Die gaat vanuit het geheugen direct het archief in. Geen tijdelijk bestand, klembord, cache, log of extra lokale opslag. Het leesbare origineel blijft op het oude apparaat staan zoals nu. Opruimen vraagt een eigen besluit.
6. **Bewaren.** Bewaar het archiefwachtwoord en beide oude wachtwoorden in een wachtwoordmanager zolang de archieven bestaan. De app slaat ze niet op en kan ze niet herstellen. Ga pas verder als ieder archief is geopend met het wachtwoord zoals het daar bewaard staat.
7. **Wijzigen.** Een ander archiefwachtwoord geeft een nieuw bestand. Het oude bestand houdt het oude wachtwoord.

Het wachtwoord van de nieuwe kluis hergebruiken scheelt één wachtwoord, maar dan opent één gelekt of vergeten wachtwoord zowel de kluis als alle oude gegevens. Daarom is dat niet gekozen.

| ID | Proef met fictieve gegevens | Verwacht |
|---|---|---|
| ARCH-01 | Archief openen met het gezamenlijke wachtwoord | Geweigerd, geen inhoud of naam zichtbaar |
| ARCH-02 | Archief openen met het oude persoonlijke wachtwoord of dat van de nieuwe kluis | Geweigerd |
| ARCH-03 | Gezamenlijk of persoonlijk wachtwoord kiezen als archiefwachtwoord | Geweigerd vóór er een bestand ontstaat |
| ARCH-04 | Oude tussenopslag met unieke privéwaarde en privéloon archiveren | De waarden zijn niet te vinden in bestand, bestandsnaam, cache, log of nieuwe lokale opslag |
| ARCH-05 | Archief openen met alleen het archiefwachtwoord | Oude kluizen blijven dicht tot het eigen oude wachtwoord is ingevoerd |
| ARCH-06 | Eén byte wijzigen of bestand afkappen | Openen geweigerd, andere archieven blijven bruikbaar |
| ARCH-07 | App sluiten tijdens het maken | Geen leesbare rest, opnieuw beginnen werkt |
| ARCH-08 | Inhoud controleren op token, passkey en synchronisatie-instellingen | Niet aanwezig |

### Herstelbaar meerstappenprotocol

**Te kwalificeren bij Regie.** Eén apparaat is coördinator. Gebruik een versleuteld journaal met oplopende revisie en conditionele lokale schrijfcontrole. Een tweede coördinator mag niet tegelijk dezelfde bestemming claimen. Iedere fase schrijft eerst het resultaat onder een nieuwe identiteit en bevestigt daarna pas de fase na teruglezen. Bij een crash blijft een product zonder bijbehorend bewijs in quarantaine. De normale app, koppeling en automatische sync weigeren toegang zolang het vrijgavebewijs ontbreekt. Een door Core technisch geopende kluis is nog geen vrijgegeven administratie.

| Duurzame fase | Bewijs voor overgang | Herstart na onderbreking |
|---|---|---|
| Beginstanden veilig | Bestandslijst en herstel per apparaat | Ontbrekende standen alsnog verzamelen. Geen sync |
| Bronpaar vast | Besluiten, bewezen online blokkade, een hersteld archief per bekend apparaat en de genoteerde laatste wijzigingen op GitHub | Bij een vervallen blokkade of andere inhoud terug naar vergelijking |
| Doel voorbereid | Nieuwe identiteit, mapping, nul open verschillen, herstelde doelkopie | Controleer bestaande voorbereiding vóór herhaling. Geen nieuw doel aanmaken bij twijfel |
| Keuze vastgelegd | Gebruikersbevestiging gebonden aan bronhashes, doelhash, generatie en mappingversie | Bij veranderde invoer keuze intrekken en preview herhalen |
| Vrijgave voorbereid | Doel duurzaam heropend, verwijzing en bewijs hebben dezelfde operatie-id | Zonder overeenstemming geen gewone login. Reconstrueer verwijzing alleen uit geverifieerde keuze en exacte doelkopie |
| Lokaal actief | Eén conditioneel bijgewerkt vrijgaverecord voor exact deze doelversie. Alle toegangspaden eisen dat record | Controleer record en inhoud opnieuw. Bij verloren record geen lege herstart of impliciete herimport |
| Extern bevestigd, alleen VL2b | Bestemmingsbewijs, voorwaardelijke creatie, SHA én inhoudelijke GET volgens README | Bij twijfel uitsluitend lokaal actief met ‘Controle nodig’. Herlees vóór herhaling, blokkeer andere apparaten tot verificatie |

Bij twee opslagmedia kan geen gezamenlijk commitmoment worden beloofd. De lokale vrijgave is het enige omslagpunt. Een mislukte externe stap draait de lokale keuze niet terug. Bij onondersteunde scheiding tussen technische voorbereiding en vrijgave, ontbrekende exclusiviteit of niet te blokkeren auto-sync geen overgang. Een late bronwijziging na vrijgave wordt een aparte terugval- of verschilprocedure.

### Identiteit, verwijderen en verplaatsen

1. Bewaar een omkeerbare sleutelkaart van (bronkluis, workspace, domein, collectie, oorspronkelijk id) naar een uniek doel-id. Gebruik een ondubbelzinnige codering met lengtes, geen samenplakking met scheidingstekens. Een betaalgebeurtenis krijgt daarbij maand en versie. Bewaar bronidentiteit los van de veranderlijke financiële scope. Maak bij bewezen verplaatsing één logische keten met twee bronverwijzingen. Een hergebruikte id zonder bewijs blijft apart.
2. De app bewaart del[id] voor items en inline del met u voor cats, settle en scen. Verzamel ook verwijderingen zonder actief object. Core zoekt deleted=true met id en updatedAt, bouwt sleutels uit collectiepad en id en houdt __pwaSync.deletions bij. Een inline objectkaart wordt niet vanzelf een door Core gefilterde lijst. Inventariseer beide geschiedenissen vóór merge. Onbekend pad of ontbrekende tijd niet raden. Houd het doel tegen tot beoordeling.
3. Bewaar de ruwe registers en bevestigingen als geïsoleerd bewijs. Vertaal per bewezen identiteit alle verwijdergebeurtenissen naar een blijvende apphistorie. Voor een door Core ondersteunde doellijst projecteert de adapter id, deleted en updatedAt in het juiste doelpad via het officiële contract. Geen directe wijziging van Core-metadata of import van oude apparaatbevestigingen. Waar die projectie ontbreekt moet de app dezelfde blokkade afdwingen bij lezen, herstel, import en merge. Onbewezen dekking blokkeert activatie.
4. Binnen vergelijkbare tijden geldt de hoogste verwijdergrens. Oudere, gelijke of ontbrekende bewerkingstijd geeft geen herleving. Gelijkheid met afwijkende inhoud opent review. Alleen bewezen latere expliciete hercreatie met ouderrelatie mag opnieuw actief worden, bij voorkeur met nieuwe generatie van het object. Een recente importtijd telt niet. Verlies van al opgeschoonde markeringen blijft zichtbaar. Een onbetrouwbare historie vereist een autoritatieve herstart vanaf gecontroleerd archief met uitsluiting van oude writers.
5. Bij verwijderen (app.js:3082–3088) kan paid blijven bestaan. Bij verplaatsen (3129–3132) blijft de bronbetaling staan en ontstaat aan de doelkant een kopie met alleen p en u. De bron kan a, by, sh en amt bevatten. Bewaar beide records, markeer bij bewezen verband de statuskopie als verwijzing zonder tweede kas- of verrekenpost. Een gelijke id en tijd alleen zijn onvoldoende. Bij een afwijkend bedrag of onduidelijke herkomst geen automatische keuze. Oude afgesloten rijen blijven in hun oorspronkelijke scope. De oude verrekening blijft bij de oorspronkelijke betaling. Elke latere zelfstandige betaling vergt eigen bewijs.

## Aanvullende ontwerpproeven

| ID | Synthetische ingreep | Verwachte controle |
|---|---|---|
| M17 | Twee apparaten met verschillende wijzigingen vóór eerste sync | Beide oorspronkelijke standen beschikbaar |
| M18 | Last verplaatst van samen naar privé | Geen dubbele betaling, verrekening behouden |
| M19 | Last verplaatst van privé naar samen | Historische betekenis behouden |
| M20 | Verwijderde last met bestaande betaalhistorie | Financiële historie blijft zichtbaar |
| M21 | Twee afzonderlijke `default`-administraties met gelijke rol | Geen automatische verkeerde combinatie |
| M22 | Werkelijke appverwijdering zonder generieke tombstone | Geen herleving na migratie |
| M23 | Archiefobject met generieke `deleted`-velden | Originele archiefinhoud blijft intact |
| M24 | Bron verandert tussen eindmanifest en activatie | Activatie geweigerd |
| M25 | Journaal ontbreekt na reeds geslaagde activatie | Geen tweede doelkluis |
| M26 | Verloren externe bevestiging met opvolgende lokale wijziging | Beide revisies verantwoord |
| M27 | Gedeeltelijke lokale opslag op twee bronkluizen | Geen schijnbaar compleet bronpaar |
| M28 | Ontbrekende eerdere externe historie | Expliciete blokkade of afzonderlijk besluit |
| M29 | Eén teruggezette kluis uit verkeerde administratie | Geen combinatie |
| M30 | Opslagdruk tijdens herstel van doelback-up | Geen beschadiging van actieve gegevens |

| ID | Toegangsroute | Vereiste uitkomst |
|---|---|---|
| S08 | Publieke synchronisatiebestemming | Geweigerd |
| S09 | Oude gedeelde bestemming met nieuw bestandspad | Geweigerd |
| S10 | Bestemming wijzigen na succesvolle installatie | Alleen opnieuw gevalideerde persoonlijke opslag |
| S11 | Eén geldige code op twee lege apparaten | Werkelijke replaygrens aantoonbaar |
| S12 | Nieuw apparaat na herstel met nieuwe generatie | Oude generatie geweigerd |
| S13 | Afmelden vóór eerste synchronisatie | Verwijderhistorie blijft behouden |
| S14 | Instellingen openen terwijl autosync gepland is | Geen onzichtbare onbevestigde wijziging |
| S15 | Serviceworker wisselt tijdens opslag | Geen verlies of ongecontroleerde hervatting |
| S16 | Bestandsomvang overschrijdt toegestane grens | Tijdige blokkade vóór upload |
| S17 | Verkeerde externe wachtwoordgegevens | Lokale toegang blijft beschermd |

### Online blokkade en vergelijking achteraf

Dit vervangt de eerdere eis van een volledige schrijfstop per apparaat. De uitvoering op GitHub doet Geert zelf. De app en Claude krijgen daarvoor geen toegang.

| Onderdeel | Eis en bewijs |
|---|---|
| Wie gebruikt het token | Ga vooraf na welke apps en apparaten het token van de oude app gebruiken. Gebruikt een andere app hetzelfde token, geef die app dan eerst een eigen token en controleer dat zij werkt. Zet de gegevensopslag niet in haar geheel op alleen-lezen zolang een andere app haar gebruikt |
| Blokkeren | Trek elk token in waarmee de oude app kan schrijven. Een nieuw token voor de oude app komt er alleen bij een besluit om terug te gaan |
| Bewijs van de blokkade | Alleen via GitHub: het token staat niet meer in de lijst. Open hiervoor geen oud apparaat, want in de oude modus zonder kluizen wijzigt de start al lokale gegevens. Een controle op een apparaat mag pas nadat de kopie van dat apparaat is gemaakt en hersteld. Ze is niet verplicht, omdat de bevroren versie zelf nooit synchroniseert. Dat een ingetrokken token echt wordt geweigerd, toont PROEF-1 aan. Doe geen schrijfproef op echte gegevens |
| Beginstand op GitHub | Noteer na de blokkade per bestand van de gekozen administratie de laatste commit. Geert kijkt daarvoor zelf op GitHub. Het beheerrecht "Administration" is in de app niet nodig |
| Controle vóór activatie | Dezelfde laatste commits. Een nieuwe commit betekent dat er nog een schrijver is. Dan geen activatie en opnieuw vergelijken |
| Lokale kluizen | Per bekend apparaat een hersteld archief. Geen bewijs nodig dat de oude app niet meer kan starten |
| Archieven | Originelen niet wijzigen. De onafhankelijke lezer vergelijkt manifest en onderdelen zonder terugschrijven |

De eigenaar van de gegevensopslag kan op GitHub zelf altijd nog schrijven. Andere tokens met schrijfrecht op dezelfde opslag kunnen dat technisch ook. De controle van de laatste commits vangt beide op. Ze voorkomt ze niet.

**Vergelijken.** Vergelijk de inhoud na ontsleutelen, niet de bytes van de kluis. Een nieuwe versleuteling van dezelfde inhoud is geen verschil, maar komt wel in het verslag.

| Uitkomst achteraf | Gevolg |
|---|---|
| Zelfde inhoud | Apparaat afvinken met datum en versie |
| Andere inhoud | Toon per post de stand uit de eerste kopie, de tweede kopie en de nieuwe kluis. Geert neemt iets over of wijst het af. Overnemen is een gewone nieuwe invoer met vermelde herkomst. Nooit automatisch samenvoegen |
| Oude app verwijderd of opslag leeg | Melden als ‘niet meer te controleren’. De eerste kopie blijft gelden. Nooit afvinken als gelijk |
| Apparaat dat niet op de lijst stond | Eerst een kopie maken, daarna vergelijken met de bronstand van vóór de overstap |

Voor M21 en M29 geldt de volgende controle. Een naam als default of een gelijke rol verbindt geen bronnen. Eis een aantoonbare gemeenschappelijke administratieherkomst, bijvoorbeeld een eerdere geverifieerde koppeling van beide bronidentiteiten aan dezelfde administratie. Ontbreekt dit bij een herstelde of gedeeltelijke installatie, houd de opnamen apart. Vul een ontbrekende helft nooit uit een andere installatie aan op basis van naam. Inventariseer ook ingesloten bytes en verwachte oudere revisies. Bij gaten geen automatische voortgang. Alleen een apart besluit over aantoonbaar ontbrekende historie kan de vereiste dekking herzien.

Bij verloren journaal eerst het unieke vrijgaverecord en de ondertekende of geauthenticeerde bewijsset controleren. Herbouw alleen de administratieve voortgang voor diezelfde operatie. Zonder sluitend bewijs uitsluitend geïsoleerd herstel, nooit een tweede doel. Verandert een bron vóór vrijgave, trek keuze en eindmanifest in. Bewaar eerdere en latere standen afzonderlijk. M17 moet bijvoorbeeld €100 én €120 opleveren vóór keuze.

### Verwijdering per collectie

| Bronvorm | Sleutel en doelgedrag |
|---|---|
| items en del[id] | Koppel ook verweesde del aan de sleutel van items, gebruik de tijd uit del als verwijdergrens. Vergelijk met u van iedere variant |
| cats, settle en scen | Per collectie eigen sleutelruimte. Inline del met u wordt een verwijdergebeurtenis binnen die collectie. Verwijderde categorie laat historische labels intact, verwijderde verrekening blijft reconstrueerbaar en verwijderd scenario blijft buiten actieve berekeningen |
| paid | Behoud maand, post, versie en status ook bij verdwenen post. Uitvinken is een statuswijziging. Geen automatische verwijdering op basis van del van items |
| monthClosures en conflicten | Behoud alle ouders, rijverwijzingen en keuzes. Heropening is een opvolgende gebeurtenis. Geen fysieke verwijdering bij een lege actuele top |
| __pwaSync.deletions | Valideer pad en id tegen de sleutelkaart. Breng alleen aantoonbaar bijpassende gebeurtenissen in de doelhistorie. Archiefbytes met deleted blijven ongewijzigd buiten actieve collecties |


## Aanvullende varianten buiten de auditnummering

| ID | Situatie | Verwacht resultaat |
|---|---|---|
| EXTRA-M17 | Default-workspace met oude staging en nog niet gedeeld inkomen | Capture vóór normale login, identieke beginbytes, nul writes |
| EXTRA-M18 | Twee apparaten met verschillende offline edits, één afwezig | Beide voorstanden verplicht. Zonder kopie geen activatie, tenzij Geert het apparaat als weg of defect vastlegt |
| EXTRA-M19 | Gelijke laatste commits maar het oude token werkt nog | Geen geldige online blokkade |
| EXTRA-M20 | Import van normale JSON met ontbrekende afsluiting | Afwijzen vóór staging, geen aanvulling vanuit actieve installatie |
| EXTRA-M21 | Sluiting op 80, actuele prijs 95, herstel op leeg apparaat | Beide bedragen, ouders en tijden exact terug |
| EXTRA-M22 | Crash tussen twee bronflushes of opschoning na 181 dagen | Terug naar onafhankelijke beginarchieven, controle per bron |
| EXTRA-M23 | del en inline del naast Core-register met ander pad | Beide vertalen of blokkeren, geen verdwenen marker |
| EXTRA-M24 | Gelijktijdige edit en verwijdering, latere importtijd | Geen herleving, beide kandidaten in review |
| EXTRA-M25 | Id met scheidingsteken in twee domeinen en scenario | Unieke omkeerbare mapping, dubbelzinnige verwijzing blokkeert |
| EXTRA-M26 | Verwijderde p1-last met betaalbewijs en verrekening | Historisch saldo gelijk, geen actieve last |
| EXTRA-M27 | Verplaatsing met afwijkende a en statuskopie | Twee bronrecords, één bewezen betaling en één saldo-effect |
| EXTRA-M28 | Doelkopie beschadigd na groene preview | Geen vrijgave, doel opnieuw onafhankelijk herstellen |
| EXTRA-M29 | Crash tussen keuze, verwijzing en vrijgave, tweede tab | Geen tussentijdse toegang, precies één bevestigde activering |
| EXTRA-M30 | Externe respons kwijt, daarna rollback met nieuwe ontvangst | Geen dubbele PUT, doel apart herstelbaar, loon blijft uit bron |

| ID | Toegangsroute | Vereiste uitkomst |
|---|---|---|
| EXTRA-S08 | Publieke repository met akkoordvakje | Alle gegevensverzoeken geblokkeerd |
| EXTRA-S09 | Privérepository met andere lezer of onbekende rechten | Alleen lokaal |
| EXTRA-S10 | Andere eigenaar, branch, padalias of omleiding | Afwijzen vóór payloadverkeer |
| EXTRA-S11 | Oude v2/v3-configuratie of back-up wijst naar gedeeld doel | Geen automatische overname |
| EXTRA-S12 | Dezelfde code op hetzelfde en op een ander apparaat | Lokale herhaling geweigerd, tweede apparaat toont grens van lokale bescherming, geen claim van wereldwijde blokkade |
| EXTRA-S13 | Verlopen code, verkeerd domein of verkeerde generatie | Geen import of lokale activatie |
| EXTRA-S14 | Bestemming verandert bij geplande achtergrondretry | Oude operatie ongeldig, geen upload naar vervangend doel |
| EXTRA-S15 | Rechten vervallen tijdens herstel of wachtwoordwijziging | Verzoek stoppen, lokale gegevens behouden, externe toestand controleren |
| EXTRA-S16 | Nieuwe SHA maar GET wijkt af of ontbreekt | Geen groen synchronisatiebewijs of herkoppeling |
| EXTRA-S17 | Oude tab, serviceworker of ontbrekende vrijgavemarker | Geen doeltoegang of auto-sync, herstel beschikbaar |

## Uitbreiding voor rekeningen en vermogen

Voeg aan de vergelijking in VL3 vóór activering de controles K1–K4 uit LOON toe voor zover brongegevens aanwezig zijn. Controleer per bronrekening en periode anker, dekking, telling, eigendomsbewijs en elke mutatie. Een oud verdeelpercentage, betaalvinkje, voorschot, verrekeningssaldo of begrote inleg bewijst geen rekeningstand of eigendom. Ontbrekende nieuwe velden blijven expliciet onbekend. Blokkeer bij een onverklaard verschil, een onduidelijke bestaande relatie of onbegrepen verplichte semantiek. Nieuwe typen zonder bron pas na vrijgave afzonderlijk inrichten. Herhaal met het volledige doelmodel in VL13 inclusief waarderingen, leningdelen, toewijzingen en scenario’s. Behoud de ruwe archieven ook bij latere schemawijziging.

Plan de eerste terugvalevaluatie zodra na activatie op het leidende apparaat zowel 90 dagen verstreken zijn als twee gecontroleerde maandafsluitingen voltooid zijn. De termijn is geen verwijdermachtiging. Behoud alle oude bronnen en de online blokkade tot apart akkoord. Houd bij terugval alle nieuwe wijzigingen, ook vermogen en bijdragen, in een onafhankelijk herstelde doelkopie. Geen nieuwe gegevens naar de oude kluizen.

## Vrijgave per operatie · R02/R08/R13

M17 en herstel van alle beschikbare beginarchieven gaan ook bij hervatting vóór iedere vergelijking volgens M03. Geen gewone synchronisatie, ook niet als eerste stap. VL3 vertaalt uitsluitend bewezen bronvelden. Gebruik fictieve contractvoorbeelden voor ontbrekende doeltypen. Test de integrale doelgegevens opnieuw in VL13. Houd één operatie-id met onveranderlijk bewijs per fase en revisie, inclusief bronrechten, hashes, mapping, generatie en keuze. Controleer deze set en het rekeningcontract bij iedere herstart. Een veranderde bron, ontbrekende marker of ongeldige samengestelde groep houdt het doel geïsoleerd. Geen automatische sync na crash. Een offline herstelpreview mag nooit zelf activeren.

Bestaande lokale ontgrendeling blijft offline mogelijk. In fase 1 (VL2a) is er geen online register. Eerste inrichting en activering na herstel vragen daar de lokale controles, de bevestiging dat het vorige apparaat niet meer wordt gebruikt en een nieuwe generatie, zie [README](README.md#twee-fasen--eerst-één-apparaat). Pas in fase 2 (VL2b) wachten inrichting, activering na herstel en opnieuw verbinden op bewijs van actuele autoriteit. Blokkeer echte bronlezing en overgang tot VL2a formeel is aanvaard, de verliesvrije leesroute, online blokkade, teruglezing, staging en onafhankelijke herstelproeven aantoonbaar voldoen, PROEF-1 is geslaagd en Geert de betreffende stap afzonderlijk toestaat.

### M26 · behoud bij conflictherstel

Herstel de laatst geldige stand en de geïsoleerde basis, takken en bewijzen uit T01 afzonderlijk. Vergelijk revisies, aantallen en unieke bankregels vóór en na herstel. Een keuze over toewijzingen verwijdert geen bewezen bankfeit. Bij ontbrekend bewijs, onzekere duplicaten of gewijzigde bevoegdheid blijven aansluiting, activatie en normale verzending geblokkeerd. Herhaal FIN-X16 met twee tabs en onderbreking tijdens herstel.

## Weg terug naar de oude app

De lokale gegevens van de oude app horen bij het oude webadres. Dat adres moet daarom blijven werken zolang terugvallen mogelijk moet zijn.

- Publiceer de nieuwe app vanaf een aparte plek met een eigen adres. Een ander pad onder `gertjun.github.io` is geen eigen adres in deze zin.
- Stel geen eigen domein in voor de repository van de oude app. Doe dat ook niet voor een persoonlijke GitHub Pages-site van hetzelfde account, want dat domein geldt dan standaard ook voor de projectsites ([GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)).
- Houd de bevroren versie op het oude adres beschikbaar. Bereid vooraf een versie voor waarin opslaan weer kan. Het uitbrengen daarvan vraagt apart akkoord.
- Teruggaan is: back-up van de nieuwe kluis maken en testen, tonen wat er sinds de overstap is gewijzigd, na bevestiging de oude app weer laten opslaan en pas daarna een nieuw token instellen. Wijzigingen van na de overstap gaan niet automatisch mee. Loon gaat nooit terug.
- Daarna is de oude app weer leidend. De nieuwe kluis blijft bewaard en wordt niet verder gebruikt, zodat er geen twee actieve administraties zijn.

## Korte proef vóór de echte overstap · PROEF-1

Geert voert deze proef één keer uit met verzonnen gegevens, vóór het overzetten van echte gegevens. Status: **niet uitgevoerd**. Gebruik testadressen voor de oude én de nieuwe app en een aparte testopslag met een eigen token. Zo blijven de echte app, het echte token en de echte gegevens buiten de proef. Nodig zijn het toekomstige leidende apparaat en één tweede apparaat. Minstens één van beide is een iPhone, omdat daar de grootste onzekerheid zit.

| Stap | Doen | Geslaagd als |
|---|---|---|
| P1 | Vul de oude testapp met privé- en gezamenlijke lasten, een afwijkend betaald bedrag, een verwijderde last en een afgesloten maand. Synchroniseer. Wijzig daarna op het tweede apparaat offline één bedrag | Beide apparaten hebben bewust een andere stand |
| P2 | Trek het testtoken in en open geen apparaat. Zet daarna de bevroren versie op het oude testadres | Het token staat niet meer in de lijst op GitHub, het testadres biedt de bevroren versie aan |
| P3 | Open de al gebruikte oude testapp op elk apparaat en maak een kopie, zonder te ontgrendelen | Het keuzescherm verschijnt ook op een apparaat met de gewone versie in de cache. Twee archieven, het gezamenlijke wachtwoord wordt geweigerd |
| P4 | Open beide archieven opnieuw en vergelijk | De offline wijziging is zichtbaar als keuze |
| P5 | Zet om, sluit de app halverwege, open hem opnieuw en activeer | Geen verlies of dubbele posten, totalen kloppen op de cent |
| P6 | Voeg een last toe, start offline opnieuw, maak een back-up en zet die terug in een lege testinstallatie | Zelfde inhoud, inclusief de nieuwe last en afgesloten maand |
| P7 | Wijzig daarna nog iets in de oude app op het tweede apparaat. Zet daarvoor op het testadres tijdelijk de gewone versie terug, omdat de bevroren versie niet opslaat. Probeer ook te synchroniseren met het ingetrokken token. Maak met de bevroren versie een tweede kopie en vergelijk achteraf | Synchroniseren wordt geweigerd en lokaal openen lukt nog. De wijziging is zichtbaar en niet vanzelf overgenomen |
| P8 | Ga terug naar de oude testapp met een nieuw testtoken | De oude stand staat er nog, de app meldt welke nieuwe wijzigingen ontbreken, loon is niet teruggezet |

Alle stappen moeten slagen. Na een reparatie worden de mislukte stap en alle volgende stappen herhaald. Leg per stap app-versie, commit, apparaat, uitkomst en datum vast, zonder inhoud. Controleer na afloop dat de echte oude app ongewijzigd opent, zonder de blokkade of omzetting op echte gegevens te starten.

PROEF-1 vervangt de automatische proeven, de technische apparaatproeven en de onafhankelijke beoordeling niet. Een geslaagde proef is geen akkoord voor de echte overstap.

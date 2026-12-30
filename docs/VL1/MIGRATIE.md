# Van twee bronnen naar één persoonlijke administratie

Toekomstig protocol voor VL3. Geen bestaande importknop veronderstellen. De huidige mergeBackupState en persistBackupState zijn geen bewijs dat een volledige, verliesvrije archiefexport bestaat. De bronlezer moet expliciet op de ondersteunde oude versie zijn gevalideerd. Voer tests uitsluitend met fictieve lokale bestanden en gesimuleerde opslag uit.

## Overstap op één leidend apparaat

1. **Vóór normaal starten, ontgrendelen of synchroniseren.** Inventariseer buiten de oude app alle eigen en nog schrijfgerechtigde apparaten, tabbladen, administraties, versies en bereikbaarheid. Houd automatische verbindingen stil. Gebruik alleen een vooraf beoordeelde leesroute die de oude app niet opstart. Kopieer per beschikbaar apparaat de beide geautoriseerde versleutelde bronstanden, hun revisies, status van nog niet verzonden bewerkingen, eventuele lokale legacy-staging en conflicthistorie vóór normalisatie. Bewaar ook de afzonderlijk gelezen externe beginstand. Nooit de andere persoonlijke kluis openen. Laat een andere schrijver uitsluitend zijn bevoegde gezamenlijke stand veiligstellen. Onversleutelde staging uitsluitend direct in een versleuteld archief opnemen. Geen sleutels, tokens of toegangsinstellingen meenemen. Controleer de bestanden buiten de browser, lees terug en voer eerst een geïsoleerde herstelproef uit. Bij niet veilig te vangen open wijzigingen, ontbrekende veilige export of onbekende bronstatus niets starten. Een offline apparaat is geen lege bron.
2. **Inventariseren, vergelijken, convergeren en afsluiten.** Kies expliciet de administratie en eigenaar. Ontgrendel de kopieën in een geïsoleerde lezer zonder callbacks, registratie, normalisatie, opschoning of writes naar de bron. Toets standaard of benoemde workspace, shared en exact personal-p1 of personal-p2. Leg per apparaat en bron de lokale en externe revisie, open reviews, wachtrij en inhoudsverschillen vast. Een vergelijking van alleen tijden volstaat niet. Houd alle oorspronkelijke kopieën vast. Bereken in een aparte ruimte een samenvoegvoorstel met herkomst per mutatie en expliciete keuzes bij twijfel. Geen blind starten van de bestaande sync. Alleen na afzonderlijk geautoriseerde convergentie mogen bevoegde schrijvers de goedgekeurde verschillen op de oude route verwerken. Controleer vóór elke schrijfronde dat alle actuele voorstanden herstelbaar zijn. Bij onverwachte mutatie terug naar inventarisatie. Waar de bronnen gelijk zijn volstaat lezen.

   Sluit daarna alle schrijvers af. Eis voor online bronnen aantoonbaar geblokkeerde schrijftoegang voor alle oude accounts, apparaten en automatische routes, inclusief de migrator. Verifieer de effectieve afsluiting per bestemming via providerbewijs en een tweede onafhankelijke revisiemeting. Voer geen proefwrite op echte gegevens uit. Voor lokale bronnen zijn exclusieve toegang, afgesloten processen en aantoonbaar stilgelegde oude installaties vereist. Een marker, minApp, handmatige belofte of twee gelijke metingen alleen voorkomen geen latere write. Een onbereikbaar apparaat met mogelijk unieke wijzigingen, onbevestigde blokkade of ontbrekende bevoegdheid stopt activatie. Bij niet-afdwingbare afsluiting blijft alleen een inspectie van archieven mogelijk.
3. **Veiligstellen.** Lees beide snapshots op een stabiele grens, controleer beide revisies nogmaals na lezen. Maak twee afzonderlijk versleutelde verliesvrije back-ups buiten de browser, elk met bron-id, versie, volledige inhoud, bijbehorende geschiedenis en controlemanifest. Geen token, passkey of actieve synchronisatieconfiguratie exporteren. Houd oorspronkelijke opslag en versiegeschiedenis intact. Externe historische revisies die geen deel uitmaken van de huidige inhoud blijven in het bronarchief met verwijzingslijst en herstelprocedure. Ontbrekende vereiste historie blokkeert acceptatie.
4. **Herstelproef.** Laat beide opgeslagen bestanden opnieuw kiezen. Open elk met het bijbehorende wachtwoord in lege geïsoleerde tijdelijke opslag zonder netwerk. Herlees na afsluiten en vergelijk alle records, onbekende velden, relaties, inhoudshashes, historie en financiële controletotalen met het onafhankelijke bronmanifest. Controleer ook een oude revisie. Bij enig verschil stop. Bewaar alleen versleuteld bewijs, nooit wachtwoorden. Pas nu een nieuwe kluis voorbereiden.
5. **Omzetten.** Maak een nieuw lokaal doel in voorbereiding, met eigen herstelwachtwoord. Verwerk automatisch volgens onderstaande tabel. Laat twijfelgevallen naast elkaar zien. Toon effect van elk besluit en bewaar beide originelen. Herstel of herhaal met dezelfde bronset en keuzes. Nog geen actieve koppeling of invoer van loon.
6. **Vergelijken.** Heropen het voorbereide doel en voer onafhankelijk de controle hieronder uit. Maak en herstel ook een versleutelde doelkopie. Toon de gebruiker bronnen, doel, toegang, alle afwijkingen en terugvalroute. Bij geldige gelijkheid en nul open vragen wordt ‘Overstap controleren’ actief. Daarna afzonderlijk ‘Deze persoonlijke kluis gebruiken’. Annuleren bewaart het bronpaar.
7. **Activeren.** Hercontroleer bronbewijzen onder schrijfstop, doelrevisie, eigendom en vrije ruimte. Bij overdracht tussen origins via versleuteld, vers gecontroleerd eindmanifest uit de bronlezer. Geen betrouwbaar eindbewijs betekent geen activatie. Volg het hervatprotocol hieronder voor verwijzing, bewijs en generatie. Heropen en valideer. Pas daarna optioneel synchroniseren met een leeg privédoel en de eerste versie teruglezen. Toon ‘Alleen op dit apparaat’ tot die stap lukt. Geen fictieve transactie over browser en netwerk.
8. **Overige apparaten.** Controleer eerst op achtergebleven bronwijzigingen. Vervolgens nieuwe installatie, één verse koppeling per eigen apparaat, inhoud en afsluitingen vergelijken, offline herstart, passkey apart testen. Oude installaties blijven archief. De gebruiker bevestigt per apparaat de status. Geen automatische verwijdering, ook na succesvolle overstap.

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

Vóór activatie blijven bronnen leidend. Na activatie eerst alle nieuwe wijzigingen lokaal veiligstellen, apparaten stilzetten, doel volledig exporteren en herstel testen. Toon welke mutaties sinds de overstap ontbreken in het oude model. Alleen na afzonderlijke bevestiging de originele omgeving heropenen op de gecontroleerde stand. Houd het doel apart voor later herstel. Geen automatische terugvertaling, geen loon terugschrijven. Bij divergentie beide takken bewaren en handmatig vergelijken. Oude apparaten met latere bronwijzigingen leveren alleen een nieuw gecontroleerd verschilvoorstel. Opruimen vergt eigen opdracht.

## Testmatrix voor VL3 en VL10

Herhaal M01–M30 en waar toepasselijk S08–S17 met p1 en p2, default en benoemd, lokaal en gesimuleerd online. Onderbreek vóór en na elke duurzame stap door afsluiten, stroomverlies en herstart. Bewijs telkens ongewijzigde bronhashes, geen ongeautoriseerde netwerkactie, nul dubbelingen, juiste fase en herstelbaarheid. Op iPhone, iPad en Windows ook achtergrond, opslagdruk en offline herstart testen.

| ID | Invoer of fout | Vereist resultaat |
|---|---|---|
| M01 | Leeg paar, ontbrekende bron, verwisselde eigenaar of workspace | Alleen aantoonbaar correct paar door |
| M02 | Schema 1–4, onbekend hoger schema, legacy en voorbeelden | Ondersteunde combinatie behoudt betekenis, andere route stopt |
| M03 | Offline schrijver, wachtende save, twee tabs, externe wijziging tijdens export | Eerst M17 en geïsoleerd archiefherstel, pas daarna gecontroleerd convergeren. Bewijs vervalt bij wijziging |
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

Neem per archief een geauthenticeerd, versleuteld manifest op met formaatversie, bronrol, workspace, apparaatpseudoniem, capture-id, bestandslengtes, bronrevisies, integriteitswaarden van originele enveloppen en gekoppelde onderdelen. Bewaar ook een getypeerde inventaris van onbekende velden, gebeurtenissen en verwijzingen. Een ontbrekend onderdeel is een fout. Houd niet-vertrouwde velden als afgeschermde archiefbytes buiten actieve Core-verwerking. Laat in een leeg tijdelijk profiel zonder verbinding de feitelijke bestanden opnieuw selecteren en met bronwachtwoord openen. Verifieer de bytes en daarna de betekenis met een onafhankelijke lezer die geen merge, pruning, registratie of tijdstempelupdate uitvoert. Sluit en heropen ook de geïsoleerde herstelruimte. Een bron met uitsluitend passkeytoegang en zonder bewezen zelfstandig herstel blijft geblokkeerd.

**Herstelbaar meerstappenprotocol, te kwalificeren bij Regie.** Eén apparaat is coördinator. Gebruik een versleuteld journaal met oplopende revisie en conditionele lokale schrijfcontrole. Een tweede coördinator mag niet tegelijk dezelfde bestemming claimen. Iedere fase schrijft eerst het resultaat onder een nieuwe identiteit en bevestigt daarna pas de fase na teruglezen. Bij een crash blijft een product zonder bijbehorend bewijs in quarantaine. De normale app, koppeling en automatische sync weigeren toegang zolang het vrijgavebewijs ontbreekt. Een door Core technisch geopende kluis is nog geen vrijgegeven administratie.

| Duurzame fase | Bewijs voor overgang | Herstart na onderbreking |
|---|---|---|
| Beginstanden veilig | Bestandslijst en herstel per apparaat | Ontbrekende standen alsnog verzamelen. Geen sync |
| Bronpaar vast | Besluiten, schrijfstop, twee definitieve herstelde archieven en grensrevisies | Bij verlopen stop of andere hash terug naar vergelijking |
| Doel voorbereid | Nieuwe identiteit, mapping, nul open verschillen, herstelde doelkopie | Controleer bestaande voorbereiding vóór herhaling. Geen nieuw doel aanmaken bij twijfel |
| Keuze vastgelegd | Gebruikersbevestiging gebonden aan bronhashes, doelhash, generatie en mappingversie | Bij veranderde invoer keuze intrekken en preview herhalen |
| Vrijgave voorbereid | Doel duurzaam heropend, verwijzing en bewijs hebben dezelfde operatie-id | Zonder overeenstemming geen gewone login. Reconstrueer verwijzing alleen uit geverifieerde keuze en exacte doelkopie |
| Lokaal actief | Eén conditioneel bijgewerkt vrijgaverecord voor exact deze doelversie. Alle toegangspaden eisen dat record | Controleer record en inhoud opnieuw. Bij verloren record geen lege herstart of impliciete herimport |
| Extern bevestigd | Bestemmingsbewijs, voorwaardelijke creatie, SHA én inhoudelijke GET volgens README | Bij twijfel uitsluitend lokaal actief met ‘Controle nodig’. Herlees vóór herhaling, blokkeer andere apparaten tot verificatie |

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

### Schrijfstop en bewijs bij hervatting

Na goedgekeurde convergentie en vóór het eindmanifest begint de stop. De eigenaar tekent per bron de identiteit, bevoegde schrijvers, begin, geldigheidsgrens, ingetrokken rechten, gemeten revisies en controles af. De onafhankelijke herstelbeoordelaar controleert opnieuw vóór vrijgave. Verleng vóór afloop zonder onderbreking of begin opnieuw bij de verschillencontrole. Houd oude bronnen na activatie alleen-lezen tot een apart terugval- of opruimbesluit.

| Bron | Verantwoordelijke en vereiste waarborg |
|---|---|
| Eigen lokale kluis en staging | Eigenaar sluit alle processen en blokkeert herstart en achtergrondtaken op elk apparaat. Bewijs met apparaatbeheer en onveranderlijke opname per installatie. Een tabslot is onvoldoende |
| Gezamenlijke lokale kluis | Iedere bevoegde schrijver levert hetzelfde bewijs voor zijn gezamenlijke stand. Geen inzage in diens privékluis. Ontbrekend apparaat of oncontroleerbare herstart blokkeert |
| Externe persoonlijke en gezamenlijke historie | Beheerder per repository levert bewijs van afgedwongen alleen-lezen toegang voor alle routes inclusief beheerders en automatisering. Controleer bestand, branch en historie tegen vastgelegde revisies. Zonder garantie gedurende de gehele vrijgave geen activatie |
| Offline archief | Eigenaar houdt originelen op schrijfbeveiligd medium. Onafhankelijke lezer vergelijkt manifest, onderdelen en revisies zonder terugschrijven |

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
| EXTRA-M18 | Twee apparaten met verschillende offline edits, één afwezig | Beide voorstanden verplicht, geen convergentie bij ontbrekende stand |
| EXTRA-M19 | Gelijke revisiemetingen maar schrijver nog bevoegd | Geen geldige schrijfstop |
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

Plan de eerste terugvalevaluatie zodra na de laatste gecontroleerde apparaatovergang zowel 90 dagen verstreken zijn als twee gecontroleerde maandafsluitingen voltooid zijn. De termijn is geen verwijdermachtiging. Behoud alle oude bronnen alleen-lezen tot apart akkoord. Houd bij terugval alle nieuwe wijzigingen, ook vermogen en bijdragen, in een onafhankelijk herstelde doelkopie. Geen nieuwe gegevens naar de oude kluizen.

## Vrijgave per operatie · R02/R08/R13

M17 en herstel van alle beschikbare beginarchieven gaan ook bij hervatting vóór iedere M03-convergentie. Geen gewone synchronisatie als eerste stap. VL3 vertaalt uitsluitend bewezen bronvelden. Gebruik fictieve contractvoorbeelden voor ontbrekende doeltypen. Test de integrale doelgegevens opnieuw in VL13. Houd één operatie-id met onveranderlijk bewijs per fase en revisie, inclusief bronrechten, hashes, mapping, generatie en keuze. Controleer deze set en het rekeningcontract bij iedere herstart. Een veranderde bron, ontbrekende marker of ongeldige samengestelde groep houdt het doel geïsoleerd. Geen automatische sync na crash. Een offline herstelpreview mag nooit zelf activeren.

Bestaande lokale ontgrendeling blijft offline mogelijk. Eerste inrichting, activering na herstel en opnieuw verbinden wachten bij ontbrekend bewijs van actuele autoriteit. Blokkeer echte bronlezing en overgang tot VL2 formeel is aanvaard, de verliesvrije leesroute, schrijfstop, teruglezing, staging en onafhankelijke herstelproeven aantoonbaar voldoen en Geert de betreffende stap afzonderlijk toestaat.

### M26 · behoud bij conflictherstel

Herstel de laatst geldige stand en de geïsoleerde basis, takken en bewijzen uit T01 afzonderlijk. Vergelijk revisies, aantallen en unieke bankregels vóór en na herstel. Een keuze over toewijzingen verwijdert geen bewezen bankfeit. Bij ontbrekend bewijs, onzekere duplicaten of gewijzigde bevoegdheid blijven aansluiting, activatie en normale verzending geblokkeerd. Herhaal FIN-X16 met twee tabs en onderbreking tijdens herstel.

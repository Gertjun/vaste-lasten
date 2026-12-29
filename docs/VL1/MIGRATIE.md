# Van twee bronnen naar één persoonlijke administratie

Toekomstig protocol voor VL3. Geen bestaande importknop veronderstellen. De huidige mergeBackupState en persistBackupState zijn geen bewijs dat een volledige, verliesvrije archiefexport bestaat. De bronlezer moet expliciet op de ondersteunde oude versie zijn gevalideerd. Voer tests uitsluitend met fictieve lokale bestanden en gesimuleerde opslag uit.

## Overstap op één leidend apparaat

1. **Voorbereiden.** Toon alle lokale administraties zonder inhoud. Laat de gebruiker de administratie en eigen rol kiezen en beide bronnen afzonderlijk ontgrendelen. Controleer default versus benoemde workspace, bijbehorende shared en personal-p1 óf personal-p2, versie, integriteit en toegangsrecht. Open nooit de andere persoonlijke kluis. Ontbrekend is iets anders dan aantoonbaar leeg.
2. **Tot rust brengen.** Noteer per apparaat de laatste bevestigde lokale en externe revisie, open reviews, wachtrij en laatste wijziging. Eerst via de bestaande route alle wijzigingen afhandelen. Daarna schrijvers sluiten en bronpaar bevriezen. Inventariseer ook offline en gedeelde apparaten. Voor externe bronnen is een afdwingbare schrijfstop of een door de eigenaar aantoonbaar afgesloten bron nodig. Alleen een lokale tabvergrendeling volstaat niet. Onbereikbare schrijver met mogelijk unieke wijzigingen blokkeert definitieve overgang. Bij uitsluitend lokale bronnen bevestigen dat er geen andere kopieën met wijzigingen zijn.
3. **Veiligstellen.** Lees beide snapshots op een stabiele grens, controleer beide revisies nogmaals na lezen. Maak twee afzonderlijk versleutelde verliesvrije back-ups buiten de browser, elk met bron-id, versie, volledige inhoud, bijbehorende geschiedenis en controlemanifest. Geen token, passkey of actieve synchronisatieconfiguratie exporteren. Houd oorspronkelijke opslag en versiegeschiedenis intact. Externe historische revisies die geen deel uitmaken van de huidige inhoud blijven in het bronarchief met verwijzingslijst en herstelprocedure. Ontbrekende vereiste historie blokkeert acceptatie.
4. **Herstelproef.** Laat beide opgeslagen bestanden opnieuw kiezen. Open elk met het bijbehorende wachtwoord in lege geïsoleerde tijdelijke opslag zonder netwerk. Herlees na afsluiten en vergelijk alle records, onbekende velden, relaties, inhoudshashes, historie en financiële controletotalen met het onafhankelijke bronmanifest. Controleer ook een oude revisie. Bij enig verschil stop. Bewaar alleen versleuteld bewijs, nooit wachtwoorden. Pas nu een nieuwe kluis voorbereiden.
5. **Omzetten.** Maak een nieuw lokaal doel in voorbereiding, met eigen herstelwachtwoord. Verwerk automatisch volgens onderstaande tabel. Laat twijfelgevallen naast elkaar zien. Toon effect van elk besluit en bewaar beide originelen. Herstel of herhaal met dezelfde bronset en keuzes. Nog geen actieve koppeling of invoer van loon.
6. **Vergelijken.** Heropen het voorbereide doel en voer onafhankelijk de controle hieronder uit. Maak en herstel ook een versleutelde doelkopie. Toon de gebruiker bronnen, doel, toegang, alle afwijkingen en terugvalroute. Bij geldige gelijkheid en nul open vragen wordt ‘Overstap controleren’ actief. Daarna afzonderlijk ‘Deze persoonlijke kluis gebruiken’. Annuleren bewaart het bronpaar.
7. **Activeren.** Hercontroleer bronbewijzen onder schrijfstop, doelrevisie, eigendom en vrije ruimte. Bij overdracht tussen origins via versleuteld, vers gecontroleerd eindmanifest uit de bronlezer. Geen betrouwbaar eindbewijs betekent geen activatie. Commit lokaal actieve verwijzing, migratiebewijs en generatie atomair. Heropen en valideer. Pas daarna optioneel synchroniseren met een leeg privédoel en de eerste versie teruglezen. Toon ‘Alleen op dit apparaat’ tot die stap lukt. Geen fictieve transactie over browser en netwerk.
8. **Overige apparaten.** Controleer eerst op achtergebleven bronwijzigingen. Vervolgens nieuwe installatie, één verse koppeling per eigen apparaat, inhoud en afsluitingen vergelijken, offline herstart, passkey apart testen. Oude installaties blijven archief. De gebruiker bevestigt per apparaat de status. Geen automatische verwijdering, ook na succesvolle overstap.

## Toewijzing en historie

| Bron | Doel en controle |
|---|---|
| workspace, me, p1/p2 | Leg oorspronkelijke rol vast. Bij p2 alle verdelingen vanuit p1 blijven interpreteren en pas bij weergave omkeren. Geen profiel of login voor de partner aanmaken |
| items in beide stores | Sleutel uit bronidentiteit, soort en stabiel id. Financiële scope privé of samen uit store. Behoud prijzen, startYm, eenmalige en periodieke instellingen, betaaldata, contracteinde, opzegtermijn, notities en betaler |
| paid[maand][id] | Herschrijf verwijzingen met dezelfde sleutelkaart. Behoud p, u, a inclusief nul, by, sh, amt en ontbrekende waarden. Herbereken historische aandelen nooit uit actuele gegevens |
| cats, settle, scen | Behoud categorie-id, kleur, volgorde en standaardverwijzingen, richting en bedrag van verrekeningen, scenario-id, mods, add en volgorde. Dubbelzinnig scenario-id eerst laten aanwijzen |
| meta, inc, prof | Bewaar oorspronkelijke waarden afgeschermd voor bewijs. Actief alleen eigen budget, loondag, verdeelbeleid, partnernetto en bijdrage met datum en bron. Historische namen alleen waar nodig voor archief. Conflicterende eigen bedragen of geschatte versus feitelijke bijdrage naast elkaar tonen. Geen verzonnen salarisperioden |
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

Herhaal M01–M16 met p1 en p2, default en benoemd, lokaal en gesimuleerd online. Onderbreek vóór en na elke duurzame stap door afsluiten, stroomverlies en herstart. Bewijs telkens ongewijzigde bronhashes, geen ongeautoriseerde netwerkactie, nul dubbelingen, juiste fase en herstelbaarheid. Op iPhone, iPad en Windows ook achtergrond, opslagdruk en offline herstart testen.

| ID | Invoer of fout | Vereist resultaat |
|---|---|---|
| M01 | Leeg paar, ontbrekende bron, verwisselde eigenaar of workspace | Alleen aantoonbaar correct paar door |
| M02 | Schema 1–4, onbekend hoger schema, legacy en voorbeelden | Ondersteunde combinatie behoudt betekenis, andere route stopt |
| M03 | Offline schrijver, wachtende save, twee tabs, externe wijziging tijdens export | Eerst convergeren, bewijs vervalt bij wijziging |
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

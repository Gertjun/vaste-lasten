# PWA Improvement Program · Fase 4 pilotvoorbereiding

De [Template-demo](https://github.com/Gertjun/PWA-Template/pull/6) is geaccepteerd op `67a76e3977c5ebf64a8ae433799f660a4eabb2ef` op basis van lokaal testbewijs. De officiële Core-opvolger, onafhankelijke CI en fysieke tests zijn uitgesteld. Deze pilotvoorbereiding start op Vaste Lasten 3.10.1 en levert ontwikkelkandidaat 3.10.2. De pilotbranch gebruikt de officiële Core v1.6.0-release.

| Werkpakket | Pilotvoorbereiding en resterend bewijs |
|---|---|
| WP4.1 | Pin en precache lokaal geverifieerd. De pilot bevat het geverifieerde officiële distributiearchief van Core v1.6.0. |
| WP4.2 | Instellingen → Synchronisatie → Status per kluis toont alleen gezamenlijke en actieve persoonlijke kluis, met opslagstatus, wachtende wijzigingen en laatst bevestigde tijd indien beschikbaar. Een lokale kluis toont geen aangenomen synchronisatietijd. W43–W46 blijven leidend voor de vervolgregressie. |
| WP4.3 | Synthetische regressie onderscheidt twee werkruimten en twee personen. De inactieve persoonlijke kluis is afwezig in de statussnapshot. Een vergrendelde sessie geeft geen snapshot vrij. De bestaande werkruimtepaden, wachtwoorden, passkey-context en QR-flow zijn behouden. W6/W48 blijven open waar fysieke verificatie nodig is. |
| WP4.5 | EA-06 hergebruikt de bestaande domein- en werkruimtecontrole bij openen, import en opslag. De regressie opent een bestaande synthetische schema-1-kluis, weigert vreemde inhoud zonder opslagmutatie en exporteert uitsluitend de versleutelde ongeldige envelop. Het vergrendelscherm biedt een download met het wachtwoord van de gekozen gezamenlijke of actieve persoonlijke kluis. Chromium controleert een verkeerd wachtwoord, de geldige download en bytebehoud van de lokale envelop. Fysieke controle blijft open. |
| WP4.4 | Rekenregels zijn gekarakteriseerd met regressies voor aandeel, inleg, loonperiode, maand- en jaargrenzen, prijsverschil en scenario’s. De pilot gebruikt de bestaande app-rekenkern. |
| WP4.6 | Core-inlog en instellingennavigatie zijn lokaal gecontroleerd op 390 en 1280 CSS-px. De pilot toetst Overzicht en toetsenbordbediening ook op 320 CSS-px. Fysieke controle blijft open. |
| WP4.7 | Versleuteling, kluisafbakening en privéscenario’s zijn technisch getoetst. Bedragen verbergen wisselt naar een beperkte weergave waarin de onderdelen en maandkeuze beschikbaar blijven. Financiële details, grafieken en bewerk- of exportbediening zijn verborgen. De voorkeur blijft op dit apparaat bewaard. Chromium controleert scherm, toegankelijkheidsboom, herstart en vergrendelen. |
| WP4.8 | De jaargrafiek behoudt betaald/open, maandnavigatie en de vergelijking met vorig jaar. De tooltip blijft bij toetsenbordfocus binnen 320 CSS-px, ook in het donkere thema. |
| WP4.9 | Chromium controleert december 2026 en januari 2027, de filters Eigen en Gezamenlijk en de jaartotalen in Inzicht. De synthetische kopie telt vanaf januari mee. De uitleg bij de jaarvergelijking vermeldt dat de aanname over eerdere jaren geldt voor terugkerende lasten zonder ingangsmaand. |
| WP4.10 | Inzicht toont de opbouw van het jaarverschil. Voor dezelfde last in dezelfde maand van beide jaren telt het geplande prijsverschil mee als prijswijziging. Afschrijvingen die maar in één van beide maanden voorkomen, tellen mee tegen het geplande bedrag. Het verschil tussen werkelijk en gepland komt op een afzonderlijke regel. Chromium toetst de drie bijdragen en het gezamenlijke filter met synthetische bedragen. |
| WP4.11 | Chromium controleert aanmaken, toewijzen, bedrag per categorie en kluizenfilter, de categorienaam in CSV en terugval naar Overig na verwijderen. De kleurtest voert de volledige bediening uit op mobiel en desktop in licht en donker. Het XLSX-overzicht per categorie valt onder WP4.16. |
| WP4.12 | Maand biedt afsluiten, heropenen en raadplegen van eerdere versies per kluis. Maandafsluiting is beschikbaar in versleutelde Core-kluizen en gebruikt Core-schema 4 zodra de betreffende kluis afsluitingen bevat. Bij gelijktijdige offline versies vraagt de app om een keuze. Zie de ontwerpafspraken en de testscope hieronder. |
| WP4.13 | Wat als-scenario’s blijven in de actieve persoonlijke kluis. JSON-back-up neemt persoonlijke scenario’s mee, maar bij herstel blijven bestaande persoonlijke scenario’s ook behouden als een oudere back-up ze mist. Een geïmporteerd scenarioveld voor de gezamenlijke kluis wordt genegeerd. CSV en XLSX exporteren geboekte lasten op basis van dezelfde bron, zonder scenarioposten. Chromium toetst aanmaken, back-up, herstel en CSV. |
| WP4.15 | In Overzicht volgen maandacties en eerstvolgende afschrijvingen elkaar op in de lees- en tabvolgorde. Bij 320 CSS-px staat het bedrag onder de naam. Contractmeldingen en Tot je loon houden hun bestaande voorrang. W42 in [ROADMAP.md](../../ROADMAP.md) betreft de releaseweergave van de wishlist. |
| WP4.14 | Kopie maken opent een concept met actueel bedrag, categorie, ritme en verdeling in dezelfde kluis. De gewone opslagroute maakt een nieuw ID aan. Afvink-, prijs- en contracthistorie blijven bij het origineel. Een terugkerende kopie krijgt een aanpasbare ingangsmaand (standaard de huidige maand) en telt in eerdere maanden niet mee. De betrokken Core-kluis gebruikt dan gegevensschema 3. Voor legacy-sync is de minimaal vereiste appversie 3.10.2. |
| WP4.16 | Chromium controleert CSV-inhoud en een niet-beschikbare externe XLSX-bron. Excel geeft online en offline een passende foutmelding en de exportknop blijft bruikbaar. Dezelfde CSV blijft offline beschikbaar. Een afzonderlijke lokale proef met de gepinde XLSX-bibliotheek bevestigt vier werkbladen en het categorietotaal. Delen op iOS staat open. |
| WP4.17 | Reproduceerbare nulmeting voor nieuwe lokale kluizen en voor het filteren en herberekenen van onder meer de jaargrafiek. Zie de meting hieronder. |
| WP4.18 | Valideer de definitieve pin, Core/legacy routes, offline cache, twee tabbladen, twee werkruimten, twee personen, herstel en relevante fysieke QR/passkey-routes. Exacte PR-HEAD en feitelijk uitgevoerde CI-jobs worden in de PR geregistreerd. |

## Gerichte pilotcontrole

Maak een lege lokale testadministratie op 320 CSS-px, met twee verschillende testwachtwoorden. Open Synchronisatie en vouw **Status per kluis** open. Controleer twee regels met **Alleen lokaal** en **Onbekend**. Vergrendel beide kluizen en controleer dat de status achter het ontgrendelscherm verdwijnt. De Node-regressie voegt verschillende tijdwaarden en een opslagfout toe aan synthetische werkruimten. Er worden geen partnergegevens, paden, sleutels of ruwe foutmeldingen via de metadatasnapshot doorgegeven.

De datum per kluis komt uit bestaande Core-metadata. De globale laatste poging, een geslaagde deelstap en een app-mutatietijd hebben een eigen betekenis. Deze pilot toont alleen bevestigde synctijd. De kandidaat test geen datapad met echte gegevens en vraagt geen configuratiewijzigingen aan GitHub.

## Maandafsluiting (WP4.12)

Leg per kalendermaand en per kluis een versleutelde momentopname vast van de afschrijvingen, geplande en werkelijke bedragen, afvinkstatus en de toepasselijke verdeling. Bewaar ook het nog openstaande bedrag. Laat gesloten maanden in Maand de momentopname tonen. Latere wijzigingen in prijs, categorie of contract blijven in de lopende administratie beschikbaar. Houd de gecombineerde weergave afgeleid uit de kluizen die de actieve persoon mag openen.

Heropenen is een expliciete correctiestap per kluis en maand. Daarbij komt de live maand terug voor correctie en blijft de eerdere afsluiting raadpleegbaar. Een hernieuwde afsluiting legt een nieuwe versie vast. Bij gelijktijdige offline afsluitingen of heropeningen voor dezelfde maand en kluis is een zichtbare conflictbeoordeling nodig voordat één versie leidend wordt.

Acceptatiecriteria: een openstaande post blijft open in de momentopname, een latere prijswijziging verandert het afgesloten bedrag niet, een correctie na heropenen levert een nieuwe versie op, en synchronisatie geeft een persoonlijk maandbeeld uitsluitend vrij aan de eigenaar van die kluis. De afgesloten versie geldt in Maand. Inzicht en de huidige exports blijven op de lopende administratie gebaseerd. Afsluitingen blijven buiten de bestaande onversleutelde JSON-back-up. Een back-up terugzetten behoudt de afsluitingen in de actieve kluizen. Een export van afgesloten maanden valt onder een afzonderlijk besluit bij WP4.16.

## Prestatiemeting (WP4.17)

Voer vanuit de repository `python tests/ui/meet_pilot.py` uit met Playwright en Chromium. Op 3 december 2026 gemeten op Linux x86_64 met Chromium 151.0.7922.34, 390 × 844 CSS-px, zonder externe netwerkverzoeken. De appbestanden zijn gemeten op commit `da8c2d579dce353ebf40a37f539cc8a11eda8132`.

| Synthetische dataset | Aanmaken en openen nieuwe kluis, mediaan | Filter Alles → Eigen en herberekening, mediaan | Hoogste filtermeting |
|---|---:|---:|---:|
| 100 maandlasten | 328,4 ms | 8,0 ms | 15,0 ms |
| 500 maandlasten | 323,7 ms | 28,0 ms | 75,0 ms |

Per dataset zijn drie lege lokale administraties aangemaakt en gevuld via de bestaande JSON-herstelroute. De klok staat tijdens de proef op 3 december 2026. Binnen elke administratie zijn na drie opwarmrondes tien filterwissels gemeten. De filtermeting omvat de synchrone verwerking en opbouw van de DOM, inclusief de jaargrafiek. De tijd voor het daadwerkelijk tekenen van het scherm valt buiten die meting. De aanmaaktijd loopt van de Playwright-klik tot het verdwijnen van het ontgrendelscherm, inclusief de Playwright-aansturing. De dataset wordt pas daarna geladen. De cijfers zijn een nulmeting voor vergelijkingen op dezelfde omgeving. Praktijkmetingen op iPhone, iPad en Windows staan open.

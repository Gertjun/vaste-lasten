# Vaste-Lasten — ontwikkelinstructies

WP5-documentatiekandidaat, niet formeel geaccepteerd of gemerged. Gebruik de aangewezen WP3/WP4-bronnen uitsluitend voor de geautoriseerde governancevoorbereiding/review; geen impliciete productie-inwerkingtreding. Bestaande geaccepteerde lokale besluiten, strengere regels en officiële app-pin blijven gelden.

## Centrale bronnen en harde grenzen
- [Normen N01–N22](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/INDEX.md), [workflow](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/WORKFLOW.md), [afwijkingen](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/EXCEPTIONS.md); [WP4-Template-toepassing](https://github.com/Gertjun/PWA-Template/blob/87ee0708079bfc874ae05448eff2536af7ed35e9/AGENTS.md). Template is startbasis, geen vervanging van lokaal domeincontract.
- Lees de actuele [lock](pwa-core.lock.json); huidige officiële v1.6.0: [CONTRACTS](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/docs/CONTRACTS.md) inclusief 29 criteria, [DECISIONS](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/DECISIONS.md), [PLATFORM-ACCEPTANCE](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/docs/PLATFORM-ACCEPTANCE.md), [RELEASING](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/docs/RELEASING.md). Bij pinwijziging opnieuw exact contract verifiëren; geen automatische upgrade of nieuwe opt-in. D23–D25/N06/N17 feitelijk gebruik van gedeelde schil/navigatie en koppelflow aantonen, alle toepasselijke veiligheidsvoorwaarden behouden.
- Frameworkloos, modulair, offline-first; Nederlands in UI en begrijpelijke communicatie, Engels in technische namen. Eerst uitleg/voorstel en akkoord bij ontwerpvragen of bestaande data/schema/risico/afwijking. Bescherm app-identiteit, encryptie en gegevensintegriteit: geen gevoelige appdata buiten versleutelde opslag, geen gebruikersdata of tokens in logs, code, tests, screenshots of artifacts; synthetische fixtures. Behoud passkeys, terugval, herstel- en multi-device-/offlinepoorten. App-eigen technische details hieronder en in [ARCHITECTUUR](ARCHITECTUUR.md).
- Preflight actuele main, actieve branches/PR's, releases, issues, CI, [README](README.md), [ROADMAP](ROADMAP.md), [DECISIONS](DECISIONS.md), [CHANGELOG](CHANGELOG.md). Geen direct main-push, force-push, merge, release, tag, publicatie, instellingenwijziging, branchverwijdering, productiegegevens/SyncData of versoepeling zonder toepasselijke expliciete toestemming. Geen toegang tot externe Claude-kopieën afdwingen of synchroniseren; IR08 blijft open. Oude externe HTML/UX-richtlijnen niet als bewezen gelezen behandelen: indien relevant en niet toegankelijk, stop geraakt werk en meld ontbrekende bron. GitHub is leidend. Geen nieuwe norm afleiden uit historische tekst.
- Lokale verplichte tests/releasevolgorde hieronder blijven gelden. Alleen documentatie: geen runtime-/cacheversie of nieuwe runtime-CI waar bestaand beleid dit toestaat; de later vereiste PR en checks niet omzeilen. Geen nieuwe runtimewijziging vanuit WP5. Bij conflict of ontbrekende bron stop geraakt werk en meld beide refs.

## Lokale domein- en acceptatiegrenzen
Behoud D11–D15/D20/D21, gescheiden eigen/gedeelde kluizen, werkruimte-identiteit, twee afzonderlijk geautoriseerde Core v3-codes, maandafsluiting en expliciete conflictkeuze, DATA_NEEDS en oudere-clientbarrière schema 2–4. D4: bij blijvende Update beschikbaar normaal ontgrendelen, gegevens controleren en maximaal de afgesproken tweede normale klik, nooit cache/kluis wissen. W47/IR04 en IR05 blijven open; lokale SheetJS en offline XLSX behouden. Zie [syncacceptatie](docs/SYNC-CONCURRENCY-ACCEPTANCE.md) en [tests](tests/README.md).
Lees [lokale fasevalidatie](docs/PWA-PILOT-FASE-4.md) met historische refs en beperkingen; geen nieuwe PASS afleiden. IMP T5, WP9.6/WP9.10 en toepasselijke uitzonderingen blijven zoals geaccepteerd; afzonderlijke deploymentcontrole en praktijkacceptatie.

## Behouden lokale werkafspraken
Onderstaande regels zijn uit de vorige CLAUDE-ingang overgebracht; de lokale testcommando's, releasevolgorde en bijzondere werkafspraken blijven behouden. Waar oude toolnamen, commando's, bronstatus of externe projectkopieën niet toepasbaar zijn, geldt de conflictstop hierboven; geen extra bevoegdheid. Gedeelde regels worden niet als tweede centrale norm uitgelegd.

## Aan het begin van een sessie
1. Lees het blok **Stand** in **`README.md`**, **`ROADMAP.md`** (open punten en wensen), **`ARCHITECTUUR.md`** (opbouw, datamodel, conventies, stijl) en **`DECISIONS.md`** (eerdere besluiten). In het claude.ai-project staan kopieën onder `claude/`.
2. Lees daarna alleen de code die je voor de vraag nodig hebt. Het app-script staat in `js/app.js` (één IIFE), de app-stijlen in `css/app.css`; zoek op functienaam (zie ARCHITECTUUR §3) in plaats van het hele bestand te lezen. `js/core/` is PWA-Core: niet hier aanpassen (zie hieronder).
3. Lees **niet** de volledige chatgeschiedenis of de hele `CHANGELOG.md`; de bovenste paar versies zijn genoeg.
4. Bij HTML/CSS: volg `html-best-practices.md` uit het claude.ai-project.
5. Controleer de actuele main en lokale werkbranch; gebruik de bestaande app-eigen branchconventie voor reguliere ontwikkeling, afzonderlijke governancebranch voor WP5. Vraag geen extra schrijfrechten zonder toestemming.

## Tijdens het werk


- **Vraag eerst** als een wijziging bestaande gegevens raakt, het datamodel verandert, PWA-Core raakt of ingaat tegen een besluit in `DECISIONS.md`.
- **PWA-Core:** bestanden uit `core-manifest.json` (`js/core/`, `css/base.css`) pas je hier niet aan. Een fix hoort in `Gertjun/PWA-Core`; meld het dan.
- **De app wordt gedeeld met Wies.** Wijzigingen aan de gezamenlijke kluis moeten ook werken als haar apparaat nog een oudere versie heeft, of verhogen `DATA_NEEDS` met een "Let op: werk alle apparaten bij"-regel (ARCHITECTUUR §4).
- **Elke wijziging via een pull request (D20):**
  1. code aanpassen op de branch `claude/…`;
  2. lokaal testen (hieronder); push nooit iets wat niet groen is;
  3. branch pushen, pull request openen en controleren dat GitHub Actions groen is;
  4. in gewone taal melden wat er verandert en **wachten op akkoord**. Nooit mergen, een versie uitbrengen of publiceren zonder dat akkoord;
  5. na akkoord de versie uitbrengen met `tools/release.py` (één commit per versie, Nederlandse boodschap die zegt wat er voor Geert verandert, bijvoorbeeld "Herinneringen via je agenda (3.9.0)"), daarna mergen.
- **Versie** (`MAJOR.MINOR.PATCH`): MAJOR als Geert iets moet doen (alle apparaten bijwerken, opnieuw koppelen), MINOR voor een nieuwe functie, PATCH voor een verbetering of foutoplossing.
  `python3 tools/release.py <patch|minor|major> --wens W5 "Nieuw: …"` zet de versie op alle plekken gelijk (`APP_VERSION` en de ingebouwde `CHANGELOG` in `index.html`, `CACHE` in `sw.js`, `version.json`, `CHANGELOG.md`, "Bijgewerkt" in `ROADMAP.md`), haalt de gebouwde roadmappunten weg en werkt de lijst `WISHLIST` in de app bij. Met `--zip` ook `../releases/vaste-lasten-x.y.z.zip`.
- **Alleen documenten gewijzigd** (README, ROADMAP, ARCHITECTUUR, DECISIONS, CLAUDE.md, tests): geen nieuwe appversie, wel een pull request.
- **Nieuw bestand of nieuwe map:** opnemen in `PRECACHE` in `sw.js` als de app het nodig heeft, en noemen in de samenvatting.
- **Nooit:** force-pushen, de geschiedenis herschrijven, branches verwijderen, of iets doen met de data-repository of tokens. Geen productiegegevens gebruiken voor tests.
- **Gaat er na het mergen iets mis** (ook als de tests op GitHub rood zijn): meteen melden, een `git revert` klaarzetten als pull request en daarna rustig de oorzaak zoeken.
- Het `README.md` heet altijd `README.md` (niet `LEESMIJ.md`).

## Testen
Zie [`tests/README.md`](tests/README.md). Vóór elke push:
- `node --test tests/*.test.mjs` (Core-aansluiting, synchronisatie, beveiliging);
- `node tools/pin.mjs verify` en `node tools/precache.mjs --manifest core-manifest.json --service-worker sw.js`;
- `python3 tests/ui/alle_tests.py` (Playwright: schermen op telefoon, iPad en laptop, licht en donker, berekeningen, oude synchronisatie). Duurt een paar minuten; start het op de achtergrond. Uitkomst: 0 mislukt; tests in `BEKEND` staan op de roadmap.
- Een nieuwe functie krijgt een eigen test in `tests/ui/` (`test_<onderwerp>.py`, `import _vl`, een eigen vrije poort, vaste klok met `page.clock.set_fixed_time` als het van de datum afhangt). Bij een foutoplossing eerst controleren dat de nieuwe test op de oude versie FOUT geeft.
- Is er voor een onderdeel geen automatische test: open de app headless op telefoon- en laptopformaat, licht en donker, en controleer dat hij start, dat de console geen fouten toont en dat de wijziging werkt. Raakt de wijziging gegevens of synchronisatie, test dan ook vergrendelen en ontgrendelen, twee apparaten (ook een gelijktijdige wijziging), twee tabbladen en gegevens van de vorige versie.

## Aan het eind van een sessie (altijd)
1. Het blok **Stand** in **`README.md`** overschrijven met de stand van nu (versie, wat is getest, bekende problemen). Geen sessielog: de geschiedenis staat in `CHANGELOG.md`.
2. **`ROADMAP.md`**: nieuwe open punten, praktijktests en wensen met het volgende vrije W-nummer; afgeronde punten eruit.
3. **`DECISIONS.md`**: een nieuw `D<n>`-besluit voor elke keuze die een volgende sessie moet kennen. Oude besluiten pas je niet aan; een nieuw besluit vervangt een oud ("vervangt D4").
4. **`ARCHITECTUUR.md`**: alleen als de opbouw, het datamodel, de conventies of de stijl veranderden.
5. Neem bijgewerkte documenten op in de eigen branch en latere PR; externe projectkopieën alleen na afzonderlijk geautoriseerde IR08-afstemming (WP6/WP7).

## Migratietrace
[Oorspronkelijke CLAUDE.md](https://github.com/Gertjun/Vaste-Lasten/blob/cf106a2dd3c7ea85a0705d651dfc095d560fe345/CLAUDE.md), exacte basis. Alle niet hieronder genoemde oorspronkelijke regels zijn tekstueel overgebracht naar de lokale sectie; oude bron blijft intact in Git. Geraakte regels (1-based):
- Regel 1: titel → AGENTS.
- Regel 3: oude tool-/portfolio-intro → centraal kader.
- Regel 10: toegang/branch → preflight, geen automatische bevoegdheidswijziging.
- Regel 13: taal/ontwerpstop → centraal kader.
- Regel 14: taal/ontwerpstop → centraal kader.
- Regel 45: externe projectkopie → IR08, overige sessieafronding behouden.

# PWA Improvement Program · Fase 4 pilotvoorbereiding

De [Template-demo](https://github.com/Gertjun/PWA-Template/pull/6) is geaccepteerd op `67a76e3977c5ebf64a8ae433799f660a4eabb2ef` op basis van lokaal testbewijs. De officiële Core-opvolger, onafhankelijke CI en fysieke tests zijn uitgesteld. Deze pilotvoorbereiding start op Vaste Lasten 3.10.1 en levert ontwikkelkandidaat 3.10.2. De pilotbranch gebruikt de officiële Core v1.6.0-release.

| Werkpakket | Pilotvoorbereiding en resterend bewijs |
|---|---|
| WP4.1 | Pin en precache lokaal geverifieerd. De pilot bevat het geverifieerde officiële distributiearchief van Core v1.6.0. |
| WP4.2 | Instellingen → Synchronisatie → Status per kluis toont alleen gezamenlijke en actieve persoonlijke kluis, met opslagstatus, wachtende wijzigingen en laatst bevestigde tijd indien beschikbaar. Een lokale kluis toont geen aangenomen synchronisatietijd. W43–W46 blijven leidend voor de vervolgregressie. |
| WP4.3 | Synthetische regressie onderscheidt twee werkruimten en twee personen. De inactieve persoonlijke kluis is afwezig in de statussnapshot. Een vergrendelde sessie geeft geen snapshot vrij. De bestaande werkruimtepaden, wachtwoorden, passkey-context en QR-flow zijn behouden. W6/W48 blijven open waar fysieke verificatie nodig is. |
| WP4.5 | EA-06 hergebruikt de bestaande domein- en werkruimtecontrole bij openen, import en opslag. De regressie opent een bestaande synthetische schema-1-kluis, weigert vreemde inhoud zonder opslagmutatie en exporteert uitsluitend de versleutelde ongeldige envelop. Het vergrendelscherm biedt een download met het wachtwoord van de gekozen gezamenlijke of actieve persoonlijke kluis. Chromium controleert een verkeerd wachtwoord, de geldige download en bytebehoud van de lokale envelop. Fysieke controle blijft open. |
| WP4.4, WP4.6–4.8 | Bestaande rekenkern, privacy, CSP en grafieken vormen de nulmeting. Harmonisatie volgt in de resterende pilotwerkpakketten. |
| WP4.9 | Chromium controleert december 2026 en januari 2027, de filters Eigen en Gezamenlijk en de jaartotalen in Inzicht. De synthetische kopie telt vanaf januari mee. De uitleg bij de jaarvergelijking vermeldt dat de aanname over eerdere jaren geldt voor terugkerende lasten zonder ingangsmaand. |
| WP4.10–4.16 | Gebruik bestaande categorieën, scenario's, overzicht en exports. Kopie maken (WP4.14) opent een concept met actueel bedrag, categorie, ritme en verdeling in dezelfde kluis. De gewone opslagroute maakt een nieuw ID aan. Afvink-, prijs- en contracthistorie blijven bij het origineel. Een terugkerende kopie krijgt een aanpasbare ingangsmaand (standaard de huidige maand) en telt in eerdere maanden niet mee. De betrokken Core-kluis gebruikt dan gegevensschema 3. Voor legacy-sync is de minimaal vereiste appversie 3.10.2. Prijsontwikkeling en afsluiting vereisen afzonderlijke domeinregels en referentiegevallen. Laat keuze voor momentopname en heropenen vooraf bevestigen. |
| WP4.17 | Meet toekomstige wijzigingen aan filtering, grafiek en renders met identieke synthetische gegevens. |
| WP4.18 | Valideer de definitieve pin, Core/legacy routes, offline cache, twee tabbladen, twee werkruimten, twee personen, herstel en relevante fysieke QR/passkey-routes. Exacte PR-HEAD en feitelijk uitgevoerde CI-jobs worden in de PR geregistreerd. |

## Gerichte pilotcontrole

Maak een lege lokale testadministratie op 320 CSS-px, met twee verschillende testwachtwoorden. Open Synchronisatie en vouw **Status per kluis** open. Controleer twee regels met **Alleen lokaal** en **Onbekend**. Vergrendel beide kluizen en controleer dat de status achter het ontgrendelscherm verdwijnt. De Node-regressie voegt verschillende tijdwaarden en een opslagfout toe aan synthetische werkruimten. Er worden geen partnergegevens, paden, sleutels of ruwe foutmeldingen via de metadatasnapshot doorgegeven.

De datum per kluis komt uit bestaande Core-metadata. De globale laatste poging, een geslaagde deelstap en een app-mutatietijd hebben een eigen betekenis. Deze pilot toont alleen bevestigde synctijd. De kandidaat test geen datapad met echte gegevens en vraagt geen configuratiewijzigingen aan GitHub.

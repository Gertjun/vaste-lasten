# PWA Improvement Program · Fase 4 pilotvoorbereiding

De [Template-demo](https://github.com/Gertjun/PWA-Template/pull/6) is geaccepteerd op `67a76e3977c5ebf64a8ae433799f660a4eabb2ef` op basis van lokaal testbewijs. De officiële Core-opvolger, onafhankelijke CI en fysieke tests zijn uitgesteld. Deze pilotvoorbereiding start op Vaste Lasten 3.10.1 en levert ontwikkelkandidaat 3.10.2. De bestaande release-pin v1.4.0 en bijbehorende bestanden blijven intact.

| Werkpakket | Pilotvoorbereiding en resterend bewijs |
|---|---|
| WP4.1 | Pin en precache lokaal geverifieerd. Definitieve kandidaat wordt samengesteld zodra de nieuwe Core-release beschikbaar en geverifieerd is. |
| WP4.2 | Instellingen → Synchronisatie → Status per kluis toont alleen gezamenlijke en actieve persoonlijke kluis, met opslagstatus, wachtende wijzigingen en laatst bevestigde tijd indien beschikbaar. Een lokale kluis toont geen aangenomen synchronisatietijd. W43–W46 blijven leidend voor de vervolgregressie. |
| WP4.3 | Synthetische regressie onderscheidt twee werkruimten en twee personen. De inactieve persoonlijke kluis is afwezig in de statussnapshot. Een vergrendelde sessie geeft geen snapshot vrij. De bestaande werkruimtepaden, wachtwoorden, passkey-context en QR-flow zijn behouden. W6/W48 blijven open waar fysieke verificatie nodig is. |
| WP4.4–4.8 | Bestaande rekenkern, privacy, CSP en grafieken vormen de nulmeting. Core-adoptie, schema-/grensvalidatie per domein en harmonisatie volgen na de Core-release. Gebruik gecontroleerde oude kluizen en geen productiegegevens. |
| WP4.9–4.16 | Gebruik bestaande perioden, categorieën, scenario's, overzicht en exports. Prijsontwikkeling, afsluiting en dupliceren vereisen afzonderlijke domeinregels en referentiegevallen. Laat keuze voor momentopname en heropenen vooraf bevestigen. |
| WP4.17 | Meet toekomstige wijzigingen aan filtering, grafiek en renders met identieke synthetische gegevens. |
| WP4.18 | Valideer de definitieve pin, Core/legacy routes, offline cache, twee tabbladen, twee werkruimten, twee personen, herstel en relevante fysieke QR/passkey-routes. Exacte PR-HEAD en feitelijk uitgevoerde CI-jobs worden in de PR geregistreerd. |

## Gerichte pilotcontrole

Maak een lege lokale testadministratie op 320 CSS-px, met twee verschillende testwachtwoorden. Open Synchronisatie en vouw **Status per kluis** open. Controleer twee regels met **Alleen lokaal** en **Onbekend**. Vergrendel beide kluizen en controleer dat de status achter het ontgrendelscherm verdwijnt. De Node-regressie voegt verschillende tijdwaarden en een opslagfout toe aan synthetische werkruimten. Er worden geen partnergegevens, paden, sleutels of ruwe foutmeldingen via de metadatasnapshot doorgegeven.

De datum per kluis komt uit bestaande Core-metadata. De globale laatste poging, een geslaagde deelstap en een app-mutatietijd hebben een eigen betekenis. Deze pilot toont alleen bevestigde synctijd. De kandidaat test geen datapad met echte gegevens en vraagt geen configuratiewijzigingen aan GitHub.

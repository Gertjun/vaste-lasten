# Vaste Lasten TEST A2

## Start op Windows

1. Pak de hele ZIP uit. Houd de mappen naast elkaar. Gebruik een apart, leeg Edge- of Chrome-profiel op een eigen computer. Gebruik alleen verzonnen bedragen.
2. Open **praktijk-a** en dubbelklik op **Start.cmd**. Vereist Python 3 met de Windows-launcher. Alternatief in deze map is `python start.py`. Bij een bezette poort stoppen en de andere toepassing identificeren.
3. Open zelf in het nieuwe profiel **http://127.0.0.1:49173/vl-a/**. Controleer de kop TEST A2. Gebruik uitsluitend dit adres in het testprofiel. Wacht op **Offline gereed**. Voeg het adres aan Favorieten toe. Na de eerste inrichting kun je het servervenster met Ctrl+C sluiten en de favoriet in hetzelfde profiel openen.
4. Via **Instellingen** kies je licht, donker, zwart of automatisch. Daar staan ook de voorbeelden en **Leeg starten**. Vervangen wist je proefinvoer. Voor volledige verwijdering wis je de sitegegevens van deze test-origin in het aparte testprofiel. Sluit vooraf de tabbladen. Gebruik voor een volgende build een schoon testprofiel.

## Nieuwe controles voor A2

Start met het ongewijzigde K1-voorbeeld. Alleen verzonnen invoer. Controleer daarna ook de eerdere testkaart.

1. Bekijk januari 2026 op breed scherm en smal venster. Vergelijk Netto met Regulier. Tik januari aan en verwacht € 4.000 en € 3.500. Groei netto tegenover december is 17,65%. November blijft een gat. Kies Kalenderjaar en controleer de deelsom. Kies januari 2019 en verwacht € 2.050 netto. Ga terug naar januari 2026.
2. Bekijk bij Inkomen de storting op 24-01-2026. Controleer € 500 extra netto, € 210 pensioenpremie en € 75 reiskostenvergoeding. Test wijzigen met het toetsenbord.
3. Controleer bij Privé het waarschuwingsteken en € 20 lager. Samen is € 2.400 verwacht en € 1.900 voldaan. Neem de percentages van december over en controleer beide vóór bevestigen.
4. Vergelijk bij Planning € 3.500 en € 3.600. Bij 40% stijgt de inleg met € 40 en privé met € 60. Probeer € 3.600,01. Er mag geen verouderde uitkomst blijven staan. Controleer dat Koopkracht geen inflatiecijfer verzint.
5. Vul bij Vermogen zelf € 4.100 vrij spaarsaldo in als losse aanname, € 0 overig bezit, € 500 schuld, € 2.100 inkomen na inleg, € 2.000 lasten en € 5.300 doel. Januari 2027 toont € 5.300 saldo en € 4.800 vermogen. Wissel van scherm en controleer dat deze proef vervalt.
6. Stop de server na Offline gereed. Sluit Chrome volledig, open de favoriet in hetzelfde profiel. Controleer dat grafiek, invoer en berekeningen werken. Controleer ook thema’s, tabvolgorde en 200% zoom.

## Korte testkaart

| Doe dit | Controleer |
|---|---|
| Kies in Instellingen ‘K1 · Deels betaald’. | Januari 2026 heeft € 4.000 ontvangen, € 3.500 regulier, 40% inleg, € 900 betaald. Verwacht € 1.400, open € 500, kas +€ 3.100. |
| Vink Extra netto aan. | Privé vóór lasten gaat van € 2.100 naar € 2.600. De verwachte bijdrage blijft € 1.400. |
| Open Privé financiën. | € 1.000 beginsaldo plus € 3.100 geeft € 4.100. De waarneming van € 4.080 geeft een verschil van −€ 20. |
| Open Gezamenlijke financiën. Vul 50 in bij Eigen % en bevestig. | Verwacht € 1.750 en open € 850. Partner blijft € 1.000 verwacht. |
| Ga naar Inkomen. Wijzig de bestaande storting naar netto 4100 en regulier 3600. Bewaar. | De eerdere invoer blijft apart zichtbaar. Het dashboard toont één storting van € 4.100. Het afgeleide saldo wacht op herbevestiging. |
| Sluit de browser en heropen offline. Kies Inzicht. | Je wijziging blijft bewaard. November 2025 is een gat in de lijn en onbekend in de tabel. Kies 2019-01 om de oudere proef te zien. |
| Kies Onbekende grondslag en daarna Leeg starten. | Eerst is de kas bekend en de verwachte inleg onbekend. Daarna is er geen storting. |

## Stand en grenzen

Dit is een wegwerpbare lokale proef op de fictieve peildatum 31 december 2026. Eén tabblad, één testprofiel, geen beveiligde kluis. Opslag is leesbaar voor gebruikers van dat profiel. Nooit persoonsgegevens of echte financiële informatie invoeren. Geen import, export, synchronisatie, koppeling, migratie of live verbinding. De testserver luistert uitsluitend op loopback en levert alleen een vaste lijst bestanden. De app werkt niet op de productiehost.

De maandkeuze bepaalt de stortingsmaand, de loonperiode kan afwijken. Netto is handmatig. Pensioen, bruto en reiskosten zijn aparte velden. Bij ontbrekende uitsplitsing blijft regulier onbekend. Een losse bonus vereist nul regulier. ‘Wijzig’ vervangt een foutieve invoer en bewaart de oude rij buiten de telling. Een nieuwe correctierij telt als positieve ontvangst. Twee gelijke nettobedragen op dezelfde dag worden uit voorzorg geblokkeerd. Geen negatieve looncorrecties, volledige versiehistorie, splitsing van één bankfeit, wisselende maandafspraken of afsluiting. De vergelijking met en zonder extra netto is een begrotingsvariant.

Alleen hele percentages met uitkomst in hele centen. De interface veronderstelt betalingen voor dezelfde maand. FIN-X18 met andere doelmaanden bestaat alleen als moduleproef. K2 is een beperkte privérekening met loon en inleg. Geen volledige lastenadministratie. Geen automatische overname in de live app. Koopkracht blijft geblokkeerd. Nettovarianten en prognoses zijn tijdelijke rekenproeven. Geen fiscale engine, certificering of geschatte uitkomsten. De blokkade voor 2024 en de bronhiaten 2019/2020/2027 en UR blijven gelden.

## Technische afbakening

REG-VL-PRAKTIJK-20261231-01A65E9-01, reservering #57. Bron main 829ac326cbcd52391bd1ef22a2e4d41cef4db2d0, ontwerp 01a65e96ca8a5d4a03c17929d6cd24b7b1bcc74a. Zie docs/VL1/README.md voor de vier domeinen en acht schermen, LOON.md voor K1, K2, L07–08 en FIN-X18. De overdracht 7081553 bevat het hoofdregister. Alleen deze deelgevallen hebben gericht proefbewijs.

De server gebruikt de ongewijzigde bestanden css/base.css, js/core/nav.js en js/core/dom.js uit de bestaande v1.6.1-pin. De lokale configuratie hoort alleen bij deze proef. De werkmap praktijk-a bevat de aparte schil, server, iconen, manifest, worker, opslagvalidatie en rekenmodules. De testidentiteit is vl-test-a-98d7a2. Manifest, start en worker zijn beperkt tot /vl-a/. Er is geen wijziging aan productieprecache, workflow of versie. Deze branch mag wegens de publicatie vanaf main niet worden gemerged.

Na officiële Core-kwalificatie alleen de pure functies, fictieve voorbeelden en toetsverwachtingen opnieuw beoordelen en via goedgekeurde interfaces aansluiten. Gooi proefopslag, server en worker weg. Draag geen testbestanden of testdata over als productiecontract. Bij een terugval het testprofiel buiten gebruik stellen. Een Git-rollback herstelt geen gegevens.

Afzonderlijke codebeoordeling uitgevoerd. Blijf offline herstart, bedragen, resterende dubbelrisico’s en toegankelijkheid in de praktijk controleren. Geen VL2/3-start of fasecredit. Voor iPhone/iPad is eerst een afzonderlijk besluit nodig over een exclusieve HTTPS-testorigin, toegangsbeperking, aparte testidentiteit en uitzetten van de preview. Pas daarna de exacte host toestaan en installeren via Safari → Deel → Zet op beginscherm. Geen gedeelde Pages-origin of root-worker.

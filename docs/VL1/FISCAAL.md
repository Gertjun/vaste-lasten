# Nederlandse loonheffing en prijsontwikkeling

## Bronstatus op 29 december 2026

**Open bewijsprobleem.** De cloudproxy weigerde de officiële websites met CONNECT 403, ook bij hercontrole buiten de sandbox. Geen jaardocument, editie, tarief of ingangsdatum kon worden geverifieerd. De jaren zijn zoekvakken, geen verklaring over beschikbaarheid. Ook controleren of al een definitieve publicatie voor 2027 beschikbaar is. Een voorstel is geen vastgesteld belastingjaar.

| Code | Exact startadres voor onderzoek | Te archiveren publicatie en controle |
|---|---|---|
| R | https://www.belastingdienst.nl/ en https://download.belastingdienst.nl/ | Rekenvoorschriften voor de geautomatiseerde loonadministratie, inclusief correcties, schijven en percentages, maxima, algemene heffingskorting, arbeidskorting, volksverzekeringen, AOW en overige parameters |
| W | https://www.belastingdienst.nl/ | Witte tijdvaktabellen voor loon uit tegenwoordige dienstbetrekking, Nederland standaard en relevante uitzonderingen, kolommen met en zonder korting, tabelstappen en afronding |
| B | https://www.belastingdienst.nl/ | Witte tabel bijzondere beloningen, jaarloon voor bijzonder tarief, verrekeningspercentage en toepassingsvoorwaarden |
| H | https://download.belastingdienst.nl/ | Handboek Loonheffingen, tijdvakken, genietingsmoment, pensioenregeling, premiegrondslag, reiskosten per vervoervorm, vaste vergoeding, thuiswerk, bijtelling, Zvw en uitzonderingen |
| L | https://wetten.overheid.nl/BWBR0002471 en https://wetten.overheid.nl/BWBR0011353 | Wet op de loonbelasting 1964 en Wet inkomstenbelasting 2001. Zoek historische versies, uitvoeringsregels, Wet financiering sociale verzekeringen en relevante wijzigingsbesluiten |
| T | https://www.rijksoverheid.nl/ | Toelichting Belastingplan en wijzigingen per ingangsdatum. Controleer tegen geldend recht |
| C | https://opendata.cbs.nl/ en https://www.cbs.nl/ | StatLine consumentenprijsindex alle huishoudens, alle bestedingen, maandindex en jaargemiddelde, revisiestatus, basiswissel en officiële koppelmethode. Koopkrachtstatistiek apart voor begripscontrole |

### Jaarmatrix

O = onbevestigd voor **alle** in de kolom genoemde onderdelen. Voor elke O ontbreken nog directe document-URL, precieze publicatietitel, uitgave, publicatiedatum, werkelijk geldigheidsinterval en inhoudscontrole. De bovenstaande adressen zijn zoekingangen. Geen tarief afleiden uit een naburig jaar.

| Zoekjaar | R schijven/kortingen/premies | W tijdvak/afronding | B jaarloon/bijzonder | H pensioen/reis/overig | L wet | T toelichting | C CPI | Extra toets |
|---|---|---|---|---|---|---|---|---|
| 2019 | O | O | O | O | O | O | O | Basisjaar, twaalf maanden reconstrueren |
| 2020 | O | O | O | O | O | O | O | Tijdelijke regels voor vaste reiskosten toetsen |
| 2021 | O | O | O | O | O | O | O | Einddata tijdelijke maatregelen |
| 2022 | O | O | O | O | O | O | O | Samenloop thuiswerk en reis |
| 2023 | O | O | O | O | O | O | O | Jaarovergang kilometervergoeding |
| 2024 | O | O | O | O | O | O | O | Correcties en ingangsdata |
| 2025 | O | O | O | O | O | O | O | Schijfgrenzen en grondslag kortingen |
| 2026 | O | O | O | O | O | O | O | CPI-basis, laatste definitieve maand, latere wijzigingen |
| 2027 | O | O | O | O | O | O | O | Alleen publicatieverkenning, geen extrapolatie |

## Offline bronpakket en berekening

Per bron één of meer versies met uitgever, document-id, definitieve URL, publicatie en editie, ophaaldatum, geldigheid van/tot, status, doelgroep, pagina/tabel/kolom, eenheid, letterlijke afrondingsinstructie, checksum, opvolger en onafhankelijke beoordelaar. Leg licentie en herdistributierechten vast. Sla uitsluitend toegestane openbare parameters en controlevoorbeelden lokaal op. Geen runtime-opvraag. Nieuwe versie naast de vorige, met verschillenrapport en proefberekeningen. Een correctie met terugwerkende kracht biedt afzonderlijk herberekenen aan. Oude resultaten blijven reproduceerbaar met oude engine, pakket-id, invoer en stappen. Geen publicatie bij overlap zonder expliciete voorrang, gat of strijdige bronnen.

1. Selecteer land, dienstverband, loon uit tegenwoordige arbeid, verzekeringsplicht, leeftijd/AOW-status op relevante datum, woonlandcategorie, loontijdvak, betaaldatum en kortingskeuze per werkgever. Bewaar zo mogelijk alleen benodigde leeftijdscategorie. Meerdere banen, afwijkende tabellen, grensarbeid of bijzondere vrijstelling buiten gevalideerde scope geven geen betrouwbare netto-uitkomst.
2. Specificeer bruto geldloon, loon in natura, belaste en vrijgestelde vergoeding, reisvorm, kilometers en dagen, eigen bijdrage, regeling en werknemersdeel pensioen, andere voor- en na-inhoudingen. Gebruik belastbaar loon op de strook als controle. Een onbekende pensioenregeling niet automatisch als aftrekpost behandelen. Werkgeverslasten niet als werknemersinhouding tellen.
3. Bepaal per component met de voorschriften welke grondslag en tabel gelden. Bijzondere beloning alleen met onderbouwd relevant jaarloon en toepasselijke kortingsinstelling. Niet elke incidentele betaling valt automatisch onder die tabel. Bij ontbrekende classificatie geen verzonnen percentage.
4. Gebruik geverifieerde tabel of voorschrift per geldigheidsinterval, inclusief voorgeschreven afrondingsmomenten. Geen dubbele korting of dubbele premie naast een gecombineerde tabel. Toon per stap invoer, regelverwijzing, tussenwaarde, afronding en uitkomst. Herleid de netto uitbetaling uit geldcomponenten en ingehouden bedragen. Loon in natura kan de heffing wijzigen zonder extra uitbetaling.
5. Toon ‘berekend volgens pakket’ alleen bij volledige dekking. ‘Indicatie’ vereist expliciete aannames binnen een geldig pakket. Bij ontbrekend pakket alleen geregistreerde feiten en geen berekend netto. Een verschil met de strook opent de vergelijking, zonder de ontvangst aan te passen. Loonheffing is een voorheffing. Definitieve inkomstenbelasting hangt ook af van andere inkomens, aftrek en jaaromstandigheden. Geen aangifteberekening suggereren.

## Onafhankelijke referentieproeven per jaar en editie

Een tweede beoordelaar leest officiële tabelrijen rechtstreeks af en registreert bronpagina, input en verwachte uitkomst vóór uitvoering, onafhankelijk van de importcode. Vergelijk voorschrift met witte tabel op dezelfde tabelgrondslag. Verklaar wettelijk voorgeschreven verschillen met vindplaats. Geen algemene tolerantie.

| Proef | Varianten | Bewijs |
|---|---|---|
| F1 | Elke schijf, kortingknik, premiegrens en tabelstap net eronder, exact en erboven | Grondslag, kolom, afronding en inhouding |
| F2 | Korting aan/uit, AOW-overgang, deelmaand, ander tijdvak | Juiste editie of expliciete uitsluiting |
| F3 | Jaarloon rond iedere bijzondere grens, bonus en regulier samen, nabetaling over jaargrens | Splitsing, verrekening en netto zonder dubbeling |
| F4 | Pensioen vóór/na, vrijgestelde en bovenmatige reisvergoeding, bijtelling | Belastbaar loon en geldbedrag apart |
| F5 | December/januari, correctie, ontbrekende versie, offline herstart | Oude uitkomst onveranderd, onvoldoende bewijs blokkeert |
| F6 | 2019-basispunt, CPI-herziening, ontbrekende maand en reeksbreuk | Gelijke basis geeft gelijke waarde, geen interpolatie |

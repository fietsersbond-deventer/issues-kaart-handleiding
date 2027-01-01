---
group: Beheer
order: 11
---

# Gegevens importeren

Heeft je afdeling al een kaart, bijvoorbeeld in Google My Maps? Dan kun je die onderwerpen in één keer overzetten. Daarna zijn het gewone onderwerpen, die je op de kaart kunt bewerken. Standaard kunnen alleen beheerders importeren.

Probeer het eerst op de [testkaart](https://test.kaart.fietsersbond.nl/kaart).

## Welke bestanden kun je gebruiken?

Het bestand mag maximaal 25 MB groot zijn. Je kunt kiezen uit:

- **KMZ of KML:** bijvoorbeeld een export uit Google My Maps.
- **GeoJSON:** een bestand dat eindigt op `.geojson` of `.json`. De coördinaten moeten in lengte- en breedtegraden staan (WGS84).

## Overstappen vanuit Google My Maps

1. Open je kaart in Google My Maps en kies in het menu ‘Exporteren naar KML/KMZ’.
2. Kies de hele kaart en laat ‘Exporteren als KML’ uit. Je krijgt dan een KMZ-bestand.
3. Importeer het bestand in de vier stappen hieronder.
4. Controleer het resultaat op de kaart.

> [!WARNING] Let op
> Verwijder je Google-kaart pas als je alles hebt gecontroleerd. De foto’s worden tijdens de import nog bij Google opgehaald.

## Stap 1: het bestand kiezen

Ga naar Beheer > Importeren en kies je bestand. Je ziet hoeveel objecten erin staan. Een object is een punt, lijn of vlak op je oude kaart. Objecten zonder plek op de kaart worden overgeslagen.

![Stap 1: een bestand is gekozen en de melding noemt het aantal objecten](/afbeeldingen/importeren-bestand.png)

Staat er ‘0 objecten’ bij een bestand uit Google My Maps? Dan bevat het waarschijnlijk alleen een koppeling naar je Google-kaart. Exporteer de kaart opnieuw en laat het vakje voor een netwerklink uit.

Er wordt nog niets opgeslagen. Dat gebeurt pas in stap 4.

## Stap 2: instellingen

Bij elk object horen gegevens, zoals een naam en een omschrijving. Hier kies je wat er met die gegevensvelden gebeurt. Bij een bestand uit Google My Maps is een deel al ingevuld.

![Stap 2: de velden voor de titel, categorie, tags en opgemaakte tekst](/afbeeldingen/importeren-instellingen.png)

| Instelling | Wat doet het? |
| --- | --- |
| Standaardtitel | De titel voor objecten die zelf geen titel hebben |
| Standaardbeschrijving | De tekst voor objecten die zelf geen beschrijving hebben |
| Gegevensveld voor titel | Het veld met de titel, bijvoorbeeld `name` |
| Gegevensveld voor categorie | Het veld dat de categorie bepaalt. Kies je niets, dan komt alles in één categorie |
| Gegevensveld voor tags | Het veld waarmee je in stap 3 tags toekent. Dit mag ook het veld voor de categorie zijn |
| Gegevensveld met HTML-opmaak | Het veld dat met opmaak en foto’s wordt overgenomen. Bij KML en KMZ is dat meestal `description` |
| Velden in de beschrijving | Elk veld dat je aanvinkt, komt als kopje met tekst in de beschrijving. Lege velden worden overgeslagen |

Haal bij een bestand uit Google My Maps het vinkje bij `icoon` weg. Anders komt in elke beschrijving een code te staan, zoals ‘icon-1899-FF5252’.

![Velden in de beschrijving: wegbeheerder is aangevinkt, icoon niet](/afbeeldingen/importeren-velden.png)

### Lagen en iconen uit Google My Maps

Bij KML en KMZ kun je voor de categorie en de tags ook deze velden kiezen:

- **`folder`:** de laag waarin het object staat.
- **`icoon`:** het icoon van het punt. Handig als je binnen één laag verschillende iconen hebt gebruikt.

Je kunt ze combineren: gebruik bijvoorbeeld `folder` voor de categorie en `icoon` voor de tags.

## Stap 3: categorieën en tags koppelen

Je ziet elke waarde uit het veld dat je voor de categorie hebt gekozen. Kies per waarde een bestaande categorie, of kies ‘Nieuwe categorie…’ en vul een naam en kleur in. Haal het vinkje weg bij wat je niet wilt importeren.

![Stap 3: elke laag krijgt een categorie; voor Schoolroutes komt er een nieuwe](/afbeeldingen/importeren-categorieen.png)

Kies zo veel mogelijk een categorie die jullie al gebruiken. Een nieuwe categorie krijgt een kleur die lijkt op de kleur in je bestand. Die kun je aanpassen.

Heb je een veld voor tags gekozen, dan kies of typ je daaronder per waarde maximaal negen tags. Laat het leeg als je geen tags wilt.

![Stap 3: elke soort krijgt een eigen tag](/afbeeldingen/importeren-tags.png)

## Stap 4: controleren en importeren

Je ziet hoeveel onderwerpen en nieuwe categorieën erbij komen. Eerst worden de foto’s verwerkt. Klik daarna op ‘Importeren’.

![Stap 4: het aantal onderwerpen, de verwerkte foto’s en de knop Importeren](/afbeeldingen/importeren-controleren.png)

Lukt het niet om een foto op te halen, klik dan op ‘Opnieuw proberen’. Je kunt ook zonder die foto’s importeren.

Wacht niet langer dan zes uur met importeren. Daarna moeten de foto’s opnieuw worden verwerkt: ga een stap terug en weer verder.

## Het resultaat controleren

Na het importeren zie je een verslag. Klik op ‘Bekijk op de kaart’ om alleen de nieuwe onderwerpen te zien.

![Het verslag na het importeren, met de tag van deze import](/afbeeldingen/importeren-verslag.png)

Alle onderwerpen uit één import krijgen dezelfde tag, bijvoorbeeld `import-20270115-1430`. Daarmee vind je ze later terug op de kaart en in de lijst. Ging er iets mis, dan kun je ze [in de lijst selecteren en verwijderen](./de-lijst-met-onderwerpen.md).

## Categorie en tags in één keer wijzigen

Na een import staan onderwerpen soms nog in een algemene categorie, zoals ‘Geïmporteerd’. Je hoeft ze niet één voor één te openen: in de lijst geef je een hele groep tegelijk de juiste categorie en tags.

1. Ga naar de lijst en filter op de tag van de import.
2. [Selecteer de onderwerpen](./de-lijst-met-onderwerpen.md#onderwerpen-selecteren) die bij elkaar horen, bijvoorbeeld alle oversteken. Klik op ‘Wijzigen’.

![De lijst met alleen de onderwerpen uit de import; drie oversteken zijn geselecteerd](/afbeeldingen/selectie-import.png)

3. Kies de nieuwe categorie en de tags die je wilt toevoegen. Wat je leeg laat, blijft ongewijzigd.
4. Zijn deze onderwerpen daarmee klaar? Kies dan bij ‘Tags verwijderen’ de tag van de import. Zo houd je in de gefilterde lijst alleen over wat je nog moet doen.
5. Klik op ‘Volgende’.

![Het venster: categorie ‘Gevaarlijk’, de tag ‘oversteek’ erbij en de tag van de import eraf](/afbeeldingen/selectie-wijzigen.png)

6. Controleer bij hoeveel onderwerpen er iets verandert. Klopt het, klik dan op de rode knop. Met ‘Terug’ pas je je keuze aan.

![Het overzicht: per categorie en per tag staat hoeveel onderwerpen er veranderen](/afbeeldingen/selectie-wijzigen-controleren.png)

De drie oversteken zijn nu klaar. De andere twee hebben de tag van de import nog:

![De lijst na het wijzigen: drie onderwerpen hebben de nieuwe categorie en tag, twee nog niet](/afbeeldingen/selectie-gewijzigd.png)

Verwijder je de tag van de import, dan kun je die onderwerpen niet meer als groep terugvinden. Doe dat dus pas als je de import niet meer in één keer wilt verwijderen.

Wijzigen werkt ook voor onderwerpen die niet uit een import komen.

> [!WARNING] Let op
> Wijzigen kun je niet ongedaan maken. Onderwerpen die iemand anders bewerkt, worden overgeslagen.

Een onderwerp kan maximaal tien tags hebben. Komt een onderwerp daarboven, dan kun je niet verder. Kies dan minder tags, of verwijder er ook een paar.

## Goed om te weten

- Importeer je hetzelfde bestand nog eens, dan staan de onderwerpen er dubbel in. Bestaande onderwerpen worden niet bijgewerkt.
- Een object dat uit losse delen bestaat, wordt gesplitst in meer onderwerpen met dezelfde titel en beschrijving.
- Foto’s worden verkleind tot maximaal 1000 bij 1000 pixels. Een foto mag vooraf maximaal 50 MB groot zijn.
- Hoogtes in het bestand worden niet overgenomen.

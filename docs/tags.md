---
order: 7
---

# Tags

Een tag is een kenmerk dat je aan een onderwerp meegeeft, zoals ‘30 km’ of ‘oversteek’. Met tags vind je onderwerpen terug die iets gemeen hebben, ook als ze in verschillende categorieën vallen.

![Een onderwerp in de categorie Verbeteren, met de tags ‘oversteek’ en ‘verkeerslicht’](/afbeeldingen/tags-onderwerp.png)

## Categorie of tag?

| Categorie | Tag |
| --- | --- |
| Elk onderwerp heeft er één | Een onderwerp heeft er geen, één of meer, tot maximaal tien |
| Bepaalt de kleur en het icoon op de kaart | Verandert niets aan de kaart zelf |
| Zegt hoe het ervoor staat, zoals ‘Gevaarlijk’ of ‘Gerealiseerd’ | Zegt waar het over gaat, zoals ‘verkeerslicht’ |

## Waarvoor gebruik je tags?

Je afdeling bepaalt zelf welke tags er zijn. Een paar ideeën:

- **Soort plek of probleem:** ‘oversteek’, ‘verkeerslicht’ of ‘fietsenstalling’.
- **Route of gebied:** ‘schoolroute’, of de naam van een wijk.
- **Jullie eigen werk:** ‘prioriteit’, of een overleg waarin je de onderwerpen bespreekt. Zo’n tag kun je [voor bezoekers verbergen](#interne-tags).

Houd de lijst kort, dan werkt filteren het best:

- Kies een bestaande tag als die past. Zo krijg je niet ‘school’ naast ‘schoolroute’.
- Maak geen tag voor iets wat al een categorie is.
- Spreek met je afdeling af wat een tag betekent, en zet dat in de [omschrijving](#tags-beheren).

## Tags kiezen

Open een onderwerp en klik op het potlood ![potlood](/iconen/potlood.svg). Klik op het veld ‘Tags’ en kies er een of meer. Met het kruisje haal je een tag weer weg. Klik daarna op ‘Opslaan’.

![Het veld Tags met de gekozen tag ‘oversteek’ en een lijst met andere tags](/afbeeldingen/tags-kiezen.png)

Staat je tag er niet bij? Typ dan een nieuwe en druk op Enter. Dat kan alleen als je toegang hebt tot het beheer van tags.

## Filteren op tags

Je kunt op drie manieren op een tag filteren:

- Klik op de tag in de [legenda van de kaart](./de-kaart-bekijken.md#filteren-met-de-legenda).
- Klik op de tag bij een onderwerp, op de kaart of in de lijst.
- Klik in de lijst op de filterknop ![filter](/iconen/filter.svg) en kies de tag.

Klik nog een keer op de tag om het filter weer uit te zetten.

![De kaart gefilterd op de tag ‘oversteek’; de tag is zwart in de legenda](/afbeeldingen/tags-filteren.png)

Kies je meer tags, dan zie je alleen onderwerpen die ze allemaal hebben. Tags die dan niets meer opleveren, zijn grijs. Je kunt een tag ook combineren met een categorie, bijvoorbeeld alle gevaarlijke oversteken.

## Een selectie delen

Het filter staat in het adres van de pagina. Filter de kaart of de lijst, kopieer het adres uit de adresbalk en stuur dat door, bijvoorbeeld naar de gemeente. Wie de link opent, ziet dezelfde selectie. Komt er later een onderwerp met die tag bij, dan staat dat er ook tussen.

## Tags beheren

Ga naar [Beheer](./beheer.md) > Tags. Klik op ‘Nieuwe tag’, of op het potlood om een tag aan te passen.

![Het venster voor een nieuwe tag ‘Schoolroute’, met slug, icoon en omschrijving](/afbeeldingen/tag-bewerken.png)

| Veld | Wat vul je in? |
| --- | --- |
| Label | De naam die iedereen ziet |
| `?tag=` | De korte naam in het webadres. De kaart maakt die zelf op basis van het label |
| Alleen zichtbaar na inloggen | Zet dit aan voor een [interne tag](#interne-tags) |
| Omschrijving | Een toelichting. Die verschijnt als je de tag aanwijst, en bij het i-tje ![i-tje](/iconen/toelichting.svg) in de legenda |
| Icoon | Een plaatje voor de naam. Zoek met een Engels woord, zoals ‘school’ of ‘walk’ |

**Let op:**

- Pas je de korte naam achter `?tag=` aan, dan werken eerder gedeelde links met die tag niet meer. Het label kun je wel veilig aanpassen.
- Verwijder je een tag, dan verdwijnt die ook bij alle onderwerpen.

## Interne tags

Een interne tag zie je alleen als je bent ingelogd. Bezoekers zien het onderwerp wel, maar de tag niet: niet bij het onderwerp, niet in de legenda en niet bij het zoeken. Je herkent een interne tag aan het oranje slotje.

![Een onderwerp met de tag ‘oversteek’ en de interne tag ‘Nog controleren’, met een oranje slotje](/afbeeldingen/tags-intern-onderwerp.png)

Gebruik interne tags om samen het werk bij te houden, bijvoorbeeld:

- **‘Nog controleren’:** iemand moet ter plaatse kijken of de beschrijving klopt.
- **‘Volgend overleg’:** onderwerpen die je met de afdeling of de gemeente wilt bespreken.
- **‘Foto nodig’:** er ontbreekt nog een goede foto.

Zo werk je ermee:

1. Maak de tag bij Beheer > Tags en zet ‘Alleen zichtbaar na inloggen’ aan.
2. Geef de tag aan de onderwerpen waar het om gaat.
3. Filter op de tag. Je ziet dan precies wat er nog moet gebeuren.
4. Is een onderwerp klaar? Haal de tag er dan weer af.

![Een tag met de schakelaar ‘Alleen zichtbaar na inloggen’ aan](/afbeeldingen/tag-intern.png)

**Let op:**

- Maak je de tag door hem bij een onderwerp te typen, dan kan iedereen hem zien. Zet de schakelaar daarna zelf aan.
- Iedereen met een account ziet interne tags. Wil je iets toelichten of overleggen, gebruik dan [opmerkingen](./samenwerken.md#opmerkingen).
- Deel je een link met een filter op een interne tag, dan werkt dat filter niet voor bezoekers. Zij krijgen daar een melding van.
- Bij het [afdrukken](./de-lijst-met-onderwerpen.md#afdrukken-of-opslaan-als-pdf) staan interne tags standaard niet op de lijst. Je kunt ze zelf aanzetten.

## Tags bij een import

[Importeer je gegevens](./gegevens-importeren.md), dan kun je onderwerpen meteen tags geven. Daarnaast krijgen alle onderwerpen uit één import een eigen tag. Daarmee vind je ze later als groep terug. Dat is vanzelf een [interne tag](#interne-tags). Tags van oudere imports zien bezoekers nog wel; zet daar zelf ‘Alleen zichtbaar na inloggen’ aan.

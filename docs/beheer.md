# Beheer

Klik rechtsboven op het tandwiel ![beheer](/iconen/beheer.svg) (Beheer). Je ziet alleen de onderdelen waar je toegang toe hebt.

![Het beheerscherm met links het menu en rechts de lijst met tags](/afbeeldingen/beheer-tags.png)

## Wie mag wat?

| Rol        | Mag                                                                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Gebruiker  | Onderwerpen en opmerkingen toevoegen, en onderwerpen wijzigen of verwijderen. Standaard ook categorieën, tags en teksten beheren. |
| Beheerder  | Alles van een gebruiker. Daarnaast importeren en gebruikers beheren.                                                              |
| Superadmin | Alles van een beheerder. Bepaalt ook, via ‘Toegang’, welke beheeronderdelen gebruikers mogen gebruiken.                           |

## Categorieën beheren

Ga naar Beheer > Categorieën. Je kunt een categorie toevoegen of aanpassen: naam, omschrijving, kleur en icoon. De omschrijving verschijnt als toelichting in de legenda. Verwijderen kan alleen als geen enkel onderwerp de categorie gebruikt.

Gebruik bij voorkeur de zes [standaardcategorieën](./inleiding.md#categorieen). Dan betekenen ze bij elke afdeling hetzelfde.

## Tags beheren

Ga naar Beheer > Tags. Je kunt een tag een naam, icoon en omschrijving geven. Het icoon staat voor de tag. De omschrijving verschijnt als toelichting.

**Let op:** verwijder je een tag, dan verdwijnt die ook bij alle onderwerpen.

## Teksten aanpassen

De welkomsttekst pas je aan met het potlood onder die tekst. De andere teksten vind je onder Beheer > Teksten:

| Sleutel                        | Wat is het?                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------- |
| intro.content                  | De welkomsttekst naast de kaart                                                 |
| navbar.header                  | De naam bovenin het scherm                                                      |
| navbar.websiteUrl              | Link naar de website van je afdeling                                            |
| navbar.contactUrl              | Link naar je contactpagina, of `mailto:` met een e-mailadres erachter           |
| issue.singular en issue.plural | Het woord voor één en meer onderwerpen, bijvoorbeeld ‘knelpunt’ en ‘knelpunten’ |

Laat je een link leeg, dan verschijnt de knop niet. Bezoekers zien deze knoppen alleen als ze niet zijn ingelogd.

## Gebruikers beheren

Alleen beheerders kunnen dit. Ga naar Beheer > Gebruikers.

### Iemand toevoegen

1. Klik op ‘Nieuwe gebruiker’.
2. Vul bij Gebruikersnaam het e-mailadres in, en vul de naam in.
3. Kies de rol: Gebruiker of Beheerder.
4. Klik op ‘Toevoegen’.

Je vult geen wachtwoord in. De gebruiker krijgt een e-mail met een link om dat zelf in te stellen.

![Het venster Nieuwe gebruiker met de velden Gebruikersnaam, Naam en Rol](/afbeeldingen/gebruiker-toevoegen.png)

### De e-mail komt niet aan

Klik achter de gebruiker op de link ![reset-link](/iconen/link.svg) (Nieuwe reset-link maken). De nieuwe link wordt gemaild en je ziet hem ook zelf op het scherm. Klik op ‘Kopieer link’ en stuur hem op een andere manier, bijvoorbeeld via Signal. De link is 7 dagen geldig.

**Let op:** je ziet de link maar één keer. Stuur hem alleen naar de gebruiker zelf, want wie de link heeft, kan het wachtwoord instellen.

### Iemand stopt als vrijwilliger

Verwijder dan het account met de prullenbak ![prullenbak](/iconen/prullenbak.svg).

## Gegevens importeren

Heeft je afdeling al een kaart, bijvoorbeeld in Google My Maps? Dan kun je die onderwerpen in één keer overzetten. Standaard kunnen alleen beheerders dit. Probeer het eerst op de [testkaart](https://test.kaart.fietsersbond.nl/kaart).

Geschikt zijn KML-, KMZ- en GeoJSON-bestanden van maximaal 25 MB. In Google My Maps kies je in het menu ‘Exporteren naar KML/KMZ’. Kies de hele kaart en laat ‘Exporteren als KML’ uit.

1. Ga naar Beheer > Importeren en kies je bestand.
2. Geef aan welke velden de titel, categorie, tags en beschrijving vormen.
3. Koppel de gegevens aan bestaande categorieën, of maak nieuwe aan.
4. Controleer het aantal onderwerpen en klik op ‘Importeren’.

Goed om te weten:

- Alle geïmporteerde onderwerpen krijgen dezelfde tag. Daarmee vind je ze terug, en kun je ze zo nodig in de lijst selecteren en verwijderen.
- Importeer je hetzelfde bestand nog eens, dan staan de onderwerpen er dubbel in.
- Verwijder je oude Google-kaart pas als je het resultaat hebt gecontroleerd. De foto’s worden tijdens de import nog bij Google opgehaald.

Meer uitleg staat in de [uitgebreide importhandleiding](https://github.com/fietsersbond-deventer/issues-kaart/blob/main/docs/geojson-import.md).

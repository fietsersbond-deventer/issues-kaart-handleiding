# Handleiding knelpuntenkaart

De handleiding bij de [knelpuntenkaart van de Fietsersbond](https://github.com/fietsersbond-deventer/issues-kaart), voor vrijwilligers van de afdelingen. De site is gemaakt met [VitePress](https://vitepress.dev/).

> **Deze repo is openbaar.** Zet er geen uitnodigingslinks, interne opmerkingen, namen van vrijwilligers of echte onderwerpen in, ook niet in screenshots.

## Een tekst aanpassen

Dat kan in de browser, zonder iets te installeren:

1. Open het hoofdstuk in de map [`docs`](docs) en klik op het potlood.
2. Pas de tekst aan.
3. Klik op **Commit changes…**, kies **Create a new branch** en maak een pull request.

Afspraken:

- Elk hoofdstuk is één bestand in `docs`.
- Gebruik alleen gewone Markdown, dus geen HTML of speciale VitePress-blokken. Dan kan er later een redactiescherm bovenop.
- Beschrijf de kaart zoals die op `main` staat. Die versie draait bij alle afdelingen.
- Een knop zet je als icoon in de zin: `![delen](/iconen/delen.svg)`. De iconen staan in `docs/public/iconen`.

Een nieuw hoofdstuk zet je ook in het menu, in `docs/.vitepress/config.ts`, en op de beginpagina, `docs/index.md`.

## De site lokaal bekijken

Nodig: Node.js (versie in `.nvmrc`) en pnpm 10.

```bash
pnpm install
pnpm dev       # http://localhost:5173, ververst bij elke wijziging
pnpm build     # bouwt de site in docs/.vitepress/dist
```

## Screenshots maken

Maak screenshots niet met de hand. Dit commando maakt ze allemaal opnieuw:

```bash
pnpm exec playwright install chromium   # eenmalig
pnpm screenshots
```

Heb je Google Chrome al, dan kan het zonder die eerste stap: `BROWSER_CHANNEL=chrome pnpm screenshots`.

Het commando haalt de laatste versie van de kaart op in `.kaart`, bouwt die en start hem met een tijdelijke database vol verzonnen gegevens. Er is internet nodig, ook voor de achtergrondkaart. Poort 3200 moet vrij zijn.

- `screenshots/*.shots.ts`: welke screenshots er zijn, één bestand per hoofdstuk.
- `screenshots/seed.ts`: de verzonnen gebruikers, onderwerpen, categorieën en tags.
- `screenshots/fotos`: eigen foto's van vrijwilligers, zonder herkenbare mensen of kentekens. Gebruik geen beelden uit Google Street View.

Wil je screenshots van een versie die nog niet op `main` staat, wijs dan je eigen kopie van de kaart aan: `KAART_DIR=../fietsersbond-kaart pnpm screenshots`. Stop daar eerst de devserver, want de build gebruikt dezelfde bestanden.

## Online zetten

De site bestaat alleen uit losse bestanden; op de server draait er niets voor. Bouwen en kopiëren gaat in één keer:

```bash
DEPLOYMENT_TARGET=gebruiker@server:/var/www/handleiding/ pnpm deploy:site
```

Bestanden in die map die niet bij de site horen, worden verwijderd.

De eerste keer moet nginx de site leren kennen. Zet [`nginx.conf`](nginx.conf) op de server als `/etc/nginx/sites-available/handleiding.conf` en voer daar uit:

```bash
sudo ln -s ../sites-available/handleiding.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d handleiding.kaart.fietsersbond.nl
```

## Herkomst

Het lettertype [Inter](https://rsms.me/inter/) valt onder de SIL Open Font License. De iconen komen uit [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0).

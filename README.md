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

Het menu en de lijst op de beginpagina worden uit de hoofdstukken zelf opgebouwd:

- De titel is de eerste kop, `# Titel`. Zonder titel mislukt de build.
- De volgorde staat bovenin als `order: 3`. Zonder `order` komt een hoofdstuk achteraan.
- De bestandsnaam is het webadres. Verander die niet zomaar: links van buiten werken dan niet meer.

## Redactiescherm

Op `/admin` staat [Sveltia CMS](https://sveltiacms.app/docs), een editor voor de hoofdstukken. Hij is nog in proef en werkt alleen lokaal:

1. Start `pnpm dev` en open http://localhost:5173/admin/index.html in Chrome of Edge.
2. Klik op **Werken met een lokale repository** en kies de map van deze repo.
3. Pas een hoofdstuk aan en klik op **Opslaan**. De wijziging staat dan in je bestanden; `git diff` laat zien wat er veranderde.

Je kunt ook hoofdstukken toevoegen, verwijderen en met **Volgorde wijzigen** verplaatsen. Verwijder je een hoofdstuk waar andere hoofdstukken naar linken, haal die links dan ook weg; anders mislukt de build. Staat een nieuw hoofdstuk lokaal nog niet in het menu, start `pnpm dev` dan opnieuw.

Selecteer eerst de tekst als je een link toevoegt. Zonder selectie maakt de editor de hele alinea tot link.

- `docs/public/admin/config.yml`: welke velden en knoppen de editor heeft.
- `cms/`: bundelt de editor bij het bouwen, met een eigen knop voor iconen. De editor komt bewust niet van een externe server.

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

Dat gaat vanzelf. Bij elke pull request controleert GitHub de opmaak van de code, draait de tests en bouwt de site; een kapotte link of ontbrekende afbeelding maakt de controle rood. Na een merge naar `main` staat de nieuwe versie een paar minuten later online. De stappen staan in [`ci.yml`](.github/workflows/ci.yml).

Is de controle rood door de opmaak? `pnpm format` herstelt dat.

Zelf online zetten kan ook, als je toegang hebt tot de server:

```bash
DEPLOYMENT_TARGET=gebruiker@server:/var/www/handleiding/ pnpm deploy:site
```

De site bestaat alleen uit losse bestanden; op de server draait er niets voor. Bestanden in die map die niet bij de site horen, worden verwijderd.

### Eenmalig instellen

Maak als eigenaar van de repo op GitHub bij **Settings > Environments** de omgeving `production`. Kies bij **Deployment branches and tags** voor **Selected branches and tags** en voeg `main` toe.

Maak daarna een sleutel die op de server alleen in de map van de handleiding mag schrijven. Vervang `gebruiker@server`:

```bash
repo=fietsersbond-deventer/issues-kaart-handleiding
gh auth login   # als eigenaar van de repo

ssh-keygen -t ed25519 -f deploy_handleiding -N "" -C "ci-deploy@handleiding"
printf '\n%s %s\n' 'restrict,command="/usr/bin/rrsync -wo /var/www/handleiding"' "$(cat deploy_handleiding.pub)" |
  ssh gebruiker@server 'cat >> ~/.ssh/authorized_keys'

# Vergelijk de vingerafdrukken met die op de server:
# ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
ssh-keyscan -t ed25519 server | grep -v '^#' > known_hosts.deploy
ssh-keygen -lf known_hosts.deploy

gh secret set DEPLOY_SSH_KEY --env production -R $repo < deploy_handleiding
gh secret set DEPLOY_KNOWN_HOSTS --env production -R $repo < known_hosts.deploy
# Alleen een / als pad: de sleutel begint al in /var/www/handleiding.
gh secret set DEPLOYMENT_TARGET --env production -R $repo --body "gebruiker@server:/"

rm deploy_handleiding deploy_handleiding.pub known_hosts.deploy
```

De eerste keer moet nginx de site leren kennen. Zet [`nginx.conf`](nginx.conf) op de server als `/etc/nginx/sites-available/handleiding.conf` en voer daar uit:

```bash
sudo ln -s ../sites-available/handleiding.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d handleiding.kaart.fietsersbond.nl
```

## Herkomst

Het lettertype [Inter](https://rsms.me/inter/) valt onder de SIL Open Font License. De iconen komen uit [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0).

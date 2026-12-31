# Inloggen in het redactiescherm

Hoe de knop **Inloggen met GitHub** werkt, en hoe je dat instelt. Alleen nodig voor de beheerder; redacteuren lezen [REDACTIE.md](REDACTIE.md).

## Waarom er een script op de server draait

Het redactiescherm slaat teksten op in GitHub, namens de redacteur. Daarvoor heeft het een toegangstoken nodig. Na het inloggen geeft GitHub eerst een tijdelijke code. Die is alleen met een geheime sleutel, de client secret, om te wisselen voor een token.

Onze site bestaat uit losse bestanden. Een sleutel daarin kan iedereen lezen. Daarom doet een klein script op onze server de omwisseling:

- [`login/sveltia-cms-auth.mjs`](login/sveltia-cms-auth.mjs) regelt het inloggen. Het is een ongewijzigde kopie van de [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth), versie `9b51c2d6`.
- [`login/server.mjs`](login/server.mjs) laat die code op onze server draaien. De makers bedoelden hem voor Cloudflare, maar dan is er een extra account en een extra partij nodig.

## Wat er gebeurt bij het inloggen

1. Het redactiescherm opent een venster met `/auth` op onze site (`base_url` in `docs/public/admin/config.yml`). Nginx stuurt `/auth` en `/callback` door naar het script.
2. Het script controleert het domein en stuurt door naar GitHub.
3. De redacteur logt in en geeft de eerste keer toestemming.
4. GitHub stuurt de tijdelijke code naar `/callback`.
5. Het script wisselt de code om en geeft het token door aan het redactiescherm. Het bewaart het token zelf niet.
6. Daarna praat het redactiescherm rechtstreeks met GitHub.

Verloopt het token, dan vraagt het redactiescherm via het script een nieuw aan.

## Waarom dit veilig is

- **Alleen de handleiding:** we gebruiken een GitHub App die alleen op deze repo is geïnstalleerd. Het token werkt dus niet voor andere repo's van de redacteur.
- **Alleen collaborators:** iedereen kan inloggen, maar opslaan in deze repo kan alleen wie er schrijfrechten heeft.
- **Alleen onze site:** het script geeft een token alleen aan het domein in `ALLOWED_DOMAINS`, en start niet als dat ontbreekt.

## Instellen

### 1. De GitHub App

Log in als eigenaar van de repo en open [GitHub Apps](https://github.com/settings/apps). De app heet "Handleiding knelpuntenkaart".

1. Vul als callback in: `https://handleiding.kaart.fietsersbond.nl/callback`. Haal andere adressen weg.
2. Zet **Contents** en **Pull requests** op **Read and write**. Een webhook is niet nodig.
3. Noteer de **Client ID**, niet de App ID, en maak een **client secret**. GitHub toont die maar één keer.
4. Installeer de app via **Install App**, alleen op `issues-kaart-handleiding`.
5. Kies bij **Advanced** voor **Make public**. Anders kan alleen de eigenaar inloggen.

### 2. Het script

Kopieer het script vanuit deze repo. Vervang `gebruiker@server`:

```bash
ssh gebruiker@server 'mkdir -p /var/www/handleiding-login'
scp login/*.mjs login/.env.example gebruiker@server:/var/www/handleiding-login/
```

Maak op de server het bestand `.env` en vul de Client ID en de client secret in. Zet dat bestand nooit in de repo.

```bash
cd /var/www/handleiding-login
install -m 600 .env.example .env
nano .env
```

Start het script met PM2, dat ook de kaarten draait:

```bash
pm2 start server.mjs --name handleiding-login --node-args="--env-file=.env"
pm2 save
```

Het luistert op poort 3100, alleen op de server zelf. Is die poort bezet, zet dan een andere `PORT` in `.env` en pas [`nginx.conf`](nginx.conf) aan.

### 3. Nginx

Neem het blok `location ~ ^/(auth|callback)$` uit [`nginx.conf`](nginx.conf) over in `/etc/nginx/sites-available/handleiding.conf`, in het `server`-blok met `listen 443`. Vervang niet het hele bestand: certbot heeft er HTTPS in gezet.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

### 4. Controleren

Dit moet een adres op `github.com` tonen:

```bash
curl -s -o /dev/null -w '%{redirect_url}\n' \
  'https://handleiding.kaart.fietsersbond.nl/auth?provider=github&site_id=handleiding.kaart.fietsersbond.nl'
```

Log daarna in via het [redactiescherm](https://handleiding.kaart.fietsersbond.nl/admin/).

## Bijwerken

Het script gaat niet mee met het online zetten van de site. Is er iets veranderd in `login/`, kopieer de bestanden dan opnieuw en voer op de server `pm2 restart handleiding-login` uit.

Een nieuwe versie van de Sveltia-code neem je met de hand over: vervang de code in `login/sveltia-cms-auth.mjs`, laat de licentie bovenaan staan en pas daar en in dit document het versienummer aan. Draai daarna `pnpm test`.

## Als het niet werkt

| Wat je ziet                             | Oorzaak                                                                                               |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Blijft hangen op "Bezig met inloggen…"  | De callback in de GitHub App klopt niet. Het redactiescherm negeert een antwoord van een ander adres. |
| `incorrect_client_credentials`          | De client secret in `.env` klopt niet. Maak een nieuwe.                                               |
| 404 op github.com                       | De app staat niet op **public**, of de Client ID klopt niet.                                          |
| 404 op onze site                        | Nginx stuurt `/auth` en `/callback` niet door.                                                        |
| 502 op onze site                        | Het script draait niet. Kijk met `pm2 logs handleiding-login`.                                        |
| Ingelogd, maar geen toegang tot de repo | De app is niet op de repo geïnstalleerd, of de redacteur is geen collaborator.                        |

Ligt het script eruit, dan kun je nog inloggen met een toegangstoken.

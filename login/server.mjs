// Regelt het inloggen met GitHub in het redactiescherm, zie REDACTIE-INLOGGEN.md.
import { createServer } from "node:http";
import { text } from "node:stream/consumers";
import authenticator from "./sveltia-cms-auth.mjs";

const { PORT = "3100" } = process.env;

// Zonder ALLOWED_DOMAINS zou elke site een token kunnen krijgen.
for (const name of [
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "ALLOWED_DOMAINS",
]) {
  if (!process.env[name]) throw new Error(`${name} ontbreekt`);
}

const server = createServer(async (req, res) => {
  try {
    const request = new Request(new URL(req.url, "http://localhost"), {
      method: req.method,
      headers: req.headers,
      body: req.method === "POST" ? await text(req) : undefined,
    });
    const response = await authenticator.fetch(request, process.env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  } catch (error) {
    console.error(error);
    res.writeHead(400).end();
  }
});

// Alleen bereikbaar via nginx.
server.listen(Number(PORT), "127.0.0.1", () => {
  console.log(`Luistert op poort ${server.address().port}`);
});

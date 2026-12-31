import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { after, before, test } from "node:test";

const SITE = "handleiding.kaart.fietsersbond.nl";
const env = {
  PORT: "0", // een vrije poort
  GITHUB_CLIENT_ID: "test-id",
  GITHUB_CLIENT_SECRET: "test-secret",
  ALLOWED_DOMAINS: SITE,
};

const startServer = (env: Record<string, string>) =>
  spawn(process.execPath, ["login/server.mjs"], { env });

let server: ChildProcess;
let url: string;
before(async () => {
  server = startServer(env);
  const [output] = await once(server.stdout!, "data");
  url = `http://127.0.0.1:${String(output).match(/\d+/)![0]}`;
});
after(() => server.kill());

test("stuurt de redacteur door naar GitHub", async () => {
  const response = await fetch(`${url}/auth?provider=github&site_id=${SITE}`, {
    redirect: "manual",
  });

  assert.equal(response.status, 302);
  const location = new URL(response.headers.get("location")!);
  assert.equal(
    location.origin + location.pathname,
    "https://github.com/login/oauth/authorize",
  );
  assert.equal(location.searchParams.get("client_id"), "test-id");
  // Hiermee controleert de callback dat het antwoord bij deze browser hoort.
  const state = location.searchParams.get("state");
  assert.match(
    response.headers.get("set-cookie")!,
    new RegExp(`csrf-token=github_${state};`),
  );
});

test("weigert een andere site", async () => {
  const response = await fetch(
    `${url}/auth?provider=github&site_id=example.com`,
  );

  assert.match(await response.text(), /UNSUPPORTED_DOMAIN/);
});

test("weigert een callback zonder cookie", async () => {
  const response = await fetch(`${url}/callback?code=test&state=test`);

  assert.match(await response.text(), /CSRF_DETECTED/);
});

test("leest de gegevens waarmee het redactiescherm een token vernieuwt", async () => {
  // Zonder refresh_token stopt de controle voordat er iets naar GitHub gaat.
  const response = await fetch(`${url}/auth`, {
    method: "POST",
    headers: { Origin: `https://${SITE}` },
    body: JSON.stringify({ grant_type: "refresh_token" }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "invalid_request" });
});

test("start niet zonder toegestaan domein", async () => {
  const incomplete = startServer({ ...env, ALLOWED_DOMAINS: "" });
  let errors = "";
  incomplete.stderr!.on("data", (data) => (errors += data));
  const [exitCode] = await once(incomplete, "close");

  assert.equal(exitCode, 1);
  assert.match(errors, /ALLOWED_DOMAINS ontbreekt/);
});

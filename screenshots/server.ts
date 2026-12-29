/**
 * Start de kaart (de laatste versie van main) met een lege, tijdelijke database
 * en de voorbeeldgegevens uit seed.ts. Playwright start en stopt dit script.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { password, seed } from "./seed.ts";

const REPOSITORY = "https://github.com/fietsersbond-deventer/issues-kaart.git";
const app = resolve(process.env.KAART_DIR ?? ".kaart");

const directory = mkdtempSync(join(tmpdir(), "kaart-screenshots-"));
process.once("exit", () => rmSync(directory, { recursive: true, force: true }));

const databasePath = join(directory, "kaart.sqlite3");
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  NODE_ENV: "production",
  NUXT_DB_PATH: databasePath,
  NUXT_APP_SECRET: "alleen-voor-screenshots-nooit-in-productie",
  NUXT_PUBLIC_APP_URL: "http://localhost:3200",
  NUXT_SUPERADMIN_EMAIL: "beheer@example.test",
  NUXT_PUBLIC_MAP_CENTER_LAT: "52.2511467",
  NUXT_PUBLIC_MAP_CENTER_LON: "6.1574997",
  NUXT_PUBLIC_MAP_INITIAL_ZOOM: "13",
  NUXT_PUBLIC_ORGANIZATION_NAME: "Fietsersbond Voorbeeld",
  HOST: "localhost",
  PORT: "3200",
};

function run(command: string, args: string[], cwd = app) {
  execFileSync(command, args, { cwd, env, stdio: "inherit" });
}

// Een eigen map (KAART_DIR) blijft op de branch staan die daar is uitgecheckt.
if (!process.env.KAART_DIR) {
  if (!existsSync(app)) {
    run("git", ["clone", "--depth", "1", REPOSITORY, app], ".");
  }
  run("git", ["fetch", "--depth", "1", "origin", "main"]);
  run("git", ["checkout", "--detach", "--force", "FETCH_HEAD"]);
  // NODE_ENV=production zou de devDependencies overslaan, die de build nodig heeft.
  run("pnpm", ["install", "--frozen-lockfile", "--prod=false"]);
}

run("pnpm", ["run", "migrate"]);
const database = new DatabaseSync(databasePath);
const mdi = JSON.parse(
  readFileSync(join(app, "node_modules/@iconify-json/mdi/icons.json"), "utf8"),
);
const bcrypt = createRequire(join(app, "package.json"))("bcryptjs");
seed(database, mdi.icons, bcrypt.hashSync(password, 4));
database.close();
run("pnpm", ["exec", "nuxt", "build", "--dotenv", "/dev/null"]);

const server = spawn(process.execPath, [".output/server/index.mjs"], {
  cwd: app,
  env,
  stdio: "inherit",
});
server.once("exit", (code) => process.exit(code ?? 0));
process.once("SIGTERM", () => server.kill());
process.once("SIGINT", () => server.kill());

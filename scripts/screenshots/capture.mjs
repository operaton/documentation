#!/usr/bin/env node
// Capture the declared shots and write each over the picture it replaces.
//
//   node capture.mjs                       every shot
//   node capture.mjs --only cockpit/bpmn/  shots whose asset path contains this
//
// Runs inside the pinned Playwright image; see README.md.

import { readdir } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { validateShots } from "./lib/shots.mjs";
import { withBrowser, login, captureShot } from "./lib/browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");

function parseArgs(argv) {
  const args = { only: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--only") args.only = argv[++i];
    else throw new Error(`unknown argument: ${argv[i]}`);
  }
  return args;
}

/** Which web application a shot's URL belongs to, for the sign-in. */
export function appOf(shot) {
  const match = /^\/operaton\/app\/([a-z]+)\//.exec(shot.url);
  return match ? match[1] : "neo";
}

async function loadShots() {
  const dir = join(here, "shots");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".mjs")).sort();
  const shots = [];
  for (const file of files) {
    const mod = await import(join(dir, file));
    shots.push(...mod.default);
  }
  return shots;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let shots = await loadShots();
  if (args.only) shots = shots.filter((s) => s.asset.includes(args.only));
  if (shots.length === 0) throw new Error(args.only ? `no shot matches --only ${args.only}` : "no shots declared");

  validateShots(shots, repoRoot);

  // Group by application so each sign-in happens once.
  const byApp = new Map();
  for (const shot of shots) {
    const app = appOf(shot);
    if (!byApp.has(app)) byApp.set(app, []);
    byApp.get(app).push(shot);
  }

  await withBrowser(async (page) => {
    for (const [app, appShots] of byApp) {
      await login(page, app);
      for (const shot of appShots) {
        const out = await captureShot(page, shot, repoRoot);
        console.log(`wrote      ${relative(repoRoot, out)}`);
      }
    }
  });
}

await main();

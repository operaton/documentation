import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withBrowser, login, captureShot, frozenInstant } from "../../lib/browser.mjs";
import { differingPixels } from "./helpers.mjs";
import { BASE_URL, get } from "../../lib/env.mjs";

// Compare digests, not buffers: node:assert diffs two 100 kB buffers element
// by element, which exhausts the heap before it can report the failure.
const digest = (buffer) => createHash("sha256").update(buffer).digest("hex");

const shot = {
  asset: "documentation/webapps/cockpit/bpmn/cockpit-search.png",
  url: "/operaton/app/cockpit/default/#/processes",
  waitFor: "table.cam-table",
  width: 1200,
  height: 700,
};

test("two captures of the same shot are byte-identical", async () => {
  const roots = [await mkdtemp(join(tmpdir(), "shot-a-")), await mkdtemp(join(tmpdir(), "shot-b-"))];
  const bytes = [];
  for (const root of roots) {
    await withBrowser(async (page) => {
      await login(page, "cockpit");
      await captureShot(page, shot, root);
    });
    bytes.push(digest(await readFile(join(root, "docs/assets", shot.asset))));
  }
  assert.equal(bytes[0], bytes[1]);
});

test("a captured page's clock is frozen, so relative times do not move between runs", async () => {
  const seen = await withBrowser(async (page) => {
    await login(page, "cockpit");
    return page.evaluate(() => ({ now: Date.now(), ctor: new Date().getTime() }));
  });
  const expected = await frozenInstant();
  assert.equal(seen.now, expected);
  assert.equal(seen.ctor, expected);
});

test("a captured page renders in the pinned timezone", async () => {
  const zone = await withBrowser(async (page) => {
    await login(page, "cockpit");
    return page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
  assert.equal(zone, "Europe/Berlin");
});

// Eight BPMN diagrams render asynchronously on this screen. Capturing before
// they settle produced a wholly different picture on every run; shooting until
// two consecutive frames agree fixed that. What remains is the diagram
// renderer itself, which lays out a few glyphs a fraction of a pixel apart
// from one render to the next — 13 pixels of 960,000 when measured. This test
// pins that the screen is settled, not that the renderer is exact.
const DIAGRAM_NOISE_BUDGET = 40; // measured 13, of 1200x800 = 960,000 pixels

test("captures of a diagram-heavy screen differ by no more than renderer noise", async () => {
  const previews = {
    asset: "documentation/webapps/cockpit/bpmn/cockpit-deployed-processes.png",
    url: "/operaton/app/cockpit/default/#/processes",
    waitFor: "table.cam-table",
    width: 1200,
    height: 800,
    steps: [{ click: 'a:has-text("Previews")', waitFor: ".djs-container" }],
  };
  const roots = [await mkdtemp(join(tmpdir(), "prev-a-")), await mkdtemp(join(tmpdir(), "prev-b-"))];
  const differing = await withBrowser(async (page) => {
    await login(page, "cockpit");
    const shots = [];
    for (const root of roots) {
      await captureShot(page, previews, root);
      shots.push(await readFile(join(root, "docs/assets", previews.asset)));
    }
    return differingPixels(page, shots[0], shots[1]);
  });
  assert.ok(
    differing <= DIAGRAM_NOISE_BUDGET,
    `${differing} pixels differ between two captures; more than renderer noise, so the screen was not settled`,
  );
});

// The page's clock is frozen; the engine's is not. If the frozen instant is
// earlier than the data, every duration and "x ago" the web applications
// render against it comes out negative.
test("the frozen clock is later than the newest seeded process instance", async () => {
  const [newest] = await get("/engine-rest/history/process-instance?sortBy=startTime&sortOrder=desc&maxResults=1");
  const started = Date.parse(newest.startTime);
  const pageNow = await withBrowser((page) =>
    page.goto(BASE_URL).then(() => page.evaluate(() => Date.now())),
  );
  assert.ok(
    pageNow > started,
    `the page believes it is ${new Date(pageNow).toISOString()}, before the newest instance started at ${newest.startTime}`,
  );
});

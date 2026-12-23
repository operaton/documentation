import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withBrowser, login, captureShot, FROZEN_MS } from "../../lib/browser.mjs";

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
    bytes.push(await readFile(join(root, "docs/assets", shot.asset)));
  }
  assert.deepEqual(bytes[0], bytes[1]);
});

test("a captured page's clock is frozen, so relative times do not move between runs", async () => {
  const seen = await withBrowser(async (page) => {
    await login(page, "cockpit");
    return page.evaluate(() => ({ now: Date.now(), ctor: new Date().getTime() }));
  });
  assert.equal(seen.now, FROZEN_MS);
  assert.equal(seen.ctor, FROZEN_MS);
});

test("a captured page renders in the pinned timezone", async () => {
  const zone = await withBrowser(async (page) => {
    await login(page, "cockpit");
    return page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
  assert.equal(zone, "Europe/Berlin");
});

// Eight BPMN diagrams render asynchronously on this screen; capturing before
// they settle produced a different picture on every run.
test("two captures of a diagram-heavy screen are byte-identical", async () => {
  const previews = {
    asset: "documentation/webapps/cockpit/bpmn/cockpit-deployed-processes.png",
    url: "/operaton/app/cockpit/default/#/processes",
    waitFor: "table.cam-table",
    width: 1200,
    height: 800,
    steps: [{ click: 'a:has-text("Previews")', waitFor: ".djs-container" }],
  };
  const roots = [await mkdtemp(join(tmpdir(), "prev-a-")), await mkdtemp(join(tmpdir(), "prev-b-"))];
  const bytes = [];
  for (const root of roots) {
    await withBrowser(async (page) => {
      await login(page, "cockpit");
      await captureShot(page, previews, root);
    });
    bytes.push(await readFile(join(root, "docs/assets", previews.asset)));
  }
  assert.deepEqual(bytes[0], bytes[1]);
});

import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { withBrowser, login, preflight } from "../../lib/browser.mjs";

const run = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const screenshots = join(here, "..", "..");
const repoRoot = join(screenshots, "..", "..");

const absent = {
  asset: "documentation/webapps/cockpit/reporting/duration-report.png",
  url: "/operaton/app/cockpit/default/#/processes",
  waitFor: "#never-there",
  width: 1200,
  height: 700,
};

test("a shot whose waitFor selector never appears throws, naming the asset and the selector", async () => {
  await withBrowser(async (page) => {
    await login(page, "cockpit");
    await assert.rejects(() => preflight(page, absent), /duration-report\.png[\s\S]*#never-there/);
  });
});

test("a capture run aborts on the first unreachable shot and writes no file", async () => {
  const asset = join(repoRoot, "docs/assets/documentation/webapps/cockpit/bpmn/cockpit-in-operator.png");
  const before = await readFile(asset);

  await assert.rejects(
    () =>
      run("node", ["capture.mjs"], {
        cwd: screenshots,
        env: { ...process.env, SHOTS_DIR: join(screenshots, "test/fixtures/shots-unreachable") },
      }),
    (error) => {
      assert.match(error.stderr, /cockpit-in-operator\.png/);
      return true;
    },
  );

  assert.deepEqual(await readFile(asset), before, "the asset must be untouched when its screen is not reachable");
});

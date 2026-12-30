import test from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { validateShots, resolveOutputPath } from "../lib/shots.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const shot = (over) => ({
  asset: "documentation/webapps/cockpit/bpmn/cockpit-search.png",
  url: "/operaton/app/cockpit/default/#/processes",
  waitFor: ".processes",
  width: 1200,
  height: 700,
  ...over,
});

test("rejects an asset path escaping docs/assets", () => {
  assert.throws(() => validateShots([shot({ asset: "../../../etc/passwd.png" })], root), /outside docs\/assets/);
});

test("rejects a duplicate asset path", () => {
  const a = shot({ asset: "documentation/webapps/cockpit/bpmn/cockpit-search.png" });
  assert.throws(() => validateShots([a, { ...a }], root), /duplicate/);
});

test("rejects an asset that does not already exist", () => {
  assert.throws(() => validateShots([shot({ asset: "documentation/webapps/cockpit/nope.png" })], root), /no existing image/);
});

test("rejects dimensions that differ from the existing image", () => {
  // cockpit-in-operator.png is 1200x207
  assert.throws(
    () =>
      validateShots(
        [shot({ asset: "documentation/webapps/cockpit/bpmn/cockpit-in-operator.png", width: 1200, height: 700 })],
        root,
      ),
    /1200x207/,
  );
});

test("accepts a shot that matches the existing image", () => {
  assert.doesNotThrow(() =>
    validateShots(
      [shot({ asset: "documentation/webapps/cockpit/bpmn/cockpit-in-operator.png", width: 1200, height: 207 })],
      root,
    ),
  );
});

test("resolveOutputPath returns the path under docs/assets", () => {
  assert.equal(
    resolveOutputPath(shot({ asset: "documentation/webapps/cockpit/bpmn/cockpit-search.png" }), root),
    join(root, "docs/assets/documentation/webapps/cockpit/bpmn/cockpit-search.png"),
  );
});

// A Neo preview has no picture to replace, so `new: true` exempts a shot from
// the "must already exist" and "dimensions must match" rules — and then the
// declared dimensions are the only ones there are.
test("accepts a new: true shot for an asset that does not exist yet", () => {
  assert.doesNotThrow(() =>
    validateShots([shot({ asset: "documentation/webapps/neo/processes.png", new: true })], root),
  );
});

test("rejects a new: true shot without dimensions", () => {
  assert.throws(
    () => validateShots([{ ...shot({ asset: "documentation/webapps/neo/processes.png", new: true }), height: undefined }], root),
    /missing height/,
  );
});

import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs } from "../lib/cli.mjs";

test("parses --only and --preflight-only", () => {
  assert.deepEqual(parseArgs(["--only", "cockpit/bpmn/"]), { only: "cockpit/bpmn/", preflightOnly: false });
  assert.deepEqual(parseArgs(["--preflight-only"]), { only: null, preflightOnly: true });
});

// `--only` with its value forgotten used to fall through to "capture
// everything", rewriting every asset in the docs when the user meant to
// narrow to one page.
test("rejects --only without a value", () => {
  assert.throws(() => parseArgs(["--only"]), /--only needs a value/);
  assert.throws(() => parseArgs(["--only", "--preflight-only"]), /--only needs a value/);
});

test("rejects an unknown argument", () => {
  assert.throws(() => parseArgs(["--wat"]), /unknown argument: --wat/);
});

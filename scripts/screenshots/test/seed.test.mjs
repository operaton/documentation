import test from "node:test";
import assert from "node:assert/strict";
import { get } from "../lib/env.mjs";

test("engine reports the seeded counts", async () => {
  const defs = await get("/engine-rest/process-definition/count");
  const incidents = await get("/engine-rest/incident/count");
  assert.ok(defs.count >= 8, `expected >= 8 process definitions, got ${defs.count}`);
  assert.ok(incidents.count >= 1, `expected >= 1 incident, got ${incidents.count}`);
});

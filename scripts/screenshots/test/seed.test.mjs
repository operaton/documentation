import test from "node:test";
import assert from "node:assert/strict";
import { get } from "../lib/env.mjs";

test("engine reports the seeded counts", async () => {
  const defs = await get("/engine-rest/process-definition/count");
  const incidents = await get("/engine-rest/incident/count");
  assert.ok(defs.count >= 8, `expected >= 8 process definitions, got ${defs.count}`);
  assert.ok(incidents.count >= 1, `expected >= 1 incident, got ${incidents.count}`);
});

test("the Invoices filter exists and declares card variables", async () => {
  const [filter] = await get("/engine-rest/filter?name=Invoices");
  assert.ok(filter, "expected the seeded Invoices filter");
  assert.deepEqual(
    filter.properties.variables.map((v) => v.name),
    ["creditor", "amount"],
  );
});

test("the Admin identities and the accounting task rule exist", async () => {
  const members = await get("/engine-rest/user?memberOfGroup=support");
  assert.deepEqual(members.map((u) => u.id).sort(), ["lemmy", "ozzy"]);
  const tenants = await get("/engine-rest/tenant");
  assert.deepEqual(tenants.map((t) => t.id).sort(), ["tenantOne", "tenantTwo"]);
  const rules = await get("/engine-rest/authorization?groupIdIn=accounting&resourceType=7");
  assert.equal(rules.length, 1, "expected exactly one task authorization for accounting");
  assert.deepEqual(rules[0].permissions.sort(), ["READ", "UPDATE"]);
});

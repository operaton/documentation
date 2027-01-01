#!/usr/bin/env node
// Seed the capture engine with the fixture dataset.
//
// Deterministic by construction: a fixed deployment order, fixed business keys,
// a fixed instance count per definition, and no value derived from the clock or
// from a random source. Re-running is a no-op — deployments are duplicate
// filtered and an instance whose business key already exists is not started
// again — so `npm run seed` can be repeated without drifting the dataset.

import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE_URL, get } from "../lib/env.mjs";

const here = dirname(fileURLToPath(import.meta.url));

// Deployment order fixes the version numbers of `orderFulfillment`.
const DEPLOYMENTS = [
  ["Loan Approval", ["processes/loan-approval.bpmn", "forms/loan-reviewer.form", "forms/loan-final-decision.form"]],
  ["Order Fulfillment", ["processes/order-fulfillment.bpmn", "forms/order-manual-review.form"]],
  ["Order Fulfillment v2", ["processes/order-fulfillment-v2.bpmn"]],
  ["Order Fulfillment v3", ["processes/order-fulfillment-v3.bpmn"]],
  ["Insurance Claim", ["processes/insurance-claim.bpmn", "forms/claim-start.form", "forms/insurance-submit.form"]],
  ["Document Review", ["processes/document-review.bpmn", "forms/approve.form"]],
  ["Risk Assessment", ["processes/risk-assessment.bpmn"]],
  ["KYC Agent", ["processes/kyc-agent.bpmn"]],
  ["Decision Tables", ["rules/claim-routing.dmn", "rules/tool-policy.dmn"]],
];

// Business keys are spelled out rather than generated, so the same strings
// appear in every capture.
const INSTANCES = [
  ["orderFulfillment", ["ORD-1001", "ORD-1002", "ORD-1003", "ORD-1004", "ORD-1005"], { amount: 249, customer: "Acme Ltd" }],
  ["loanApproval", ["LOAN-2001", "LOAN-2002", "LOAN-2003"], { amount: 50000, credit: "good" }],
  ["insuranceClaim", ["CLM-3001", "CLM-3002", "CLM-3003"], { claimAmount: 1200, region: "north" }],
  ["documentReview", ["DOC-4001", "DOC-4002"], { title: "Service agreement" }],
  ["riskAssessment", ["RISK-5001", "RISK-5002"], { score: 82 }],
];

// The instance whose external task is driven into an incident. Fixed, so the
// incident always sits on the same process instance.
const INCIDENT_BUSINESS_KEY = "ORD-1005";

// A second Tasklist filter beside the engine's own "All tasks", so the filter
// column shows more than one entry and the task cards show variables — the
// card plugin point renders only when a filter declares some. It selects the
// invoice tasks the distribution's demo application starts on boot.
const FILTER = {
  resourceType: "Task",
  name: "Invoices",
  owner: null,
  query: { processDefinitionKey: "invoice" },
  properties: {
    description: "Tasks of the invoice process",
    priority: 10,
    color: "#555555",
    variables: [
      { name: "creditor", label: "Creditor" },
      { name: "amount", label: "Amount" },
    ],
  },
};

// The identities the Admin pages walk through: two users in a *support*
// group, and two tenants. No *accounting* group is created even though the
// Admin prose grants it permissions — an authorization may name a group that
// does not exist, and creating one would change how Tasklist renders the
// invoice tasks' candidate groups, and with it the Tasklist pictures.
const USERS = [
  { id: "lemmy", firstName: "Lemmy", lastName: "Lee", email: "lemmy@example.org" },
  { id: "ozzy", firstName: "Ozzy", lastName: "Owens", email: "ozzy@example.org" },
];
const GROUP = { id: "support", name: "Support", type: "WORKFLOW", members: ["lemmy", "ozzy"] };
const TENANTS = [
  { id: "tenantOne", name: "Tenant One" },
  { id: "tenantTwo", name: "Tenant Two" },
];

// The one authorization the Admin prose shows already saved: Cockpit creates
// it when a task is assigned to the *accounting* group, READ and UPDATE on
// that task. Resource type 7 is Task. The task is the oldest Approve Invoice,
// so it is the same one every run.
const TASK_AUTHORIZATION = { type: 1, permissions: ["READ", "UPDATE"], groupId: "accounting", resourceType: 7 };

const api = (path) => new URL(path, BASE_URL);

async function post(path, body) {
  const res = await fetch(api(path), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path} -> ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function put(path, body) {
  const res = await fetch(api(path), {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PUT ${path} -> ${res.status} ${await res.text()}`);
}

async function deploy(name, files) {
  const form = new FormData();
  form.set("deployment-name", name);
  form.set("deployment-source", "operaton-docs-screenshots");
  form.set("enable-duplicate-filtering", "true");
  form.set("deploy-changed-only", "true");
  for (const rel of files) {
    const bytes = await readFile(join(here, rel));
    form.set(rel.split("/").pop(), new Blob([bytes]), rel.split("/").pop());
  }
  const res = await fetch(api("/engine-rest/deployment/create"), { method: "POST", body: form });
  if (!res.ok) throw new Error(`deploy ${name} -> ${res.status} ${await res.text()}`);
  return res.json();
}

function variables(raw) {
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      { value: v, type: typeof v === "number" ? (Number.isInteger(v) ? "Integer" : "Double") : typeof v === "boolean" ? "Boolean" : "String" },
    ]),
  );
}

async function startInstance(key, businessKey, raw) {
  const existing = await get(`/engine-rest/process-instance/count?businessKey=${businessKey}`);
  if (existing.count > 0) return false;
  await post(`/engine-rest/process-definition/key/${key}/start`, {
    businessKey,
    variables: variables(raw),
  });
  return true;
}

async function ensureIncident() {
  const incidents = await get("/engine-rest/incident/count");
  if (incidents.count > 0) return false;
  const [instance] = await get(
    `/engine-rest/process-instance?businessKey=${INCIDENT_BUSINESS_KEY}`,
  );
  if (!instance) throw new Error(`no process instance with business key ${INCIDENT_BUSINESS_KEY}`);
  const tasks = await get(`/engine-rest/external-task?processInstanceId=${instance.id}&maxResults=50`);
  if (tasks.length === 0) {
    throw new Error(`no external task on ${INCIDENT_BUSINESS_KEY}; cannot create the documented incident`);
  }
  // Sorted so the incident always lands on the same activity.
  const task = tasks.sort((a, b) => a.activityId.localeCompare(b.activityId))[0];
  await put(`/engine-rest/external-task/${task.id}/retries`, { retries: 0 });
  return true;
}

async function ensureFilter() {
  const existing = await get(`/engine-rest/filter?name=${encodeURIComponent(FILTER.name)}`);
  if (existing.length > 0) return false;
  await post("/engine-rest/filter/create", FILTER);
  return true;
}

async function ensureIdentities() {
  let created = 0;
  for (const { id, firstName, lastName, email } of USERS) {
    if ((await get(`/engine-rest/user/count?id=${id}`)).count > 0) continue;
    await post("/engine-rest/user/create", { profile: { id, firstName, lastName, email }, credentials: { password: id } });
    created++;
  }
  if ((await get(`/engine-rest/group/count?id=${GROUP.id}`)).count === 0) {
    await post("/engine-rest/group/create", { id: GROUP.id, name: GROUP.name, type: GROUP.type });
    created++;
  }
  for (const member of GROUP.members) {
    if ((await get(`/engine-rest/user/count?id=${member}&memberOfGroup=${GROUP.id}`)).count === 0) {
      await put(`/engine-rest/group/${GROUP.id}/members/${member}`);
    }
  }
  for (const tenant of TENANTS) {
    if ((await get(`/engine-rest/tenant/count?id=${tenant.id}`)).count > 0) continue;
    await post("/engine-rest/tenant/create", tenant);
    created++;
  }
  return created;
}

async function ensureTaskAuthorization() {
  const [task] = await get("/engine-rest/task?name=Approve%20Invoice&sortBy=created&sortOrder=asc&maxResults=1");
  if (!task) throw new Error("no Approve Invoice task; the distribution's invoice demo did not start");
  const { groupId, resourceType } = TASK_AUTHORIZATION;
  const existing = await get(`/engine-rest/authorization/count?groupIdIn=${groupId}&resourceType=${resourceType}&resourceId=${task.id}`);
  if (existing.count > 0) return false;
  await post("/engine-rest/authorization/create", { ...TASK_AUTHORIZATION, resourceId: task.id });
  return true;
}

async function main() {
  const known = await readdir(join(here, "processes"));
  if (known.length === 0) throw new Error("no fixtures found");

  for (const [name, files] of DEPLOYMENTS) {
    const d = await deploy(name, files);
    console.log(`deployed ${name} (${d.id})`);
  }

  for (const [key, businessKeys, raw] of INSTANCES) {
    let started = 0;
    for (const bk of businessKeys) if (await startInstance(key, bk, raw)) started++;
    console.log(`${key}: ${started} started, ${businessKeys.length - started} already present`);
  }

  console.log(await ensureIncident() ? "incident created" : "incident already present");
  console.log(`identities: ${await ensureIdentities()} created`);
  console.log(await ensureTaskAuthorization() ? "task authorization created" : "task authorization already present");
  console.log(await ensureFilter() ? `filter "${FILTER.name}" created` : `filter "${FILTER.name}" already present`);

  const defs = await get("/engine-rest/process-definition/count");
  const running = await get("/engine-rest/process-instance/count");
  const incidents = await get("/engine-rest/incident/count");
  const tasks = await get("/engine-rest/task/count");
  console.log(
    `engine now reports ${defs.count} process definitions, ${running.count} running instances, ` +
      `${incidents.count} incidents, ${tasks.count} open user tasks`,
  );
}

await main();

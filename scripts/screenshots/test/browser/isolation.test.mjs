import test from "node:test";
import assert from "node:assert/strict";
import { withBrowser, login, preflight, applySteps } from "../../lib/browser.mjs";

const PROCESSES = "/operaton/app/cockpit/default/#/processes";

const filtered = {
  asset: "documentation/webapps/cockpit/bpmn/cockpit-deployed-processes-search.png",
  url: PROCESSES,
  waitFor: "table.cam-table",
  width: 1200,
  height: 672,
  steps: [
    { click: ".search-field input.main-field", waitFor: '.search-field ul.dropdown-menu li a:has-text("Name")' },
    { click: '.search-field ul.dropdown-menu li a:has-text("Name")' },
    { fill: ".search-field input.form-control:not(.main-field)", value: "Review", press: "Enter" },
  ],
};

const plain = {
  asset: "documentation/webapps/cockpit/bpmn/cockpit-process-definition-state.png",
  url: PROCESSES,
  waitFor: "table.cam-table",
  width: 1200,
  height: 700,
};

// Shots share one page, so a search pill left by one would silently narrow the
// next one's table — a wrong picture that still looks plausible.
test("a shot does not inherit the previous shot's search state", async () => {
  const pills = await withBrowser(async (page) => {
    await login(page, "cockpit");
    await preflight(page, filtered);
    await applySteps(page, filtered);
    await preflight(page, plain);
    await applySteps(page, plain);
    return page.locator(".search-field .search-pill, .search-field .search-label").count();
  });
  assert.equal(pills, 0, "the second shot's search must be empty");
});

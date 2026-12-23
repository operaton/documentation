import test from "node:test";
import assert from "node:assert/strict";
import { withBrowser, login, preflight, applySteps } from "../../lib/browser.mjs";

// A shot reaches a state no URL names — a search pill typed into the
// definitions search — so the step vocabulary has to be able to type.
const shot = {
  asset: "documentation/webapps/cockpit/bpmn/cockpit-deployed-processes-search.png",
  url: "/operaton/app/cockpit/default/#/processes",
  waitFor: "table.cam-table",
  width: 1200,
  height: 672,
  steps: [
    { click: ".search-field input.main-field", waitFor: '.search-field ul.dropdown-menu li a:has-text("Name")' },
    { click: '.search-field ul.dropdown-menu li a:has-text("Name")' },
    { fill: ".search-field input.form-control:not(.main-field)", value: "Review", press: "Enter" },
  ],
};

test("steps can type a search pill into the definitions search", async () => {
  const text = await withBrowser(async (page) => {
    await login(page, "cockpit");
    await preflight(page, shot);
    await applySteps(page, shot);
    return page.locator(".search-field form").first().innerText();
  });
  assert.match(text.replace(/\s+/g, " "), /Name like Review/);
});

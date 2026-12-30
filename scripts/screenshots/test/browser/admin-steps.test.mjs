import test from "node:test";
import assert from "node:assert/strict";
import { withBrowser, login, preflight, applySteps } from "../../lib/browser.mjs";

// The Admin authorization pictures show a rule while it is being entered: a
// value the engine minted is filled in, and the field is left again so it
// shows its value from the start and without a focus ring.
const RESOURCE = 'table tbody tr:last-child input[ng-model="authorization.resourceId"]';
const entering = {
  asset: "documentation/webapps/admin/admin_proc_inst_id_acc.png",
  url: "/operaton/app/admin/default/#/authorization?resource=8",
  waitFor: "table tbody tr",
  width: 960,
  height: 150,
  steps: [
    { click: 'a:has-text("Create new authorization")', waitFor: RESOURCE },
    { fill: RESOURCE, value: async () => "x".repeat(60) },
    { blur: RESOURCE },
  ],
};

test("a computed fill value is typed, and blur leaves the field", async () => {
  const state = await withBrowser(async (page) => {
    await login(page, "admin");
    await preflight(page, entering);
    await applySteps(page, entering);
    return page.locator(RESOURCE).evaluate((el) => ({
      value: el.value,
      focused: document.activeElement === el,
      scrollLeft: el.scrollLeft,
    }));
  });
  assert.deepEqual(state, { value: "x".repeat(60), focused: false, scrollLeft: 0 });
});

test("tick moves the frozen clock on, and only by that much", async () => {
  const [before, after] = await withBrowser(async (page) => {
    await login(page, "admin");
    const shot = { ...entering, steps: [{ tick: 2000 }] };
    await preflight(page, shot);
    const t0 = await page.evaluate(() => Date.now());
    await applySteps(page, shot);
    return [t0, await page.evaluate(() => Date.now())];
  });
  assert.equal(after - before, 2000);
});

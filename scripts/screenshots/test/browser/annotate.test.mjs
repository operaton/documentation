import test from "node:test";
import assert from "node:assert/strict";
import { withBrowser, login, preflight, applySteps, annotate } from "../../lib/browser.mjs";
import tasklist from "../../shots/tasklist.mjs";

const byAsset = (name) => tasklist.find((s) => s.asset.endsWith(name));

/** Rectangles of the marks annotate() drew, in viewport pixels. */
const drawnMarks = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("[data-docs-annotations] > div")].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, text: el.textContent };
    }),
  );

// The card plugin point repeats on every task card, and the list scrolls: a
// hatch must cover each visible card and stop at the list's edge rather than
// spill over the footer below it.
test("a hatch covers every match and is cut to the scrolling list", async () => {
  const shot = byAsset("tasklist-plugin-card.png");
  const { marks, list } = await withBrowser(async (page) => {
    await login(page, "tasklist");
    await preflight(page, shot);
    await applySteps(page, shot);
    await annotate(page, shot);
    return {
      marks: await drawnMarks(page),
      list: await page.locator(".column-center .three-cols-layout-cell.content").boundingBox(),
    };
  });
  assert.ok(marks.length >= 3, `expected a hatch on each visible card, got ${marks.length}`);
  for (const m of marks) {
    assert.ok(m.y + m.height <= list.y + list.height + 0.5, `hatch at y=${m.y} runs past the list`);
  }
});

test("a callout draws its label", async () => {
  const shot = byAsset("tasklist-toggle-view.png");
  const labels = await withBrowser(async (page) => {
    await login(page, "tasklist");
    await preflight(page, shot);
    await applySteps(page, shot);
    await annotate(page, shot);
    return (await drawnMarks(page)).map((m) => m.text);
  });
  assert.deepEqual(labels, ["Focus on task form", "Toggle view"]);
});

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

// The hatch stands in for the plugin's content: nothing of the page beneath may
// show through, or the card's own fields read as oddly coloured.
test("a hatch is opaque", async () => {
  const shot = byAsset("tasklist-plugin-card.png");
  const colours = await withBrowser(async (page) => {
    await login(page, "tasklist");
    await preflight(page, shot);
    await applySteps(page, shot);
    await annotate(page, shot);
    const [m] = await drawnMarks(page);
    const png = await page.screenshot({ clip: { x: Math.ceil(m.x), y: Math.ceil(m.y), width: 8, height: 8 } });
    return page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = new OffscreenCanvas(img.width, img.height).getContext("2d");
      c.drawImage(img, 0, 0);
      const d = c.getImageData(0, 0, img.width, img.height).data;
      const seen = new Set();
      for (let i = 0; i < d.length; i += 4) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]}`);
      return [...seen].sort();
    }, png.toString("base64"));
  });
  assert.deepEqual(colours, ["15,123,157", "255,255,255"]);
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

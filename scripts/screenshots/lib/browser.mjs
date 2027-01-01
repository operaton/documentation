// Browser side of the capture harness.
//
// Runs inside the pinned Playwright image (see docker-compose.yml), so text
// rendering does not differ between the machine that captured a picture and
// the next one to re-run the harness.

import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { BASE_URL, get } from "./env.mjs";
import { resolveOutputPath } from "./shots.mjs";

const HOUR = 3_600_000;

// Used only when the engine has no history to derive an instant from.
const FALLBACK_MS = Date.UTC(2026, 11, 23, 9, 0, 0);

let frozen = null;

/**
 * The instant every captured page believes it is.
 *
 * Derived from the seeded data rather than hardcoded: the page's clock is
 * frozen but the engine's is not, so an instant earlier than the newest
 * instance would make every duration and "x ago" the applications render come
 * out negative. Two hours after the newest instance, rounded up to the hour,
 * is deterministic for a given dataset and always ahead of it.
 */
export async function frozenInstant() {
  if (frozen !== null) return frozen;
  let latest = FALLBACK_MS;
  try {
    const [newest] = await get("/engine-rest/history/process-instance?sortBy=startTime&sortOrder=desc&maxResults=1");
    if (newest?.startTime) latest = Date.parse(newest.startTime);
  } catch {
    // No engine, or no history: the fallback keeps capture deterministic.
  }
  frozen = Math.ceil((latest + 2 * HOUR) / HOUR) * HOUR;
  return frozen;
}

const TIMEZONE = "Europe/Berlin";
const SELECTOR_TIMEOUT = 20_000;

const APP_URLS = {
  cockpit: "/operaton/app/cockpit/default/",
  admin: "/operaton/app/admin/default/",
  tasklist: "/operaton/app/tasklist/default/",
  welcome: "/operaton/app/welcome/default/",
  neo: "/",
};

/** A page whose clock does not move and whose animations do not run. */
const DETERMINISM_SCRIPT = (ms) => {
  const Real = Date;
  let now = ms;
  const Frozen = function (...args) {
    return args.length === 0 ? new Real(now) : new Real(...args);
  };
  Frozen.prototype = Real.prototype;
  Frozen.now = () => now;
  // The clock moves only when a shot's `tick` step says so — for an animation
  // timed by Date.now(), a chart's, which otherwise never leaves its first frame.
  Object.defineProperty(window, "__docsTick", { value: (delta) => (now += delta) });
  Frozen.parse = Real.parse;
  Frozen.UTC = Real.UTC;
  // eslint-disable-next-line no-global-assign
  window.Date = Frozen;

  const style = document.createElement("style");
  style.textContent =
    "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" +
    // Always reserve the scrollbar gutter. Without it a page that grows past
    // the viewport narrows mid-render, and anything that fits itself to the
    // container width — a rendered BPMN diagram — lands at a different zoom
    // depending on whether it rendered before or after the bar appeared.
    "html{overflow-y:scroll!important}";
  const attach = () => document.head?.appendChild(style);
  if (document.head) attach();
  else document.addEventListener("DOMContentLoaded", attach, { once: true });
};

/** Run `fn` with a page whose rendering is pinned. Always closes the browser. */
export async function withBrowser(fn) {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 700 },
      deviceScaleFactor: 1,
      timezoneId: TIMEZONE,
      locale: "en-US",
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    await context.addInitScript(DETERMINISM_SCRIPT, await frozenInstant());
    const page = await context.newPage();
    return await fn(page);
  } finally {
    await browser.close();
  }
}

const url = (path) => new URL(path, BASE_URL).toString();

/** Sign in to one of the web applications as demo/demo. Idempotent. */
export async function login(page, app) {
  const home = APP_URLS[app];
  if (!home) throw new Error(`unknown app: ${app}`);
  await page.goto(url(home), { waitUntil: "domcontentloaded" });

  const password = page.locator('form input[type="password"]').first();
  try {
    await password.waitFor({ state: "visible", timeout: 10_000 });
  } catch {
    return; // already signed in
  }
  await page.locator('form input[type="text"]').first().fill("demo");
  await password.fill("demo");
  await page.locator('form button[type="submit"]').first().click();

  // A failed sign-in leaves the form on screen and the route at #/login, and
  // every later shot would then capture the login page. Fail here instead.
  await password.waitFor({ state: "hidden", timeout: SELECTOR_TIMEOUT }).catch(() => {});
  if (page.url().includes("#/login") || (await password.isVisible().catch(() => false))) {
    throw new Error(`sign-in to ${app} as demo/demo failed; still at ${page.url()}`);
  }
}

/** Thrown when a shot's screen is not reachable in this Operaton. */
export class ShotUnreachableError extends Error {
  constructor(shot, selector, cause) {
    super(
      `${shot.asset}: the screen is not reachable at ${shot.url} — ` +
        `${cause?.message?.startsWith("redirected") ? cause.message : `waited for "${selector}" and it never appeared`}. ` +
        `Operaton may not have this screen; see ` +
        `https://github.com/operaton/documentation/issues/285. Do not fake it.`,
    );
    this.name = "ShotUnreachableError";
    this.shot = shot;
    this.selector = selector;
    this.cause = cause;
  }
}

/**
 * Navigate to the shot's screen and prove it is there.
 *
 * This is what stops a screen Operaton does not have — the Camunda 7 EE
 * features catalogued in issue #285 — from quietly capturing whatever the
 * router fell back to.
 */
export async function preflight(page, shot) {
  await page.setViewportSize(viewportOf(shot));

  // Shots share one page. The web applications keep search queries and other
  // view state in web storage, so without this a pill left by one shot
  // silently narrows the next one's table — a wrong picture that still looks
  // plausible. The session itself lives in a cookie and survives.
  await page
    .evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    })
    .catch(() => {});

  // Reload after the hash route is set: a goto that only changes the fragment
  // does not re-enter the route, so the previous shot's query would survive in
  // the address and in the view.
  await page.goto(url(shot.url), { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });

  // The applications route an unknown address to their dashboard rather than
  // erroring, so a selector loose enough to match that dashboard would pass
  // and the picture would be filed under the absent screen's name. Check
  // where we landed before checking what is on it.
  const landed = await settledRoute(page);
  const wanted = routeOf(url(shot.url));
  if (landed !== wanted) {
    throw new ShotUnreachableError(shot, shot.waitFor, new Error(`redirected to ${landed} instead of ${wanted}`));
  }

  try {
    await page.locator(shot.waitFor).first().waitFor({ state: "visible", timeout: SELECTOR_TIMEOUT });
  } catch (cause) {
    throw new ShotUnreachableError(shot, shot.waitFor, cause);
  }
}

/**
 * The browser window a shot is rendered in.
 *
 * By default just large enough for the clip. A detail crop — a few hundred
 * pixels cut out of a full screen — declares the full screen's `viewport`
 * instead, because the applications lay out differently in a narrow window.
 */
export function viewportOf(shot) {
  return {
    width: shot.viewport?.width ?? (shot.clipX ?? 0) + shot.width,
    height: shot.viewport?.height ?? (shot.clipY ?? 0) + shot.height,
  };
}

/** Path plus hash route, without any query the application appends to either. */
function routeOf(href) {
  const { pathname, hash } = new URL(href);
  return pathname + hash.split("?")[0];
}

/**
 * The route once the application has stopped changing it.
 *
 * A redirect happens after the router resolves, which is some way after
 * `domcontentloaded`. Reading the address straight away sees the route we
 * asked for and misses the redirect on a busy machine but not on an idle one.
 */
async function settledRoute(page, { reads = 20, everyMs = 250 } = {}) {
  let previous = routeOf(page.url());
  for (let i = 0; i < reads; i++) {
    await page.waitForTimeout(everyMs);
    const current = routeOf(page.url());
    if (current === previous) return current;
    previous = current;
  }
  return previous;
}

/** Drive the screen into the documented state. */
export async function applySteps(page, shot) {
  for (const step of shot.steps ?? []) {
    if (step.click) await page.locator(step.click).first().click();
    // A value can be computed — an ID the engine minted, looked up when the
    // shot runs — rather than written into the shot.
    if (step.fill !== undefined) {
      const value = typeof step.value === "function" ? await step.value() : step.value;
      await page.locator(step.fill).first().fill(value ?? "");
    }
    if (step.select) await page.locator(step.select).first().selectOption({ label: step.option });
    if (step.press) await page.keyboard.press(step.press);
    // A click scrolls its target into view, which can leave a list scrolled
    // half way down; the pictures show lists from the top.
    if (step.scrollTop) await page.locator(step.scrollTop).first().evaluate((el) => (el.scrollTop = 0));
    // The pointer stays where the last click left it, and a hover style there
    // would end up in the picture; parking it on a neutral element avoids that.
    if (step.hover) await page.locator(step.hover).first().hover();
    // A field keeps its focus ring after a fill, and a long value stays
    // scrolled to its end; leaving the field resets both.
    if (step.blur) await page.locator(step.blur).first().blur();
    if (step.tick) await page.evaluate((delta) => window.__docsTick(delta), step.tick);
    if (step.waitFor) {
      try {
        await page.locator(step.waitFor).first().waitFor({ state: "visible", timeout: SELECTOR_TIMEOUT });
      } catch (cause) {
        throw new ShotUnreachableError(shot, step.waitFor, cause);
      }
    }
  }

  // `document.fonts.ready` resolves with the FontFaceSet itself; returning it
  // makes Playwright serialise that whole object graph, which on a page with
  // many web fonts can exhaust the heap. Wait for it, return nothing.
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForLoadState("networkidle");
}

/**
 * Screenshot the clip once the picture has stopped changing.
 *
 * Diagrams and tables render asynchronously, and a capture taken while they
 * are still settling differs on every run — and can catch a half-loaded
 * screen. Shooting until two consecutive frames agree pins both.
 */
async function stableScreenshot(page, clip, { attempts = 12, settleMs = 400 } = {}) {
  const shoot = () => page.screenshot({ clip, animations: "disabled", caret: "hide" });
  let previous = await shoot();
  for (let i = 0; i < attempts; i++) {
    await page.waitForTimeout(settleMs);
    const current = await shoot();
    if (current.equals(previous)) return current;
    previous = current;
  }
  throw new Error(`the screen never stopped changing after ${attempts} attempts`);
}

/**
 * Draw the shot's annotations on top of the page.
 *
 * Many inherited pictures carry hand-drawn marks: a yellow wash over the region
 * the prose talks about, a hatched box where a plugin renders, a labelled box
 * with an arrow. Drawing them into the page rather than onto the PNG keeps
 * them declarative and lets them follow the element they point at.
 *
 *   { highlight: target }                 yellow wash over every match of the target
 *   { hatch: target }                     hatched box over every match of the target
 *   { callout: text, target, box, to? }   labelled box with an arrow to the target
 *
 * A target is a selector, or a rectangle {x, y, width, height} in viewport
 * pixels where no element covers the region — the empty space a plugin point
 * renders into, say. `box` is the label's rectangle; `to` pins the arrow's tip
 * where the nearest point of the target is not the one the picture means.
 */
export async function annotate(page, shot) {
  if (!shot.annotations?.length) return;
  const marks = [];
  for (const mark of shot.annotations) {
    const target = mark.highlight ?? mark.hatch ?? mark.target;
    if (typeof target !== "string") {
      marks.push({ ...mark, rect: target });
      continue;
    }
    // evaluateAll below does not wait, and the target may still be rendering.
    try {
      await page.locator(target).first().waitFor({ state: "visible", timeout: SELECTOR_TIMEOUT });
    } catch (cause) {
      throw new ShotUnreachableError(shot, target, cause);
    }
    // A wash or a hatch covers every match — a plugin point repeated on each
    // task card, say. A callout points at the first.
    let rects = await page.locator(target).evaluateAll(visibleRects);
    if (mark.callout !== undefined) rects = rects.slice(0, 1);
    if (rects.length === 0) throw new ShotUnreachableError(shot, target, new Error("annotation target not visible"));
    for (const rect of rects) marks.push({ ...mark, rect });
  }
  await page.evaluate(drawAnnotations, marks);
}

/**
 * In the page: the part of each element that is actually on screen.
 *
 * An element half scrolled out of its list must not be marked over whatever
 * lies beyond the list — the footer, say — so each rectangle is cut to every
 * ancestor that clips its content, and to the window.
 */
function visibleRects(elements) {
  const rects = [];
  for (const element of elements) {
    let { left, top, right, bottom } = element.getBoundingClientRect();
    // Not <html> or <body>: the determinism style forces a scrollbar on the
    // root, whose box is not the window's; the window is applied below.
    for (let a = element.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const style = getComputedStyle(a);
      if (style.overflowX === "visible" && style.overflowY === "visible") continue;
      const c = a.getBoundingClientRect();
      left = Math.max(left, c.left);
      top = Math.max(top, c.top);
      right = Math.min(right, c.right);
      bottom = Math.min(bottom, c.bottom);
    }
    left = Math.max(left, 0);
    top = Math.max(top, 0);
    right = Math.min(right, window.innerWidth);
    bottom = Math.min(bottom, window.innerHeight);
    if (right > left && bottom > top) rects.push({ x: left, y: top, width: right - left, height: bottom - top });
  }
  return rects;
}

/** In the page: draw resolved annotations. Self-contained, it is serialised. */
function drawAnnotations(marks) {
  const NS = "http://www.w3.org/2000/svg";
  const layer = document.createElement("div");
  layer.setAttribute("data-docs-annotations", "");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
  const font = getComputedStyle(document.body).fontFamily;
  const place = (el, r) =>
    Object.assign(el.style, { position: "absolute", left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` });

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.style.cssText = "position:absolute;inset:0;overflow:visible";
  svg.innerHTML =
    '<defs><marker id="docs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
    '<path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker></defs>';

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  for (const m of marks) {
    const r = m.rect;
    if (m.highlight !== undefined) {
      const el = document.createElement("div");
      place(el, r);
      el.style.background = "rgba(255, 240, 80, 0.32)";
      layer.appendChild(el);
    } else if (m.hatch !== undefined) {
      // Opaque, as in the inherited pictures: the box stands in for whatever a
      // plugin would render there. A see-through hatch let the page's own
      // fields and text show through and read as a rendering fault. The tile
      // is the originals' pattern — one dot every second pixel on white — in the
      // documentation site's own blue (src/css/custom.css, --ifm-color-primary),
      // laid on the window's grid, so neighbouring boxes meet without a seam.
      const el = document.createElement("div");
      place(el, r);
      el.style.background =
        "#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='2'%3E" +
        `%3Crect width='1' height='1' fill='%230f7b9d'/%3E%3C/svg%3E") ${-r.x}px ${-r.y}px / 2px 2px repeat`;
      layer.appendChild(el);
    } else if (m.callout !== undefined) {
      const b = m.box;
      const label = document.createElement("div");
      place(label, b);
      Object.assign(label.style, {
        boxSizing: "border-box",
        background: "#dbe8fb",
        border: "2px solid #000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        font: `18px ${font}`,
        color: "#000",
      });
      label.textContent = m.callout;
      layer.appendChild(label);

      // From the label's edge facing the target to the target's nearest point.
      const bc = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      const tip = m.to ?? { x: clamp(bc.x, r.x, r.x + r.width), y: clamp(bc.y, r.y, r.y + r.height) };
      const dx = tip.x - bc.x;
      const dy = tip.y - bc.y;
      const scale = Math.min(Math.abs((b.width / 2) / (dx || 1e-9)), Math.abs((b.height / 2) / (dy || 1e-9)));
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", bc.x + dx * scale);
      line.setAttribute("y1", bc.y + dy * scale);
      line.setAttribute("x2", tip.x);
      line.setAttribute("y2", tip.y);
      line.setAttribute("stroke", "#000");
      line.setAttribute("stroke-width", "2.5");
      line.setAttribute("marker-end", "url(#docs-arrow)");
      svg.appendChild(line);
    }
  }
  layer.appendChild(svg);
  document.body.appendChild(layer);
}

/** Capture the shot and write it to the asset path it replaces. */
export async function captureShot(page, shot, repoRoot) {
  await preflight(page, shot);
  await applySteps(page, shot);
  await annotate(page, shot);
  const clip = { x: shot.clipX ?? 0, y: shot.clipY ?? 0, width: shot.width, height: shot.height };
  let buffer;
  try {
    buffer = await stableScreenshot(page, clip);
  } catch (cause) {
    throw new Error(`${shot.asset}: ${cause.message}`, { cause });
  }
  const out = resolveOutputPath(shot, repoRoot);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, buffer);
  return out;
}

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
  const Frozen = function (...args) {
    return args.length === 0 ? new Real(ms) : new Real(...args);
  };
  Frozen.prototype = Real.prototype;
  Frozen.now = () => ms;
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
  const height = Math.max(shot.height, (shot.clipY ?? 0) + shot.height);
  await page.setViewportSize({ width: shot.width, height });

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
    if (step.fill !== undefined) await page.locator(step.fill).first().fill(step.value ?? "");
    if (step.press) await page.keyboard.press(step.press);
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

/** Capture the shot and write it to the asset path it replaces. */
export async function captureShot(page, shot, repoRoot) {
  await preflight(page, shot);
  await applySteps(page, shot);
  const clip = { x: 0, y: shot.clipY ?? 0, width: shot.width, height: shot.height };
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

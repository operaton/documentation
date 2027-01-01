// Shot definitions: one declarative entry per existing screenshot.
//
// A Shot is { asset, url, waitFor, width, height, clipX?, clipY?, viewport?,
//             steps?, annotations?, new? }.
//   asset    path relative to docs/assets/ — the picture this shot replaces
//   url      path relative to the engine's base URL
//   waitFor  selector that must appear before the screen counts as loaded
//   clipX/Y  offset of the picture within the window, for a detail crop
//   viewport optional { width, height } of the window, when it is larger than
//            the picture; by default the window just fits the clip
//   steps    optional [{ click?, fill?, value?, select?, option?, press?,
//            scrollTop?, hover?, blur?, tick?, waitFor? }], in order; tick
//            moves the frozen clock on by that many ms; a fill's value may be
//            an async function, for an ID the engine minted
//   annotations optional marks drawn over the screen — see annotate() in
//            browser.mjs: { highlight }, { hatch }, { callout, target, box, to? }
//   new      true for a picture that is not in the docs yet (a Neo preview);
//            width and height are then authoritative instead of checked
//
// Validation runs before any browser starts, so a typo is an error rather than
// a stray new file somewhere under the repository.

import { openSync, readSync, closeSync, existsSync } from "node:fs";
import { join, relative, resolve, isAbsolute } from "node:path";

const ASSETS = "docs/assets";

/** Width and height of a PNG, read from its IHDR chunk. */
export function pngSize(path) {
  const fd = openSync(path, "r");
  try {
    const head = Buffer.alloc(24);
    readSync(fd, head, 0, 24, 0);
    if (head.toString("latin1", 1, 4) !== "PNG") throw new Error(`${path} is not a PNG`);
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  } finally {
    closeSync(fd);
  }
}

/** Absolute path the shot writes to. Throws if it would land outside docs/assets. */
export function resolveOutputPath(shot, repoRoot) {
  const assetsRoot = resolve(repoRoot, ASSETS);
  if (isAbsolute(shot.asset)) {
    throw new Error(`shot ${shot.asset}: asset path is absolute, it must be relative to ${ASSETS}`);
  }
  const out = resolve(assetsRoot, shot.asset);
  const rel = relative(assetsRoot, out);
  if (rel.startsWith("..") || rel === "") {
    throw new Error(`shot ${shot.asset}: resolves outside docs/assets`);
  }
  return out;
}

/** Throws on the first invalid definition. */
export function validateShots(shots, repoRoot) {
  const seen = new Set();
  for (const shot of shots) {
    for (const field of ["asset", "url", "waitFor", "width", "height"]) {
      if (shot[field] === undefined) throw new Error(`shot ${shot.asset ?? "<unnamed>"}: missing ${field}`);
    }
    if (seen.has(shot.asset)) throw new Error(`duplicate asset path: ${shot.asset}`);
    seen.add(shot.asset);

    for (const mark of shot.annotations ?? []) validateAnnotation(shot, mark);

    const out = resolveOutputPath(shot, repoRoot);
    // A `new: true` shot has no picture to replace — a Neo preview, say — so
    // its declared dimensions are authoritative rather than checked.
    if (shot.new) continue;
    if (!existsSync(out)) {
      throw new Error(
        `shot ${shot.asset}: no existing image at ${join(ASSETS, shot.asset)} — ` +
          `a shot replaces a picture that is already in the docs`,
      );
    }
    const actual = pngSize(out);
    if (actual.width !== shot.width || actual.height !== shot.height) {
      throw new Error(
        `shot ${shot.asset}: declared ${shot.width}x${shot.height} but the picture it replaces is ` +
          `${actual.width}x${actual.height} — a replacement matches its original's dimensions`,
      );
    }
  }
}

const isRect = (r) => r !== null && typeof r === "object" && ["x", "y", "width", "height"].every((k) => typeof r[k] === "number");

/** An annotation is exactly one kind of mark, aimed at a selector or a rectangle. */
function validateAnnotation(shot, mark) {
  const kinds = ["highlight", "hatch", "callout"].filter((k) => mark[k] !== undefined);
  if (kinds.length !== 1) {
    throw new Error(`shot ${shot.asset}: an annotation needs exactly one of highlight, hatch, callout`);
  }
  const target = mark.highlight ?? mark.hatch ?? mark.target;
  if (typeof target !== "string" && !isRect(target)) {
    throw new Error(`shot ${shot.asset}: annotation target must be a selector or {x, y, width, height}`);
  }
  if (mark.callout !== undefined && !isRect(mark.box)) {
    throw new Error(`shot ${shot.asset}: callout "${mark.callout}" needs a box {x, y, width, height}`);
  }
}

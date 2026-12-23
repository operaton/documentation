// Shot definitions: one declarative entry per existing screenshot.
//
// A Shot is { asset, url, waitFor, width, height, clipY?, steps?, new? }.
//   asset    path relative to docs/assets/ — the picture this shot replaces
//   url      path relative to the engine's base URL
//   waitFor  selector that must appear before the screen counts as loaded
//   steps    optional [{ click?, fill?, value?, press?, waitFor? }], in order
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

// Command line of capture.mjs.

/** @returns {{only: string|null, preflightOnly: boolean}} */
export function parseArgs(argv) {
  const args = { only: null, preflightOnly: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--only") {
      const value = argv[i + 1];
      // Without this, a forgotten value falls through to "capture
      // everything" and rewrites every picture in the docs.
      if (value === undefined || value.startsWith("--")) throw new Error("--only needs a value, e.g. --only cockpit/bpmn/");
      args.only = value;
      i++;
    } else if (argv[i] === "--preflight-only") {
      args.preflightOnly = true;
    } else {
      throw new Error(`unknown argument: ${argv[i]}`);
    }
  }
  return args;
}

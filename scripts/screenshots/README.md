# Webapp screenshot capture

Re-shoots the Operaton web application screenshots used in `docs/documentation/webapps/`,
writing each PNG back to the path of the picture it replaces.

Every picture under `docs/assets/documentation/webapps/` was inherited from Camunda and
shows Camunda branding. The legacy web applications Operaton ships are already rebranded
but otherwise unchanged, so re-shooting the same screens against a current Operaton
release is a 1:1 swap: the pictures become correct and the surrounding prose stays valid.

Run on demand — at a release, or when a UI change lands. Not wired into CI.

## Running it

```bash
cd scripts/screenshots
npm install          # Playwright
npm run up           # Operaton 2.3.0-M1, waits for the engine
npm run seed         # deploy fixtures, start instances, create the documented incident
npm run capture      # write the PNGs
npm run down         # stop and remove the container and its volume
```

`npm run capture -- --only cockpit/bpmn/` captures the shots whose asset path contains
that substring. `--preflight-only` checks every shot's screen is reachable and writes
nothing.

## The stack

One container serves both user interfaces against one dataset:

| | |
| --- | --- |
| Legacy web applications | `http://localhost:8090/operaton/app/` |
| Webapps Neo | `http://localhost:8090/` |
| REST API | `http://localhost:8090/engine-rest/` |
| Login | `demo` / `demo` |

The host port is 8090 rather than the usual 8080, which is often taken. Override it with
`OPERATON_PORT`, and point the harness somewhere else entirely with `OPERATON_BASE_URL`.

## Determinism

Re-running against unchanged fixtures and an unchanged Operaton version is expected to
rewrite only what genuinely changed, so a capture run produces a readable diff rather
than 190 touched files. That rests on three things:

- The Operaton version is pinned in `docker-compose.yml`. Never `latest`.
- Seeding uses fixed deployment order, fixed business keys and a fixed instance count.
  Nothing is derived from the clock or from a random source, and re-running the seed is
  a no-op.
- The container and the browser are pinned to `TZ=Europe/Berlin`, and capture freezes
  the page's clock, so rendered timestamps and relative times ("2 minutes ago") do not
  move between runs.
- Capture shoots until two consecutive frames agree, so a screen is never photographed
  half-loaded and asynchronous rendering has finished.

One exception, measured rather than assumed: screens that render BPMN diagrams
(`cockpit-deployed-processes.png`) are not bit-exact. The diagram renderer lays a few
glyphs a fraction of a pixel apart from one render to the next — 13 pixels of 960,000 —
so a re-run can rewrite that file with a visually identical picture. The test suite pins
the difference to a noise budget rather than to zero.

Webapps Neo pictures show process definition IDs, which are minted at deployment. They
are stable while the engine lives, and change when the stack is torn down and re-seeded.

## What is not captured

The screens catalogued in [operaton/documentation#285](https://github.com/operaton/documentation/issues/285)
are Camunda 7 EE features that Operaton does not ship. They cannot be captured and must
not be faked. A shot whose screen is not reachable aborts the run naming the shot, which
is what stops one of them from quietly producing a misleading picture.

## Fixtures

`fixtures/` holds a trimmed copy of the BPMN, DMN and form files from the engine
repository's `webapps-neo/frontend/dev-fixtures/` — same project, same licence. Copied
rather than referenced, so the harness runs for a contributor who has only this
repository checked out.

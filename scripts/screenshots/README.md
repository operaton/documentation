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
npm install          # playwright-core only; the browser comes from the pinned image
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
  move between runs. The frozen instant is derived from the seeded data — two hours
  after the newest process instance, rounded up to the hour — rather than hardcoded, so
  it is always ahead of the engine's own clock and durations never render negative.
- Capture shoots until two consecutive frames agree, so a screen is never photographed
  half-loaded and asynchronous rendering has finished.

One exception, measured rather than assumed: screens that render BPMN diagrams
(`cockpit-deployed-processes.png`) are not bit-exact. The diagram renderer lays a few
glyphs a fraction of a pixel apart from one render to the next — 13 pixels of 960,000 —
so a re-run can rewrite that file with a visually identical picture. The test suite pins
the difference to a noise budget rather than to zero.

Two Admin screens show data the engine produces as it runs, and change from run to
run: `admin-diagnostics.png` lists an installation ID and command counters, and
`admin-execution-metrics.png` the last twelve months up to today. The authorization
crops are otherwise stable to within a few levels of anti-aliasing on box shadows,
which no eye sees.

A chart grows its bars in an animation timed by `Date.now()`, which the frozen clock
would hold at its first frame. A `tick` step moves the frozen clock on by a fixed amount,
so the animation finishes and the picture stays reproducible.

Webapps Neo pictures show process definition IDs, which are minted at deployment. They
are stable while the engine lives, and change when the stack is torn down and re-seeded.

## Annotations

Many inherited pictures carry hand-drawn marks: a labelled box with an arrow, a yellow
wash over the region the prose talks about, a hatched box where a plugin renders. A shot
reproduces them with `annotations` — `{ highlight }`, `{ hatch }` and
`{ callout, target, box }` — which are drawn into the page just before the capture, so
they are as reproducible as the screen beneath them and follow the element they point at.
A target is a selector, or a rectangle where no element covers the region. The Tasklist
plugin points are the application's own `<view>` elements, so their hatches mark exactly
where a plugin renders. The hatch is opaque, as in the inherited pictures, and drawn in the
documentation site's own blue (`--ifm-color-primary`, #0f7b9d): it stands in
for the plugin's content, and a see-through hatch over the page's own fields looks like a
rendering fault.

A detail crop — a few hundred pixels cut out of a full screen — sets `viewport` to the
full screen and `clipX`/`clipY` to the cut, because the applications lay out differently
in a narrow window.

## Admin data

The Admin pages walk through users *lemmy* and *ozzy* in a *support* group, tenants
*tenantOne* and *tenantTwo*, and rules for an *accounting* group; the seed creates the
users, the group and the tenants. It does not create *accounting*: an authorization may
name a group that does not exist, and the group would change how Tasklist renders the
invoice tasks' candidate groups. Most authorization pictures show a rule while it is
being entered, so the shot types it in and `blur`s the last field, which drops the focus
ring and scrolls a long ID back to its start. A `fill` value may be an async function,
for an ID the engine minted, such as a filter's or a process instance's.

## What is not captured

The screens catalogued in [operaton/documentation#285](https://github.com/operaton/documentation/issues/285)
are Camunda 7 EE features that Operaton does not ship. They cannot be captured and must
not be faked.

A shot that cannot be reached aborts the run naming the shot, which is what stops one of
them from quietly producing a misleading picture. Two things are checked, because the
web applications route an unknown address to their dashboard rather than erroring: that
the route the browser settled on is the one the shot asked for, and that the shot's
selector is on it. Shots already written when a run aborts stay on disk; git shows which.

## Running the tests

```bash
npm test            # pure logic, on the host; needs the stack up for the seed assertions
npm run test:browser   # in the pinned image, one file at a time
```

The browser tests drive a real browser against a real engine and are timing sensitive.
Give them the machine: running them beside a Docusaurus build has made a capture miss
its settle window.

## Fixtures

`fixtures/` holds a trimmed copy of the BPMN, DMN and form files from the engine
repository's `webapps-neo/frontend/dev-fixtures/` — same project, same licence. Copied
rather than referenced, so the harness runs for a contributor who has only this
repository checked out.

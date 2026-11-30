# Testing Strategy

This static Astro portfolio uses Node.js tests for isolated product logic and
build contracts, and Playwright for browser behavior, accessibility, and visual
comparison. An application API server is not required for an end-to-end test:
the boundary is a visitor's flow through the built site.

## Test Layers And Ownership

| Layer                 | Tool and location                                           | Responsibility                                                                           |
| --------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Product unit          | `node:test`, `node:assert/strict`, `tests/unit/*.test.mjs`  | Availability policy, Gmail URL encoding, demo requests, structured-data generation       |
| Operational unit      | Existing `scripts/*.test.mjs`                               | Governance, delivery, budgets, and validation tools                                      |
| Build integration     | Existing contact-availability tests                         | Generated HTML and contact visibility across availability modes                          |
| Browser               | Playwright, `tests/*.spec.ts`                               | All ordinary browser contracts, including content, layout, accessibility, and user flows |
| E2E                   | Playwright, tests tagged `@e2e`                             | Visitor flows: navigation, themes, clipboard, dialogs, and downloads                     |
| Accessibility         | Playwright and axe-core                                     | Automated checks plus explicit keyboard, focus, structure, and target-size assertions    |
| Screenshot regression | Playwright `toHaveScreenshot()`                             | Reviewed pixel changes in a fixed rendering environment                                  |
| Post-deployment smoke | Node.js HTTP check against the verified deployment artifact | Public routes, canonical URLs, JSON-LD, crawler files, and critical assets               |

Node.js imports the product TypeScript modules directly. Type stripping does
not typecheck them; the existing Astro typecheck remains mandatory. Keep
product-module imports compatible with both Node.js and Astro. Do not add a
DOM simulator or extract production code solely to imitate browser behavior.

Generated HTML and real-browser assertions cover the current Astro component
contracts. A separate component-test framework is not needed at this scale.
API, database, and load testing become relevant only when those product
boundaries exist. Existing static asset budgets remain the performance gate.

## Behavior Selection

Prefer tests that protect observable policy, failures, or boundary behavior.

- Unit tests cover availability defaults and invalid input, Korean and English
  policy, optional Gmail fields, Unicode and special-character encoding,
  multiline bodies, and demo-request content for each supported project.
- Structured-data tests cover deterministic generation, canonical node links,
  empty stacks, and script-safe serialization. Browser checks discover all
  project details from the sitemap and compare JSON-LD with visible content;
  landing-page `ProfilePage` coverage protects the shared serializer.
- Browser tests cover keyboard navigation and skip links; dialog initial focus,
  focus containment, Escape, and focus restoration; JavaScript-disabled
  content; clipboard rejection, absence, and out-of-order completion; feedback
  timeout and retry; the actual PDF download; and unexpected page errors.
- Use Playwright clock for the three-second feedback timeout instead of waiting
  for wall-clock time. Use locator assertions rather than arbitrary sleeps.
- Inspect all four routes in dark mode with axe-core, and also inspect the
  opened request dialog. Automated accessibility checks complement keyboard
  behavior and human review; they do not replace either.
- A bug fix adds a test that reproduces the observable defect. Avoid copying
  the implementation into assertions, asserting only constants, or storing
  entire generated HTML snapshots.

External Gmail authentication, mail delivery, and external demo applications
are outside ordinary CI. Tests validate the links, local dialog, and request
payload without logging in or sending mail.
Ordinary test workers reuse real pinned CDN font responses; screenshot tests
still fetch and validate the approved CDN font independently.

Classify browser tests by their observable purpose. Tag axe, semantic structure,
target size, keyboard, and focus checks with `@a11y`; tag visitor interaction
flows with `@e2e`. Keyboard navigation and dialog focus tests serve both purposes
and carry both tags. Keep one test for shared behavior rather than duplicating
it. Content and layout contracts remain in the full browser suite even when
neither tag applies. Do not infer selection from a spec filename or place
unrelated content and branding assertions in the accessibility spec.

## Commands And Gates

Use Node.js `24.22.1` from `.node-version`, pnpm `11.10.0`, Playwright `1.63.0`, and
`@axe-core/playwright` `4.13.0`. Existing packages provide all test layers.
Windows PowerShell examples use `pnpm.exe`; a verified `pnpm.cmd` launcher is
also supported. CI and Git Bash use `pnpm`. All Actions Node.js setup steps read
`.node-version`; governance tests check that `engines.node` matches that file.

| Command                                      | Contract                                                       |
| -------------------------------------------- | -------------------------------------------------------------- |
| `pnpm.exe test:unit`                         | Product unit tests without a build or server                   |
| `pnpm.exe test:unit:coverage`                | Product coverage as a diagnostic report                        |
| `pnpm.exe test:test-gates`                   | Fail-closed Check and artifact approval contracts              |
| `pnpm.exe test:contact-availability`         | Availability build integration contract                        |
| `pnpm.exe test:browser`                      | Fresh build followed by the full ordinary browser suite        |
| `pnpm.exe test:browser:run`                  | Full browser suite against a validated fresh `dist/`           |
| `pnpm.exe test:a11y`                         | Fresh build followed by tests selected with `--grep @a11y`     |
| `pnpm.exe test:a11y:run`                     | Accessibility selection against a validated fresh `dist/`      |
| `pnpm.exe test:e2e`                          | Fresh build followed by tests selected with `--grep @e2e`      |
| `pnpm.exe test:e2e:run`                      | Visitor-flow selection against a validated fresh `dist/`       |
| `pnpm.exe check`                             | Product unit tests and all existing static/build/browser gates |
| `pnpm test:visual`                           | Pixel comparison in the fixed visual environment               |
| `pnpm test:visual:update`                    | Explicit baseline generation in that same environment          |
| `pnpm test:visual:probe`                     | Verify an intentional CSS regression produces a pixel diff     |
| `pnpm.exe preview:test`                      | Foreground Astro preview owned and stopped by Playwright       |
| `pnpm.exe smoke:http -- --artifact-dir dist` | Read-only deployed-output check using the verified artifact    |

Post-deployment smoke discovers public HTML routes from the expected artifact's
sitemap. It compares each route's canonical and JSON-LD with that artifact,
including the landing `ProfilePage` and every project detail, and verifies the
public robots and sitemap output. It retains the homepage, logo, and web
manifest checks. Missing, duplicate, malformed, or stale markup fails delivery.
Use the artifact for the intended deployment revision; do not substitute a
different build or maintain a hard-coded project URL list. Operational unit
tests cover these failures and malformed expected artifacts.
Script presence and count follow the expected artifact, preserving historical
rollback compatibility without weakening current schema-missing checks.

For a verified artifact in `dist/`, run:

```powershell
pnpm.exe smoke:http -- --base-url https://portfolio-ybkim.pages.dev/ --artifact-dir dist
```

Production delivery retries only the complete read-only smoke set, up to four
attempts with the existing 5/10/20-second backoff. Upload and exact deployment
resolution run once. These HTTP checks verify published output; product units,
browser content comparisons, and external schema validation retain ownership
of semantic correctness before delivery.

Visual commands consume an existing fresh `dist/`; they do not rebuild it.
The runner requires Linux and `PORTFOLIO_VISUAL_IMAGE` matching the pinned image.

The three ordinary browser command pairs use the same Playwright config;
`test:browser:run` applies no tag filter and excludes unit and screenshot tests.
Their build commands use `build:bundle`, and `:run` requires a fresh `dist/` for
the intended source revision. `check` runs `check:static` followed by
`test:browser:run`, preserving the complete browser scope in local and CI gates.
CI runs that full suite once rather than running the overlapping accessibility
and E2E selections separately. Use each selection for focused work and use
`--list` to inspect its scope; a passing selection does not replace full `check`.

CI Quality and Site Artifact builds reuse the same digest-pinned Playwright
image as the visual gate. Its preinstalled Chromium, WebKit, and system libraries
avoid repeated APT downloads during each job. Node.js still comes from
`.node-version`; pnpm and project dependencies retain their existing exact pins.
The Nu HTML checker uses the existing `vnu-jar` Java resolver, which prepares its
configured local JRE when the container has no system Java. Browser coverage,
gate requirements, and job timeouts remain unchanged.
The availability build test creates and cleans its temporary output under
`.astro/`, keeping Astro's asset moves on the workspace filesystem in containers.
Both build jobs trust only the checked-out workspace through process-scoped Git
configuration so tracked-file validators work across the container mount owner.

The browser configs use Astro's public preview API through `preview:test` so
agent auto-background detection cannot detach the server from Playwright.
Both configs start a fresh server on port 4321 and fail if it is occupied;
they never reuse or terminate an unrelated maintainer-owned server.
The separate `playwright.visual.config.ts` defines the visual projects.

The visual gate is separate from Windows `check`: Edge and platform font
rasterization must not create or approve canonical Linux baselines. General
browser tests continue to use local Windows Edge, CI Chromium, and the existing
WebKit smoke coverage. Mobile projects emulate a viewport and browser; they
are not real-device evidence.

The required CI `Check` must aggregate the ordinary and visual gates. A failed,
canceled, or unexpectedly skipped dependency must not produce a successful
required status. Site Artifact must validate its own generated `dist/` before
handing those same files to delivery. A local passing `check` alone does not
establish that the visual gate passed.
For an isolated CI approval test without deployment, dispatch
`gh workflow run ci.yml --ref <branch> -f verify-site-artifact=true`.
This calls the real Site Artifact workflow with baseline updates disabled.

Coverage has no initial percentage threshold. Review whether meaningful
normal, error, and boundary behavior is protected; use the product coverage
report to find omissions. Node.js built-in coverage is experimental and is not
evidence of product correctness. Keep operational script coverage separate
from the product report.

## Visual Baselines And Review

The initial matrix contains 12 images: each of these three targets is captured
in desktop/mobile and light/dark combinations.

- Full landing page.
- Full Karly detail page.
- Open Karly demo-request dialog.

Use Chromium with desktop `1440 × 900` and mobile `390 × 844`, DPR `1`, locale
`ko-KR`, and timezone `Asia/Seoul`. Use the official
`mcr.microsoft.com/playwright:v1.63.0-noble` image pinned to registry digest
`sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27`.
The installed Playwright version, image version, and browser must agree.
Docker installation on the maintainer's Windows computer is not required;
canonical capture runs in CI.

The 12 baselines and full browser suite use an `actively-looking` fixture.
For `not-looking` delivery, Site Artifact sends that checked fixture from the
same revision to the visual gate. It builds and validates the separate
deployment artifact with `not-looking`. The integration test checks omissions
in an isolated inactive build during ordinary checks and in the exact inactive
artifact during delivery. Production smoke checks compare the rendered state
with that artifact.

Before capture, fix availability, theme, and initial scroll; wait for images
and `document.fonts.ready`; and verify that the expected CDN font loaded
successfully. A fallback-font screenshot is a failed precondition, not a new
baseline. Disable animations and hide the caret. Do not mask primary content.

Start with `threshold: 0.2` and `maxDiffPixels: 0`. Keep existing geometric and
CSS assertions: they explain layout intent, while pixel comparisons detect
changes across the rendered surface. Do not raise the tolerance to conceal a
failure.

Baseline updates are deliberate review operations:

1. Dispatch `.github/workflows/visual-tests.yml` for the intended source
   revision with `update-baselines: true`. It builds the site, runs in the same
   pinned container, returns an artifact, and never commits files.
   Before the new workflow is registered on the default branch, use the existing
   CI workflow entry point with the intended branch:
   `gh workflow run ci.yml --ref <branch> -f update-baselines=true`.
   This explicit manual run reuses the checked build artifact for capture;
   ordinary pull requests and pushes never update baselines. A manual update
   run reports `Baseline Candidates` instead of the required `Check`, so its
   success cannot approve uncommitted PNGs or satisfy the pull request gate.
2. Review expected/actual/diff images and record why each intended change is
   acceptable. Review newly added baselines as rendered images as well.
3. Copy only the accepted baseline PNGs into the repository. Commit them with
   their source change only through the normal approved Git workflow.
4. Compare against the accepted baselines twice in the fixed environment.
   Confirm that a temporary CSS change fails comparison and creates a diff,
   then remove the temporary change and verify success.

Repeat visual review when Playwright, the image digest, browser, or fonts
change. Never update baselines automatically after a failing test.
Diagnostics include expected/actual/diff images, traces, and HTML reports; CI
retains them for 14 days. Only reviewed baseline PNGs belong in Git.

## Reliability And Adoption Evidence

The owner accepted the 12 canonical PNGs on 2026-10-01 after reviewing the
fixed-container artifacts. [Baseline generation and validation](https://github.com/DragonTiger92/portfolio-ybkim/actions/runs/36684105247)
at `7cb01773a652083d29bd404e7ca8c082a66e249d` passed generation, two consecutive
12-test comparisons, and the intentional CSS-change probe with a failure and
diff. The images are stored in `tests/visual/baselines/`.

Before adoption, [PR CI](https://github.com/DragonTiger92/portfolio-ybkim/actions/runs/36684071386)
passed quality validation but failed visual comparison and required `Check`
because baselines were missing. [Isolated Site Artifact validation](https://github.com/DragonTiger92/portfolio-ybkim/actions/runs/36684840996)
also failed `Approve Site Artifact` after its build passed and visual comparison
failed. This exercised the actual fail-closed gates without invoking deployment.
Every proposed revision must still pass normal comparison against the committed
PNGs; baseline generation is not a substitute for that check.

CI allows at most one retry. A test that passes only on retry is still flaky:
track its name, failing revision, diagnostic artifact, and resolution. Do not
increase retries, add arbitrary sleeps, or suppress assertions to make a gate
green. Resolve timing through browser-observable readiness and deterministic
inputs.

The screenshot gate adoption criteria require all 12 canonical PNGs to exist,
two consecutive comparisons pass in the pinned container, the CSS-change
probe produces a failure and diff, and CI failure demonstrably blocks both the
required `Check` and delivery of Site Artifact. New or replaced baselines require
the same review and validation evidence before public claims are updated.

Visual and approval tooling comes from the calling workflow revision; candidate
`dist/` is downloaded and checked against its requested-revision manifest.
Historical revisions that do not match the reviewed baselines cannot pass this
new gate automatically. Use the existing owner-approved native rollback path
for known-good deployments; restoring a historical source through a fresh build
requires matching reviewed test evidence.

Related documents: [Development Workflow](development-workflow.md),
[GitHub Governance](../architecture/github-governance.md), and
[Pages Delivery](../operations/pages-delivery.md).

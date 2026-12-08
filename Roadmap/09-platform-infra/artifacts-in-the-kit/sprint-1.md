---
epic: artifacts-in-the-kit
sprint: 1
title: "The commands: config, new, check, publish"
risk: high
phase: In review
stories_total: 4
stories:
  - id: S1.1
    title: "Where artifacts go: artifacts.hub, asked once"
    as_a: "an agent in any Golden Frijoles project"
    i_want: "one setting that says where artifacts live, asked the first time it's needed"
    so_that: "I never guess a folder, and a stranger can choose a private repo or in-repo artifacts/"
    risk: low
    status: done
  - id: S1.2
    title: "artifact new <kind> \"title\""
    as_a: "an agent asked to make a mockup, report or deck"
    i_want: "one command that creates the folder, the card and the kind's starting page"
    so_that: "every artifact starts in the right place with a valid card"
    risk: low
    status: done
  - id: S1.3
    title: "artifact check: the hub's rules in the kit"
    as_a: "an agent about to publish"
    i_want: "the same checks the hub's check.py runs, in Node, with tests"
    so_that: "a bad card, an oversized page or a key-shaped string never reaches the hub"
    risk: high
    status: done
  - id: S1.4
    title: "artifact publish: check, render, thumbnail, supersede, push"
    as_a: "an agent who finished an artifact"
    i_want: "one command that checks it, proves it on a phone width, makes its thumbnail and pushes only its own files"
    so_that: "it's on the hub (and in Tally) within minutes, and old versions are marked superseded"
    risk: high
    status: done
---
# Artifacts in the kit — Sprint 1: The commands: config, new, check, publish

**Status:** ✅ built, in review

**Merged:** https://github.com/danybgoode/golden-frijoles/pull/477 (squash `ad84ac5`, 2026-12-08); every story below is in that one commit.

## Stories

### Story 1.1 — Where artifacts go: artifacts.hub, asked once ✅ (in `ad84ac5`)
**As an** agent in any Golden Frijoles project, **I want** one setting that says where artifacts live, asked the first
time it's needed, **so that** I never guess a folder, and a stranger can choose a private repo or in-repo `artifacts/`.
**Build:** an `artifacts` section in `lib/config.mjs` `SECTIONS`; registry rows `artifacts.hub` (askWhen
`first-artifact`: "Where should artifacts go: the path to a private hub repo's clone, or `artifacts` for a folder in this
repo?") and `artifacts.project` (default: the repo folder's name); `lib/artifact-hub.mjs` → `resolveHub({root, env})`:
`GF_ARTIFACTS_HUB` env → config → none (exit 7 with `GF-NEEDS-SETTING`). In-repo mode (`artifacts`, relative) appends
`artifacts/_private/` to `.gitignore` once. `~` expands.
**Acceptance:** `frijoles-kit config get artifacts.hub` is empty on a fresh repo; the first `artifact new` prints the
question once; after `config set artifacts.hub ~/dobby/artifacts` it resolves to that absolute path; in-repo mode adds the
`.gitignore` line exactly once. Unit tests cover env override, config, missing, in-repo, `~`.
**Risk:** low

### Story 1.2 — artifact new <kind> "title" ✅ (in `ad84ac5`)
**As an** agent asked to make a mockup, report or deck, **I want** one command that creates the folder, the card and the
kind's starting page, **so that** every artifact starts in the right place with a valid card.
**Build:** `lib/artifact-card.mjs` — the ONE definition: `SCHEMA = 'gf-artifact/1'`, the ten `KINDS`, the four `STATUSES`,
`slugify`, `artifactId(date, title, taken)` (collision → `-2`), `newCard({...})`, `validateCard(card, folder)`. Entry
`template/scripts/artifact.mjs` with subcommand `new <kind> "title" [--supersedes <id>] [--epic <slug>] [--repo owner/name]`:
writes `<hub>/<project>/<id>/artifact.json` (status `draft`, author from `GF_AGENT`/`claude-code`) + `index.html` from the
kind's template (a minimal placeholder per kind until S2.4 lands), prints the folder. Unknown kind → lists the ten, exit 2.
`repo` defaults to the git remote's `owner/name`.
**Acceptance:** `frijoles-kit artifact new mockup "Checkout v2"` prints `<project>/<today>-checkout-v2/` and `artifact
check` on it passes; running it twice gives `-2`; `artifact new poster "x"` exits 2 listing the kinds. Unit tests on
`artifactId`, `slugify` (accents, punctuation, length 60), `newCard`.
**Risk:** low

### Story 1.3 — artifact check: the hub's rules in the kit ✅ (in `ad84ac5`)
**As an** agent about to publish, **I want** the same checks the hub's `check.py` runs, in Node, with tests, **so that** a
bad card, an oversized page or a key-shaped string never reaches the hub.
**Build:** `lib/artifact-check.mjs` (pure, takes a reader): card fields/values, id = folder, project = parent, entry
exists, viewport warning, budgets (text ≤ 2 MB; media ≤ 15 MB, warn at 5; base64 `data:` URIs in text files > 256 KB count
as media), key-shaped strings (the same pattern list, placeholder allow-list `demo|example|fake|placeholder|xxxx`), `.env`
files, `node_modules`, loose files in a project folder, lineage (`supersedes` must exist; a superseded id can't still be
`current`), `-vN` names warn unless tagged `adopted`. Subcommand `check [<project>…]`, exit 1 on errors.
**Acceptance:** run against `~/dobby/artifacts` it reports the same totals as `check.py` (99 artifacts, 0 errors, the same
warnings); fixtures pin: a valid card, an invalid card (each error message), a planted `sk_live_…` key (error) and a
`demo` one (ignored), a 4.5 MB page that is 4.4 MB base64 (passes), a superseded-but-current pair (error).
**Risk:** high (the secret scan is a security boundary)

### Story 1.4 — artifact publish: check, render, thumbnail, supersede, push ✅ (in `ad84ac5`)
**As an** agent who finished an artifact, **I want** one command that checks it, proves it on a phone width, makes its
thumbnail and pushes only its own files, **so that** it's on the hub (and in Tally) within minutes, and old versions are
marked superseded.
**Build:** `lib/chrome.mjs` → `findChrome({env, exists})` (`CHROME_PATH`, the macOS app bundles for Chrome/Chromium/Canary,
`google-chrome`, `chromium`, `chromium-browser` on `PATH`) and two spawns behind an injectable runner: `measureOverflow(file)`
(a temp probe page with a 375 px iframe, `--headless=new --allow-file-access-from-files --dump-dom`, reads
`scrollWidth`) and `screenshot(file, out)` (`--window-size=1280,960 --force-device-scale-factor=0.375 --screenshot`,
→ `thumb.png`). Subcommand `publish <id|path> [--no-push] [--message <m>]`: check (errors stop) → if Chrome: overflow > 0
is an error naming the width, else `thumb.png` (warn if > 60 KB) · no Chrome: a warning per skipped step → status `draft`
→ `current`, `updated` today → each id in `supersedes` set to `superseded` → hub mode: `git -C <hub> pull --rebase` (refuse
when the project folder has uncommitted changes that aren't ours) → `git add` the artifact folder + the superseded cards
only → commit `<project>: <title> (artifact publish)` → push; one retry after a rebase on rejection; a denied git call
prints the allow rule to add (`Bash(git -C <hub> *)`). In-repo mode: stop after the files, print "commit it with your PR".
**Acceptance:** with Chrome: an overflowing fixture fails with its width; a good one gets `thumb.png` ≤ 60 KB. Without
Chrome (`CHROME_PATH=/nonexistent`, PATH stripped): two warnings and still publishes. Old version becomes `superseded`;
`git show --stat HEAD` lists only the artifact folder + that card; a simulated push rejection retries once. Unit tests
stub the runner and git; one opt-in test (`GF_TEST_CHROME=1`) uses the real browser.
**Risk:** high (it pushes to a remote and decides what is committed)

## Sprint QA
- **unit specs:** `template/scripts/artifact.test.mjs`, `lib/artifact-card.test.mjs`, `lib/artifact-check.test.mjs`,
  `lib/artifact-hub.test.mjs`, `lib/chrome.test.mjs`, all in skills-ci (`node --test`). Fixtures under
  `template/scripts/fixtures/artifacts/`.
- **browser smoke owed:** yes, to Daniel: the real Chrome render on his Mac (step 4 below). CI has no Chrome; the
  browser seam is stubbed there.
- **deterministic gate:** this repo's gate (`npm run lint`, `typecheck`, the kit's unit suite, `node scripts/check-release.mjs`,
  `node scripts/plugin-checksums.mjs --check`) green before merge.

## Sprint 1 — Smoke walkthrough (do these in order)
Env: your Mac, any project with `golden-frijoles.config.json` (e.g. `~/dobby/tally`). Kit: the version this sprint releases.

1. In `~/dobby/tally`, run `npx -y @golden-frijoles/kit@<new> artifact new mockup "Smoke test"`
   → it asks once where artifacts go; answer `~/dobby/artifacts`; it prints `tally/<today>-smoke-test/`.
2. Run `npx -y @golden-frijoles/kit@<new> artifact check tally`
   → `ok · N artifact(s)` with no errors.
3. Open `~/dobby/artifacts/tally/<today>-smoke-test/index.html` by double-click
   → the mockup starter page opens, readable.
4. Run `npx -y @golden-frijoles/kit@<new> artifact publish <today>-smoke-test`
   → `✓ card · … · 390 px ok · thumb · pushed <sha>`; `thumb.png` exists in the folder.
5. Open https://github.com/danybgoode/artifacts/tree/main/tally on the phone
   → the smoke-test folder is there, its card says `status: current`.
6. Clean up: set the card's status to `archived` and publish again (or delete the folder in a hub commit).

If any step fails, note the step number + what you saw — that's the bug report.

**Smoke run 2026-12-08 (builder, `npx -y @golden-frijoles/kit@1.18.0`, hub set by `GF_ARTIFACTS_HUB`):** 1 ✅
`tally/2026-12-08-smoke-test/` · 2 ✅ `ok · 1 artifact(s)` · 3 ✅ starter page readable · 4 ✅ `✓ card ok · 390 px ok ·
thumb · pushed to the hub`, thumb.png 14 KB · 5 ✅ on GitHub, `status: current` · 6 ✅ archived and republished (in the hub),
status stays `archived`. Step 1's "asks once" was not exercised (the env var answered it).


---
title: "Artifacts in the kit — rule #7 as commands, and the kit's own generators write to the hub"
slug: artifacts-in-the-kit
status: scaffolded
area: "09"
type: chore
appetite: M
underwritten_by: wave-2026-12
risk: high
epic: "09-platform-infra/artifacts-in-the-kit"
build_order: 105
updated: 2026-12-07
intent_ask: verbatim   # verbatim = the product owner's own words below · proxy = reconstructed after the fact
hypothesis: "Today every agent leaves what it makes wherever it happens to be working, and even the kit's own generators write beside the code, so artifacts scatter into fourteen homes and stale snapshots that never reach the phone. Put the rule into the kit's commands and generators, and every mockup, sketch and one-pager lands in the hub with a card, ready to open anywhere. We'll know when every artifact added to the hub in the 30 days after shipping came through artifact publish."
persona: "The maker running several products with coding agents (Daniel today; any Golden Frijoles founder tomorrow), who reads what agents made on the phone"
grounded: false        # true = traced to a North Star input with a target · false = funded anyway (say why below) · null = Bug/Chore
grounded_reason: "Operating discipline for the maker's own portfolio, shipped to every kit user; it moves none of proven_bets' inputs, and Daniel approved it as part of the frijoles-menu-and-tally-cockpit design (R1–R5, D1–D5)."
target_metric: "share of artifacts added to the hub through artifact publish"
target_from: 0
target_to: 100
read_date: null        # when we read it, YYYY-MM-DD; null = 30 days after shipping
flag_key: null         # the flag, if Stage 6b decided one (`<domain>.<feature>_enabled`); the scaffold copies it
target_segment: null   # the bet's TARS target segment: `everyone`, or a key the project defines (`frijoles segments define power-users --event <e> --min <n> --days <d>`) · null = not measured
adopted_event: null    # the event that means "adopted" (Stage 6b, Measure) · null = not measured
retained_event: null   # the repeat that means "retained" · null = the adoption event again
retention_days: null   # the retention window in days (1–90) · null = 7
satisfied_event: null  # optional: the event that means "satisfied" (a rating) · null = not measured
satisfied_min_score: null  # with satisfied_event: satisfaction_rated, the score (1–5) that counts as satisfied · null = 4
intent_match: 86
---

# Pitch — Artifacts in the kit

Moves · Tests: neither — operating discipline for the maker's portfolio, shipped to every kit user (not grounded; see `grounded_reason`).

## The ask, as given

> one thing that we have done very loosly is building local artifacts and keeping them anywhere on either repo, lets make that part of our scaffolding or suggested folder structure so they are always in the same place and use the same primitives. we have done so many im sure we can extract templates easily to be filled out and adapted on the spot.

> about the artifacts, could we create a private github repo where we could host them all and male it part of the golden frijoles rules? then tally reads from there. i usually use tally on mobile so its important to have these avialble there

> refine epic A

### Claims
1. Artifacts are always made in the same place, by every agent, as part of the scaffolding.
2. They use the same primitives (one card, one set of kinds, one way to publish).
3. Templates extracted from the many we've made, filled out and adapted on the spot.
4. It is part of the Golden Frijoles rules.
5. They live in the private hub repo, which Tally reads, so they can be opened on the phone.

**Teach-back:** yes — "You want rule #7 built into the kit, so every agent in every project puts artifacts in the hub the same way, generated ones included, instead of improvising per repo. Right?" (Daniel answered "refine epic A" after approving R1–R5 and D1–D5, and chose M, ask-once and Chrome-if-present at Stage 1.5.)

## Problem

Rule #7 exists today as prose (golden-frijoles AGENTS.md, PR #476) plus two scripts that live only in the hub
(`scripts/check.py`, `scripts/adopt.py`). An agent in any other project has to find the hub's README, hand-write a card,
run a Python checker and remember to push. Worse, much of what we make is **generated**: the strategy coach's
`one-pagers.mjs` renders into `Roadmap/00-strategy/one-pagers/`, `sketch-render.mjs` into a temp file, and the
portfolio's own pipelines (organic-build.py, schedule.mjs, build.py, datos_maqueta.py) into their repos. The 2026-12-07
adopt could only **snapshot** those, so they will drift from the hub the next time they run. Without the rule in the
kit's commands and generators, the 14 homes grow back.

## Appetite
M — two sessions. Sprint 1: the commands. Sprint 2: the generators, adopt, the templates and the rule in the template.
quote: $15–33 (M, n=28, p25–p75)

## Outcome & signal
After this ships, an agent in any Golden Frijoles project runs `frijoles-kit artifact new <kind> "<title>"`, fills the
page, runs `frijoles-kit artifact publish <id>`, and the artifact is in the hub (or the project's `artifacts/`) with a
valid card, a thumbnail and a phone check, within a minute. The strategy coach's one-pagers and refine's sketches land in
the hub without the agent doing anything extra. Daniel tests it by asking an agent in a fresh session for a mockup and
seeing it in the hub's git log, published by the kit, then opening it from GitHub on the phone (Tally's Library is a
separate plan, tally#76).

## Stage-2.5 bucket
**light-enhancement.** The rule, the card schema (`gf-artifact/1`), the checker and the adopt tool already exist and were
proven on 99 real artifacts across 11 projects. This moves them into the kit (Node, zero dependencies), adds the two
commands agents call, and points the kit's two generators at them.

## Bill of materials (What / Why)

| What | Why |
|---|---|
| `artifacts.hub` config key, asked once | one place says where artifacts go; strangers choose hub or in-repo |
| `lib/artifact-card.mjs` (schema, kinds, statuses, validate) | one definition every command and Tally share |
| `artifact new <kind> "title"` | agents stop hand-writing folders and cards |
| `artifact check` (port of check.py) | the same rules everywhere, in Node, tested |
| `artifact publish` | one step: check, render, thumbnail, supersede, push |
| Chrome-if-present render (390 px, thumb.png) | phone-first is checked, not promised; no new dependency |
| `artifacts adopt` (port of adopt.py) | other kit users can clean up their own 14 homes |
| one-pagers.mjs + sketch-render → hub | generated artifacts stop drifting into snapshots |
| 10 kind templates | the "templates to fill out" the ask names |
| rule #7 in template AGENTS.md | every new project gets the rule on day one |

## Scope
**In v1:**
- The `artifacts` config section and `artifacts.hub` (a path: a hub clone, or `artifacts/` in the repo), asked once at the
  first `artifact new`. In-repo mode writes a `.gitignore` line for `artifacts/_private/`.
- `artifact new | check | publish` and `artifacts adopt` as kit scripts (`template/scripts/artifact.mjs`, `artifacts-adopt.mjs`), pure seams in `lib/` with unit tests.
- The project folder name: `artifacts.project` (default: the repo folder name; this repo sets `goldenfrijoles`).
- `publish`: check → render at 390 px with local Chrome/Chromium if found (overflow = error; no browser = a warning) →
  `thumb.png` (480 px wide) → set superseded cards → `git pull --rebase` → add **only** the artifact's folder and the cards it
  superseded → commit → push. Retry once on a push race. In-repo mode stops before git (the project's own PR flow owns it).
- `one-pagers.mjs`: with a hub configured, its default output is three `one-pager` artifacts (one per sheet, each
  superseding the last), then `publish`. `--out <dir>` keeps today's behaviour.
- refine's sketch step (`intent-and-visuals.md`): `sketch-render.mjs <seed> --artifact` writes a `sketch` artifact with
  `epic: <slug>` and publishes it; the temp-file default stays for a quick look.
- 10 kind templates (`template/scripts/artifact-templates/<kind>.html`): self-contained, phone-first, light and dark,
  each traced to the exemplar it came from.
- Rule #7 in `template/AGENTS.md`, worded around `artifacts.hub`; `setup` mentions `artifact new` in its routing table;
  the hub's `check.py` and `adopt.py` become thin pointers to the kit.

**Out of v1 (no-gos):**
- The portfolio's own generators (horroroftoday organic-build.py + fund-cards.mjs, Miyagi us-board/schedule.mjs,
  videovision build.py, dineros datos_maqueta.py): each becomes a one-story chore in its own repo after this ships.
- Tally's Library (tally#76) and the env Vault (pinned).
- `report` and `smoke` writing through `artifact new` (smoke evidence and PMO packets are next, once the commands are proven).
- WebP thumbnails, GitHub Actions on the hub, LFS, a hosted viewer.
- Moving the remaining snapshots (Miyagi campaign boards, horroroftoday decks, dineros diseno).

## Rabbit holes
- **The browser.** The kit has zero dependencies, and `live-smoke` drives the app's own Playwright, so there is nothing to
  reuse. Decided: look for Chrome/Chromium on the usual paths (macOS app bundle, `google-chrome`, `chromium`,
  `chromium-browser`, `CHROME_PATH`), run `--headless=new`. The 390 px check loads the artifact in a 375 px iframe from
  a probe page and reads `scrollWidth` through `--dump-dom` (the method proven on 2026-12-07); the thumbnail is
  `--screenshot` at 1280 px with `--force-device-scale-factor=0.375`. No browser = a warning naming the check skipped.
  Do not reach for Playwright or Puppeteer.
- **Pushing from a script.** `publish` adds only its own paths (never `-A`), pulls with rebase first, and refuses when the
  hub has unrelated uncommitted changes in the same project folder. It never force-pushes. Auto mode may still ask the
  human the first time (the 2026-12-07 classifier blocks); the command prints the exact one-liner to allow it.
- **Two checkers.** `check.py` in the hub and `artifact check` in the kit must not disagree. The kit becomes the source of
  truth; `check.py` shrinks to `npx -y @golden-frijoles/kit artifact check "$@"` so agents without Node are the only ones who lose.
- **base64 media.** Count `data:` URIs as media, not text (the landing-lore lesson): a 4.5 MB page with 4.4 MB of inline images passes.
- **Generators that regenerate.** A re-render must supersede, not duplicate: same lineage key (the sheet's name) → new
  folder only when the content changed (hash), else no-op.

## What already exists (reuse, don't rebuild)
- `danybgoode/artifacts`: `README.md` (the rule, `gf-artifact/1`, the kinds), `scripts/check.py` (validation incl. text vs
  media budgets, base64 as media, key-shaped strings with a placeholder allow-list), `scripts/adopt.py` (homes, lineage by
  `-vN`, kind guess, `--exclude/--only/--bundle`, title/summary from the page). 99 artifacts to test against.
- `template/scripts/lib/config.mjs` (`SECTIONS`, `getKey`, `setKey`, `findSecrets`) and `lib/config-registry.mjs`
  (`askWhen`, the GF-NEEDS-SETTING prompt) for `artifacts.hub`.
- `lib/project-root.mjs`, `lib/is-main.mjs` (every entry guards main), `kit/bin.mjs` (dist scripts are commands; nothing to register).
- `template/scripts/one-pagers.mjs` (`--out` already exists) and `sketch-render.mjs` (`--out` already exists).
- `lib/frontmatter-stamp.mjs` / existing JSON writers for the card.
- The design doc: `artifacts/goldenfrijoles/2026-12-07-frijoles-menu-and-tally-cockpit` (section 3).
- `scripts/plugin-checksums.mjs`, `scripts/check-release.mjs`, `skills/RELEASING.md` (this is a plugin + kit release).

## Visuals

```mermaid
flowchart LR
  A([Agent in a GF project]) -- "artifact new / publish" --> K[frijoles-kit]
  G1[one-pagers.mjs] -- renders --> K
  G2["sketch-render.mjs --artifact"] -- renders --> K
  K -- "reads artifacts.hub" --> C[(golden-frijoles.config.json)]
  K -- "check · 390px · thumb (local Chrome if present)" --> K
  K -- "pull --rebase · commit own paths · push" --> H[(danybgoode/artifacts)]
  K -. "in-repo mode" .-> R[(project/artifacts/)]
  H -- "git fetch every 2 min (tally#76)" --> T[Tally Library]
  T --> P([Daniel's phone])
```

A run, as an agent sees it (three real-looking rows):

| Command | Prints | Writes |
|---|---|---|
| `frijoles-kit artifact new mockup "Checkout v2"` | `goldenfrijoles/2026-12-08-checkout-v2/` · mockup template | card (draft) + `index.html` |
| `frijoles-kit artifact publish 2026-12-08-checkout-v2` | `✓ card · 41 KB text · 390 px ok · thumb · pushed 3f2a1c9` | card (current), `thumb.png`, a hub commit |
| `node scripts/one-pagers.mjs` (hub configured) | `3 one-pagers → goldenfrijoles/ (2 superseded, 1 unchanged)` | 2 new folders, 2 cards superseded |

## UX heuristics & rails check
- **CI guards covering this surface:** skills-ci (unit tests of `template/scripts/*.test.mjs`, the kit's dist closure),
  `check-release.mjs` (version must move), `plugin-checksums.mjs`, the skill-advert renderer.
- **Audits-lens findings that apply:** none found for kit CLIs.
- **Design-language debt (if any):** the kind templates use neutral tokens with a light/dark pair; no brand colours.

## Kill-switch / runtime gate (risk:high only — Stage 6b)
**Carve-out, no flag:** it's a CLI in a versioned package. The switch is the version: a consumer pins the previous kit, and
a bad release is reverted and re-bumped (`skills/RELEASING.md` → Pinning and rollback). Measure: not instrumented through
Golden Frijoles; the read is the hub's git log (commits whose message the kit stamps `artifact publish`).

## Acceptance criteria
- **S1.1** `frijoles-kit config get artifacts.hub` prints nothing until set; the first `artifact new` asks once ("a separate
  private repo (path to its clone) or artifacts/ in this repo?") and saves it; in-repo mode adds `artifacts/_private/` to
  `.gitignore` once. Unit tests cover the resolver (config, env override, in-repo fallback).
- **S1.2** `artifact new <kind> "title" [--supersedes <id>] [--epic <slug>]` creates `<hub>/<project>/<YYYY-MM-DD-slug>/` with a
  valid draft card and the kind's template; an unknown kind lists the ten; an existing id gets `-2`.
- **S1.3** `artifact check [<project>]` gives the same verdict as `check.py` on all 99 hub artifacts (a test pins three
  fixtures: valid, invalid card, planted fake key; plus a 4.5 MB base64 page that passes).
- **S1.4** `artifact publish <id>`: on a machine with Chrome, an overflowing page fails with its width and a good page gets a
  `thumb.png` ≤ 60 KB; without Chrome it warns and still publishes; old versions become `superseded`; only the artifact's
  folder and those cards are committed; a push race retries once; in-repo mode stops before git and says so.
- **S2.1** With a hub configured, `node scripts/one-pagers.mjs` publishes three one-pager artifacts; re-running with no
  change writes nothing; a changed sheet supersedes its predecessor. `--out` behaves as today.
- **S2.2** `sketch-render.mjs <seed> --artifact` publishes a `sketch` with `epic` set; refine's `intent-and-visuals.md` says so.
- **S2.3** `artifacts adopt <repo> --project <id>` reproduces `adopt.py`'s dry run on golden-frijoles' history fixture and
  on a temp repo with `-v2…-v6` files; it only copies.
- **S2.4** Ten templates pass `artifact check` with zero warnings and render at 390 px with no overflow.
- **S2.5** `template/AGENTS.md` carries rule #7; `setup` routes "make me a mockup/report/deck" to `artifact new`; the hub's
  `check.py`/`adopt.py` point at the kit; version bumped, CHANGELOG, `SHA256SUMS`.
- **Smoke (Daniel):** in a fresh session in any project, ask for "a one-page mockup of X", and find it in the hub, published
  by the kit, openable from GitHub on the phone.

## Open risks / research
- Chrome's `--dump-dom` + iframe probe needs `--allow-file-access-from-files`; proven locally on 2026-12-07 (Chrome on
  macOS). Linux CI has no Chrome: tests stub the browser seam; the real render is the smoke's job.
- The auto-mode classifier blocked agent git writes in `~/dobby/artifacts` until a user allow rule was added; `publish`
  must print the rule to add rather than retry.
- Hub size: 99 artifacts ≈ 110 MB today with media; budgets keep it far below GitHub's limits. Revisit at 1 GB.

## Intent match

_Advisory and uncalibrated (intent-match D1, D3): it can add a step, never block one. Regenerate with `node scripts/intent-match.mjs <this seed> --write`._

```text
Intent match — Roadmap/00-ideas/seeds/artifacts-in-the-kit.md
  coverage in   0.82  (5 claims)
  coverage out  0.76  (10 criteria)
  clarity       0.86  (10 criteria)
  teach-back    1.00  (yes)
  agreement     pending  (the optional reader at the architecture lock)
  why story     0.23  (advisory, not in the total: rewrite the Why as a story)
Total 86 / 100 — uncalibrated · signals: coverage in, coverage out, clarity, teach-back
Band: build (placeholder bands: 80 build · 60 resolve follow-ups · below 60 sketch or spike)
Gaps: none
```

<!-- intent-match: {"coverage_in":0.82,"coverage_out":0.76,"clarity":0.858,"teach_back":1,"total":86} -->

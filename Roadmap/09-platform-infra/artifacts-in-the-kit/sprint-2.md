---
epic: artifacts-in-the-kit
sprint: 2
title: "Generators, adopt, templates and the rule"
risk: high
phase: In review
stories_total: 5
stories:
  - id: S2.1
    title: "Strategy one-pagers publish themselves"
    as_a: "a founder whose strategy coach renders the three one-pagers"
    i_want: "them published to the hub as one-pager artifacts, superseding the last render"
    so_that: "they're on my phone and never drift as stale copies in the repo"
    risk: low
    status: done
  - id: S2.2
    title: "Refine's sketches publish with their epic"
    as_a: "a founder reviewing a refined idea"
    i_want: "sketch-render --artifact to publish the sketch, tagged with its epic"
    so_that: "I see the sketch next to the epic instead of in a temp file"
    risk: low
    status: done
  - id: S2.3
    title: "artifacts-adopt moves into the kit"
    as_a: "a kit user with artifacts scattered across a repo"
    i_want: "the hub's adopt tool as a kit command, dry run by default"
    so_that: "I can bring my own homes into one place the way we did on 2026-12-07"
    risk: low
    status: done
  - id: S2.4
    title: "Ten kind templates, taken from our best"
    as_a: "an agent starting an artifact"
    i_want: "a phone-first starting page for each of the ten kinds"
    so_that: "I fill out and adapt a proven layout instead of starting blank"
    risk: low
    status: done
  - id: S2.5
    title: "The rule in every new project, and the release"
    as_a: "an agent in a project that adopts Golden Frijoles"
    i_want: "rule #7 in AGENTS.md from day one and setup routing me to artifact new"
    so_that: "I follow it without anyone telling me"
    risk: high
    status: done
---
# Artifacts in the kit — Sprint 2: Generators, adopt, templates and the rule

**Status:** ✅ built, in review

**Merged:** https://github.com/danybgoode/golden-frijoles/pull/477 (squash `ad84ac5`, 2026-12-08); every story below is in that one commit.

## Stories

### Story 2.1 — Strategy one-pagers publish themselves ✅ (in `ad84ac5`)
**As a** founder whose strategy coach renders the three one-pagers, **I want** them published to the hub as one-pager
artifacts, superseding the last render, **so that** they're on my phone and never drift as stale copies in the repo.
**Build:** `one-pagers.mjs`: when `artifacts.hub` resolves and no `--out` is given, each sheet (canvas, persona poster,
value-proposition sheet) becomes an artifact whose lineage key is the sheet's name: render → content hash → if the current
artifact of that lineage has the same hash, no-op; else `artifact new one-pager … --supersedes <current>` + publish. The
`.md` twin rides along in the folder. `--out <dir>` and no-hub keep today's behaviour exactly. `strategy/SKILL.md` says so.
**Acceptance:** with a hub: first run publishes 3; a re-run with no strategy change writes nothing; editing one strategy
file and re-running supersedes exactly that sheet. `one-pagers.test.mjs` keeps passing; new tests cover the hash no-op
and the supersede.
**Risk:** low

### Story 2.2 — Refine's sketches publish with their epic ✅ (in `ad84ac5`)
**As a** founder reviewing a refined idea, **I want** `sketch-render --artifact` to publish the sketch, tagged with its
epic, **so that** I see the sketch next to the epic instead of in a temp file.
**Build:** `sketch-render.mjs <seed> --artifact`: renders as today, then `artifact new sketch "Sketch: <title>" --epic
<slug>` (superseding the seed's current sketch) and publish. Default (temp file) and `--out` unchanged.
`refine/references/intent-and-visuals.md` uses `--artifact` when a hub is set.
**Acceptance:** `--artifact` on a seed with a `surface` block publishes a `sketch` with `epic: <slug>`; a second run
supersedes the first; `sketch-render.test.mjs` still passes.
**Risk:** low

### Story 2.3 — artifacts-adopt moves into the kit ✅ (in `ad84ac5`)
**As a** kit user with artifacts scattered across a repo, **I want** the hub's adopt tool as a kit command, dry run by
default, **so that** I can bring my own homes into one place the way we did on 2026-12-07.
**Build:** `template/scripts/artifacts-adopt.mjs`, a port of the hub's `scripts/adopt.py`: the homes table, html + md where
marked, folders with `index.html` as one unit swallowing their children, `--bundle dir=entry`, `--exclude`/`--only` globs,
`-vN`/`final` lineages (newest current, chain through `supersedes`, ids keep `-vN`), dates from git (`--diff-filter=A
--follow`) else mtime, kind guess (with `\breview`), title/summary from `<title>`/`description`/`# `, sizes with base64 as
media and `node_modules` dropped, `--apply` copies only and writes cards tagged `adopted` with `adopted_from`.
**Acceptance:** on a temp repo fixture (`campaign/outbound.html`, `-v2`…`-v6`, an `index.html` folder, a 4 MB base64
page, a `node_modules` folder) the dry run prints the same plan `adopt.py` printed for landingdespacho's shape; `--apply`
writes cards that `artifact check` passes; nothing in the source repo changes.
**Risk:** low

### Story 2.4 — Ten kind templates, taken from our best ✅ (in `ad84ac5`)
**As an** agent starting an artifact, **I want** a phone-first starting page for each of the ten kinds, **so that** I fill
out and adapt a proven layout instead of starting blank.
**Build:** `template/scripts/artifact-templates/{report,prototype,mockup,deck,one-pager,sketch,creative,brand,release,kickoff}.html`
(kickoff and report may be `.md`): self-contained, viewport meta, neutral tokens on `:root` with a dark pair, no network,
each with an HTML comment naming the exemplar it came from (the design doc's section 3 table: e.g. deck ← horroroftoday
`2026-12-03-organic-launch`, one-pager ← the coach's sheets, release ← aomx release notes) and `{{TITLE}}`/`{{DATE}}`
placeholders `artifact new` fills. Replaces S1.2's placeholders.
**Acceptance:** `artifact new <kind>` for each kind, then `artifact check` → 0 errors, 0 warnings; each renders at 390 px
with no overflow (the opt-in Chrome test loops all ten).
**Risk:** low

### Story 2.5 — The rule in every new project, and the release ✅ (in `ad84ac5`)
**As an** agent in a project that adopts Golden Frijoles, **I want** rule #7 in AGENTS.md from day one and setup routing me
to `artifact new`, **so that** I follow it without anyone telling me.
**Build:** `template/AGENTS.md` gains rule #7 worded around `artifacts.hub` (hub or in-repo); `init.mjs`'s marked block
carries it for adopting repos; `setup/SKILL.md` routing table: "make me a mockup / report / deck / one-pager" →
`frijoles-kit artifact new`; the hub's `scripts/check.py` and `scripts/adopt.py` shrink to pointers that exec the kit
(`npx -y @golden-frijoles/kit@<v> artifact check "$@"`), and its README names the kit as the source of truth. Release:
`plugin.json` + `kit/package.json` bump, CHANGELOG section, `node scripts/plugin-checksums.mjs`, skill adverts re-rendered.
golden-frijoles' own `golden-frijoles.config.json` sets `artifacts.hub: ~/dobby/artifacts`, `artifacts.project: goldenfrijoles`.
**Acceptance:** `frijoles-kit init` on a bare temp repo writes AGENTS.md containing rule #7; `check-release.mjs` passes;
the release job publishes the new kit to npm and tags it; `npx -y @golden-frijoles/kit@<new> artifact --help` works from
any folder.
**Risk:** high (a plugin + kit release reaches every consumer)

## Sprint QA
- **unit specs:** `one-pagers.test.mjs` + `sketch-render.test.mjs` extended; `artifacts-adopt.test.mjs` (temp-repo
  fixture); a templates test (every kind → `artifact check` clean); `init.test.mjs` asserts rule #7.
- **browser smoke owed:** yes, to Daniel: the walkthrough below on his Mac and phone.
- **deterministic gate:** as sprint 1, plus the release checks (`check-release.mjs`, checksums, skill adverts).

## Sprint 2 — Smoke walkthrough (do these in order)
Env: your Mac with the released kit; `~/dobby/golden-frijoles` (hub configured) and your phone.

1. In `~/dobby/golden-frijoles`, run `node scripts/one-pagers.mjs`
   → it prints `3 one-pagers → goldenfrijoles/ (…)`; https://github.com/danybgoode/artifacts/tree/main/goldenfrijoles shows them.
2. Run it again
   → `nothing changed`; no new commit on the hub.
3. Run `npx -y @golden-frijoles/kit@<new> sketch-render Roadmap/00-ideas/seeds/<any seed with a surface block>.md --artifact`
   → a `sketch` artifact with that epic in its card, pushed.
4. Run `npx -y @golden-frijoles/kit@<new> artifacts-adopt ~/dobby/editorial-panfleto --project editorial-panfleto`
   → a dry-run table; nothing written.
5. Run `npx -y @golden-frijoles/kit@<new> artifact new deck "Smoke deck"` and open its `index.html` on the phone (via the hub after publish)
   → a readable deck starter at phone width.
6. In a fresh Claude Code session in any project, ask "make me a one-page mockup of X"
   → the agent uses `artifact new` / `publish`; the mockup appears in the hub.

If any step fails, note the step number + what you saw — that's the bug report.

**Smoke run 2026-12-08 (builder, kit 1.18.0):** 1 ✅ three one-pagers published (hub `4feafbf`, `10e569f`, `d9572fe`) ·
2 ✅ all three `unchanged`, no commit · 3 ✅ `board-sinks-and-scrumban` sketch, `epic` on its card, pushed `4a2d2f1`; a
re-render prints `unchanged` (the first seed tried, `account-from-the-terminal`, has a pre-sketch-specs block that no
longer parses: unrelated) · 4 ✅ dry-run table, 3 to copy, nothing written · 5 ✅ deck starter, `390 px ok`, pushed
`4661016`, then archived (`583d334`) · 6 ⏳ owed to Daniel (a fresh agent session in another project). Hub after:
kit `artifact check --all` and `check.py` both `ok · 105 artifact(s) · 19 warning(s)`.


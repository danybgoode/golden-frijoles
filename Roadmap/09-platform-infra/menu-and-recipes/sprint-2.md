---
epic: menu-and-recipes
sprint: 2
title: "S2 Recipes, doctor and the upgrade"
risk: low
phase: Shipped
stories_total: 3
stories:
  - id: S2.1
    title: "Recipes"
    as_a: "an agent setting up a repo"
    i_want: "`frijoles-kit add --recipe <name>`"
    so_that: "a project starts from a named set, not a yes/no"
    risk: low
    status: done
  - id: S2.2
    title: "menu doctor"
    as_a: "the next agent"
    i_want: "`frijoles-kit menu doctor`"
    so_that: "a module ordered but not wired is named"
    risk: low
    status: done
  - id: S2.3
    title: "Upgrade plan-lite to plan-epics, and setup asks for a recipe"
    as_a: "an agent whose project grew"
    i_want: "`frijoles-kit add plan-epics` to turn SLICES.md into seeds"
    so_that: "it upgrades instead of restarting"
    risk: low
    status: done
---
# The menu: modules and recipes — Sprint 2: S2 Recipes, doctor and the upgrade

**Status:** ✅ shipped

**Merged:** https://github.com/danybgoode/golden-frijoles/pull/484 (squash `30d6d11`, 2026-12-08); every story below is in that one commit.

## Stories
<!-- One block per story. Thinnest shippable slice first.
     Each story ALSO has an entry in the frontmatter `stories:` list above — that entry is what tools
     read (the build view, build-state.mjs); the prose below is what people read. Add both, and keep
     `stories_total` (here and in the epic README) equal to the number of entries.
     Story `status:` is planned | in-progress | done. The sprint's `phase:` is the executive ladder
     (Shaping | Locking architecture | Building | Verifying | In review | Shipped), WRITTEN at each
     cadence event. Name the story in each commit subject (`S2.1 …`): that is how the build view
     knows which story is in flight.
     Keep the heading shape `### Story 2.M — <title>` (this is what the status board counts).
     When a story ships, append ✅ + its commit ref to the heading, e.g.
       ### Story 2.1 — <title> ✅ <its commit>
     Note: the epic README frontmatter `status:` is the AUTHORITATIVE epic status; this ✅ marker only
     feeds the cosmetic per-sprint progress count, so a format slip can't mis-state shipped/not-shipped. -->

### Story 2.1 — Recipes ✅ (in `30d6d11`)
**As** an agent setting up a repo, **I want** `frijoles-kit add --recipe <name>`, **so that** a project starts from a named set, not a yes/no.
**Acceptance:** add --recipe weekend writes the base + plan-lite + handoff (+ tally pointer) and records recipe: weekend
**Risk:** low

### Story 2.2 — menu doctor ✅ (in `30d6d11`)
**As** the next agent, **I want** `frijoles-kit menu doctor`, **so that** a module ordered but not wired is named.
**Acceptance:** doctor names a module whose files are missing or that AGENTS.md never links; exits 1 then
**Risk:** low

### Story 2.3 — Upgrade plan-lite to plan-epics, and setup asks for a recipe ✅ (in `30d6d11`)
**As** an agent whose project grew, **I want** `frijoles-kit add plan-epics` to turn SLICES.md into seeds, **so that** it upgrades instead of restarting.
**Acceptance:** add plan-epics writes the Roadmap skeleton and one raw seed per slice, and leaves a pointer in SLICES.md; setup's route table offers the recipes
**Risk:** low

## Sprint QA
- **api spec(s):** `scripts/add.test.mjs` (7 specs: manifest, recipe, never-overwrite, usage errors, menu + doctor, the upgrade, linkRows) — kit rails, no app spec
- **browser smoke owed:** no: CLI only; the walkthrough runs on the published kit
- **deterministic gate:** `tsc --noEmit` + `npm run build` + Playwright `api` green before merge

## Sprint 2 — Smoke walkthrough (do these in order)
Env: an empty folder with `git init`, the released kit.

1. `npx -y @golden-frijoles/kit@<new> add --recipe weekend` → project.json, AGENTS.md, CLAUDE.md, Roadmap/SLICES.md, PROGRESS.md; config says recipe weekend.
2. `… menu doctor` → ok.
3. Add a slice to Roadmap/SLICES.md, run `… add plan-epics` → Roadmap/ skeleton plus a raw seed for each slice; SLICES.md points at them.

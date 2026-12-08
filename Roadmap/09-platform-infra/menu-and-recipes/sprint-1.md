---
epic: menu-and-recipes
sprint: 1
title: "S1 Modules and add"
risk: low
phase: Shipped
stories_total: 2
stories:
  - id: S1.1
    title: "The module manifest and the menu"
    as_a: "an agent adopting a repo"
    i_want: "`frijoles-kit menu` listing every module (what it's for, what it writes, what it needs) and marking what this repo ordered"
    so_that: "it orders on purpose"
    risk: low
    status: done
  - id: S1.2
    title: "add writes a module and records the order"
    as_a: "an agent"
    i_want: "`frijoles-kit add <module…>`"
    so_that: "a module is one command and the next agent can see it"
    risk: low
    status: done
---
# The menu: modules and recipes — Sprint 1: S1 Modules and add

**Status:** ✅ shipped

**Merged:** https://github.com/danybgoode/golden-frijoles/pull/484 (squash `30d6d11`, 2026-12-08); every story below is in that one commit.

## Stories
<!-- One block per story. Thinnest shippable slice first.
     Each story ALSO has an entry in the frontmatter `stories:` list above — that entry is what tools
     read (the build view, build-state.mjs); the prose below is what people read. Add both, and keep
     `stories_total` (here and in the epic README) equal to the number of entries.
     Story `status:` is planned | in-progress | done. The sprint's `phase:` is the executive ladder
     (Shaping | Locking architecture | Building | Verifying | In review | Shipped), WRITTEN at each
     cadence event. Name the story in each commit subject (`S1.1 …`): that is how the build view
     knows which story is in flight.
     Keep the heading shape `### Story 1.M — <title>` (this is what the status board counts).
     When a story ships, append ✅ + its commit ref to the heading, e.g.
       ### Story 1.1 — <title> ✅ <its commit>
     Note: the epic README frontmatter `status:` is the AUTHORITATIVE epic status; this ✅ marker only
     feeds the cosmetic per-sprint progress count, so a format slip can't mis-state shipped/not-shipped. -->

### Story 1.1 — The module manifest and the menu ✅ (in `30d6d11`)
**As** an agent adopting a repo, **I want** `frijoles-kit menu` listing every module (what it's for, what it writes, what it needs) and marking what this repo ordered, **so that** it orders on purpose.
**Acceptance:** menu prints the groups and the ordered modules from golden-frijoles.config.json
**Risk:** low

### Story 1.2 — add writes a module and records the order ✅ (in `30d6d11`)
**As** an agent, **I want** `frijoles-kit add <module…>`, **so that** a module is one command and the next agent can see it.
**Acceptance:** add writes only missing files, runs card init / init for command modules, points at the skill for skill modules, and records modules in the config; a second run changes nothing
**Risk:** low

## Sprint QA
- **api spec(s):** `scripts/add.test.mjs` (7 specs: manifest, recipe, never-overwrite, usage errors, menu + doctor, the upgrade, linkRows) — kit rails, no app spec
- **browser smoke owed:** no: CLI only; the walkthrough runs on the published kit
- **deterministic gate:** `tsc --noEmit` + `npm run build` + Playwright `api` green before merge

## Sprint 1 — Smoke walkthrough (do these in order)
Env: an empty folder with `git init`, the released kit.

1. `npx -y @golden-frijoles/kit@<new> menu` → the groups and modules, nothing ordered.
2. `… add decisions retros` → DECISIONS.md and retros/ written; `menu` now marks both.
3. Run step 2 again → nothing changes.

---
epic: project-card
sprint: 1
title: "S1 The card in the kit"
risk: low
phase: Shipped
stories_total: 3
stories:
  - id: S1.1
    title: "The gf-project/1 schema and card check"
    as_a: "the maker's agent"
    i_want: "a schema and `frijoles-kit card check`"
    so_that: "a card is either valid or says exactly what is wrong"
    risk: low
    status: done
  - id: S1.2
    title: "card init generates a card from what the machine knows"
    as_a: "an agent in a repo"
    i_want: "`frijoles-kit card init`"
    so_that: "the first card needs no typing"
    risk: low
    status: done
  - id: S1.3
    title: "card publish puts the merged card in the hub"
    as_a: "the maker"
    i_want: "`frijoles-kit card publish`"
    so_that: "Tally reads the card it already syncs"
    risk: low
    status: done
---
# Project card — Sprint 1: S1 The card in the kit

**Status:** ✅ shipped

**Merged:** https://github.com/danybgoode/golden-frijoles/pull/482 (squash `30d6255`, 2026-12-08); every story below is in that one commit.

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

### Story 1.1 — The gf-project/1 schema and card check ✅ (in `30d6255`)
**As** the maker's agent, **I want** a schema and `frijoles-kit card check`, **so that** a card is either valid or says exactly what is wrong.
**Acceptance:** check names a bad id, a missing name, a key-shaped string, and admin/contacts in a public repo's committed card
**Risk:** low

### Story 1.2 — card init generates a card from what the machine knows ✅ (in `30d6255`)
**As** an agent in a repo, **I want** `frijoles-kit card init`, **so that** the first card needs no typing.
**Acceptance:** in a repo with a git remote, init writes project.json with id, name, public URL and repo from git + Tally's sites.json + TENANTS; it never overwrites without --force
**Risk:** low

### Story 1.3 — card publish puts the merged card in the hub ✅ (in `30d6255`)
**As** the maker, **I want** `frijoles-kit card publish`, **so that** Tally reads the card it already syncs.
**Acceptance:** publish merges project.private.json (gitignored) and writes <id>/project.json in the hub, pushing only that path; artifact check accepts it
**Risk:** low

## Sprint QA
- **api spec(s):** `scripts/card.test.mjs` (8 specs: schema, public/private split, generator, init, publish, fail-closed visibility, stranded card) — kit rails, no app spec
- **browser smoke owed:** no: CLI only; the sprint's walkthrough runs on the published kit
- **deterministic gate:** `tsc --noEmit` + `npm run build` + Playwright `api` green before merge

## Sprint 1 — Smoke walkthrough (do these in order)
Env: a repo with a git remote, the released kit.

1. Run `npx -y @golden-frijoles/kit@<new> card init` → it prints the card it wrote (`project.json`).
2. Run `… card check` → `ok`.
3. Run `… card publish` → `✓ <id>/project.json · pushed <sha>`; the hub on GitHub shows it.

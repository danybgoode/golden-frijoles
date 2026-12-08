---
epic: project-card
sprint: 2
title: "S2 Backfill and Tally reads it"
risk: low
phase: Shipped
stories_total: 2
stories:
  - id: S2.1
    title: "Backfill: a card for every Tally site"
    as_a: "the maker"
    i_want: "a card for every project"
    so_that: "Tally's Overview is full on day one"
    risk: low
    status: done
  - id: S2.2
    title: "Tally serves the card and fills sites.json's identity from it"
    as_a: "the maker on the phone"
    i_want: "Tally to read each project's card"
    so_that: "the cockpit's Overview has it and sites.json stops disagreeing with the repos"
    risk: low
    status: done
---
# Project card — Sprint 2: S2 Backfill and Tally reads it

**Status:** ✅ shipped

**Merged:** https://github.com/danybgoode/golden-frijoles/pull/482 (squash `30d6255`, 2026-12-08); every story below is in that one commit.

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

### Story 2.1 — Backfill: a card for every Tally site ✅ (in `30d6255`)
**As** the maker, **I want** a card for every project, **so that** Tally's Overview is full on day one.
**Acceptance:** every Tally site id has <id>/project.json in the hub; repos with a clean tree get project.json committed
**Risk:** low

### Story 2.2 — Tally serves the card and fills sites.json's identity from it ✅ (in `30d6255`)
**As** the maker on the phone, **I want** Tally to read each project's card, **so that** the cockpit's Overview has it and sites.json stops disagreeing with the repos.
**Acceptance:** GET /api/projects/<id>/card returns the card (owner only); scripts/cards-to-sites.py --check reports no drift after a run
**Risk:** low

## Sprint QA
- **api spec(s):** tally `test/test_library.py` Cards + the owner-only route specs; the backfill itself ran against the real hub (12 cards)
- **browser smoke owed:** no for the API; the Overview that shows a card is cockpit-ia's, smoked there
- **deterministic gate:** `tsc --noEmit` + `npm run build` + Playwright `api` green before merge

## Sprint 2 — Smoke walkthrough (do these in order)
Env: Tally in production.

1. Open Tally → any project → (cockpit-ia's Overview, next epic) — until then, `curl` the owner API with a session: `/api/projects/<id>/card` returns the card.
2. In ~/dobby/tally run `python3 scripts/cards-to-sites.py --check` → `no drift`.

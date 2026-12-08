---
title: "Project card: one project.json per repo"
slug: project-card
status: scaffolded
area: "09-platform-infra"
type: feature
appetite: S
quote: "$8–19 (S, n=13, p25–p75)"
underwritten_by: wave-2026-12
risk: low
epic: "09-platform-infra/project-card"
build_order: 103
updated: 2026-12-08
intent_ask: verbatim
hypothesis: "Every project goes by four names, and its consoles, contacts and env homes live only in Daniel's head, so agents and Tally guess. One card per project, kept in its repo and read by Tally, gives every reader the same facts. We'll know when every Tally site has a card."
persona: "The maker running many products with agents, who reads Tally on the phone and hands work to agents in each repo"
grounded: false
grounded_reason: "Operating discipline for the maker's own portfolio, from the approved frijoles-menu-and-tally-cockpit design (epic 1, D3 as recommended); it moves none of proven_bets' inputs."
target_metric: "Tally sites with a published project card"
target_from: 0
target_to: 100
read_date: null
flag_key: null
target_segment: null
adopted_event: null
retained_event: null
retention_days: null
satisfied_event: null
satisfied_min_score: null
intent_match: null
---

# Pitch — Project card: one project.json per repo

Moves · Tests: neither — portfolio operations for the maker (the design's epic 1), not a product input.

## The ask, as given

> per project: admin URLs, repo URLs, contact emails, and an env vars section … continue with the remaining menu epics (project card, menu and recipes, cockpit IA)

### Claims
1. Each project states its admin URLs, repo URLs and contact emails in one place.
2. Tally shows them per project (the cockpit's Overview, epic cockpit-ia, reads them).
3. Agents can make and check the card with the kit.

**Teach-back:** yes — "You want one card per project with its names, URLs, repos and contacts, so Tally and agents stop guessing. Right?" (approved in the design, 7 Dec)

## Problem
The design's retro found four names per project (landingdespacho → danybgoode/miyagisanchez → despachobonsai), admin
consoles and contacts known only to Daniel, and Tally's `sites.json` disagreeing with the repos. D3 (approved as
recommended): the facts live in each repo's `project.json`, and Tally's identity fields come from the cards.

## Appetite
S. One schema, one kit command, a backfill, and Tally reading the cards from the hub it already syncs.

## Solution (bill of materials)
| What | Why |
|---|---|
| `gf-project/1` schema: id (Tally id, the join key), name, summary, folder, tenant, recipe, urls.public/admin, repos, contacts, env (where each env file lives, names only) | one shape every reader trusts |
| `frijoles-kit card init` (generates from git remote, Tally's sites.json, oracle-edge TENANTS.md), `card check`, `card publish` | the agent in the repo keeps it current; the kit checks it |
| `project.json` committed; admin URLs and contacts may sit in a gitignored `project.private.json` that `publish` merges | public repos (golden-frijoles) keep consoles and inboxes private |
| `card publish` writes the merged card to the hub as `<id>/project.json` | Tally already syncs the hub; no new infrastructure |
| Kit `artifact check` accepts `project.json` beside a project's artifacts | the hub's rules know the new file |
| Backfill: a card for every Tally site, published to the hub; `project.json` committed where the repo is clean | Tally's Overview is full on day one |
| Tally: `api/library.py` reads `<id>/project.json`; `scripts/cards-to-sites.py` fills sites.json's name/url/repo from the cards (keys and goals untouched) | sites.json stops disagreeing with the repos |

## Rabbit holes
- Env values: never. Names and where they live only (the Vault stays pinned).
- Regenerating the whole of sites.json: no — it holds key hashes, goals and probes; only identity fields come from cards.

## No-gos
- No secret values, no customers' personal data in a card (`card check` runs the artifact secret scan).
- No card in a public repo with admin URLs or contacts (check refuses it when the remote is public).

## Acceptance
- `frijoles-kit card init` in a repo writes a valid card from git + sites.json + TENANTS; `check` passes; `publish` lands it in the hub.
- Every Tally site has a card in the hub; Tally's `/api/projects/<id>/card` returns it (owner only).
- `scripts/cards-to-sites.py --check` in tally reports no drift.

## Reuse
`scripts/lib/artifact-hub.mjs` (resolveHub, assertHubReady), `artifact.mjs` (pushHub, sealedEnv), `lib/artifact-check.mjs`
(findSecrets), tally `api/library.py` (hub reader), the kit release chain.

## Risk
low (an additive kit command and docs; Tally's read is owner-only). QA: unit specs for schema/generator/merge; a real
backfill run; Tally spec for the card endpoint.

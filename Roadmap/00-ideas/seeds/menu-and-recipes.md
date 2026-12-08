---
title: "The menu: modules and recipes"
slug: menu-and-recipes
status: scaffolded
area: "09-platform-infra"
type: feature
appetite: M
quote: "$15–33 (M, n=29, p25–p75)"
underwritten_by: wave-2026-12
risk: low
epic: "09-platform-infra/menu-and-recipes"
build_order: 104
updated: 2026-12-08
intent_ask: verbatim
hypothesis: "The kit serves one set meal, so every light project improvises its own version and the next agent cannot tell what was chosen. A menu of modules with named recipes lets an agent order what fits, write the choice down, and upgrade later. We'll know when new projects start from a recipe."
persona: "The maker starting or adopting a repo with an agent, who wants only the parts of the framework that fit it"
grounded: false
grounded_reason: "Operating discipline for the maker's own portfolio and kit users, from the approved frijoles-menu-and-tally-cockpit design (epic 3); it moves none of proven_bets' inputs."
target_metric: "repos with a recipe or modules recorded in golden-frijoles.config.json"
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

# Pitch — The menu: modules and recipes

Moves · Tests: neither — the design's epic 3, operating discipline for the maker and kit users.

## The ask, as given

> Make it a "chinese menu" of building blocks and recipes so agents pick intentionally … continue with the remaining menu epics (project card, menu and recipes, cockpit IA)

### Claims
1. The framework's parts are modules an agent can order one by one.
2. Named recipes bundle modules for a kind of project.
3. The choice is written down so the next agent sees it, and a light module can be upgraded later.

**Teach-back:** yes — "You want agents to order the parts that fit a project from a menu or a set recipe, record the order, and upgrade later. Right?" (approved in the design, 7 Dec)

## Problem
The retro found 4 full, 6 light and 10 home-made versions of the framework across 20 repos: the kit has two sizes
(the whole template, or `init`), so each light version is improvised and nobody can tell what was chosen.

## Appetite
M.

## Solution (bill of materials)
| What | Why |
|---|---|
| A module manifest (`lib/modules.mjs`): id, group, what it's for, files it writes, what it needs, its upgrade, its doctor check | every dish has the same shape |
| Recipes: weekend, site, campaign, ops, game, product (base = card + agent-doc + artifacts) | the default for humans; à la carte is for agents |
| `frijoles-kit add <module…>` / `add --recipe <name>`: writes the module's files (never overwrites), runs its command (card → `card init`, plan-epics → `init`), records `recipe` + `modules` in golden-frijoles.config.json | ordering is one command and is written down |
| `frijoles-kit menu` (what's on it, what's ordered) and `menu doctor` (each ordered module's check, e.g. "retros ordered but AGENTS.md never links them") | the next agent sees the order and its gaps |
| Upgrade plan-lite → plan-epics: each slice in SLICES.md becomes a raw seed, with a pointer left behind | upgrade, don't restart |
| Setup asks for a recipe | the agent's first question |

## Rabbit holes
- Auto-detecting the recipe from the repo: setup proposes, the human (or agent) picks.
- Modules that already have a home (strategy, engine, tenant, smoke, review, report, tally): `add` points at their existing command or skill and records them, it doesn't reimplement them.

## No-gos
- Never overwrite a file a project already has.
- No new config shape beyond `recipe` and `modules` in golden-frijoles.config.json.

## Acceptance
- `frijoles-kit add --recipe weekend` in an empty repo writes the card, AGENTS.md + CLAUDE.md, the artifacts rule, SLICES.md and PROGRESS.md, and records the recipe; a second run changes nothing.
- `frijoles-kit menu` lists every module and marks the ordered ones; `menu doctor` names a missing link.
- `frijoles-kit add plan-epics` on a repo with SLICES.md writes the Roadmap skeleton and one raw seed per slice.

## Reuse
`init.mjs` (the Roadmap skeleton, never-overwrite), `card.mjs` (card init), `lib/config.mjs` (SECTIONS, setKey),
`lib/artifact-hub.mjs` (ruleLine), the kit release chain.

## Risk
low (an additive kit command; it writes only files that don't exist). QA: specs per module, recipe and the upgrade; the
sprint walkthrough on the published kit.

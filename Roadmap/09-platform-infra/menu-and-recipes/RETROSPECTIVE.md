# The menu: modules and recipes — Retrospective

_Closed: 2026-12-08_
_Intent: yes | mostly | no_
<!-- Did we build what the product owner meant? One word, THEIR answer: yes, mostly or no. Required by `epic-dod` only
     when the epic's seed or README carries a numeric `intent_match:` (intent-match D17); the calibration learns from
     it. Keep the line and leave exactly one of the three words between `_Intent: ` and the closing underscore. -->
_Quote vs actual: $15–33 (M, n=29, p25–p75) → ≈$9.40 (−72% vs the quote's top)_
_Crew (actual): claude-opus-5-5 ≈$9.40 · reviewers the fresh verifier (golden-frijoles:verifier) · prose Claude — cross review is deprecated; the verifier's four Should-fix items were fixed before merge._

## What shipped
Plugin + kit **1.21.0** (#484): the framework as 18 modules in five groups, each with one shape, and six recipes
(weekend, site, campaign, ops, game, product) on top of the base (card, agent-doc, artifacts). `frijoles-kit add
<module…> | --recipe <name>` writes only missing files, runs the module's kit command or names its skill, links what it
wrote from AGENTS.md and records `menu.recipe` / `menu.modules`; `frijoles-kit menu` and `menu doctor` show the order
and its gaps; `add plan-epics` turns a plan-lite repo's slices into raw seeds. Setup proposes a recipe.

## What went well
- Building on what existed (`init`, `card init`, `artifact rule`) kept `add` small: most modules are a file or a call.
- A real run in a scratch repo before review, and again on the published kit, exercised every story end to end.

## What we learned
- **A needed setting is not a success.** Folding `artifact rule`'s exit 7 into "ok" let a recipe report done with no
  artifacts rule written; pass the GF-NEEDS-SETTING protocol through and record the module only when it really landed.
- **"Needs" is sometimes "any one of".** Modelling report → plan-lite as a hard need put a slices plan into an epics
  repo; a need that is met by any of several modules must say so.
- **Edit a section, not a document.** A table inserter that didn't stop at the next heading wrote into the wrong table.

## Gaps / follow-ups
- Recipe detection (setup reading the repo and proposing one) is the agent's judgment, not code.
- Existing repos: none has recorded a recipe yet; `frijoles-kit add --recipe <name>` in each when it is next touched.

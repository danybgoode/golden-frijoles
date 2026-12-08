# Project card — Retrospective

_Closed: 2026-12-08_
_Intent: yes | mostly | no_
<!-- Did we build what the product owner meant? One word, THEIR answer: yes, mostly or no. Required by `epic-dod` only
     when the epic's seed or README carries a numeric `intent_match:` (intent-match D17); the calibration learns from
     it. Keep the line and leave exactly one of the three words between `_Intent: ` and the closing underscore. -->
_Quote vs actual: $8–19 (S, n=13, p25–p75) → ≈$18.11 (−5% vs the quote's top)_
_Crew (actual): claude-opus-5-5 ≈$18.11 · reviewers the fresh verifier (golden-frijoles:verifier) · prose Claude — cross review is deprecated; the verifier's four Should-fix items were fixed before merge._

## What shipped
- **Sprint 1 (plugin + kit 1.20.0, #482):** `gf-project/1` and `frijoles-kit card init|check|publish`. The card is
  generated from the git remote, Tally's `sites.json` and oracle-edge's `TENANTS.md`; admin URLs and contacts live in a
  gitignored `project.private.json` (required in public repos, and assumed when visibility is unknown); `publish`
  merges both into the artifacts hub as `<id>/project.json` and pushes only that path. The hub's checker accepts it.
- **Sprint 2:** a card for all 12 Tally sites in the hub; `project.json` merged into 11 repos by their own PRs (aomx#147
  after its required checks) and into this repo; Tally #86 serves `/api/projects/cards` and `/api/projects/<id>/card`
  and `scripts/cards-to-sites.py` keeps sites.json's identity in step (no drift). The cockpit's Overview (Tally #87)
  shows the card.

## What went well
- Publishing the card through the hub Tally already syncs meant no new infrastructure: the card reached the phone the
  same way artifacts do.
- Backfilling from throwaway worktrees on each repo's default branch kept 12 repos' own work untouched.

## What we learned
- **A heuristic that reads a leftover file lies with confidence.** `vercel.json` survived the move off Vercel, so the
  generator said Golden Frijoles' env lives on Vercel. Detect the link (`.vercel/project.json`), not the residue.
- **"Unchanged" must mean "the remote has it".** Comparing the working tree let a card committed by a failed push stay
  unpublished forever; compare with the upstream.
- **When a check can't tell, fail closed.** Unknown repo visibility now counts as public.
- **A pinned pointer is a release step.** The hub's check.py pins a kit version; a kit change to the rules is not done
  until the pin moves (1.18.0 → 1.20.0 here).

## Gaps / follow-ups
- Admin URLs and contacts: none yet; the generator cannot know them. Each repo's `project.private.json` + `card publish`.
- despachobonsai's card names the remote of `landingdespacho` (danybgoode/miyagisanchez); the VM tenant's repo is
  danybgoode/despachobonsaiVercel. A data edit for the owner.

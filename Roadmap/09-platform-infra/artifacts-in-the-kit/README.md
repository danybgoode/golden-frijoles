---
status: scaffolded   # AUTHORITATIVE epic status (SSOT) — scaffolded | in-progress | shipped | archived. Set shipped at epic close.
phase: Shaping       # the executive ladder — Shaping | Locking architecture | Building | Verifying | In review | Shipped.
                     # WRITTEN at each cadence event, never inferred. Shipped = merged AND deployed.
slug: artifacts-in-the-kit
title: "Artifacts in the kit"
area: 09-platform-infra
risk: high
type: chore
sprints_total: 2
stories_total: 9   # the sum of every sprint's stories_total — keep it in step when a story is added
intent_match: 86   # copied from the seed by scaffold-epic (intent-match); the reader at the lock may update it
quote_low_usd: 15    # ≈ API $ — copied from the seed's `quote:` by scaffold-epic (finops); null = not quoted, never 0
quote_high_usd: 33
quote_basis: "M, n=28, p25–p75"
hypothesis: "Today every agent leaves what it makes wherever it happens to be working, and even the kit's own generators write beside the code, so artifacts scatter into fourteen homes and stale snapshots that never reach the phone. Put the rule into the kit's commands and generators, and every mockup, sketch and one-pager lands in the hub with a card, ready to open anywhere. We'll know when every artifact added to the hub in the 30 days after shipping came through artifact publish."   # the result record — copied from the seed by scaffold-epic; null = no target (never an error)
target_metric: "share of artifacts added to the hub through artifact publish"   # which number: a North Star input key (grounded) or free text (not grounded)
target_from: 0   # from what, a number
target_to: 100       # to what, a number
read_date: null       # YYYY-MM-DD; null = 30 days after shipping, derived by the extract and never written back
verdict: null        # proven | disproven | unclear — stamped by `node scripts/epic-read.mjs --epic <slug> --write`
verdict_actual: null
verdict_evidence: null   # https:// link · north-star:<input>@YYYY-MM-DD · ab:<experiment> (unclear: the reason)
verdict_at: null
persona: "The maker running several products with coding agents (Daniel today; any Golden Frijoles founder tomorrow), who reads what agents made on the phone"   # for whom, doing which job — copied from the seed (grounded-bets D1)
grounded: false   # true = traced to a North Star input · false = funded anyway (reason below) · null = Bug/Chore or never asked
grounded_reason: "Operating discipline for the maker's own portfolio, shipped to every kit user; it moves none of proven_bets' inputs, and Daniel approved it as part of the frijoles-menu-and-tally-cockpit design (R1–R5, D1–D5)."   # only with grounded: false
flag_key: null   # the epic's flag, decided at refine Stage 6b and copied from the seed; null = no flag. The epic page shows its state
target_segment: null   # the bet's measurement (one-bet-wired D1), copied from the seed: TARS target segment
adopted_event: null
retained_event: null
retention_days: null
satisfied_event: null
satisfied_min_score: null   # the score (1–5) a satisfaction_rated answer needs to count as satisfied · null = 4
build_order: 105     # integer position in the ONE global build sequence — the SSOT once the epic
                     # exists (the seed's value is only a fallback). Fill it in at the betting
                     # table; plain integers, no "#2a" suffixes. See 00-ideas/README.md → Ordering.
---

# Epic: Artifacts in the kit

> **Area:** 09-platform-infra · **Risk:** high · **Class:** Chore · **Scope seed:** [`00-ideas/seeds/artifacts-in-the-kit.md`](../../00-ideas/seeds/artifacts-in-the-kit.md)
<!-- Class (above) is the Stage-2 classification: Feature, Spike, Bug, or Chore — see SKILL.md's
     Stage 2 table; sourced from scaffold-epic.mjs's --type flag (a fixed 4-value enum, not free
     text — a longer description belongs in the Why section below, not here; this comment never names
     that heading literally, so an edit anchored on it cannot land inside the comment).
     Optional: if this epic was ALSO tagged with an archetype at refining (see spike-role-archetypes.md),
     append " · **Archetype:** <Prototyper|Builder|Sweeper|Grower|Maintainer>" after Class. Omit entirely
     for the Builder default — untagged is fine.
     Scope-seed link: always points at seeds/ — lifecycle lives in the seed's `status:` frontmatter, not
     in a folder path (see 00-ideas/README.md). If this epic was scaffolded from a doc that has no seeds/
     entry, link that doc instead and migrate it to seeds/ when convenient — don't fabricate a seeds/ file
     that doesn't exist. -->

## Why
Today every agent leaves what it makes wherever it happens to be working, and even the kit's own generators write beside
the code, so artifacts scatter into fourteen homes and stale snapshots that never reach the phone. Put rule #7 into the
kit's commands and generators, and every mockup, sketch and one-pager lands in the hub with a card, ready to open
anywhere. We'll know when every artifact added to the hub in the 30 days after shipping came through `artifact publish`.

## Platform-first note
No product data is involved: this is kit tooling (rule #1, the growth engine, is untouched). The system of record is the
artifacts hub (`danybgoode/artifacts`, `gf-artifact/1` cards), which already holds 99 adopted artifacts; this epic moves
its rules into the kit rather than inventing new ones. Configuration goes through the kit's one config seam
(`lib/config.mjs`), never a new file.

## What already exists (reuse, don't rebuild)
- The hub: `README.md` (the rule, `gf-artifact/1`, kinds, statuses), `scripts/check.py`, `scripts/adopt.py`, 99 artifacts to test against.
- `skills/template/scripts/lib/config.mjs` (`SECTIONS`, `getKey`, `setKey`) + `lib/config-registry.mjs` (`askWhen`, GF-NEEDS-SETTING).
- `lib/project-root.mjs`, `lib/is-main.mjs`; `kit/bin.mjs` runs any `dist/<name>.mjs` (no registration).
- `one-pagers.mjs` and `sketch-render.mjs` (both already take `--out`).
- `init.mjs` (the marked AGENTS block), `setup/SKILL.md` routing table.
- Release rails: `skills/RELEASING.md`, `scripts/check-release.mjs`, `scripts/plugin-checksums.mjs`, `scripts/render-skill-adverts.mjs`.
- The design: `artifacts/goldenfrijoles/2026-12-07-frijoles-menu-and-tally-cockpit` (section 3).

## Scope — stories
| Sprint | Story | Risk |
|---|---|---|
| 1 | S1.1 Where artifacts go: `artifacts.hub`, asked once | low |
| 1 | S1.2 `artifact new <kind> "title"` | low |
| 1 | S1.3 `artifact check`: the hub's rules in the kit | high |
| 1 | S1.4 `artifact publish`: check, render, thumbnail, supersede, push | high |
| 2 | S2.1 Strategy one-pagers publish themselves | low |
| 2 | S2.2 Refine's sketches publish with their epic | low |
| 2 | S2.3 `artifacts adopt` moves into the kit | low |
| 2 | S2.4 Ten kind templates, taken from our best | low |
| 2 | S2.5 The rule in every new project, and the release | high |

## Deploy order
No app deploy: everything ships in one plugin + kit release (S2.5), published to npm by `release.yml` on merge. Sprint 1 and
sprint 2 merge together in that one release (the commands without the rule are harmless, but there is one version bump).
After it lands: set `artifacts.hub` in golden-frijoles' config, then shrink the hub's `check.py`/`adopt.py` to pointers.

## Definition of Done (epic)
- [ ] All sprints merged to `main` + smoke-tested (gaps stated — `node scripts/owed-ledger.mjs` counts what is still owed)
- [ ] Each `sprint-N.md` has its smoke walkthrough (real URLs)
- [ ] This README marked ✅; every sprint status ticked with commit refs
- [ ] `RETROSPECTIVE.md` written
- [ ] Product poster (`Roadmap/README.md`) updated
- [ ] Team memory + `MEMORY.md` index updated
- [ ] Durable learnings promoted to `Roadmap/LEARNINGS.md` (dedupe — sharpen, don't append)
- [ ] **Kill-switch (only if one was planned at refining — Stage 6b):** the flag slice shipped, the flag
      exists **in Golden Frijoles, in every env**, with the stated polarity, **and its switch is set there** —
      `frijoles flags get <key>` must print `on vN` or `off vN` in its PRODUCTION row (a bare `off` with no version
      means nothing is served there, so the app runs on its own built-in default). A newly synced flag goes live as written in its file; a sync never switches an existing one. *Verify-only — not a new gate; whether a high-risk epic needs one
      is decided at refining, not here.*
- [ ] Feature branch deleted; **this README's frontmatter `status: shipped`** (the SSOT — the board & Notion derive from it; run `node scripts/build-order.mjs`)

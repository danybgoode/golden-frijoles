# Artifacts in the kit — Retrospective

_Closed: 2026-12-08_
_Intent: yes | mostly | no_
<!-- Did we build what the product owner meant? One word, THEIR answer: yes, mostly or no. Required by `epic-dod` only
     when the epic's seed or README carries a numeric `intent_match:` (intent-match D17); the calibration learns from
     it. Keep the line and leave exactly one of the three words between `_Intent: ` and the closing underscore. -->
<!-- OWED: Daniel's one-word answer. The builder does not answer it for him. -->
- [ ] Intent answer (yes · mostly · no) — owed by Daniel
_Quote vs actual: $15–33 (M, n=28, p25–p75) → ≈$31.56 (−4% vs the quote's top)_
_Crew (actual): claude-opus-5-5 ≈$31.56 · reviewers Codex gpt-5.6-luna xhigh (general lens, one round), the fresh verifier (golden-frijoles:verifier) · prose Claude — the security lens never ran: Codex capped, agy broken by model drift, then Daniel deprecated cross review mid-PR (2026-12-08); the verifier's pass stood in for it and its Chrome finding was the real security fix._

## What shipped
Plugin + kit **1.18.0**, PR #477 (squash `ad84ac5`), on top of rule #7 (#476) and the hub `danybgoode/artifacts`.

- **Sprint 1, the commands.** `frijoles-kit artifact new <kind> "title"` scaffolds `<project>/<date-slug>/` with a
  `gf-artifact/1` card and one of ten phone-first kind templates. `artifact check` is the hub's `check.py` ported
  (byte-identical report on the 99-artifact hub). `artifact publish` checks, measures the page at 375 px in a local
  Chrome when one is there, writes a 480×360 thumbnail, supersedes the old version, and commits only its own paths to
  the hub (`pull --rebase --autostash`, one retry). The hub is `artifacts.hub` (absolute = shared hub; relative =
  in-repo, `_private/` gitignored).
- **Sprint 2, the generators and the move.** `one-pagers.mjs` and `sketch-render.mjs --artifact` publish to the hub with
  a content hash, so an unchanged re-render is a no-op. `artifacts-adopt` ports `adopt.py` (its dry runs match on four
  repos). The rule is in the template `AGENTS.md`; setup, strategy and refine route through it.

## What went well
- **Porting with a parity oracle.** check.py and adopt.py already ran on real data, so "the same report on the same 99
  artifacts" was an exact, cheap acceptance test. It caught three porting slips before any review did.
- **Real Chrome on real artifacts** found what unit tests couldn't: a pill overflowing in our own design doc, and
  Chrome clamping the scale factor at 0.5 (the thumbnail plan was wrong).
- **The mutation check** caught a test that stayed green under `git add -A`; the spec now asserts an unrelated file
  stays untracked.

## What we learned
- **Fix the class, again.** Codex found "a path out of the hub" in `resolveHub`; the fix closed that one instance, and
  the verifier then found the same class in `artifacts-adopt --project` and in `supersedes` ids. When a review names a
  path-escape, grep every place a user value becomes a path before calling it fixed.
- **`--disable-web-security` slipped in as a debugging convenience** and stayed. To measure a file:// page in an iframe,
  use `srcdoc` (it shares the parent's origin) and drop every relaxing flag. Headless Chrome also won't make a window
  narrower than 500 px, so a "375 px window" probe silently measures at 500.
- **Generated release files go stale in pairs.** A config change in the template also changes the vendored hook bundles
  (`render-hook-vendor`), and those change `SHA256SUMS` and `plugin-release.generated.ts`. Run vendor → checksums →
  plugin-release in that order before pushing a kit release.
- **Generators can't be adopted, only snapshotted.** Five portfolio artifacts are rebuilt by scripts that write
  beside the code; adopting their output freezes it. Moving the generator is the fix (follow-ups).

## Gaps / follow-ups
- **Smoke walkthroughs:** run by the builder on the published kit 1.18.0, all green (recorded in each sprint doc).
  Owed to Daniel: sprint-2 step 6 (a fresh agent session picks `artifact new` on its own).
- **The hub's `scripts/check.py` and `adopt.py` become pointers to the kit** (D5): done in the hub after npm.
- **Portfolio generators to the hub**, one chore each: horroroftoday `organic-build.py` / `fund-cards.mjs`, Miyagi
  `us-board/schedule.mjs` (after the us-board epic closes), videovision `build.py`, dineros `datos_maqueta.py`.
- **Tally Library** (tally `plans/library.md` L1–L6) reads the hub; owed by Daniel: a read-only deploy key on the hub and
  `TALLY_ARTIFACT_KEY` on the VM.
- **agy prose fallback** still names `gpt-oss-120b-medium`, which agy 1.5.26 no longer lists; prose falls through to
  Codex. Untouched because cross review is deprecated; fix when agy is next used for prose.

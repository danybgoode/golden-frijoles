---
title: "Pod report evidence tables on the design system"
slug: pod-report-tables-on-the-design-system
status: raw
area: "02"
type: chore
appetite: null
underwritten_by: null
risk: low
epic: null
build_order: null
updated: 2026-12-01
intent_ask: proxy
hypothesis: null
---
# Seed · Pod report evidence tables on the design system

**Raised:** 2026-12-01, when the dated deferral on `/hub/[projectSlug]/report` and `/s/[token]` came due and the owner
closed it rather than extending it (`apps/web/design-system/route-manifest.ts`).

**What is short:** the pod report's evidence tables (delivery metrics, the maturity ladder, the not-instrumented
panels, the outcome funnel) are painted by `app/hub/hub.module.css` (≈320 lines, ≈60 class uses in
`app/hub/report-components.tsx`), not by `design-system/`. Everything else on both routes renders from the system and
matches its approved state.

**Why it is a seed, not a deferral:** porting means designing and approving ~40 visual decisions first. That is
planning-lane work with no deadline; a CSS module cannot collide with the system's names, so nothing breaks meanwhile.

**Done when:** the four table families render from `design-system/` primitives, `hub.module.css` loses those rules,
and the visual gate's approved `hub-report` / `public-share` states still match.

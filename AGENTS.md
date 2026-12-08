# Agent index — Golden Beans

## What is this?

**Golden Beans is a standalone Unified Growth Engine** — telemetry ingest + a TypeScript SDK, a TARS
funnel (Targeted/Adopted/Retained), a North Star metric, and A/B bucketing, wrapped in a commercial
shell (public landing, waitlist, and a read-only MCP connector). It is **multi-tenant by design**:
the **tenant is the workspace** — every event is scoped to a `project`, every project lives in exactly
one `workspace`, and **no request-derived read path can cross workspaces**. Projects inside one
workspace may be read together by its members **only through `getWorkspaceProjects()`** — see
[§ The tenancy invariant](#the-tenancy-invariant-workspace-level). (One narrow, registered exemption
exists for background schedulers — see
[§ The scheduler exemption](#the-scheduler-exemption-narrow-registered-and-property-bound); it does
not apply to anything that serves a request.) It exists so a team can
run product analytics + experimentation from one primitive set instead of stitching vendors together;
its first proof-of-use is dogfooding Miyagi's real setup-guide funnel. It is *not* a fork of any
sibling project — it's maintained on its own, consuming the shared `golden-frijoles` plugin for process.

**Architecture**: **Next.js App Router (`apps/web`) + Supabase Postgres**, run as **one Docker image on our own
Oracle VM** behind Cloudflare (merge to `main` = deploy; off-vercel-hosting, 2026-11-02). Supabase is accessed **service-role only, server-side** — RLS is ON with
no anon policies; every query is `project_id`-scoped, and that `project_id` is always resolved
**server-side** — from the request's hashed API key (`lib/auth.ts`) on authed ingest/read paths, or
from an allow-listed demo slug (`lib/public-demo.ts`, rule #2) / a revocable connector token
(`lib/connector-tokens.ts`, rule #3) on the public/connector paths — **never from the request body**.
A framework-agnostic TypeScript SDK lives in `packages/sdk`.

**Repo layout** (monorepo):
```
golden-beans/
├── apps/web/            ← the Next.js app: ingest/registry/query API + landing/connector UI
│   ├── app/api/v1/      ← the engine's public API (track, features/sync, public/*, connector)
│   ├── lib/             ← the reusable seams (auth, supabase, rate-limit, query libs, flags…)
│   └── supabase/migrations/  ← expand/contract SQL migrations (applied separately from deploy)
├── packages/sdk/        ← @golden-frijoles/sdk — createGrowthEngineClient (the ONLY app→engine path)
├── skills/             ← the plugin, kit and spawn template (was dobby-foundation), MIRRORED byte-for-byte to
│                          golden-frijoles/skills — an edit here is a plugin release (skills/RELEASING.md)
│                          (never commit to golden-frijoles/skills directly; a PR adding skills/ history merges
│                          with a merge commit, never a squash — public-monorepo D1)
├── scripts/             ← CLI tooling (cross-review, seed-*, build-order, sync-* from Miyagi)
└── Roadmap/             ← product source of truth (poster, ways-of-working, learnings, epics)
```

**Business-sensitive docs** (a client's own plans or contracts, commercial or spin-out strategy, audits naming
customers) do **not** go in this public repo: they live in the private `golden-frijoles/internal`, and a pointer is
left here (public-monorepo D7).

**Workflow (gitflow)**: work on a **feature branch** (`feat/<epic-slug>`), commit per story, open a
**PR**, and **merge to `main`** when verified + approved. **Merging to `main` is the deploy** (off-vercel-hosting,
2026-11-02): `.github/workflows/deploy.yml` builds the `linux/arm64` image, boots it under the production cap and
pushes `ghcr.io/danybgoode/golden-frijoles:main`; on the Oracle VM a 2-minute timer runs `deploy/oci/update.sh`, which
pulls it **by digest**, health-checks it from inside the container and rolls back on failure; the workflow then waits
until the live `x-gf-revision` header is the merge, closes the GitHub Deployment and posts the 🚀. **Never deploy from a
laptop** (no hand-built image pushed as `:main`, no `vercel deploy`): to see what is live, `gh api
repos/<owner>/<repo>/deployments` or `curl -sI https://goldenfrijoles.com/llms.txt | grep x-gf-revision`; to roll back,
`git revert` on `main`, or pin an image (`WEB_IMAGE_PIN=…:<sha>`) on the VM (`deploy/oci/README.md`). Operating the VM: `deploy/oci/README.md`.
**Runtime env lives in the VM's `deploy/oci/web.env`** (0600; keep a copy in the password manager), not in any platform:
change a value there and run `deploy/oci/update.sh`, which recreates the container with it and health-checks it (a bare
`docker compose restart` does NOT re-read the env file; an env-only change has no automatic rollback — restore the old
line and re-run), then verify by exercising the behaviour it controls. Only the two `NEXT_PUBLIC_SUPABASE_*` values are build-time (repo variables
`PROD_NEXT_PUBLIC_SUPABASE_*`, read by `deploy.yml`), so changing one needs a new image (a merge or a dispatched Deploy).
Production is declared by `DEPLOY_ENV=production` (`lib/deploy-env.ts`), never inferred from a platform variable.
Vercel hosts nothing in production; the paused `golden-beans` project is to be Git-disconnected (owed to Daniel,
off-vercel-hosting) and deleted after a quiet week. (History: on Vercel, env vars were snapshotted at build, so a var change needed a commit to `main` — the
2026-07-21/22 lesson in LEARNINGS.) A **local** checkout's `node_modules` can go stale after pulling a merge that added
a dependency — `npm ci` before trusting a local build failure. **Supabase migrations are a separate step, not part of the
deploy** — `supabase link --project-ref <ref>` (find the ref via `supabase projects list`)
then `supabase migration list --remote` (diffs local vs. remote); pending ones are applied with `supabase db push --yes --remote`
(agents may run it since 2026-10-14, many-products S2.4 — the product owner lifted the deny; **CLI v3 targets the LOCAL
database unless `--remote` is passed** — a bare `db push` "succeeds" without touching production) or the Supabase MCP
`apply_migration` tool, **before** the merge that deploys the code reading them; `supabase db reset` stays on the
committed deny list. Nothing here happens automatically on merge. Roll back a bad merge with `git revert` on
`main`.

## Start here (orientation for any agent)

Before planning or building, read these — they are the source of truth and change often:
- **`Roadmap/README.md`** (product source of truth, one level above this file if nested under an app)
  — the product poster: every feature by domain, current status.
- **`Roadmap/WAYS-OF-WORKING.md`** — how we plan/build/ship: the cadence, gitflow, Definition of Done
  (story **and** epic), QA/smoke-test rules, the test harness. Follow it.
- **`CODE-QUALITY.md`** (repo root) — the house style: what "good" looks like here, as opposed to
  what is *forbidden* (that's the rules below). Short by design, one rule per thing that has
  actually cost us something. **Read it before writing code**; it is the review you would otherwise
  get. Note for agent tooling: this file (`AGENTS.md`) is auto-loaded into Codex's context by
  convention, `CODE-QUALITY.md` is not — `scripts/codex-task.mjs` injects it into every delegated
  brief, and a human-driven session should open it explicitly.
- **`Roadmap/LEARNINGS.md`** — the distilled, cross-cutting wisdom from past epics' retrospectives
  (multi-agent + async-deploy coordination, tooling gotchas, what's worked). **Read it** — it's how a
  past retro reaches you instead of dying in its epic folder. You feed it at epic close (see the epic
  Definition of Done).
- **Team memory** (if your tooling keeps one) — durable facts: deploy topology, per-epic notes,
  gotchas.
- Process: **plan first** (plan mode → user stories → product-owner approves) → branch + **scaffold
  the epic/sprint docs before code** → build one story → verify → **smoke-test** → PR → merge. At
  **epic close**, update `Roadmap/README.md` (the poster), write a `RETROSPECTIVE.md`, and **promote
  its durable learnings to `Roadmap/LEARNINGS.md`**.

---

## ⚠️ The rules that cannot be violated

### 1. The growth engine (Supabase-backed ingest/registry/TARS/North Star/experiments) owns telemetry. Never build a parallel pipeline.
If a feature needs to track an event, define a feature, read a funnel, or compare an experiment, it goes
through the existing primitives — `/api/v1/track`, `/api/v1/features/sync`, the TARS/North Star/A-B query
libs (`apps/web/lib/{tars,north-star,ab}*.ts`) — via the real `@golden-frijoles/sdk` client. Do not insert
directly into `events`/`features` from application code, and do not stand up a second event table or a
bespoke analytics route for something this system already models.

| Concern | Where it lives |
|---|---|
| Event ingest | `POST /api/v1/track` (`apps/web/app/api/v1/track/route.ts`) |
| Feature/signal registry | `POST /api/v1/features/sync` (`apps/web/lib/feature-schema.ts`) |
| Funnel / North Star / experiment reads | `apps/web/lib/{tars,north-star,ab}-query.ts`; the one funnel model they share is `apps/web/lib/flag-funnel{,-read}.ts` (tars-one-model D3) |
| Event catalog (what the product sends) | `apps/web/lib/event-catalog-query.ts` |
| Client SDK | `packages/sdk` (`createGrowthEngineClient`) |

### 2. `/api/v1/public/*` may only ever serve the demo project. Never widen it.
The public landing's live-proof section and any other public read route are gated by
`assertPublicAllowedSlug()` (`apps/web/lib/public-demo.ts`) against `DEMO_PROJECT_SLUG`. A real customer
project (e.g. `miyagisanchez`) must 403, not 404, on these routes. Any new public-facing read path reuses
this same allow-list check — never a route that trusts a caller-supplied project slug.
**Unchanged by the workspace-level invariant (2026-10-01):** the allow-list names one PROJECT, and the workspace
that project sits in widens nothing — see [§ The tenancy invariant](#the-tenancy-invariant-workspace-level).
**The one public project is Golden Frijoles' own (one-product-project D1, 2026-10-08):** `golden-frijoles` (formerly
the synthetic `golden-beans-demo`), built in the open. Its funnels, North Star, roadmap and flags are public; its
administration is members-only, and an anonymous reader of its connector never sees a person's id
(`lib/public-connector-scrub.ts`). `npm run seed:demo` refuses any non-local database: its reset deletes the
project's events and features.

### 3. The MCP connector is enablement-gated. Never bypass either gate as a shortcut.
The `connector.mcp_enabled` gate (`apps/web/lib/flags.ts → isConnectorEnabled`, a catalog flag — rule #6) and per-project revocable tokens
(`connector_tokens`, `apps/web/lib/connector-tokens.ts`) are two independent kill switches — the route
must 404 while the flag is off regardless of token validity, and a revoked token must fail regardless of
the flag. Never hardcode the flag to `true`, and never add a connector code path that skips the token
check "temporarily."

### 4. Merging to `main` is the deploy. Never deploy from a laptop.
**Rewritten 2026-11-02 (off-vercel-hosting S3.2; Daniel approves this text in its PR).** Production is the Oracle VM: a merge to `main`
builds and pushes the image (`deploy.yml`), the VM's timer pulls it by digest (`deploy/oci/update.sh`), and the
workflow waits for the live `x-gf-revision` before closing the GitHub Deployment — see "Workflow (gitflow)" above.
Never push a hand-built image as `:main`, run `docker compose` with an unpinned image, or `vercel deploy` anything to
fix production. If a deploy looks stuck or wrong, confirm via `gh api repos/<owner>/<repo>/deployments` and the live
header, then `journalctl -u golden-frijoles-deploy` on the VM. Roll back with `git revert` on `main`, or a
`WEB_IMAGE_PIN` on the VM for an emergency (`deploy/oci/README.md`).

**Runtime env vars live in the VM's `deploy/oci/web.env`** and reach the app when `update.sh` recreates the container
(never a bare `restart`), not on a redeploy; `NEXT_PUBLIC_*` values are the exception (baked into the image). Verify a change by exercising what it controls.

### The tenancy invariant (workspace level)

**Approved by Daniel as audit decision D5 (2026-09-23), enacted by the workspaces epic (2026-10-01)** — in the same
change that introduced the `workspaces` table, because a comment cannot amend an architecture rule.

**The rule:** *no tenant (workspace) observes another's data.* Projects inside one workspace may be read
**together** by that workspace's members, and **only through `getWorkspaceProjects(userId, workspaceId)`**
(`apps/web/lib/workspace.ts`: the projects of that workspace ∩ the caller's project memberships, and nothing unless
the caller belongs to the workspace; empty on any error). Every other request path stays single-project: it reads exactly one `project_id`, resolved
server-side, exactly as before.

**One named carve-out, and it is not a data read:** `getUserProjects(userId)` (`lib/membership.ts`) lists the caller's
OWN memberships — the id, slug, role and workspace of each project they belong to — so the switcher, `/app` and
`frijoles projects` can offer a choice. It returns nothing FROM inside those projects, and it drops any project whose
workspace is not one of the caller's. Anything that reads events, metrics, flags
or any other project data from several projects is a multi-project read and goes through `getWorkspaceProjects()`.

**A second named carve-out, also not a data read (Daniel, 2026-10-14, many-products):** the product cap counts the
products in the caller's OWN workspace (`createProductForUser` in `lib/provisioning.ts`, and the
`enforce_workspace_product_limit` trigger) — workspace administration that returns one number, never anything from
inside a project. It counts projects the caller may not be a member of (hand-seeded ones), which is the point: the cap
belongs to the workspace.

**A third named carve-out, also not a data read (Daniel, 2026-10-20, landing-launch-experiment D24):** the event-pool notice
on Today (`lib/workspace-pool.ts`) shows the caller's OWN workspace's events used this month against its pool, to the
WORKSPACE owner only (`workspace_members.role = 'owner'`) — workspace administration that returns one number, like the
product cap, never anything from inside a project.

- **The workspace is a boundary, not a grant** (access model A). `project_members` is still the access list: a
  workspace member cannot open a project they are not a member of. `workspace_members.role` gates workspace
  administration only, and nothing reads it for project access.
- **Every project-access read re-checks the workspace** at the one seam all of them pass through,
  `lib/membership.ts` (all three reads, through `isInsideViewerWorkspaces` in `lib/workspace-access.ts`). A project
  whose workspace is not one of the caller's is "not found", never "forbidden". A `project_members` insert places the
  person inside the project's workspace (the `project_members_join_workspace` trigger), so the re-check never takes
  away access `project_members` grants; it denies a person REMOVED from a workspace everything inside it.
- **A guard watches it:** the semantic-lint rule `tenancy` (`golden-frijoles.config.json → lint.rules`, promoted 2026-10-14)
  asks about request-path code that reads several projects outside `getWorkspaceProjects()`.
- **Credentials stay project-scoped.** An API key, a connector token or a share link resolves to ONE project and
  never reaches its siblings, workspace or no workspace.
- **Rule #2 is unchanged and is not widened by this.** `/api/v1/public/*` serves the demo project only. That the
  demo and another project share a workspace makes nothing else public, and no public path reads a workspace.
- **This is not a scheduler exemption and does not create one.** A multi-project read on a request path that does
  not go through `getWorkspaceProjects()` is a violation of this rule, whatever it is for.

### The scheduler exemption (narrow, registered, and property-bound)

**Approved by Daniel 2026-07-22** (event-destination-router S2). Read this whole section before
citing it. It is deliberately hard to qualify for.

**"Tenant" here means the workspace** ([§ The tenancy invariant](#the-tenancy-invariant-workspace-level),
2026-10-01). The six conditions and the registry below are unchanged; an exempt function still returns bare
`project_id`s and nothing else.

**The invariant is unchanged in substance:** *no tenant may ever observe another tenant's data.* What
this amendment corrects is an over-broad *wording* — "no read path can cross projects" also caught
background schedulers, which serve no tenant and return no tenant data. The fix scopes the invariant
to **request-derived** paths and permits a *registered* scheduler fan-in.

**Why an exemption rather than a redesign:** a scheduler must decide *which tenants have due work*
before any per-tenant work can start. That question is inherently cross-tenant — moving it to an
external scheduler **relocates** the cross-tenant read, it does not remove it, while adding a second
deployment surface, its own auth and its own failure modes. That trades real robustness for nominal
compliance.

**ALL SIX conditions must hold. Failing any one voids the exemption:**

1. **No request can reach it.** It runs only from a platform scheduler (cron). If any user request,
   API key, session or MCP call can reach the code path, it is *not* exempt — no exceptions for
   "internal" or "admin" routes.
2. **It returns tenant IDENTIFIERS only** — bare `project_id`s. Never tenant *data*: no names, slugs,
   counts, aggregates, timestamps, event fields, destination fields or metadata. **One extra column
   voids the exemption** and requires re-approval.
3. **Service-role only, enforced at the database** — `REVOKE ALL … FROM PUBLIC, anon, authenticated`
   then `GRANT EXECUTE … TO service_role`, pinned by a spec that asserts a *function-level* denial
   (not an RLS error, which would mean EXECUTE leaked and the body ran).
4. **The caller authenticates with a platform secret and fails closed** (`CRON_SECRET`; unset ⇒ 401).
5. **Everything downstream is strictly single-tenant, and single-PROJECT** — the work it schedules takes a **required**
   `projectId` and re-asserts it on every query and write.
6. **It is listed in the registry below.** The exempt set is finite and auditable. Adding to it is a
   deliberate decision by Daniel, recorded here — never inferred by analogy.

**Registry of exempt functions (complete):**

| Function | Returns | Caller |
|---|---|---|
| `projects_with_due_work()` (`20260724100000_delivery_retry.sql`) | `project_id` only | `app/api/internal/dispatch-deliveries` (cron, `CRON_SECRET`-gated; woken by pg_cron's `dispatch_tick()`, which reads no tenant data — delivery-back-on, 2026-10-17) |

The waker, `dispatch_tick()` (`20261020100000_delivery_waker.sql`), is **not** an exempt function and is not in this
registry: it returns a pg_net request id, reads only two Vault secrets, and is callable by **no API role**, `service_role`
included (only pg_cron and an operator, as `postgres`). Condition 3 binds the registered function above, which keeps its
service-role-only grant.

**This exemption does NOT permit — do not cite it for any of these:**

- ❌ Any cross-tenant read on a path that serves a request — including "internal" API routes, admin
  screens, the MCP connector, or anything reachable with a session or API key.
- ❌ Cross-tenant reporting, analytics, dashboards, exports or "just a count across tenants."
- ❌ Returning tenant data (even one name or number) from an exempt function.
- ❌ Cross-tenant `JOIN`s in any tenant-facing query, for performance or convenience.
- ❌ Reading another tenant's row "to check something" before acting on your own.
- ❌ Treating this as precedent. A new scheduler needs its own approval and its own registry row.

**If you are an agent and you think you need a new exemption: you almost certainly do not.** Scope
the query to a `project_id` resolved server-side. If you genuinely cannot, stop and put an explicit
either/or decision to Daniel — **a comment or a commit message cannot amend this rule.**

### 5. Site/base URLs never fall back to a request Host header.
`getSiteUrl()` (`apps/web/lib/site-url.ts`) reads `SITE_URL` or falls back to a hardcoded
`localhost:3000` — never `req.headers.get('host')` (Roadmap/LEARNINGS.md: a bare-container Host-header
fallback can silently build a broken URL from a garbage header, dangerous on any redirect/URL-building
path). Any new code that builds an absolute URL from the running request reuses this helper instead of
deriving its own fallback.


### 6. A gate is a Golden Frijoles flag, never an env var.
**one-product-project D3 (Daniel, 2026-10-08):** every product gate is a flag in the `golden-frijoles` catalog, read
through ONE seam — `lib/gates.ts` (the table is `lib/gates-decision.ts → GATES`: key · the env var it replaced ·
fallback). `frijoles flags kill <key> --env production` is the switch: no Vercel variable and no redeploy, landing within
the seam's 30 s cache. A new gate is a `GATES` row plus `frijoles flags create <key> --kill-switch|--enablement --all-envs`
(the create sets the switch; `frijoles flags get <key>` must print `on vN` or `off vN` in production, never a bare `off`). Never add a
`process.env.*_ENABLED` read (`lib/gates-guard.test.ts` fails CI), and always `await` a gate: a bare call is a
Promise, which is always truthy. Off a deployment (CI, local) a set env var still overrides, so `ci/gates.*.env` drive the
test servers; on any deployment (`isDeployed()`: `DEPLOY_ENV` production/preview, or Vercel) the env is never read. `FLAG_SERVING_ENABLED` and `CLI_WRITE_API_ENABLED` were retired, not
moved (D2): they gated the control plane that would turn them back on, so they are always on and roll back with
`git revert`.

### 7. Artifacts live in the artifacts repo, never in a product repo.
**Daniel, 2026-12-07 (frijoles-menu-and-tally-cockpit, R1–R5).** Anything an agent makes for a person to look at (a
report, prototype, mockup, deck, one-pager, sketch, creative, brand piece, release evidence or kickoff) goes to the
private artifacts hub, `danybgoode/artifacts` (cloned at `~/dobby/artifacts`), as `<project>/<YYYY-MM-DD-slug>/` with
an `artifact.json` card, pushed to its `main` (no PR). The project folder is the project's Tally id (`goldenfrijoles`
here). Never put one in `references/`, `Claude outputs/`, `docs/`, `campaign/` or a repo root, and never in this public
repo. A new version is a new folder that `supersedes` the old one: exactly one `current` per lineage, never `-v2` in a
name. Self-contained, works at 390 px, ≤ 2 MB without media. No secrets, no env values, no customers' personal data.
Run `python3 scripts/check.py` in the hub before pushing; its README holds the card schema. Tally's Library serves the
hub, on the phone too. Existing homes (`references/`, `Claude outputs/`) move in through an adopt PR, dry run first.

---

## Context routing — read only what you need

| I'm working on… | Read these docs |
|---|---|
| Event ingest / SDK / track schema | `apps/web/app/api/v1/track/route.ts`, `apps/web/lib/track-schema.ts`, `packages/sdk/src/index.ts` |
| Feature/signal registry | `apps/web/lib/feature-schema.ts`, `apps/web/app/api/v1/features/sync/route.ts` |
| TARS / North Star / A/B reads | `apps/web/lib/{tars,north-star,ab}-query.ts` + their `*-schema.ts` |
| Tenant identity / auth / API keys | `apps/web/lib/auth.ts`, `apps/web/lib/supabase.ts`, `apps/web/lib/membership.ts`, `apps/web/lib/workspace.ts`, `apps/web/lib/workspace-tenancy.ts`, the `projects`/`api_keys`/`workspaces` migrations, [§ The tenancy invariant](#the-tenancy-invariant-workspace-level) |
| Public read routes (demo-only) | `apps/web/lib/public-demo.ts` (rule #2) |
| MCP connector | `apps/web/lib/{flags,connector-tokens}.ts`, `apps/web/app/install/` (rule #3) |
| Landing / waitlist / commercial | `apps/web/app/page.tsx`, `apps/web/lib/{landing-sections,waitlist-schema}.ts`, `references/landing-end-state.md` (local-only: `references/` is gitignored) |
| Rate-limit / abuse guards | `apps/web/lib/rate-limit.ts` |
| The plugin, kit or template (`skills/`) | `skills/README.md`, `skills/RELEASING.md`; its CI runs on the split (`.github/workflows/skills-ci.yml`, generated by `scripts/render-skills-ci.mjs`) |
| A new epic (plan/scope) | `Roadmap/README.md`, `Roadmap/WAYS-OF-WORKING.md`, `Roadmap/LEARNINGS.md`, the epic's `README.md` |
| A report, prototype, mockup, deck or any page for a person | `~/dobby/artifacts/README.md` (rule #7): it goes in the artifacts hub, not here |

---

## Quick-reference

```bash
npm run dev                                   # next dev (apps/web)
npx tsc --noEmit -p apps/web                   # type-check
npm run build                                  # next build (the deterministic gate's build step)
npm run test:e2e                               # Playwright `api` project — the always-on gate
npm run test:e2e:browser                       # Playwright `browser` project — opt-in real-browser smoke
npm run seed:demo | npm run seed:self          # (re)seed the demo / self-tracking tenants
node scripts/review-route.mjs --builder <who> <PR#>        # prints the review commands: one general pass (+ security lens when triggered)
node scripts/build-order.mjs                   # regenerate Roadmap/00-ideas/BUILD-ORDER.md (never hand-edit)
# Supabase migrations are SEPARATE from the deploy (see rule #4 / Workflow above):
supabase link --project-ref <ref> && supabase migration list --remote   # then `supabase db push --yes --remote` (agents may) or MCP apply_migration — before the merge
```

**Key env vars** (all on `apps/web`, in the VM's `deploy/oci/web.env`; keys in `deploy/oci/web.env.example`):
- **Supabase** — `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (service-role, server-only; `lib/supabase.ts` throws if missing).
- **URLs** — `SITE_URL` (absolute-URL base; `lib/site-url.ts` — never a Host-header fallback, rule #5).
- **Tenancy** — `DEMO_PROJECT_SLUG` (default `golden-frijoles`: the one public project, Golden Frijoles' own) and `SELF_PROJECT_SLUG` (defaults to it — self-tracking lands in the same project); `SELF_PROJECT_API_KEY` (that project's ingest key); `DEMO_PROJECT_API_KEY`, `DEMO_CONNECTOR_TOKEN` (local seeding only).
- **Gates are NOT env vars** (rule #6) — they are flags in the `golden-frijoles` catalog, listed in
  `lib/gates-decision.ts → GATES` and by `frijoles flags ls --project golden-frijoles`. The `*_ENABLED` names survive only
  as off-deployment test overrides (`ci/gates.*.env`). Every other var above reaches the app when `update.sh`
  recreates the container on the VM (rule #4).
- **Tenancy limits are DATA, not env** — `projects.monthly_event_quota` / `projects.ingest_rate_per_min`
  (`lib/quota.ts`); raising a customer's ceiling is an `UPDATE`, never a deploy.

**Key imports** (reuse before rebuild — the load-bearing `lib/` seams):
- `lib/supabase.ts` → `getSupabaseServiceClient()` — the ONLY DB client (service-role, server-only).
- `lib/auth.ts` — hashed-key → `project_id` resolution. Every authed route starts here.
- `lib/membership.ts` — session/PAT user → project access, re-checked against the user's workspaces. Every console, CLI and MCP user check passes here.
- `lib/workspace.ts` → `getWorkspaceProjects()` — the ONLY multi-project read on a request path (§ The tenancy invariant).
- `lib/gates.ts` / `lib/flags.ts` — the ONE gate seam: every product gate from the catalog (rule #6).
- `lib/rate-limit.ts` — DB-backed, serverless-safe bounded writes for any public write route.
- `lib/site-url.ts` → `getSiteUrl()` — the ONLY absolute-URL builder (rule #5).
- `lib/public-demo.ts` → `assertPublicAllowedSlug()` — the demo-only gate for any public read (rule #2).
- `lib/{tars,north-star,ab}-query.ts` — the canonical read paths (funnels through `lib/flag-funnel-read.ts`); never re-query `events` ad hoc.
- `lib/event-catalog-query.ts` — the canonical project-scoped event catalog read.
- `packages/sdk` → `createGrowthEngineClient` — the ONLY app→engine path for tracking (rule #1).

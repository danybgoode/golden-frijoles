// landing-launch-experiment D8 — the third-party analytics on the marketing pages. Constants, not env vars and not
// gates: both IDs ship in every visitor's page source, so an env var would hide nothing and add a deploy-ordering step
// (and a preview with no value). Whether they load depends on the visitor (lib/consent.ts, lib/consent-region.ts), not a flag.

/** GA4 property for goldenfrijoles.com (Daniel, 2026-10-19). */
export const GA4_MEASUREMENT_ID = 'G-BWSJJ7JC9X'
/** Microsoft Clarity project (Daniel, 2026-12-08; replaces z0boh5dqbe, which lived in another account). */
export const CLARITY_PROJECT_ID = 'zpxmmtg724'

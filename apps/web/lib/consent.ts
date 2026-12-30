// Whether third-party analytics may load, as pure data so the unit layer pins it. There is no cookie notice (Daniel,
// 2026-12-29): an opt-in region loads nothing instead of asking. The first-party beacon is outside this (it sets no
// third-party cookie and sends nothing off our domain).

/** Where the old notice stored its answer. Only a "no" still counts; nothing writes it any more. */
export const CONSENT_STORAGE_KEY = 'gf_consent'

/** True when the visitor declined while the notice existed. An old "yes" and anything unreadable are not a decline. */
export function storedDenial(raw: string | null | undefined): boolean {
  if (!raw) return false
  try {
    const value = JSON.parse(raw) as { choice?: unknown } | null
    return value?.choice === 'denied'
  } catch {
    return false
  }
}

/** Every condition must hold: a region that needs no opt-in, no earlier decline, no Global Privacy Control signal. */
export function analyticsAllowed(visitor: {
  regionAllows: boolean
  declined: boolean
  globalPrivacyControl: boolean
}): boolean {
  return visitor.regionAllows && !visitor.declined && !visitor.globalPrivacyControl
}

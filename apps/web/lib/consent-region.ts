// Where third-party analytics may load, as pure data so the unit layer pins it. There is no cookie notice (Daniel,
// 2026-12-29): in a region whose law asks for an opt-in first, GA4, Clarity and tally never load.
//
// The middleware reads Cloudflare's `CF-IPCountry` on a marketing path and turns it into ONE word, `skip` or `load`,
// carried to the client in the `gf_cr` session cookie (traffic-relaunch D1). The country itself goes nowhere: not into
// the cookie, an event, a tag or a log line (D4).
//
// Fail closed in both directions: an unknown, missing or malformed country is `skip`, and on the client anything but
// the exact cookie value `load` loads nothing.
//
// The list (Daniel, 2026-11-03): the EU-27, the rest of the EEA, the UK, Switzerland, Brazil (LGPD) and Canada
// (Quebec's Law 25; an IP gives no province, so all of Canada). Changing it is one edit here; the privacy page's
// sentence lives in `lib/legal.ts`.

/** The cookie the middleware writes and `SiteAnalytics` reads. A session cookie: no expiry, no country. */
export const CONSENT_REGION_COOKIE = 'gf_cr'

export type ConsentMode = 'skip' | 'load'

const EU_27 = [
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
] as const
const REST_OF_EEA = ['IS', 'LI', 'NO'] as const
// Places under the same rules that Cloudflare reports with a code of their own: the EU's outermost regions and Åland,
// then Gibraltar, Guernsey, Jersey and the Isle of Man.
const OWN_CODE_TERRITORIES = ['GP', 'MQ', 'GF', 'RE', 'YT', 'MF', 'AX', 'GI', 'GG', 'JE', 'IM'] as const
// Two letters that name no country: unknown, "somewhere in Europe" or "somewhere in Asia/Pacific", unassigned.
const NOT_A_COUNTRY: ReadonlySet<string> = new Set(['XX', 'EU', 'AP', 'ZZ'])

/** Countries where analytics would need an opt-in first, so they never load. */
export const OPT_IN_COUNTRIES: ReadonlySet<string> = new Set([
  ...EU_27,
  ...REST_OF_EEA,
  ...OWN_CODE_TERRITORIES,
  'GB',
  'CH',
  'BR',
  'CA',
])

/**
 * `skip` for an opt-in country and for anything that names no country: missing, empty, malformed (Cloudflare's `T1` for
 * Tor included) or in NOT_A_COUNTRY. `load` for any other two-letter code.
 */
export function consentMode(country: string | null | undefined): ConsentMode {
  const code = (country ?? '').trim().toUpperCase()
  if (!/^[A-Z]{2}$/.test(code) || NOT_A_COUNTRY.has(code)) return 'skip'
  return OPT_IN_COUNTRIES.has(code) ? 'skip' : 'load'
}

/** The client's reading of the cookie: nothing loads unless it says exactly `load`. */
export function regionAllowsAnalytics(value: string | null | undefined): boolean {
  return value === 'load'
}

/** `document.cookie` → the `gf_cr` value, or null. Pure, so the unit layer covers the parse. */
export function readConsentRegionCookie(cookieHeader: string | null | undefined): string | null {
  for (const part of (cookieHeader ?? '').split(';')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    if (part.slice(0, eq).trim() === CONSENT_REGION_COOKIE) return part.slice(eq + 1).trim()
  }
  return null
}

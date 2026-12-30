// Analytics never load in the opt-in regions or for anything unknown; elsewhere they do.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  OPT_IN_COUNTRIES,
  consentMode,
  regionAllowsAnalytics,
  readConsentRegionCookie,
} from './consent-region.ts'

test('every opt-in region is skipped', () => {
  for (const c of ['DE', 'FR', 'ES', 'IT', 'IE', 'SE', 'PL', 'NO', 'IS', 'LI', 'GB', 'CH', 'BR', 'CA'])
    assert.equal(consentMode(c), 'skip', c)
  assert.equal(OPT_IN_COUNTRIES.size, 27 + 3 + 11 + 4)
})

test('territories under the same rules with their own country code are skipped too', () => {
  for (const c of ['GP', 'MQ', 'GF', 'RE', 'YT', 'MF', 'AX', 'GI', 'GG', 'JE', 'IM'])
    assert.equal(consentMode(c), 'skip', c)
})

test('elsewhere analytics load', () => {
  for (const c of ['MX', 'US', 'JP', 'AR', 'IN', 'AU']) assert.equal(consentMode(c), 'load', c)
  assert.equal(consentMode(' mx '), 'load', 'trimmed and case-folded')
})

test('anything that is not a known country fails closed', () => {
  for (const c of [null, undefined, '', 'XX', 'EU', 'AP', 'ZZ', 'T1', 'x', 'MEX', '12', 'M1', 'de;load'])
    assert.equal(consentMode(c), 'skip', String(c))
})

test('only the exact cookie value "load" loads analytics', () => {
  assert.equal(regionAllowsAnalytics('load'), true)
  for (const v of [null, undefined, '', 'skip', 'LOAD', 'load ', 'yes', 'true'])
    assert.equal(regionAllowsAnalytics(v), false, String(v))
})

test('the cookie is read by exact name', () => {
  assert.equal(readConsentRegionCookie('gb_vid=abc; gf_cr=load; x=1'), 'load')
  assert.equal(readConsentRegionCookie('gf_cr=skip'), 'skip')
  assert.equal(readConsentRegionCookie('xgf_cr=load; gf_crx=load'), null)
  assert.equal(readConsentRegionCookie(''), null)
  assert.equal(readConsentRegionCookie(null), null)
})

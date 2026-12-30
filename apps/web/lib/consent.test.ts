// Analytics load only where no opt-in is needed, and an earlier "no" or a browser privacy signal still wins.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analyticsAllowed, storedDenial } from './consent.ts'

test('only a readable "denied" counts as a decline', () => {
  assert.equal(storedDenial('{"choice":"denied","at":"2026-11-04T00:00:00Z"}'), true)
  for (const raw of [
    null,
    undefined,
    '',
    'denied',
    'null',
    '{}',
    'not json',
    '{"choice":"granted","at":"x"}',
  ])
    assert.equal(storedDenial(raw), false, String(raw))
})

test('every condition must hold', () => {
  const yes = { regionAllows: true, declined: false, globalPrivacyControl: false }
  assert.equal(analyticsAllowed(yes), true)
  assert.equal(analyticsAllowed({ ...yes, regionAllows: false }), false)
  assert.equal(analyticsAllowed({ ...yes, declined: true }), false)
  assert.equal(analyticsAllowed({ ...yes, globalPrivacyControl: true }), false)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalize, issues, brief, validGST } from '../src/lib/business.ts'
test('GST checksum and registered state must agree', () => {
  const gstin = '27AAPFU0939F1ZV'
  assert.equal(validGST(gstin), true)
  assert.equal(validGST(gstin.slice(0, -1) + 'A'), false)
  const b = normalize({ gstin, registration: 'Registered', state: 'Maharashtra' })
  assert.equal(issues(b).gstin, undefined)
  assert.ok(issues({ ...b, state: 'Punjab' }).gstin)
  assert.equal(issues(normalize({ registration: 'Not registered' })).gstin, undefined)
})
test('invalid business details prompt field corrections', () => {
  const e = issues(
    normalize({
      name: 'Test User',
      business: 'Fake Company',
      email: 'a@example.com',
      mobile: '9876543210',
      site: 'localhost',
      margin: '101',
      spend: '-1',
      pin: '123',
    }),
  )
  for (const k of ['name', 'business', 'email', 'mobile', 'site', 'margin', 'spend', 'pin'])
    assert.ok(e[k], k)
})
test('brief includes sourcing and targets but omits private fields', () => {
  const b = normalize({
    name: 'Private',
    street: 'Private',
    email: 'Private',
    gstin: 'Private',
    mobile: 'Private',
    product: 'Shoes',
    inputs: 'Leather',
    goal: '35',
    extra: 'Private',
  })
  assert.ok(!('extra' in b))
  assert.doesNotMatch(brief(b), /private/i)
  assert.match(brief(b), /Leather/)
  assert.match(brief(b), /35%/)
})

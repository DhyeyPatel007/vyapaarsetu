import test from 'node:test'
import assert from 'node:assert/strict'
import { transition, total, variance } from '../src/lib/procurement.ts'
import { specialists } from '../src/lib/intent.ts'
import { parseThreads } from '../src/lib/chat-state.ts'
const row = { id: 'a', product: 'Jars', quantity: 1000, paise: 1500, status: 'Review' }
const quote = {
  supplier: 'Glass',
  reference: 'V1',
  unit: 1300,
  freight: 40000,
  tax: 50000,
  days: 10,
  action: 'quote',
}
const apply = (r, input) => ({
  ...r,
  ...transition(r, { version: r.ledger?.events.length ?? 0, ...input }, '2026-01-01'),
})
const approve = { action: 'decide', status: 'Approved', choice: 0 }
test('landed price and budget variance use integer paise', () => {
  assert.equal(total(quote, 1000), 1390000)
  assert.equal(variance(apply(apply(row, quote), approve)), 110000)
})
test('reject missing, duplicate, over-budget and stale quotes', () => {
  const first = apply(row, quote)
  assert.throws(() => apply(row, approve))
  assert.throws(() => apply(first, quote))
  assert.throws(() => apply(first, { ...approve, version: 0 }))
  assert.throws(() => apply(apply(row, { ...quote, unit: 1500 }), approve))
})
test('invalid numbers and missing references rejected', () => {
  for (const patch of [
    { unit: 1.2 },
    { days: 0 },
    { tax: -1 },
    { freight: Infinity },
    { reference: ' ' },
  ])
    assert.throws(() => apply(row, { ...quote, ...patch }))
})
test('delivery stages cannot skip or repeat and decisions lock', () => {
  let r = apply(apply(row, quote), approve)
  const step = { action: 'track', stage: 'Delivered', note: 'ref' }
  assert.throws(() => apply(r, step))
  assert.throws(() => apply(r, approve))
  for (const stage of ['Ordered', 'Dispatched', 'Delivered']) r = apply(r, { ...step, stage })
  assert.equal(r.ledger.events.length, 5)
  assert.throws(() => apply(r, step))
  assert.throws(() => apply(apply(row, { action: 'decide', status: 'Declined' }), quote))
})
test('routing accounts for combined tasks and ignores link text', () => {
  assert.deepEqual(specialists('Calculate savings including freight', 2), [5, 4])
  assert.equal(specialists('Draft a supplier email', 2)[0], 1)
  assert.deepEqual(specialists('https://example.org/quality', 2), [2])
})
test('history is bounded and ignores extra keys', () => {
  const t = { agent: 2, pinned: true, turns: [], order: '' }
  assert.deepEqual(parseThreads([{ ...t, owner: 'other' }]), [t])
  assert.equal(parseThreads(Array(41).fill(t)), null)
  assert.equal(parseThreads([{ ...t, agent: 6 }]), null)
})

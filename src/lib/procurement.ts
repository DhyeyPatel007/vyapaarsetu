export type Quote = {
  supplier: string
  unit: number
  freight: number
  tax: number
  days: number
  reference: string
}
export const stages = ['Approved', 'Ordered', 'Dispatched', 'Delivered'] as const
export type Ledger = {
  quotes: Quote[]
  choice?: number
  events: { label: string; at: string; note: string }[]
}
export type Order = {
  id: string
  quantity: number
  paise: number
  product: string
  status: 'Review' | 'Approved' | 'Declined'
  ledger?: Ledger
}
export const blank = (): Ledger => ({ quotes: [], events: [] })
export const total = (q: Quote, n: number) => q.unit * n + q.freight + q.tax
export const chosen = (r: Order) => r.ledger?.quotes[r.ledger.choice ?? -1]
export const variance = (r: Order) => {
  const q = chosen(r)
  return q ? r.paise * r.quantity - total(q, r.quantity) : 0
}
const numberIn = (x: unknown, min: number, max: number) =>
  typeof x === 'number' && Number.isSafeInteger(x) && x >= min && x <= max
const clean = (s: unknown, n: number) =>
  typeof s === 'string' && s.trim().length <= n && !/[\x00-\x1f]/.test(s) ? s.trim() : ''
export function transition(row: Order, input: Record<string, unknown>, at: string) {
  const old = row.ledger ?? blank(),
    ledger: Ledger = { ...old, quotes: [...old.quotes], events: [...old.events] }
  if (input.version !== ledger.events.length)
    throw Error('Request changed. Refresh before continuing.')
  let status = row.status,
    label = '',
    note = ''
  if (status === 'Review' && input.action === 'quote') {
    const supplier = clean(input.supplier, 80),
      reference = clean(input.reference, 120)
    const { unit, freight, tax, days } = input
    if (
      !supplier ||
      !reference ||
      !numberIn(unit, 1, 100000000) ||
      !numberIn(freight, 0, 10000000000) ||
      !numberIn(tax, 0, 10000000000) ||
      !numberIn(days, 1, 730)
    )
      throw Error('Check supplier, reference, prices and lead time.')
    if (ledger.quotes.length >= 30) throw Error('Start another request after 30 quotes.')
    if (ledger.quotes.some((q) => q.supplier === supplier && q.reference === reference))
      throw Error('This quote is already recorded. Use a new revision reference.')
    ledger.quotes.push({ supplier, reference, unit, freight, tax, days } as Quote)
    label = 'Quote added'
    note = supplier + ' · ' + reference
  } else if (status === 'Review' && input.action === 'decide') {
    if (input.status === 'Approved') {
      const i = input.choice
      if (typeof i !== 'number' || !Number.isInteger(i) || !ledger.quotes[i])
        throw Error('Choose a recorded quote.')
      const q = ledger.quotes[i]
      if (total(q, row.quantity) > row.paise * row.quantity)
        throw Error('Quote exceeds the request budget.')
      ledger.choice = i
      note = q.supplier + ' · ' + q.reference
      status = 'Approved'
    } else if (input.status === 'Declined') status = 'Declined'
    else throw Error('Invalid decision.')
    label = status
  } else if (status === 'Approved' && chosen(row) && input.action === 'track') {
    const previous = ledger.events.at(-1)?.label
    const next = stages[stages.findIndex((s) => s === previous) + 1]
    note = clean(input.note, 150)
    if (!note || !next || next === 'Approved' || next !== input.stage)
      throw Error('Enter a reference for the next delivery milestone.')
    label = next
  } else throw Error('This request is no longer open for that change.')
  ledger.events.push({ label, note, at })
  return { status, ledger }
}

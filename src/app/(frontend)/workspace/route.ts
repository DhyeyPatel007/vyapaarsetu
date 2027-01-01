import { normalize, brief } from '@/lib/business'
import { lookup, validate } from '@/lib/postal'
import { transition, type Order } from '@/lib/procurement'
import { parseThreads } from '@/lib/chat-state'
import { configured } from '@/auth'
import { service } from './services'
import { auth } from '@/lib/app-auth'
import config from '@payload-config'
import { getPayload } from 'payload'
const fail = (error: string, status = 400) => Response.json({ error }, { status })
export async function GET(req: Request) {
  const term = new URL(req.url).searchParams.get('places')
  if (term !== null)
    return Response.json(lookup(term), { headers: { 'Cache-Control': 'private, max-age=300' } })
  return Response.json(
    { active: !!(await auth.session()), google: configured() },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
export async function POST(req: Request) {
  if (
    req.headers.get('x-workspace') !== '1' ||
    req.headers.get('content-type') !== 'application/json' ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return fail('Invalid request', 403)
  const limit = 3300000
  if (Number(req.headers.get('content-length')) > limit) return fail('Attachment too large.', 413)
  const reader = req.body?.getReader()
  if (!reader) return fail('Missing form')
  const chunks: Uint8Array[] = []
  let bytes = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.length
    if (bytes > limit) {
      await reader.cancel()
      return fail('Attachment too large.', 413)
    }
    chunks.push(value)
  }
  const data = await new Response(Buffer.concat(chunks)).json().catch(() => null)
  if (!data || typeof data !== 'object') return fail('Invalid form')
  const { action, password, quantity, paise, id, status } = data
  const text = (s: unknown) => (typeof s === 'string' ? s.trim() : '')
  const email = text(data.email).toLowerCase(),
    name = text(data.name),
    product = text(data.product)
  try {
    if (action === 'signup' || action === 'login') {
      if (
        !/^\S+@\S+\.\S+$/.test(email) ||
        email.endsWith('@oauth.invalid') ||
        email.length > 254 ||
        typeof password !== 'string' ||
        password.length < 8 ||
        password.length > 128
      )
        return fail('Use a valid email and a password of 8–128 characters.')
      if (action === 'signup') {
        if (!name || name.length > 50) return fail('Enter a name up to 50 characters.')
        const payload = await getPayload({ config })
        await payload.create({
          collection: 'users',
          overrideAccess: false,
          context: { register: true },
          data: { name, email, password },
        })
      }
      await auth.login(email, password)
    } else if (action === 'logout') await auth.logout()
    else {
      const session = await auth.session()
      if (!session) return fail('Sign in again to continue.', 401)
      const { payload, user } = session
      const scope = { collection: 'businesses', user, overrideAccess: false, depth: 0 } as const
      const profile = (
        await payload.find({ ...scope, where: { owner: { equals: user.id } }, limit: 1 })
      ).docs[0]
      if (action === 'profile') {
        const details = normalize(data.details),
          errors = validate(details)
        if (Object.keys(errors).length)
          return Response.json(
            { errors, error: 'Correct the highlighted fields.' },
            { status: 422 },
          )
        if (data.confirm !== true) return fail('Confirm your information before saving.')
        const opts = { ...scope, context: { onboard: true } }
        if (profile) await payload.update({ ...opts, id: profile.id, data: { details } })
        else await payload.create({ ...opts, data: { owner: user.id, details } })
        return Response.json({ ok: true })
      }
      if (!profile && !(action === 'service' && data.tool === 'status'))
        return fail('Complete your business profile first.', 403)
      if (action === 'remember') {
        const threads = parseThreads(data.threads)
        const preferences = data.preferences
        if (typeof preferences !== 'string' || preferences.length > 1000)
          return fail('Invalid preferences.')
        if (!threads) return fail('History is too large to save.')
        const opts = {
          collection: 'chats',
          user,
          overrideAccess: false,
          depth: 0,
          context: { remember: true },
        } as const
        const prior = await payload.find({
          ...opts,
          where: { owner: { equals: user.id } },
          limit: 1,
        })
        if ((prior.docs[0]?.updatedAt ?? null) !== data.revision)
          return fail('History changed in another window. Refresh before saving.', 409)
        const next = prior.docs.length
          ? await payload.update({ ...opts, id: prior.docs[0].id, data: { threads, preferences } })
          : await payload.create({ ...opts, data: { owner: user.id, threads, preferences } })
        return Response.json({ revision: next.updatedAt })
      }
      if (action === 'service') {
        try {
          const order =
            typeof id === 'string' && id.length > 0 && id.length <= 100
              ? await payload.findByID({
                  collection: 'purchases',
                  id,
                  user,
                  overrideAccess: false,
                  depth: 0,
                })
              : undefined
          const result = await service(
            String(user.id),
            { ...data, buyer: profile ? brief(normalize(profile.details)) : '' },
            order,
            async (tool) => {
              const now = new Date(),
                day = now.toISOString().slice(0, 10)
              const scope = {
                collection: 'service-usage',
                user,
                overrideAccess: false,
                depth: 0,
              } as const
              const { totalDocs } = await payload.count({
                ...scope,
                where: {
                  owner: { equals: user.id },
                  createdAt: { greater_than_equal: day + 'T00:00:00.000Z' },
                },
              })
              if (totalDocs >= 100) return false
              // A unique daily slot prevents concurrent requests spending the same allowance.
              await payload.create({
                ...scope,
                context: { reserve: true },
                data: { owner: user.id, slot: `${user.id}:${day}:${totalDocs}`, tool },
              })
              return true
            },
          )
          return 'error' in result && result.error ? fail(result.error) : Response.json(result)
        } catch {
          return fail('Service unavailable. Check configuration and request details.', 502)
        }
      }
      if (action === 'buy') {
        if (
          !product ||
          product.length > 90 ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 1000000 ||
          !Number.isInteger(paise) ||
          paise < 100 ||
          paise > 100000000
        )
          return fail('Check the item, quantity and unit budget.')
        const item = await payload.create({
          collection: 'purchases',
          user,
          overrideAccess: false,
          context: { buy: true },
          data: { owner: user.id, product, quantity, paise, status: 'Review' },
          depth: 0,
        })
        return Response.json({ id: item.id })
      } else if (['quote', 'decide', 'track'].includes(action)) {
        if (typeof id !== 'string' || !id || id.length > 100) return fail('Invalid request.')
        const opts = { collection: 'purchases', id, user, overrideAccess: false, depth: 0 } as const
        const current = await payload.findByID(opts)
        try {
          transition(current as Order, data, new Date().toISOString())
        } catch (e) {
          return fail(e instanceof Error ? e.message : 'Check request details.', 409)
        }
        const updated = await payload.update({
          ...opts,
          context: { procurement: data },
          data: { status: current.status },
        })
        return Response.json({ ledger: updated.ledger, status: updated.status })
      } else return fail('Unknown action')
    }
    return Response.json({ ok: true })
  } catch {
    return fail(
      action === 'signup'
        ? 'Could not create this account. If already registered, sign in.'
        : action === 'login'
          ? 'Check your email and password or try again later.'
          : 'Could not save that change. Refresh and try again.',
    )
  }
}

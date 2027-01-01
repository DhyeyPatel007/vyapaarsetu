import 'server-only'
import { SESSION_COOKIE, configured, googleAuth } from '@/auth'
import { cookies } from 'next/headers'
import config from '@payload-config'
import { createPayloadRequest, getPayload, logoutOperation, refreshOperation } from 'payload'

const key = 'app-session'
const options = {
  secure: true,
  httpOnly: true,
  path: '/',
  sameSite: 'none',
  partitioned: true,
} as const
export function createAppAuth(collection: 'users') {
  async function session() {
    const token = (await cookies()).get(key)?.value
    if (!token) {
      if (!configured() || !(await cookies()).has(SESSION_COOKIE)) return null
      const id = (await googleAuth())?.user?.id
      if (!id) return null
      const payload = await getPayload({ config })
      const googleUser = await payload.findByID({
        collection: 'users',
        id,
        user: { id, collection } as import('@/payload-types').User,
        overrideAccess: false,
        disableErrors: true,
        depth: 0,
      })
      if (!googleUser) return null
      return { payload, user: { ...googleUser, collection }, headers: new Headers(), oauth: true }
    }
    const payload = await getPayload({ config })
    const headers = new Headers({ Authorization: `JWT ${token}` })
    const { user } = await payload.auth({ headers })
    if (!user || user.collection !== collection) return null
    return { user, payload, headers }
  }
  async function save(token: string | undefined, exp?: number) {
    if (!token) throw Error('Sign in failed')
    ;(await cookies()).set(key, token, {
      ...options,
      maxAge: exp ? Math.max(0, exp - Math.floor(Date.now() / 1000)) : 86400,
    })
  }
  async function login(email: string, password: string) {
    const payload = await getPayload({ config })
    const result = await payload.login({
      collection,
      data: { email, password },
      overrideAccess: false,
    })
    await save(result.token, result.exp)
  }
  async function operate(refresh: boolean) {
    const active = await session()
    if (active && !('oauth' in active)) {
      const { payload, user, headers } = active
      const req = await createPayloadRequest({ payload, user, req: { headers } })
      const args = { collection: payload.collections[collection], req }
      if (refresh) {
        const result = await refreshOperation(args)
        await save(result.refreshedToken, result.exp)
        return
      }
      await logoutOperation(args)
    }
    if (!refresh) (await cookies()).set(SESSION_COOKIE, '', { ...options, maxAge: 0 })
    ;(await cookies()).set(key, '', { ...options, maxAge: 0 })
  }
  return { session, login, logout: () => operate(false), refresh: () => operate(true) }
}
export const auth = createAppAuth('users')

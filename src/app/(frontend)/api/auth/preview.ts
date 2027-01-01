import { cookies } from 'next/headers'
import { encode, type JWT } from 'next-auth/jwt'
import { OAuth2Client, CodeChallengeMethod } from 'google-auth-library'
import { createHash } from 'node:crypto'
import {
  createPreviewOAuthStore,
  hasPreviewOAuthCsrf,
  isPreviewOAuthPost,
  readPreviewOAuthCallback,
} from '@/lib/preview-oauth-server'
import { configured, identity, SESSION_COOKIE, SESSION_MAX_AGE } from '@/auth'
const shared = globalThis as typeof globalThis & {
  previewStore?: ReturnType<typeof createPreviewOAuthStore<JWT>>
}
const store = (shared.previewStore ??= createPreviewOAuthStore<JWT>())
export const handle = (action: string) => async (req: Request) => {
  const headers = new Headers({ 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' })
  const end = (status: number) => new Response(null, { status, headers })
  const prefix = process.env.FIGMA_PREVIEW_OAUTH_STATE_PREFIX,
    redirect = process.env.FIGMA_PREVIEW_OAUTH_REDIRECT_URI,
    clientId = process.env.AUTH_GOOGLE_ID
  if (!configured() || !redirect || !prefix) return end(503)
  if (
    !process.env.NEXT_PUBLIC_SITE_URL ||
    !isPreviewOAuthPost(req, new URL(process.env.NEXT_PUBLIC_SITE_URL).origin)
  )
    return end(403)
  const google = new OAuth2Client(clientId, process.env.AUTH_GOOGLE_SECRET, redirect)
  const data = await req.json().catch(() => null)
  if (!data) return end(400)
  const jar = await cookies(),
    get = (name: string) => jar.get('__Host-pv_' + name)?.value || '',
    put = (key: string, value: string) =>
      headers.append(
        'set-cookie',
        `__Host-pv_${key}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${value ? 300 : 0}`,
      )
  if (action === 'start') {
    if (typeof data.secret !== 'string' || !hasPreviewOAuthCsrf(get('bootstrap'), data.csrf))
      return end(403)
    const exp = JSON.parse(Buffer.from(prefix.split('.')[1], 'base64url').toString()).exp
    if (!(exp > Date.now() / 1000 + 300)) return end(503)
    const tx = store.begin(data.secret)
    if (!tx) return end(400)
    put('bootstrap', '')
    put('nonce', tx.nonce)
    put('handle', data.secret)
    const state = [
      prefix,
      tx.nonce,
      Buffer.from('/api/auth/preview-callback').toString('base64url'),
    ].join('.')
    return Response.json(
      {
        authorizationUrl: google.generateAuthUrl({
          scope: ['openid', 'email', 'profile'],
          state,
          code_challenge_method: CodeChallengeMethod.S256,
          code_challenge: createHash('sha256').update(tx.verifier).digest('base64url'),
        }),
      },
      { headers },
    )
  }
  if (action === 'complete') {
    const params = readPreviewOAuthCallback(data),
      handle = get('handle')
    if (!params) return end(400)
    const codeVerifier = store.takeCallback(
      handle,
      params.get('state')?.split('.')[3] || '',
      get('nonce'),
    )
    if (!codeVerifier) return end(403)
    put('handle', '')
    put('nonce', '')
    try {
      const code = params.get('code')
      if (!code || params.has('error')) throw Error('Consent denied')
      const { tokens } = await google.getToken({ code, codeVerifier, redirect_uri: redirect })
      const info = (
        await google.verifyIdToken({ idToken: tokens.id_token!, audience: clientId })
      ).getPayload()
      if (!info) throw Error('No identity')
      return end(store.complete(handle, await identity(info.sub, info.name)) ? 204 : 410)
    } catch {
      store.fail(handle)
      return end(410)
    }
  }
  if (typeof data.secret !== 'string') return end(400)
  const state = store.consume(data.secret)
  if (state.status !== 'complete') return end(state.status === 'pending' ? 202 : 410)
  const value = await encode({
    token: state.result,
    salt: SESSION_COOKIE,
    secret: process.env.AUTH_SECRET!,
    maxAge: SESSION_MAX_AGE,
  })
  headers.append(
    'set-cookie',
    `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${SESSION_MAX_AGE}`,
  )
  return end(204)
}

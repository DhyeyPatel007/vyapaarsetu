import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import { getPayload } from 'payload'
import config from '@payload-config'
import { randomBytes } from 'node:crypto'
export const SESSION_COOKIE = '__Host-authjs.session-token',
  SESSION_MAX_AGE = 86400
const options = {
  httpOnly: true,
  secure: true,
  sameSite: 'none',
  path: '/',
  partitioned: true,
} as const
export const configured = () =>
  !!(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)
export async function identity(sub: string, name?: string | null) {
  if (!/^\d{1,60}$/.test(sub)) throw Error('Invalid identity')
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'users',
    where: { googleSubject: { equals: sub } },
    limit: 1,
    overrideAccess: true,
  })
  const user =
    docs[0] ||
    (await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        googleSubject: sub,
        name: (name || 'Founder').slice(0, 50),
        email: `g-${sub}@oauth.invalid`,
        password: randomBytes(48).toString('hex'),
      },
    }))
  return { sub: user.id, name: user.name }
}
if (
  !process.env.AUTH_URL &&
  process.env.NEXT_PUBLIC_SITE_URL &&
  !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost')
)
  process.env.AUTH_URL = process.env.NEXT_PUBLIC_SITE_URL
export const { handlers, auth: googleAuth } = NextAuth({
  trustHost: true,
  providers: [Google],
  session: { strategy: 'jwt', maxAge: SESSION_MAX_AGE },
  cookies: {
    sessionToken: { name: SESSION_COOKIE, options },
    csrfToken: { name: '__Host-authjs.csrf-token', options },
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.provider === 'google') return identity(account.providerAccountId, profile?.name)
      return token
    },
    session({ session, token }) {
      session.user.id = token.sub!
      return session
    },
  },
})

/**
 * Client-side view of the Auth.js session, for UI that must not make a fixed page dynamic, such as
 * a header sign-in button. Components read it with React's `useSyncExternalStore`; after a sign-in
 * or sign-out finishes inside the page, `announceSessionChange` updates them in place.
 * It only decides what the UI shows. Authorization stays on the server.
 */

export type AuthJsSession = {
  user: { name?: string | null; email?: string | null; image?: string | null }
  expires: string
}

export type SessionView<S> =
  { status: 'loading' } | { status: 'signed-out' } | { status: 'signed-in'; session: S }

export type SessionStore<S> = {
  subscribe(listener: () => void): () => void
  getSnapshot(): SessionView<S>
  getServerSnapshot(): SessionView<S>
  refresh(): Promise<void>
  change(task: () => Promise<void>): Promise<void>
}

const LOADING = { status: 'loading' } as const

export function createSessionStore<S>(
  load: (signal: AbortSignal) => Promise<S | null>,
): SessionStore<S> {
  let view: SessionView<S> = LOADING
  // Until a read succeeds, and again after one fails, the next subscriber reads again.
  let stale = true
  let current: AbortController | null = null
  const listeners = new Set<() => void>()

  async function refresh(): Promise<void> {
    // The latest read wins, so a slow response from before a sign-in cannot overwrite the one after.
    current?.abort()
    const controller = (current = new AbortController())
    let next: SessionView<S>
    let failed = false
    try {
      const session = await load(controller.signal)
      next = session ? { status: 'signed-in', session } : { status: 'signed-out' }
    } catch {
      // A failed read shows the signed-out UI until a later read succeeds. The cause is in the
      // server log.
      next = { status: 'signed-out' }
      failed = true
    }
    if (controller.signal.aborted) return
    current = null
    stale = failed
    view = next
    for (const listener of listeners) listener()
  }

  async function change(task: () => Promise<void>): Promise<void> {
    // Auth.js renews the session cookie on every read, so a read that answers after a sign-out
    // would sign the user back in. Cancel any read in flight, and hold off new ones, until the task
    // finishes; then read the result, even if the task failed.
    current?.abort()
    current = new AbortController()
    try {
      await task()
    } finally {
      await refresh()
    }
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      // Until a read succeeds, a subscriber starts one; Strict Mode's second subscribe finds it in
      // flight, and change() holds it off.
      if (stale && !current) void refresh()
      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot: () => view,
    // Server-rendered and hydrating markup shows the loading state, so it never mismatches.
    getServerSnapshot: () => LOADING,
    refresh,
    change,
  }
}

/** Auth.js answers `null` when signed out. */
export async function fetchAuthJsSession(signal: AbortSignal): Promise<AuthJsSession | null> {
  const response = await fetch('/api/auth/session', { cache: 'no-store', signal })
  if (!response.ok) throw new Error(`Session request failed with ${response.status}`)
  const body = (await response.json()) as AuthJsSession | null
  return body?.user ? body : null
}

export const authSession = createSessionStore(fetchAuthJsSession)

/**
 * Call once a sign-in or sign-out has finished in the page. Client Components update from the
 * store; `router.refresh()` re-renders Server Components that read the session. Either one alone
 * leaves the other kind showing the old state.
 */
export async function announceSessionChange(
  router: { refresh(): void },
  store: SessionStore<unknown> = authSession,
): Promise<void> {
  await store.refresh()
  router.refresh()
}

/**
 * Signs out through Auth.js's own endpoint without leaving the page, then announces the change.
 * A Server Action would break here: its ID changes whenever the dev server restarts, the preview
 * moves to another sandbox, or the site is republished, so a page loaded earlier gets
 * `UnrecognizedActionError`. The endpoint stays the same. In the preview iframe it needs the CSRF
 * cookie options from preview-oauth.md; without them Auth.js answers `MissingCSRF` and this throws.
 */
export async function signOutInPlace(
  router: { refresh(): void },
  store: SessionStore<unknown> = authSession,
): Promise<void> {
  const csrf = await fetch('/api/auth/csrf', { cache: 'no-store' })
  if (!csrf.ok) throw new Error(`CSRF request failed with ${csrf.status}`)
  const { csrfToken } = (await csrf.json()) as { csrfToken?: unknown }
  if (typeof csrfToken !== 'string' || !csrfToken) throw new Error('Auth.js returned no CSRF token')

  await store.change(async () => {
    const response = await fetch('/api/auth/signout', {
      method: 'POST',
      // Asks Auth.js for JSON instead of a redirect, so the page stays put.
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'x-auth-return-redirect': '1',
      },
      body: new URLSearchParams({ csrfToken, callbackUrl: '/' }),
    })
    const body = (await response.json().catch(() => null)) as { url?: unknown } | null
    // A rejected sign-out still answers 200, with an error in the URL it would redirect to.
    if (!response.ok || typeof body?.url !== 'string' || body.url.includes('error=')) {
      throw new Error('Sign-out failed')
    }
  })
  router.refresh()
}

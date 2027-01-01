'use client'
import { useState, useEffect } from 'react'
import { startPreviewOAuthBridge, completePreviewOAuthCallback } from '@/lib/preview-oauth-browser'
let running: Promise<void> | undefined
export default function Popup({ csrf }: { csrf?: string }) {
  const [msg, set] = useState('Connecting to Google…')
  useEffect(() => {
    async function post(path: string, data: object) {
      const res = await fetch('/api/auth/preview-' + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw Error()
      return res
    }
    running ??=
      csrf !== undefined
        ? startPreviewOAuthBridge(
            async (secret) =>
              (await (await post('start', { secret, csrf })).json()).authorizationUrl,
          )
        : completePreviewOAuthCallback(async (callback) => {
            await post('complete', { callback })
            set('Signed in. You can close this window.')
            window.close()
          })
    running.catch(() => set('Unable to connect. Return to sign in and try again.'))
  }, [csrf])
  return <div className="p-12">{msg}</div>
}

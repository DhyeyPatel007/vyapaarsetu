import { normalize } from '@/lib/business'
import type { Order } from '@/lib/procurement'
import { parseThreads } from '@/lib/chat-state'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/app-auth'
import Board from '../Board'
export default async function Dashboard() {
  const active = await auth.session()
  if (!active) redirect('/login')
  const { payload, user } = active
  const profile = (
    await payload.find({
      collection: 'businesses',
      user,
      overrideAccess: false,
      where: { owner: { equals: user.id } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  const { docs } = await payload.find({
    collection: 'purchases',
    user,
    overrideAccess: false,
    where: { owner: { equals: user.id } },
    sort: '-createdAt',
    pagination: false,
    depth: 0,
    select: {
      ledger: true,
      product: true,
      quantity: true,
      paise: true,
      status: true,
      createdAt: true,
    },
  })
  const { docs: history } = await payload.find({
    collection: 'chats',
    user,
    overrideAccess: false,
    where: { owner: { equals: user.id } },
    depth: 0,
    limit: 1,
  })
  return (
    <Board
      initialProfile={profile ? normalize(profile.details) : undefined}
      contact={user.email.endsWith('@oauth.invalid') ? '' : user.email}
      remembered={parseThreads(history[0]?.threads) || undefined}
      name={user.name}
      initial={docs.map(({ ledger, ...row }) => ({
        ...row,
        ledger: (ledger || undefined) as Order['ledger'],
      }))}
      revision={history[0]?.updatedAt ?? null}
      notes={history[0]?.preferences || ''}
    />
  )
}

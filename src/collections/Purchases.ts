import { transition, type Order } from '../lib/procurement'
import type { CollectionConfig, Access } from 'payload'
const own: Access = ({ req: { user } }) =>
  user?.collection === 'users' ? { owner: { equals: user.id } } : false
const immutable = { update: () => false }
export const Purchases: CollectionConfig = {
  slug: 'purchases',
  admin: { hidden: true, useAsTitle: 'product' },
  access: {
    read: own,
    create: ({ req }) => req.user?.collection === 'users' && req.context.buy === true,
    update: ({ req }) =>
      req.user?.collection === 'users' && req.context.procurement
        ? { owner: { equals: req.user.id } }
        : false,
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation, originalDoc }) => {
        if (operation === 'create')
          return { ...data, status: 'Review', ledger: { quotes: [], events: [] } }
        if (!req.context.procurement) throw Error('Workflow required')
        return {
          ...data,
          ...transition(
            originalDoc as Order,
            req.context.procurement as Record<string, unknown>,
            new Date().toISOString(),
          ),
        }
      },
    ],
  },
  fields: [
    { name: 'ledger', type: 'json', access: { create: () => false, update: () => false } },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { create: () => false, ...immutable },
      hooks: {
        beforeChange: [
          ({ req, operation, value }) => (operation === 'create' ? req.user?.id : value),
        ],
      },
    },
    { name: 'product', type: 'text', required: true, maxLength: 90, access: immutable },
    { name: 'quantity', type: 'number', required: true, min: 1, max: 1000000, access: immutable },
    { name: 'paise', type: 'number', required: true, min: 100, max: 100000000, access: immutable },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'Review',
      options: ['Review', 'Approved', 'Declined'],
      access: { create: () => false, update: ({ req }) => false },
    },
  ],
}

import type { Access, CollectionConfig } from 'payload'
import { normalize } from '../lib/business'
import { validate } from '../lib/postal'
const own: Access = ({ req }) =>
  req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false
export const Businesses: CollectionConfig = {
  slug: 'businesses',
  admin: { hidden: true },
  access: {
    read: own,
    create: ({ req }) => req.user?.collection === 'users' && req.context.onboard === true,
    update: (args) => (args.req.context.onboard === true ? own(args) : false),
    delete: () => false,
  },
  fields: [
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      access: { create: () => false, update: () => false },
      hooks: {
        beforeChange: [
          ({ req, operation, value }) => (operation === 'create' ? req.user?.id : value),
        ],
      },
    },
    {
      name: 'details',
      type: 'json',
      required: true,
      hooks: { beforeValidate: [({ value }) => normalize(value)] },
      validate: (value) => Object.values(validate(normalize(value)))[0] || true,
    },
  ],
}

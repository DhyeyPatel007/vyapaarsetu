import type { Access, CollectionConfig } from 'payload'
const own: Access = ({ req }) =>
  req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false
export const Chats: CollectionConfig = {
  slug: 'chats',
  admin: { hidden: true },
  access: {
    read: own,
    create: ({ req }) => req.user?.collection === 'users' && req.context.remember === true,
    update: (args) => (args.req.context.remember === true ? own(args) : false),
    delete: () => false,
  },
  fields: [
    { name: 'preferences', type: 'textarea', maxLength: 1000 },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { create: () => false, update: () => false },
      hooks: {
        beforeChange: [
          ({ req, operation, value }) => (operation === 'create' ? req.user?.id : value),
        ],
      },
    },
    { name: 'threads', type: 'json', required: true },
  ],
}

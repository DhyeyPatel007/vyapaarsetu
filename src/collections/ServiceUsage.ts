import type { CollectionConfig } from 'payload'
export const ServiceUsage: CollectionConfig = {
  slug: 'service-usage',
  admin: { hidden: true },
  access: {
    read: ({ req }) =>
      req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false,
    create: ({ req }) => req.user?.collection === 'users' && req.context.reserve === true,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { create: () => false, update: () => false },
      hooks: { beforeChange: [({ req }) => req.user?.id] },
    },
    { name: 'slot', type: 'text', unique: true, required: true },
    {
      name: 'tool',
      type: 'select',
      options: ['chat', 'browser', 'voice', 'email', 'whatsapp', 'payment'],
      required: true,
    },
  ],
}

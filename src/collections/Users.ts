import type { CollectionConfig } from 'payload'
export const Users: CollectionConfig = {
  slug: 'users',
  auth: { tokenExpiration: 86400, maxLoginAttempts: 5, lockTime: 900000 },
  admin: { hidden: true },
  access: {
    admin: () => false,
    create: ({ req }) => req.context?.register === true,
    read: ({ req: { user } }) =>
      user?.collection === 'users' ? { id: { equals: user.id } } : false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'googleSubject',
      type: 'text',
      index: true,
      access: { create: () => false, update: () => false, read: () => false },
    },
    { name: 'name', type: 'text', required: true, maxLength: 50 },
  ],
}

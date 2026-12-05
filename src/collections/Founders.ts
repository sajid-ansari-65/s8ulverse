import type { CollectionConfig } from 'payload'
import { publicRead, editorUp } from '@/lib/access'

// The people behind the S8UL family — rendered on the homepage and /about.
export const Founders: CollectionConfig = {
  slug: 'founders',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'alias', 'role'],
  },
  access: {
    read: publicRead,
    create: editorUp,
    update: editorUp,
    delete: editorUp,
  },
  defaultSort: 'order',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'alias', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    { name: 'role', type: 'text', required: true },
    {
      name: 'bio',
      type: 'textarea',
      admin: {
        description: 'Shown in full on the card. Avoid ages and counts that go stale.',
      },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Portrait. Leave empty to use the linked member’s avatar.' },
    },
    {
      name: 'member',
      type: 'relationship',
      relationTo: 'members',
      admin: {
        description: 'Their player/creator profile, if they have one. Adds a profile link to the card.',
      },
    },
    {
      name: 'socials',
      type: 'array',
      labels: { singular: 'Social link', plural: 'Social links' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: [
                { label: 'X', value: 'X' },
                { label: 'Instagram', value: 'INSTAGRAM' },
                { label: 'LinkedIn', value: 'LINKEDIN' },
                { label: 'YouTube', value: 'YOUTUBE' },
                { label: 'Website', value: 'WEBSITE' },
              ],
              admin: { width: '30%' },
            },
            {
              name: 'url',
              type: 'text',
              required: true,
              admin: { width: '70%' },
              // Rendered as an href: allow only web links (no javascript:/data: URLs).
              validate: (value: unknown) =>
                typeof value === 'string' && /^https:\/\/[^\s]+$/i.test(value.trim())
                  ? true
                  : 'Use a full https:// link.',
            },
          ],
        },
      ],
    },
    { name: 'order', type: 'number', admin: { description: 'Lower = shown first.' } },
  ],
}

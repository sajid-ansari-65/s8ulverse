import type { GlobalConfig } from 'payload'
import { publicRead, editorUp } from '@/lib/access'

import { isSafeHref } from '@/lib/safeHref'

const href = (value: unknown) =>
  !value || isSafeHref(String(value)) || 'Use a full https:// link or a path on this site, such as /orgs/soul.'

// One big moment for the homepage: a final, a qualifier, a launch. Shown as a
// band under the hero while "Show on the homepage" is on and the "Hide after"
// time has not passed. Everything here is empty by default, so nothing shows
// until someone fills it in.
export const Spotlight: GlobalConfig = {
  slug: 'spotlight',
  label: 'Spotlight',
  admin: {
    group: 'Settings',
    description:
      'A band under the homepage hero for one big moment, such as a final. Switch it on, pick the stage, and set when it should disappear.',
  },
  access: { read: publicRead, update: editorUp },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'enabled', label: 'Show on the homepage', type: 'checkbox', defaultValue: false, admin: { width: '34%' } },
        {
          name: 'stage',
          type: 'select',
          defaultValue: 'live',
          required: true,
          admin: { width: '33%', description: 'Sets the badge and the dot.' },
          options: [
            { label: 'Coming up', value: 'upcoming' },
            { label: 'Live now', value: 'live' },
            { label: 'Final result', value: 'result' },
          ],
        },
        {
          name: 'hideAfter',
          type: 'date',
          admin: {
            width: '33%',
            description: 'The band disappears after this time (within an hour). Leave empty to keep it up.',
            date: { pickerAppearance: 'dayAndTime' },
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'eventName', type: 'text', admin: { width: '50%', description: 'Short name, also used in the ticker. Example: PMGC 2026 Grand Finals' } },
        { name: 'whenWhere', label: 'Dates and place', type: 'text', admin: { width: '50%', description: 'Example: 11–13 Dec, Istanbul' } },
      ],
    },
    { name: 'title', type: 'text', admin: { description: 'The big line. Keep it under about 50 characters.' } },
    { name: 'description', type: 'textarea', admin: { description: 'One or two sentences.' } },
    {
      name: 'result',
      type: 'text',
      admin: {
        description: 'Shown large when the stage is "Final result". Example: Runners-up',
        condition: (_, s) => s?.stage === 'result',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'org',
          type: 'relationship',
          relationTo: 'organizations',
          admin: { width: '50%', description: 'Colours the band with this org’s kit.' },
        },
        {
          name: 'members',
          label: 'Lineup',
          type: 'relationship',
          relationTo: 'members',
          hasMany: true,
          maxRows: 6,
          admin: { width: '50%', description: 'Up to six players, shown with their photos.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', label: 'Button text', type: 'text', admin: { width: '34%', description: 'Example: Watch live' } },
        { name: 'ctaUrl', label: 'Button link', type: 'text', validate: href, admin: { width: '66%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'secondaryLabel', label: 'Second link text', type: 'text', admin: { width: '34%' } },
        { name: 'secondaryUrl', label: 'Second link', type: 'text', validate: href, admin: { width: '66%' } },
      ],
    },
  ],
}

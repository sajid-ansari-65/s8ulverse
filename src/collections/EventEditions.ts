import type { CollectionConfig } from 'payload'
import { publicRead, contributorUp, editorUp } from '@/lib/access'

// One row per edition of a recurring event (the Esports World Cup today), with
// how the family did there. Powers the /ewc archive and its /ewc/[year] pages.
// Results are plain text on purpose: most finishes belong to players who are
// not S8ULverse members (e.g. chess signings). Link a member when there is one.
export const EventEditions: CollectionConfig = {
  slug: 'event-editions',
  labels: { singular: 'Event edition', plural: 'Event editions' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'year', 'status', 'city'],
    description: 'Each year of the Esports World Cup, newest first. Shown on /ewc and /ewc/[year].',
  },
  access: {
    read: publicRead,
    create: contributorUp,
    update: contributorUp,
    delete: editorUp,
  },
  defaultSort: '-year',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          admin: { width: '50%', description: 'e.g. Esports World Cup 2026' },
        },
        {
          name: 'shortTitle',
          type: 'text',
          required: true,
          admin: { width: '25%', description: 'e.g. EWC 2026' },
        },
        {
          name: 'year',
          type: 'number',
          required: true,
          unique: true,
          index: true,
          admin: { width: '25%', description: 'Also the page address: /ewc/2026' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'completed',
          admin: { width: '25%', description: 'Upcoming shows a countdown to the start date.' },
          options: [
            { label: 'Upcoming', value: 'upcoming' },
            { label: 'Live', value: 'live' },
            { label: 'Completed', value: 'completed' },
          ],
        },
        { name: 'city', type: 'text', required: true, admin: { width: '25%' } },
        { name: 'country', type: 'text', admin: { width: '25%' } },
        { name: 'venue', type: 'text', admin: { width: '25%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'startDate', type: 'date', required: true, admin: { width: '33%' } },
        { name: 'endDate', type: 'date', required: true, admin: { width: '33%' } },
        {
          name: 'prizePool',
          type: 'text',
          admin: { width: '34%', description: 'The whole event, e.g. $75,000,000' },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Two or three plain sentences: what happened for the family this year.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'clubProgram',
          type: 'checkbox',
          label: 'In the Club Program',
          defaultValue: true,
          admin: { width: '33%' },
        },
        {
          name: 'clubProgramNote',
          type: 'text',
          admin: { width: '33%', description: 'e.g. The only Indian club in the program' },
        },
        {
          name: 'clubPoints',
          type: 'number',
          label: 'Club Championship points',
          admin: { width: '34%' },
        },
      ],
    },
    {
      name: 'results',
      type: 'array',
      labels: { singular: 'Result', plural: 'Results' },
      admin: { description: 'One row per finish. Leave player blank for a team result.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'game', type: 'text', required: true, admin: { width: '34%' } },
            { name: 'player', type: 'text', admin: { width: '33%', description: 'or team name' } },
            {
              name: 'member',
              type: 'relationship',
              relationTo: 'members',
              admin: { width: '33%', description: 'Optional: links the row to a profile' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'placement',
              type: 'text',
              required: true,
              admin: { width: '25%', description: 'e.g. 5th–8th, or Outside the top 8' },
            },
            {
              name: 'rank',
              type: 'number',
              admin: {
                width: '25%',
                description: 'Best possible place, for sorting (5 for 5th–8th)',
              },
            },
            { name: 'prizeUsd', type: 'number', label: 'Prize (USD)', admin: { width: '25%' } },
            { name: 'points', type: 'number', label: 'Club points', admin: { width: '25%' } },
          ],
        },
      ],
    },
    {
      name: 'lineup',
      type: 'array',
      label: 'Club line-up',
      labels: { singular: 'Game', plural: 'Games' },
      admin: { description: 'Games the club had teams or players in that year.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'game', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'team',
              type: 'text',
              admin: {
                width: '50%',
                description: 'Only when it played under another name, e.g. Team SouL',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'sources',
      type: 'array',
      labels: { singular: 'Source', plural: 'Sources' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, admin: { width: '40%' } },
            { name: 'url', type: 'text', required: true, admin: { width: '60%' } },
          ],
        },
      ],
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Search snippet. Falls back to the summary.' },
    },
  ],
}

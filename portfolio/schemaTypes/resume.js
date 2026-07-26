import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'resume',
  title: 'Resume',
  type: 'document',
  fields: [
    defineField({
      name: 'link',
      title: 'CV Link (override)',
      type: 'string',
      description: 'Optional external link. Leave blank to use the local PDF.',
    }),

    defineField({
      name: 'experience',
      title: 'Work Experience',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'job',
          title: 'Job',
          fields: [
            defineField({
              name: 'jobTitle',
              title: 'Job Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'company',
              title: 'Company / Client',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'employmentType',
              title: 'Employment Type',
              type: 'string',
              options: {
                list: [
                  {title: 'Full-time', value: 'full-time'},
                  {title: 'Part-time', value: 'part-time'},
                  {title: 'Contract', value: 'contract'},
                  {title: 'Freelance', value: 'freelance'},
                  {title: 'Remote', value: 'remote'},
                ],
                layout: 'radio',
              },
              initialValue: 'full-time',
            }),
            defineField({
              name: 'isContract',
              title: 'Save as Contract (overlapping dates)',
              type: 'boolean',
              description:
                'Set automatically when this role overlaps with another. You can also set it manually.',
              initialValue: false,
            }),
            defineField({
              name: 'startDate',
              title: 'Start Date',
              type: 'date',
              options: {dateFormat: 'MMMM YYYY'},
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'endDate',
              title: 'End Date',
              type: 'date',
              options: {dateFormat: 'MMMM YYYY'},
              description: 'Leave blank if this is your current role.',
            }),
            defineField({
              name: 'isCurrent',
              title: 'Current Role',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'location',
              title: 'Location',
              type: 'string',
              description: 'e.g. Remote, Lagos, NG · London, UK',
            }),
            defineField({
              name: 'description',
              title: 'Description / Responsibilities',
              type: 'array',
              of: [{type: 'block'}],
            }),
            defineField({
              name: 'skills',
              title: 'Key Skills / Technologies',
              type: 'array',
              of: [{type: 'string'}],
              options: {layout: 'tags'},
            }),
          ],
          preview: {
            select: {
              title: 'jobTitle',
              subtitle: 'company',
              start: 'startDate',
              end: 'endDate',
              contract: 'isContract',
              current: 'isCurrent',
            },
            prepare({title, subtitle, start, end, contract, current}) {
              const startStr = start
                ? new Date(start).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'})
                : '?'
              const endStr = current ? 'Present' : end
                ? new Date(end).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'})
                : 'Present'
              const contractBadge = contract ? ' [CONTRACT]' : ''
              return {
                title: `${title}${contractBadge}`,
                subtitle: `${subtitle} · ${startStr} – ${endStr}`,
              }
            },
          },
        },
      ],
    }),
  ],
})

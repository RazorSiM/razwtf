import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const gallerySchema = z
  .array(
    z.object({
      description: z.string().optional(),
      images: z.array(
        z.object({
          name: z.string().optional(),
          alt: z.string().optional(),
          src: z.string(),
          width: z.number().int().positive().optional(),
          height: z.number().int().positive().optional(),
        }),
      ),
    }),
  )
  .optional()

const headSchema = z.record(z.string(), z.any()).optional()

const specSchema = z.object({
  label: z.string(),
  value: z.string(),
})

const swatchSchema = z.object({
  hex: z.string(),
  label: z.string(),
})

const linkSchema = z.object({
  label: z.string().optional(),
  url: z.string(),
})

const categorySchema = z.enum(['software', 'cad', 'keycaps', 'notes'])

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      type: 'page',
      source: { include: '*.md', exclude: ['index.md', 'about.md', 'blog.md'] },
      schema: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
      }),
    }),

    site: defineCollection({
      type: 'data',
      source: 'site.yml',
      schema: z.object({
        brand: z.string(),
        author: z.object({
          name: z.string(),
          shortName: z.string(),
          monogram: z.string(),
          bio: z.string(),
        }),
        nav: z.array(
          z.object({
            label: z.string(),
            to: z.string(),
            category: categorySchema.optional(),
          }),
        ),
        themeToggle: z.object({
          light: z.string(),
          dark: z.string(),
        }),
        footer: z.object({
          left: z.string(),
          githubLabel: z.string(),
          githubUrl: z.string(),
          rssLabel: z.string(),
        }),
        entry: z.object({
          indexLabel: z.string(),
          tocHeading: z.string(),
          sectionsSuffix: z.string(),
          expandLabel: z.string(),
          collapseLabel: z.string(),
          backToIndexLabel: z.string(),
          allEntriesLabel: z.string(),
          previousLabel: z.string(),
          nextLabel: z.string(),
          readSuffix: z.string(),
          galleryHeading: z.string(),
          galleryAllLabel: z.string(),
          stackLabel: z.string(),
          linksLabel: z.string(),
          reposLabel: z.string(),
          tagsLabel: z.string(),
        }),
        archive: z.object({
          title: z.string(),
          subtitle: z.string(),
          jumpLabel: z.string(),
          entriesSingular: z.string(),
          entriesPlural: z.string(),
          showingPrefix: z.string(),
          showingTo: z.string(),
          showingOf: z.string(),
          previousLabel: z.string(),
          nextLabel: z.string(),
          pageLabel: z.string(),
          pageOf: z.string(),
          emptyState: z.string(),
        }),
        error: z.object({
          kicker: z.string(),
          notFoundHeading: z.string(),
          notFoundDetail: z.string(),
          genericHeading: z.string(),
          genericDetail: z.string(),
          homeCta: z.string(),
          archiveCta: z.string(),
        }),
      }),
    }),

    about: defineCollection({
      type: 'page',
      source: 'about.md',
      schema: z.object({
        eyebrow: z.string(),
        nameBefore: z.string(),
        nameEm: z.string(),
        nameAfter: z.string(),
        roleBefore: z.string(),
        roleEm: z.string(),
        lead: z.string(),
        socialsLabel: z.string(),
        story: z.object({ n: z.string(), label: z.string(), note: z.string() }),
        contact: z.object({ prompt: z.string(), cta: z.string() }),
      }),
    }),

    blogIndex: defineCollection({
      type: 'page',
      source: 'blog.md',
      schema: z.object({
        marker: z.object({ n: z.string(), label: z.string(), note: z.string() }),
        heading: z.string(),
        lead: z.string(),
        searchPlaceholder: z.string(),
        emptyState: z.string(),
        noMatches: z.string(),
      }),
    }),

    projectsIndex: defineCollection({
      type: 'page',
      source: 'projects/index.md',
      schema: z.object({
        marker: z.object({ n: z.string(), label: z.string(), note: z.string() }),
        heading: z.string(),
      }),
    }),

    home: defineCollection({
      type: 'page',
      source: 'index.md',
      schema: z.object({
        hero: z.object({
          headline: z.string(),
          lead: z.string(),
          coords: z.string(),
          fieldCaption: z.string(),
          mobileFieldCaption: z.string(),
        }),
        filters: z.object({
          heading: z.string(),
          allLabel: z.string(),
          softwareLabel: z.string(),
          cadLabel: z.string(),
          keycapsLabel: z.string(),
          notesLabel: z.string(),
        }),
        archiveSection: z.object({
          heading: z.string(),
          browseLabel: z.string(),
        }),
        about: z.object({
          heading: z.string(),
          ctaLabel: z.string(),
          image: z.string(),
          imageAlt: z.string(),
          imageCaption: z.string(),
        }),
      }),
    }),

    projects: defineCollection({
      type: 'page',
      source: {
        include: 'projects/*.md',
        exclude: ['projects/index.md'],
      },
      schema: z.object({
        title: z.string(),
        description: z.string(),
        date: z.coerce.date(),
        category: categorySchema.optional(),
        hero: z.string().optional(),
        cover: z.string().optional(),
        image: z.string().optional(),
        cardImage: z.string().optional(),
        excerpt: z.string().optional(),
        tags: z.array(z.string()).optional(),
        tech: z.array(z.string()).optional(),
        stack: z.array(z.string()).optional(),
        featured: z.boolean().default(false),
        spotlight: z.boolean().default(false),
        accent: z.string().optional(),
        year: z.union([z.number(), z.string()]).optional(),
        role: z.string().optional(),
        kicker: z.string().optional(),
        collab: z.string().optional(),
        type: z.string().optional(),
        heroCaption: z.string().optional(),
        order: z.number().optional(),
        ctaLabel: z.string().optional(),
        specs: z.array(specSchema).optional(),
        swatches: z.array(swatchSchema).optional(),
        repos: z.array(linkSchema).optional(),
        links: z.array(linkSchema).optional(),
        url: z.string().optional(),
        gallery: gallerySchema,
        head: headSchema,
      }),
    }),

    posts: defineCollection({
      type: 'page',
      source: 'blog/**/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        date: z.coerce.date(),
        category: categorySchema.optional(),
        tags: z.array(z.string()).optional(),
        draft: z.boolean().default(false),
        cover: z.string().optional(),
        cardImage: z.string().optional(),
        featured: z.boolean().default(false),
        accent: z.string().optional(),
        order: z.number().optional(),
        ctaLabel: z.string().optional(),
        specs: z.array(specSchema).optional(),
        stack: z.array(z.string()).optional(),
        links: z.array(linkSchema).optional(),
        repos: z.array(linkSchema).optional(),
      }),
    }),
  },
})

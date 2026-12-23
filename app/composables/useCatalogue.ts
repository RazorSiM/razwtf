import { formatDate } from '~/utils/formatters'

export type EntryCategory = 'software' | 'cad' | 'keycaps' | 'notes'

export function isEntryCategory(value: unknown): value is EntryCategory {
  return value === 'software' || value === 'cad' || value === 'keycaps' || value === 'notes'
}

export interface EntrySpec {
  label: string
  value: string
}

export interface EntrySwatch {
  hex: string
  label: string
}

export interface CatalogueEntry {
  path: string
  kind: 'project' | 'post'
  title: string
  description: string
  date: Date
  year: number
  monthYear: string
  category: EntryCategory
  categoryLabel: string
  accentToken: string
  accentShape: 'square' | 'dot'
  image?: string
  darkMat: boolean
  featured: boolean
  order: number
  ctaLabel: string
  tags: string[]
  specs: EntrySpec[]
  swatches: EntrySwatch[]
}

export const CATEGORY_LABELS: Record<EntryCategory, string> = {
  software: 'Software',
  cad: 'CAD / Design',
  keycaps: 'Keycaps',
  notes: 'Notes',
}

const ACCENT_MAP: Record<string, string> = {
  retroguardia: 'var(--proj-retroguardia)',
  green: 'var(--proj-retroguardia)',
  noctu: 'var(--proj-noctu)',
  peach: 'var(--proj-noctu)',
  libris: 'var(--proj-libris)',
  blue: 'var(--proj-libris)',
  avanguardia: 'var(--proj-avanguardia)',
  mauve: 'var(--proj-avanguardia)',
  desko: 'var(--proj-desko)',
  red: 'var(--proj-desko)',
  vuestarter: 'var(--proj-vuestarter)',
  fusio: 'var(--proj-fusio)',
  aureo: 'var(--proj-aureo)',
  od3000: 'var(--proj-od3000)',
  enga: 'var(--proj-enga)',
}

export function resolveAccentCss(accent?: string | null): string {
  if (!accent) return 'var(--accent-default)'
  return ACCENT_MAP[accent] ?? 'var(--accent-default)'
}

export function useCatalogue() {
  return useAsyncData<CatalogueEntry[]>('catalogue-entries', async () => {
    const [projects, posts] = await Promise.all([
      queryCollection('projects').all(),
      queryCollection('posts').where('draft', '=', false).all(),
    ])

    const projectEntries: CatalogueEntry[] = projects.map((p) => {
      const date = new Date(p.date)
      const category: EntryCategory = p.category ?? ((p.tags ?? []).includes('Keycaps') ? 'keycaps' : 'software')
      return {
        path: p.path,
        kind: 'project',
        title: p.title,
        description: p.excerpt ?? p.description,
        date,
        year: date.getUTCFullYear(),
        monthYear: formatDate(date, 'MMM yyyy'),
        category,
        categoryLabel: CATEGORY_LABELS[category],
        accentToken: resolveAccentCss(p.accent),
        accentShape: p.path.includes('retroguardia') ? 'square' : 'dot',
        image: p.cardImage ?? p.hero ?? p.cover ?? p.image,
        darkMat: false,
        featured: Boolean(p.featured),
        order: p.order ?? 999,
        ctaLabel: p.ctaLabel ?? 'Read case study',
        tags: p.tags ?? [],
        specs: p.specs ?? [],
        swatches: p.swatches ?? [],
      }
    })

    const postEntries: CatalogueEntry[] = posts.map((p) => {
      const date = new Date(p.date)
      const category: EntryCategory = p.category ?? 'notes'
      return {
        path: p.path,
        kind: 'post',
        title: p.title,
        description: p.description ?? '',
        date,
        year: date.getUTCFullYear(),
        monthYear: formatDate(date, 'MMM yyyy'),
        category,
        categoryLabel: CATEGORY_LABELS[category],
        accentToken: resolveAccentCss(p.accent),
        accentShape: 'dot',
        image: p.cardImage ?? p.cover,
        darkMat: p.path.includes('noctu'),
        featured: Boolean(p.featured),
        order: p.order ?? 999,
        ctaLabel: p.ctaLabel ?? 'Read build log',
        tags: p.tags ?? [],
        specs: p.specs ?? [],
        swatches: [],
      }
    })

    return [...projectEntries, ...postEntries].toSorted((a, b) => {
      if (a.order !== b.order) return a.order - b.order
      return +b.date - +a.date
    })
  })
}

export function getCatalogueSurroundings(entries: CatalogueEntry[], currentPath: string) {
  const idx = entries.findIndex((e) => e.path === currentPath)
  if (idx === -1) return { prev: null, next: null }
  return {
    prev: idx > 0 ? entries[idx - 1]! : null,
    next: idx < entries.length - 1 ? entries[idx + 1]! : null,
  }
}

import { queryCollection } from '@nuxt/content/server'
import { SitemapStream, streamToPromise } from 'sitemap'

import { slugifyTag } from '../../app/utils/tags'

function toLastmod(date: unknown): string | undefined {
  if (!date) return undefined
  const d = date instanceof Date ? date : new Date(date as string)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

export default defineEventHandler(async (event) => {
  const singletons = (
    await Promise.all([
      queryCollection(event, 'home').first(),
      queryCollection(event, 'about').first(),
      queryCollection(event, 'projectsIndex').first(),
    ])
  ).filter(Boolean)
  const projects = await queryCollection(event, 'projects').all()
  const posts = (await queryCollection(event, 'posts').all()).filter((p) => !p.draft)

  const sitemap = new SitemapStream({ hostname: 'https://raz.wtf' })

  for (const doc of singletons) sitemap.write({ url: doc!.path, changefreq: 'monthly' })
  sitemap.write({ url: '/archive', changefreq: 'weekly' })

  for (const doc of projects) sitemap.write({ url: doc.path, changefreq: 'monthly', lastmod: toLastmod(doc.date) })
  for (const post of posts) sitemap.write({ url: post.path, changefreq: 'monthly', lastmod: toLastmod(post.date) })

  if (posts.length) sitemap.write({ url: '/blog', changefreq: 'weekly' })

  const tagSlugs = new Set<string>()
  for (const post of posts) {
    for (const tag of post.tags ?? []) tagSlugs.add(slugifyTag(tag))
  }
  // oxlint-disable-next-line unicorn/no-array-sort
  for (const slug of [...tagSlugs].sort()) sitemap.write({ url: `/blog/tag/${slug}`, changefreq: 'weekly' })

  sitemap.end()
  return streamToPromise(sitemap)
})

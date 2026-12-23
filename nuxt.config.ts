import { stripUnsupportedRedirects } from './scripts/cf-redirects'
import { getBlogTagRoutes } from './scripts/content-tags'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  hooks: {
    'nitro:init': (nitro) => {
      nitro.hooks.hook('compiled', () => stripUnsupportedRedirects(nitro.options.output.dir))
    },
  },

  modules: ['@unocss/nuxt', '@nuxt/content', '@nuxt/image', '@nuxt/fonts', '@vueuse/nuxt'],

  components: [{ path: '~/components/ui', pathPrefix: false }, '~/components'],

  fonts: {
    families: [
      { name: 'Playfair Display', provider: 'google', styles: ['normal', 'italic'], weights: [400, 500, 600, 700] },
      { name: 'DM Sans', provider: 'google', styles: ['normal', 'italic'], weights: [400, 500, 600, 700] },
      { name: 'IBM Plex Mono', provider: 'google', styles: ['normal'], weights: [400, 500, 600] },
    ],
  },

  content: {
    build: {
      markdown: {
        highlight: {
          theme: 'catppuccin-mocha',
          langs: [
            'bash',
            'css',
            'javascript',
            'typescript',
            'vue',
            'markdown',
            'kotlin',
            'rust',
            'sql',
            'json',
            'python',
          ],
        },
      },
    },
    experimental: {
      sqliteConnector: 'native',
    },
  },

  image: {
    quality: 75,
    format: ['webp', 'avif'],
    domains: ['unsplash.com', 'raz.wtf', 'i.imgur.com', 'imgur.com'],
  },

  css: ['~/assets/css/main.css'],

  nitro: {
    preset: 'cloudflare_pages_static',
    routeRules: {
      '/rss.xml': { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } },
      '/sitemap.xml': { headers: { 'content-type': 'application/xml; charset=utf-8' } },
      '/projects/gmk-retroguardia': { redirect: { to: '/projects/swg-retroguardia', statusCode: 301 } },
    },
    prerender: {
      autoSubfolderIndex: false,
      routes: ['/archive', '/sitemap.xml', '/rss.xml', '/projects/gmk-retroguardia', ...getBlogTagRoutes()],
    },
  },

  app: {
    head: {
      script: [
        {
          innerHTML:
            ';(function(){try{var d=document.documentElement;var s=localStorage.getItem("theme");var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");d.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();',
          tagPosition: 'head',
          tagPriority: 'critical',
        },
      ],
      title: 'Raz · Simone Colabufalo',
    },
  },

  compatibilityDate: '2025-10-17',
})

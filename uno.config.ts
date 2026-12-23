import { defineConfig, presetIcons, presetWind4, transformerDirectives, transformerVariantGroup } from 'unocss'

function c(v: string) {
  return `rgb(var(--${v}))`
}

const SANS = '"DM Sans", ui-sans-serif, system-ui, -apple-system, sans-serif'
const DISPLAY = '"Playfair Display", Georgia, "Times New Roman", serif'
const MONO = '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace'

export default defineConfig({
  transformers: [transformerDirectives(), transformerVariantGroup()],
  presets: [
    presetWind4({
      preflights: {
        reset: true,
      },
    }),
    presetIcons({
      scale: 1.2,
    }),
  ],
  theme: {
    font: {
      sans: SANS,
      display: DISPLAY,
      serif: DISPLAY,
      mono: MONO,
    },
    colors: {
      ground: c('ground'),
      surface: c('surface'),
      ink: c('ink'),
      muted: c('muted'),
      faint: c('faint'),
      rule: c('rule'),
      proj: {
        retroguardia: c('proj-retroguardia'),
        noctu: c('proj-noctu'),
        libris: c('proj-libris'),
        avanguardia: c('proj-avanguardia'),
        desko: c('proj-desko'),
        vuestarter: c('proj-vuestarter'),
        fusio: c('proj-fusio'),
        aureo: c('proj-aureo'),
        od3000: c('proj-od3000'),
        enga: c('proj-enga'),
      },
    },
  },
  shortcuts: [
    ['wrap', 'w-full max-w-[var(--maxw)] mx-auto px-[var(--pad-x)]'],
    ['mono-meta', 'font-mono text-[12px] text-muted'],
    ['hairline-b', 'border-b border-rule'],
    ['hairline-t', 'border-t border-rule'],
  ],
})

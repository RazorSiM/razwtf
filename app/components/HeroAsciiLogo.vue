<script lang="ts" setup>
/* ==========================================================================
   Widescreen interactive ASCII glyph field (client-only canvas)
   - Uses the exact 80x25 RZ tier silhouette centred inside a seamless 160x27
     uniform-grid symbol field in IBM Plex Mono.
   - Maps luminance tiers to density-weighted symbols (no repeated letters,
     no per-cell font-size jitter, no rectangular seam).
   - Reads live Light/Dark tokens (--faint, --muted, --ink) and project
     accents (--proj-retroguardia, --proj-noctu) off :root.
   ========================================================================== */

defineProps<{
  coords?: string
  caption?: string
}>()

const TIER_ROWS: string[] = [
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000111222222222222222222222222222222222222221000000000000000',
  '00000000000000000001224443333333333333333333333333333333333333334000000000000000',
  '00000000000000000124333334444444444433333344444444444444443333332000000000000000',
  '00000000000000002433334221111111112333333321111111111111143333410000000000000000',
  '00000000000000043333440000000000243333333320000000000012333332000000000000000000',
  '00000000000000043333100000000012333342333320000000000243333420000000000000000000',
  '00000000000000033332000000001243333212333320000000012333344100000000000000000000',
  '00000000000000043334100000014333341001333310000000143333210000000000000000000000',
  '00000000000000033333410000233334210000111100000014333342000000000000000000000000',
  '00000000000000002433334414333321000000000000001233333200000000000000000000000000',
  '00000000000000000124333333333444444444442210014333344000000000000000000000000000',
  '00000000000000000001243333333333333333333311243333210000000000000000000000000000',
  '00000000000000000001233334222222222222222114333341000000000000000000000000000000',
  '00000000000000000023333321000000000000001433333200000000000000000000000000000000',
  '00000000000000001433334100000000000000144333321111111111111111100000000000000000',
  '00000000000000023333320000000000000001233333444444444444444444442000000000000000',
  '00000000000000043334100000000000000001333333333333333333333333334000000000000000',
  '00000000000000014211000000000000000000212222222222222222222222221000000000000000',
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000',
]

const TIER_RAMPS: Record<number, string> = {
  0: '····....::',
  1: '::-~',
  2: '+=/\\',
  3: '###%*+=',
  4: '*+=#',
}

const TIER_ALPHA: Record<number, number> = {
  0: 0.35,
  1: 0.62,
  2: 0.82,
  3: 1,
  4: 0.86,
}

function triplet(name: string): number[] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const p = v
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((s) => Number.parseInt(s, 10))
  return p.length === 3 && p.every((n) => !Number.isNaN(n)) ? p : [128, 128, 128]
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

const TAU = Math.PI * 2
const host = ref<HTMLDivElement | null>(null)
const { theme } = useTheme()

let cleanup: (() => void) | null = null
let readColorsHook: (() => void) | null = null
let drawStaticHook: (() => void) | null = null
let reduce = false

onMounted(() => {
  const hostEl = host.value
  if (!hostEl) return
  const el: HTMLElement = hostEl

  const canvas = document.createElement('canvas')
  el.appendChild(canvas)
  const ctx2d = canvas.getContext('2d')
  if (!ctx2d) return
  const ctx: CanvasRenderingContext2D = ctx2d

  let disposed = false
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  reduce = REDUCE
  const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace'
  const WEIGHT = 500

  const GROWS = TIER_ROWS.length
  const GCOLS = TIER_ROWS[0]!.length
  const COLS = 160
  const FROWS = 27
  const COFF = Math.floor((COLS - GCOLS) / 2)
  const ROFF = Math.floor((FROWS - GROWS) / 2)
  const N = FROWS * COLS

  ctx.font = `${WEIGHT} 100px ${MONO}`
  const ADV = ctx.measureText('a').width / 100 || 0.6
  const LH = 1.08

  const CHAR: string[] = Array.from({ length: N }, () => '·')
  const TIER = new Uint8Array(N)
  const RAND = new Float32Array(N)
  const SPD = new Float32Array(N)
  const SPARK = new Float32Array(N)
  const REVEALT = new Float32Array(N)
  const REVEAL_MS = 1000

  ;(function build() {
    let i = 0
    for (let r = 0; r < FROWS; r++) {
      const gr = r - ROFF
      const inRow = gr >= 0 && gr < GROWS
      const tiers = inRow ? TIER_ROWS[gr]! : null
      for (let c = 0; c < COLS; c++) {
        const gc = c - COFF
        const inCol = gc >= 0 && gc < GCOLS
        const tier = inRow && inCol && tiers ? tiers.charCodeAt(gc) - 48 : 0
        TIER[i] = tier
        const ramp = TIER_RAMPS[tier] ?? TIER_RAMPS[0]!
        CHAR[i] = ramp.charAt((Math.random() * ramp.length) | 0)
        RAND[i] = Math.random()
        SPD[i] = 0.5 + Math.random() * 1.3
        SPARK[i] = Math.random()
        REVEALT[i] = ((c / COLS) * 0.62 + RAND[i]! * 0.38) * REVEAL_MS
        i++
      }
    }
  })()

  const SCR = '#%*+=/\\:-·'.split('')

  const COL: number[][] = [
    [128, 128, 128],
    [128, 128, 128],
    [128, 128, 128],
    [128, 128, 128],
    [128, 128, 128],
  ]
  const COLSTR = ['', '', '', '', '']
  let ACCENT = [46, 232, 129]
  let ACCENT2 = [216, 177, 104]
  let BRIGHT = [241, 239, 233]

  function readColors() {
    const faint = triplet('--faint')
    const muted = triplet('--muted')
    const ink = triplet('--ink')
    COL[0] = faint
    COL[1] = faint
    COL[2] = muted
    COL[3] = ink
    COL[4] = ink
    ACCENT = triplet('--proj-retroguardia')
    ACCENT2 = triplet('--proj-noctu')
    BRIGHT = ink
    for (let t = 0; t < 5; t++) COLSTR[t] = `rgb(${COL[t]![0]},${COL[t]![1]},${COL[t]![2]})`
  }
  readColors()
  readColorsHook = readColors

  let cellW = 7
  let cellH = 12
  let fontSize = 11
  let fontStr = `${WEIGHT} 11px ${MONO}`
  let dpr = 1
  let cssW = 1100
  let cssH = 300

  function measure() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    cssW = Math.max(240, el.clientWidth || 1100)
    fontSize = cssW / (COLS * ADV)
    cellW = fontSize * ADV
    cellH = fontSize * LH
    cssH = Math.round(cellH * FROWS)
    fontStr = `${WEIGHT} ${fontSize.toFixed(2)}px ${MONO}`
    canvas.width = Math.round(cssW * dpr)
    canvas.height = Math.round(cssH * dpr)
    canvas.style.width = `${cssW}px`
    canvas.style.height = `${cssH}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.font = fontStr
  }

  let pcol = -999
  let prow = -999
  let pActive = false
  const R = 9
  let moveE = 0
  let lastPX: number | null = null
  let lastPY: number | null = null
  let lastMT = 0
  let revStart = 0
  let lastRetrigger = -99999
  const MOVE_THRESH = 480

  function tryRetrigger(nowT: number) {
    const revealingNow = nowT - revStart < REVEAL_MS + 80
    if (!revealingNow && moveE > MOVE_THRESH && nowT - lastRetrigger > 1600) {
      revStart = nowT
      lastRetrigger = nowT
      moveE = 0
    }
  }

  function onPointerMove(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pcol = (e.clientX - rect.left) / cellW
    prow = (e.clientY - rect.top) / cellH
    pActive = true
    const nowT = e.timeStamp || performance.now()
    if (lastPX !== null && lastPY !== null) {
      const dx = e.clientX - lastPX
      const dy = e.clientY - lastPY
      const d = Math.sqrt(dx * dx + dy * dy)
      let dt = nowT - lastMT
      if (dt < 1) dt = 1
      moveE *= 0.5 ** (dt / 260)
      moveE += Math.min(d, 160)
      tryRetrigger(nowT)
    }
    lastPX = e.clientX
    lastPY = e.clientY
    lastMT = nowT
  }
  function onPointerEnter(e: PointerEvent) {
    lastPX = e.clientX
    lastPY = e.clientY
    lastMT = e.timeStamp || performance.now()
  }
  function onPointerLeave() {
    pActive = false
    lastPX = null
    lastPY = null
  }

  if (!REDUCE) {
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerenter', onPointerEnter)
    canvas.addEventListener('pointerleave', onPointerLeave)
  }

  let rafId: number | null = null
  let running = false
  let inView = true
  let pageVisible = true
  let t0 = performance.now()
  revStart = t0

  function edgeFade(r: number, c: number) {
    const fx = Math.min(c / 6, (COLS - 1 - c) / 6, 1)
    const fy = Math.min(r / 2, (FROWS - 1 - r) / 2, 1)
    return Math.max(0.2, Math.min(fx, fy))
  }

  function frame(now: number) {
    const t = (now - t0) / 1000
    const rev = now - revStart
    const revealing = rev < REVEAL_MS + 80

    ctx.clearRect(0, 0, cssW, cssH)
    ctx.font = fontStr
    const aMix = 0.5 + 0.5 * Math.sin(t * 0.6)

    let i = 0
    for (let r = 0; r < FROWS; r++) {
      const yc = r * cellH + cellH / 2
      for (let c = 0; c < COLS; c++, i++) {
        const xc = c * cellW + cellW / 2
        const tier = TIER[i]!
        let ch = CHAR[i]!
        let glow = 0
        let tint = 0
        let ox = 0
        let oy = 0
        let alpha = TIER_ALPHA[tier] ?? 0.35

        const s = 0.5 + 0.5 * Math.sin(t * SPD[i]! + RAND[i]! * TAU)
        if (tier >= 3) glow += 0.06 + 0.14 * s
        else if (tier === 0) alpha *= 0.8 + 0.35 * s
        else glow += 0.05 * s

        if (SPARK[i]! > 0.89) {
          let pulse = Math.sin(t * 0.8 + SPARK[i]! * 57.0)
          pulse = pulse > 0 ? pulse * pulse * pulse * pulse : 0
          tint += 0.55 * pulse * ((SPARK[i]! - 0.89) / 0.11)
        }

        if (pActive) {
          const dxp = c + 0.5 - pcol
          const dyp = r + 0.5 - prow
          const pd = Math.sqrt(dxp * dxp + dyp * dyp)
          if (pd < R) {
            let infl = 1 - pd / R
            infl *= infl
            glow += infl * 0.85
            tint += infl * 0.85
            alpha = Math.max(alpha, 0.45 + infl * 0.55)
            const ang = Math.atan2(dyp, dxp)
            const ripple = Math.sin(pd * 0.9 - t * 7) * infl * cellW * 0.5
            ox = Math.cos(ang) * ripple
            oy = Math.sin(ang) * ripple
            if (infl > 0.45) ch = SCR[(Math.floor(t * 16) + i * 7) % SCR.length]!
          }
        }

        if (revealing) {
          const at = REVEALT[i]!
          if (rev < at) {
            ch = SCR[(Math.floor(rev / 45) + i) % SCR.length]!
            alpha *= 0.35
          } else {
            const pop = 1 - Math.min(1, (rev - at) / 190)
            glow += pop * 0.7
          }
        }

        if (glow > 1) glow = 1
        if (tint > 1) tint = 1

        let col: string
        if (glow < 0.004 && tint < 0.004) {
          col = COLSTR[tier]!
        } else {
          const base = COL[tier]!
          let cr = base[0]!
          let cg = base[1]!
          let cb = base[2]!
          if (tint > 0) {
            const ar = lerp(ACCENT[0]!, ACCENT2[0]!, aMix)
            const ag = lerp(ACCENT[1]!, ACCENT2[1]!, aMix)
            const ab = lerp(ACCENT[2]!, ACCENT2[2]!, aMix)
            cr = lerp(cr, ar, tint)
            cg = lerp(cg, ag, tint)
            cb = lerp(cb, ab, tint)
          }
          if (glow > 0) {
            cr = lerp(cr, BRIGHT[0]!, glow)
            cg = lerp(cg, BRIGHT[1]!, glow)
            cb = lerp(cb, BRIGHT[2]!, glow)
          }
          col = `rgb(${cr | 0},${cg | 0},${cb | 0})`
        }

        ctx.globalAlpha = alpha * edgeFade(r, c)
        ctx.fillStyle = col
        ctx.fillText(ch, xc + ox, yc + oy)
      }
    }
    ctx.globalAlpha = 1

    rafId = running ? requestAnimationFrame(frame) : null
  }

  function drawStatic() {
    measure()
    ctx.clearRect(0, 0, cssW, cssH)
    ctx.font = fontStr
    let i = 0
    for (let r = 0; r < FROWS; r++) {
      const yc = r * cellH + cellH / 2
      for (let c = 0; c < COLS; c++, i++) {
        const xc = c * cellW + cellW / 2
        const tier = TIER[i]!
        ctx.globalAlpha = (TIER_ALPHA[tier] ?? 0.35) * edgeFade(r, c)
        ctx.fillStyle = COLSTR[tier]!
        ctx.fillText(CHAR[i]!, xc, yc)
      }
    }
    ctx.globalAlpha = 1
  }
  drawStaticHook = drawStatic

  function start() {
    if (disposed) return
    if (REDUCE) {
      drawStatic()
      return
    }
    measure()
    t0 = performance.now()
    revStart = t0
    lastRetrigger = -99999
    if (inView && pageVisible) {
      running = true
      rafId = requestAnimationFrame(frame)
    }
  }

  if (document.fonts && document.fonts.load) {
    document.fonts
      .load('500 100px "IBM Plex Mono"')
      .then(() => document.fonts.ready)
      .catch(() => {})
      .then(start, start)
  } else {
    start()
  }

  let io: IntersectionObserver | null = null
  function pause() {
    running = false
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }
  function resume() {
    if (REDUCE || disposed || running || !inView || !pageVisible) return
    running = true
    rafId = requestAnimationFrame(frame)
  }
  function onVisibility() {
    pageVisible = !document.hidden
    if (pageVisible) resume()
    else pause()
  }
  if (!REDUCE) {
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true
          if (inView) resume()
          else pause()
        },
        { rootMargin: '120px 0px 120px 0px' },
      )
      io.observe(el)
    }
    document.addEventListener('visibilitychange', onVisibility)
  }

  let rt: ReturnType<typeof setTimeout> | null = null
  function onResize() {
    if (rt) clearTimeout(rt)
    rt = setTimeout(() => {
      if (REDUCE) {
        drawStatic()
        return
      }
      measure()
    }, 150)
  }
  window.addEventListener('resize', onResize, { passive: true })

  cleanup = () => {
    disposed = true
    running = false
    if (rafId !== null) cancelAnimationFrame(rafId)
    if (rt) clearTimeout(rt)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerenter', onPointerEnter)
    canvas.removeEventListener('pointerleave', onPointerLeave)
    window.removeEventListener('resize', onResize)
    io?.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    readColorsHook = null
    drawStaticHook = null
  }
})

watch(theme, () => {
  nextTick(() => {
    readColorsHook?.()
    if (reduce) drawStaticHook?.()
  })
})

onBeforeUnmount(() => {
  cleanup?.()
})
</script>

<template>
  <div class="border-rule bg-surface border p-2.5 md:px-4 md:pt-3.5 md:pb-3">
    <div class="relative overflow-hidden py-1.5 md:py-2">
      <!-- 4 corner reticle brackets -->
      <span
        class="border-faint pointer-events-none absolute top-0 left-0 h-3 w-3 border-t border-l"
        aria-hidden="true"
      />
      <span
        class="border-faint pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r"
        aria-hidden="true"
      />
      <span
        class="border-faint pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l"
        aria-hidden="true"
      />
      <span
        class="border-faint pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r border-b"
        aria-hidden="true"
      />

      <div ref="host" class="ascii-field w-full" role="img" aria-label="raz.wtf, interactive ASCII glyph field" />
    </div>

    <div
      v-if="coords || caption"
      class="border-rule text-faint flex items-center justify-between border-t pt-2 font-mono text-[10px] md:pt-2.5 md:text-[11px]"
    >
      <span>{{ coords }}</span>
      <span>{{ caption }}</span>
    </div>
  </div>
</template>

<style scoped>
.ascii-field :deep(canvas) {
  display: block;
  width: 100%;
  height: auto;
}
</style>

---
title: ENGA
description: A concept 60% HHKB keyboard shaped around two architectural references, with charcoal ABS keycaps from Fusio, vermilion hiragana legends, and a single-scroll showcase.
date: 2026-12-22
category: cad
accent: enga
featured: false
order: 5
hero: /enga/hero-vermilion.webp
heroCaption: 'ENGA on a vermilion plaster ledge · OctaneRender'
type: 'Concept keyboard'
year: 2026
role: 'Concept · 3D · Microsite'
kicker: 'CAD / Design · 2026 · Concept · 3D'
ctaLabel: View concept
tags: [Keyboards, CAD, 3D, Design]
tech: [Forma, Fusio, OctaneRender, Vue 3, Vite]
swatches:
  - hex: '#c84b3c'
    label: Vermilion
  - hex: '#d8d9db'
    label: Blasted aluminium
  - hex: '#9ab0a8'
    label: Celadon
  - hex: '#384664'
    label: Indigo
specs:
  - label: Layout
    value: 60 keys, HHKB, 7u spacebar
  - label: Dimensions
    value: 333 × 152 mm · 9° angle
  - label: Height
    value: 17.5 mm front · 51 mm rear ridge
  - label: Keycaps
    value: Charcoal ABS, vermilion hiragana
links:
  - label: Walk around ENGA (enga.raz.wtf)
    url: https://enga.raz.wtf
gallery:
  - description: Three-quarter & detail
    images:
      - name: Vermilion ledge
        alt: ENGA in three-quarter view on a vermilion plaster ledge with window shadows across it
        src: /enga/hero-vermilion.webp
        width: 2560
        height: 1440
      - name: Indigo ledge
        alt: ENGA in three-quarter view on an indigo plaster ledge
        src: /enga/hero-indigo.webp
        width: 2560
        height: 1440
      - name: The sun
        alt: Rear right corner showing the 8 mm red enamel dot set into the blasted silver curve
        src: /enga/dot.webp
        width: 2560
        height: 1440
  - description: Top, rear & underside
    images:
      - name: Top view
        alt: ENGA from straight above with all 60 vermilion hiragana legends readable
        src: /enga/top.webp
        width: 2560
        height: 1440
      - name: Rear lacquer
        alt: Rear view on a celadon ledge showing the red lacquered body under the silver blade
        src: /enga/rear-celadon.webp
        width: 2560
        height: 1440
      - name: Steel weight
        alt: Underside showing the engraved satin steel weight set into the red lacquer
        src: /enga/weight-celadon.webp
        width: 2560
        height: 1440
---

ENGA is a concept 60% HHKB keyboard that lives as a 3D model and a set of high-resolution studio renders, presented as a continuous interactive walk at [enga.raz.wtf](https://enga.raz.wtf). Unlike [Aureo](/blog/aureo), there are no PCB gerbers or fabrication drawings here; the exercise was purely about proportion and light.

## Engawa and Engadin

The name comes from two architectural details. _Engawa_ (縁側) is the wide wooden ledge wrapping a Japanese house between the interior rooms and the garden; on ENGA it becomes a 24 mm bare-metal bezel framing the keys. In the _Engadin_, a Swiss valley, thick-walled houses cut their window openings at a deep slant to pull in more light; the 60 keys sit inside a splayed opening cut the same way.

The top is one flat plane tilted at 9° (17.5 mm at the front lip). Behind the number row it sweeps upward in a single arc and finishes in a thin edge 51 mm above the desk. That rear curve is the only curve on the entire board; everything underneath stays flat planes and straight lines.

## Lacquer, steel, and one dot of enamel

From the front ENGA reads almost entirely as blasted silver aluminium, broken only by an 8 mm disc of red enamel set into the rear right curve. Turn it around and the tone flips: the lower body is cut from the same block with walls leaning inward at 14° and finished in deep vermilion lacquer, so the silver plane seems to hover above the desk. Underneath, a satin steel plate sits flush inside the lacquer, engraved with the board's side profile, its sun disc, and the ENGA wordmark.

::img-lightbox
---

alt: Rear view of ENGA showing the red lacquered body leaning under the blasted silver top
src: /enga/rear-celadon.webp
width: 2560
height: 1440
---

::

Getting that underside right took several iterations modelled in Forma, from faceted wedges and separate steel legs to a curved lacquer-bowl body that felt too nostalgic, before settling on the calm leaning block.

## Hiragana keycaps from Fusio and tuned ABS grain

All 60 charcoal ABS keycaps were generated with [Fusio](/blog/fusio), carrying JIS-layout hiragana alphas and plain Japanese words for the modifiers (`にげる` for Escape, `じさげ` for Tab, `けす` for Backspace, `かいぎょう` for Enter).

::img-lightbox
---

alt: Overhead view of ENGA's 60 charcoal ABS keycaps with vermilion hiragana legends
src: /enga/top.webp
width: 2560
height: 1440
---

::

Most of the studio work went into making the keycap plastic behave like real brand-new ABS under OctaneRender. The procedural spark-eroded grain was dialled down from 110 µm to 50 µm width and 1.1 µm rms relief, layered with sparse micro-facets that catch crisp glints only off the mirror angle. Rather than denoising the final 5K frames globally (which wipes out fine keycap texture), the pipeline exports a per-pixel blur map and cleans only out-of-focus regions and the red enamel clear coat.

## One walk instead of stacked sections

The first draft of [enga.raz.wtf](https://enga.raz.wtf) stacked photos and colour bands down the page, which disconnected the copy from what you were looking at. The shipped site replaces that with one fixed full-bleed viewport: scrolling smoothly moves a virtual camera from the bezel to the splayed window, up the rear sweep, across the enamel dot, and underneath to the engraved weight, with short captions standing on the empty plaster beside each feature. A side-profile silhouette in the top right tracks your position with a travelling red dot, and the overhead stop doubles as an interactive key reader for all 60 hiragana legends.

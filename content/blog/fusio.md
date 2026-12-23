---
title: Open-sourcing Fusio, a Rust toolkit for mechanical keycap design
date: 2026-12-23
description: Why I built a JSON-first Rust CLI and library for designing mechanical keycap sets, from sub-second 2D previews and layout coverage to parametric 3D meshes and colour-calibrated Cycles renders.
category: software
accent: fusio
featured: true
order: 1
cardImage: /blog/fusio/keyboard.webp
ctaLabel: Read build log
specs:
  - label: Core
    value: Rust CLI & library, single binary
  - label: Geometry
    value: Parametric Cherry via Manifold
  - label: Licence
    value: Apache 2.0
stack: [Rust, Manifold, skrifa, resvg, Blender Cycles]
links:
  - label: fusio.raz.wtf
    url: https://fusio.raz.wtf
repos:
  - label: github.com/RazorSiM/fusio
    url: https://github.com/RazorSiM/fusio
tags: [Rust, Keycaps, CLI, 3D]
cover: /blog/fusio/keyboard.webp
draft: false
---

Every keycap set I worked on, from [GMK Avanguardia](/projects/gmk-avanguardia) to [SWG Retroguardia](/projects/swg-retroguardia), meant juggling the same clunky chain of tools: keyboard-layout-editor JSON for rough kits, manual vector adjustments for legends, and hand-maintained Blender scenes where any colour or kitting tweak meant redoing a bunch of work by hand. Today I'm open-sourcing [Fusio](https://github.com/RazorSiM/fusio) under the Apache 2.0 licence, with full docs at [fusio.raz.wtf](https://fusio.raz.wtf).

::img-lightbox
---

alt: Demo 60% keyboard rendered through Fusio's Cycles backend
src: /blog/fusio/keyboard.webp
width: 1920
height: 1080
---

::

## A keyset as plain text

_Fusio_ (Latin for casting or pouring) treats a keyset as a folder of JSON and SVG files instead of an opaque project file. You describe your palette, materials, legends, and kits in plain text that you can diff and keep in git.

The schemas are generated straight from the Rust types via `schemars`, so the docs and runtime validation can't drift apart. Unknown fields fail on the spot so a typo doesn't turn into the wrong cap hours later. When something is wrong, `fusio validate` keeps reading and reports every `Diagnostic` at once with its exact location and a stable error code.

```bash [workflow.sh]
fusio init my-keyset
fusio validate my-keyset
fusio preview my-keyset -o my-keyset/previews
fusio coverage my-keyset --layout example:hhkb-7u
fusio export my-keyset -o my-keyset/build
```

Exit codes stay predictable too: `0` for clean, `2` for invalid input, and `1` for runtime errors.

## Sub-second previews and coverage checks

Most questions while designing a set don't need a path tracer. Checking whether two modifier colours clash or whether your base kit actually covers an HHKB layout should take milliseconds, not twenty minutes in Blender.

`fusio preview` draws kits and full keyboards from their real 2D outlines into SVG and PNG using `resvg` and `tiny-skia`, with no system font dependencies and no external runtime. `fusio coverage` compares your kits against any keyboard layout (including imports from KLE) and highlights exactly which seats are covered and which caps are missing.

::img-lightbox
---

alt: Instant 2D keyboard preview generated without a 3D renderer
src: /blog/fusio/preview-keyboard.webp
width: 1600
height: 643
---

::

::img-lightbox
---

alt: Layout coverage output checking a kit against a keyboard
src: /blog/fusio/coverage.webp
width: 1600
height: 643
---

::

## Parametric caps and live font legends

Fusio doesn't ship a folder of pre-modelled `.obj` files. A profile (starting with Cherry) is a table of design numbers and geometric rules in Rust, and every cap mesh is generated on the fly across all CPU cores with `rayon`. Normals and UVs come straight from the formulas, and compound shapes like stepped Caps Lock or ISO Enter are joined through `manifold3d` so every exported mesh is a closed solid.

Legends work the same way. Fusio bundles SIL Open Font License fonts covering Latin, Cyrillic, Greek, Japanese, and Korean, outlines every needed glyph directly with `skrifa`, and packs all legends and custom SVG novelties into one atlas texture in milliseconds. If a font lacks a character you asked for, Fusio errors out instead of silently falling back to another font.

::img-lightbox
---

alt: Packed legend atlas generated directly from font outlines and SVG novelties
src: /blog/fusio/atlas.webp
width: 1200
height: 507
---

::

Because these caps exist for visualisation rather than injection moulding, they omit internal stems and hollows on purpose, which keeps exported `.glb`, `.obj`, and `.stl` meshes lean and fast to render.

## Measured colours and a thin Blender backend

One thing that always annoyed me in 3D keycap work is guessing shader RGB values until a render looks roughly right. In Fusio, a palette colour represents what a cap's top actually measures under white light.

The core crate (`fusio-core`) knows nothing about Blender. `fusio export` writes standard `.glb` meshes, the legend atlas, and a resolved `manifest.json` with exact placement matrices and content fingerprints so any renderer can consume it. The Cycles script shipped with the repo reads only those files and never installs as a Blender add-on, avoiding the usual API churn between Blender releases. Before rendering finals, it measures the rendered cap tops back against the target palette and calibrates lighting to stay within a mean CIEDE2000 delta of 0.6 (max 1.0), then composites finished, labelled kit sheets.

::img-lightbox
---

alt: Labelled kit sheet produced by Fusio with row and unit callouts
src: /blog/fusio/kit-sheet.webp
width: 1600
height: 1100
---

::

::img-lightbox
---

alt: First Pour keyset rendered from a Fusio export
src: /blog/fusio/first-pour.webp
width: 2560
height: 1440
---

::

## Built for both terminals and AI agents

I built Fusio so a person at a terminal and a coding agent driving the CLI get the exact same interface. Every command supports `--json`, produces byte-identical output regardless of core count, and embeds the full docs inside the binary through `fusio guide`. There's no MCP server; an agent can just run the binary, read structured diagnostics, and stay aligned with the installed version via the bundled agent skill.

Fusio is already doing real work on my own hardware projects: it places Retroguardia's caps onto the parametric plate of [Aureo](/blog/aureo), and it generated the charcoal ABS hiragana caps for [ENGA](/projects/enga).

## Try it out

Prebuilt single-file binaries for Linux and Windows are up on the [install guide](https://fusio.raz.wtf/install), and on Nix (including macOS) you can run it directly with `nix run github:RazorSiM/fusio`.

Cherry is the only profile in `v0.1.0`, and there's no GUI on purpose: the JSON files and fast previews are the interface. The full docs live at [fusio.raz.wtf](https://fusio.raz.wtf), and the source is on [GitHub](https://github.com/RazorSiM/fusio).

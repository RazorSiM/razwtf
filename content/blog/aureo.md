---
title: 'Aureo: rebuilding a 2021 keyboard design in parametric CAD and KiCad'
date: 2026-12-22
description: Turning an old keyboard render concept into a manufacturable CNC aluminium and C360 brass board, with parametric build123d parts, three CAD-generated KiCad PCBs, and a custom grid router.
category: cad
accent: aureo
featured: true
order: 2
cardImage: /blog/aureo/hero.webp
ctaLabel: Read build log
specs:
  - label: Case
    value: 6063 aluminium + C360 brass
  - label: Mass
    value: 2.86 kg metal (1475 g spine)
  - label: Electronics
    value: RP2040, Vial, 3 PCBs
stack: [build123d, Python, KiCad, OctaneRender, Nuxt 4]
links:
  - label: aureo.raz.wtf
    url: https://aureo.raz.wtf
tags: [CAD, Keyboards, Electronics, 3D]
cover: /blog/aureo/hero.webp
draft: false
---

Aureo began back in 2021 as a keyboard render concept I made while working on [GMK Avanguardia](/projects/gmk-avanguardia). At the time it was purely visual geometry with no internals, no real fasteners, and no PCB. Recently I rebuilt it from the ground up as a real, manufacturable prototype in parametric CAD and KiCad, and put together the full technical showcase at [aureo.raz.wtf](https://aureo.raz.wtf).

::img-lightbox
---

alt: Aureo on a terracotta plaster slab wearing SWG Retroguardia keycaps
src: /blog/aureo/hero.webp
width: 1920
height: 1080
---

::

## The layout and the brass spine

The layout packs 75 keys into four distinct openings across a 387.2 × 129.3 mm footprint at a 7° typing angle: a 2 × 5 macro block on the left, a 60% HHKB-style core with a 1.75u right Shift and a symmetric 7u bottom row, a Delete and Fn column, and a floating arrow cluster dropped a quarter unit into its own well. Two flush EC11E push encoders sit above Delete.

Around the back-bottom edge runs a full-length quarter ellipse of C360 mirror-polished PVD brass. At 1475 g it accounts for roughly half of the board's 2.86 kg metal mass, acting as both counterweight and structural spine. The rear gasket tabs rest directly on its pads, four M2.5×20 countersunk screws run up through it into the back wall, and the USB-C daughterboard sits inside a pocket milled into its floor so plugging in a cable pushes against solid brass instead of the floating PCB.

::img-lightbox
---

alt: Rear view showing the full-width C360 brass pipe and mid-mount USB-C exit
src: /blog/aureo/rear.webp
width: 1920
height: 1080
---

::

::img-lightbox
---

alt: Back-right corner with the two flush EC11E push encoders and purple and green PVD knobs
src: /blog/aureo/corner.webp
width: 1920
height: 1080
---

::

## Parametric case and automated checks

The entire mechanical assembly is written in Python using `build123d`: a one-piece 6063 bead-blasted aluminium top case (539 g) whose walls drop all the way to the desk, an inset 6063 bottom tray (637 g), the C360 brass pipe, a flush 120 × 36 × 3 mm engraved brass underside badge, and a 1.5 mm laser-cut 5052 aluminium plate. Vertical corners transition as cones from R3 at the desk up to R10 on the top face, and every external fastener hides underneath two 300 × 7 mm rubber strips.

Inside, the plate never touches metal. Ten tabs backed by flex slots sit clamped between 2 mm PORON gaskets above and below, while the main PCB hangs from the plate by its switches over 2 mm of case foam.

::img-lightbox
---

alt: Exploded assembly showing top case, gaskets, plate, three PCBs, foam, tray, brass pipe, and fasteners
src: /blog/aureo/exploded.webp
width: 1920
height: 1440
---

::

Because everything is code, every rebuild runs a verification suite (`checks.py`) that tests for solid overlaps, keycap and switch clearance inside the wells, minimum wall and web thicknesses, encoder press travel, and CNC cutter radii. A small bridge (`fusio_board.py`) also hands the exact plate coordinate frame straight to [Fusio](/blog/fusio), so keycaps from [SWG Retroguardia](/projects/swg-retroguardia) get placed and verified directly against the CAD plate.

::img-lightbox
---

alt: Top case and keycaps removed to show the plate and switches seated on their gaskets inside the tray
src: /blog/aureo/naked.webp
width: 1920
height: 1080
---

::

## Three boards, generated straight from the CAD

Rather than drawing footprints by hand and risking millimeter drift between the case and the electronics, the PCB pipeline reads mechanical coordinates straight from `build123d`. `pcb_spec.py` exports exact switch centres, board outlines, mounting holes, and cable pocket positions; `pcb_kicad.py` then builds the KiCad boards and netlists directly through KiCad's Python environment.

The electronics split into three PCBs linked by three identical short JST SH 4-pin cables:

- **Main PCB** (359.2 × 102.0 mm, 2-layer 1.6 mm FR4): 75 Kailh hotswap sockets, three PCB-mount stabilisers, and an RP2040 with 16 MB QSPI flash running Vial. Every component sits on the underside, with no LEDs (under opaque caps sunk into deep wells, per-key lighting would only bleed into the gaps).
- **Encoder board** (29 × 36 mm): holds both EC11E push encoders and screws onto two standoffs hanging from the top case, so the knobs stay flush and centred even while the main plate flexes on its gaskets.
- **Daughterboard**: a standard open-source Unified Daughterboard C5 mounted into the brass pipe on four 0.5 mm bosses with M2 screws, keeping USB ESD protection and plug loads isolated from the main board.

## Writing a custom grid router

Instead of letting a generic autorouter produce spaghetti traces, I wrote a dedicated 0.2 mm grid A* router (`pcb_route.py`) tailored to keyboard matrices. It follows how a human lays out a 2-layer board: rows run horizontally across the front, columns run vertically down the back from socket to socket, and every diode connects to its socket with a consistent jog before dropping through a via.

::img-lightbox
---

alt: Routed underside of the main PCB showing the 5 x 17 matrix, Kailh sockets, and RP2040 block under the spacebar
src: /blog/aureo/pcb-back.webp
width: 1920
height: 1080
---

::

Runs heading toward the RP2040 under the spacebar arrive nearest-first so they nest cleanly, and GPIO pins are assigned in arrival order so tracks never need to cross. Inside the MCU block itself, contested space is resolved with PathFinder negotiation across eight parallel net orders at once, keeping the lowest-numbered order that routes 100% cleanly so reruns stay deterministic. Both layers are poured with stitched ground planes and checked automatically against KiCad's DRC.

::img-lightbox
---

alt: Close-up of the RP2040 block with 16 MB QSPI flash, 12 MHz crystal, 3.3 V regulator, and BOOTSEL/RESET buttons
src: /blog/aureo/pcb-mcu.webp
width: 1920
height: 1080
---

::

## From CAD exports to aureo.raz.wtf

The showcase at [aureo.raz.wtf](https://aureo.raz.wtf) is a static Nuxt 4 site built directly on top of the CAD pipeline's outputs: terracotta plaster Octane photos wearing Retroguardia caps, a 96-frame scroll-scrubbed assembly sequence, a 72-frame interactive turntable, orthographic SVG drawings, and the full [Electronics deep dive](https://aureo.raz.wtf/electronics). Every dimension and anchor on the site comes from generated JSON rather than typed prose, so when a fillet or screw position changes in `params.py`, the drawings and media stay in sync.

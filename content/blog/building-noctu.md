---
title: Building Noctu, a no-frills Android EPUB reader
date: 2026-12-09
description: Why I built an OLED-first Android EPUB reader as a companion to Libris, starting design-first in Doop, tracking the spec in beads, and shipping pure Kotlin and Jetpack Compose.
category: software
accent: noctu
featured: true
order: 2
cardImage: /blog/building-noctu/app-screens.webp
ctaLabel: Read build log
specs:
  - label: Display
    value: OLED true-black, 1 Hz idle
  - label: Stack
    value: Kotlin, Jetpack Compose
  - label: Sync
    value: OPDS 2.0, KOReader kosync
stack: [Kotlin, Jetpack Compose, Room, WorkManager, OPDS 2.0]
repos:
  - label: github.com/RazorSiM/noctu
    url: https://github.com/RazorSiM/noctu
tags: [Android, Kotlin, Design, Self-Hosting]
cover: /blog/building-noctu/cover.webp
draft: false
---

Self-hosting your own ebook library is great until you try reading on an Android phone in bed. Every reader app I tried either chewed through battery running a WebView, treated OPDS and `kosync` like afterthoughts, or buried the book under thirty features I never asked for. So I built [Noctu](https://github.com/RazorSiM/noctu).

::img-lightbox
---

alt: Noctu logo and wordmark
src: /blog/building-noctu/cover.webp
width: 1024
height: 500
---

::

## Why I needed a companion for Libris

I already had the server side sorted. A while back I built [Libris](https://github.com/RazorSiM/libris), my self-hosted book manager in Node, Hono, Vue, Postgres, and Redis, and recently I moved my daily setup over to [libris-rs](https://github.com/RazorSiM/libris-rs), the Rust rewrite that compiles into one container with Postgres as the only dependency.

Both expose my library over `/opds` and sync reading progress over `/kosync`. On my **PocketBook Era** running KOReader that works out of the box.

The missing piece was my phone. When the PocketBook isn't with me, I wanted an Android companion for `libris-rs` that does the basics well: pull an EPUB from OPDS, jump to my `kosync` page, sip battery on an OLED screen, and push my progress back when I lock the phone. No PDF, CBZ, MOBI, TTS, highlights, heatmaps, continuous scroll, or plugins. Just reflowable EPUB 2 and 3.

## Design first with Doop

Instead of improvising UI in Android Studio, I started in [Doop](https://github.com/doop-design/doop), an open-source multiplayer design canvas where frames render real HTML and agents can work alongside you over MCP.

I wanted true black so OLED pixels actually turn off at night, warm off-white ink that doesn't smear at low brightness, and a single gold accent reserved for real progress and bookmarks. For typography I paired **Literata** for long-form prose with **DM Sans** and tabular numerals for the UI, with every sheet and control anchored at the bottom for one-handed thumb reach.

::img-lightbox
---

alt: Noctu OLED Warm colour palette and Literata / DM Sans typography
src: /blog/building-noctu/palette-type.webp
width: 1600
height: 1013
---

::

After shipping `v0.1.0` and `v0.2.0`, I went back to the Doop canvas for a v2 pass across 18 screens to strip out early clutter. Bordered filter pills became underline tabs, the gold accent came off Settings headers and toggle borders, forms moved into bottom sheets, and the reader HUD got a dedicated Brightness & Extra-Dim sheet instead of cycling through bright themes by accident.

::img-lightbox
---

alt: Noctu v2 screens designed on the Doop canvas (Library, clean OLED Reader, and Layout bottom sheet)
src: /blog/building-noctu/doop-v2.webp
width: 1590
height: 1148
---

::

## Turning the spec into beads issues

Once the screens were settled, I wrote a short spec and a glossary (`Book`, `Library`, `Catalog`, `Linked Folder`, `Sync Conflict`, `Status Line`, `Reader HUD`, `Layout`, `Tap Zone`) so the UI copy and the codebase used the same words everywhere.

I fed that spec into [beads](https://github.com/steveyegge/beads) and broke the app into small, dependency-ordered issues: EPUB parsing, `StaticLayout` pagination, Room storage and SAF linked folders, OPDS, `kosync`, and then the Compose screens on top. Working through a concrete issue graph kept each piece bounded and stopped half-finished screens from piling up.

## Kotlin and Jetpack Compose: smoother than expected

My day-to-day stack is TypeScript, Vue, Nuxt, and Rust, so I went into native Android expecting Gradle pain and endless boilerplate. It turned out to be surprisingly smooth.

Keeping the dependencies lean helped: manual DI instead of Hilt, Room + KSP, DataStore, WorkManager, OkHttp, Jsoup, and Coroutines, with Android SDK 36 and JDK 21 pinned in `devenv.nix`. And because every colour and component was already settled in Doop, translating them into Compose felt a lot like building a Vue component library. Even the app screenshots in the repo are generated in CI via Robolectric and `MockWebServer` without needing an emulator.

::img-lightbox
---

alt: Noctu v0.2.0 Android screenshots generated from Compose via Robolectric (Reader HUD, OPDS Catalogs, and Settings)
src: /blog/building-noctu/app-screens.webp
width: 1590
height: 1148
---

::

## Under the hood

### Zero WebView and native StaticLayout

Most Android readers wrap a `WebView` and inject JS to paginate, which keeps a browser engine warm in memory. Noctu parses EPUB XHTML with Jsoup into typed blocks, paginates them with Android's native `StaticLayout` (hyphenation, justification, and orphan-heading checks included), and draws slices directly onto a Compose `Canvas`. One thing that bit me early was `StaticLayout` scaling line spacing against the font's intrinsic metrics rather than `fontSize`, which made Literata look too airy until I normalized it against `paint.fontMetricsInt`:

```kotlin [renderer/ChapterPaginator.kt]
internal fun computeNormalizedLineSpacingMultiplier(
    paint: TextPaint,
    targetEmRatio: Float,
): Float {
    val fm = paint.fontMetricsInt
    val naturalLinePx = (fm.descent - fm.ascent + fm.leading).coerceAtLeast(1)
    val desiredLinePx = paint.textSize * targetEmRatio
    return (desiredLinePx / naturalLinePx).coerceAtLeast(0.75f)
}
```

### LTPO OLED idle and night ergonomics

Pure black turns pixels off, system bars stay hidden while reading, and the footer clock and battery listener uses `ACTION_TIME_TICK` and `ACTION_BATTERY_CHANGED` broadcasts instead of polling timers. Between page turns, the screen sits completely still at 1 Hz. In practice on my Pixel 11 Pro, 58 minutes of reading barely registers in Android's battery stats, showing up as `< 1%`.

::img-lightbox
---

alt: Pixel 11 Pro battery usage showing Noctu at 58 minutes of screen time and under 1% battery
src: /blog/building-noctu/battery-usage.webp
width: 898
height: 244
---

::

For reading in a pitch-dark room, sliding along the left edge adjusts brightness and drops into Extra-Dim below Android's hardware minimum. Tap zones are configurable, and volume keys can turn pages so you don't even have to move your thumb across the glass.

### OPDS 1.2 / 2.0

The catalog client auto-detects Atom XML and JSON feeds, supports OpenSearch, permits cleartext HTTP for home LAN and Tailscale setups, writes `.part` files so dropped downloads don't corrupt anything, and encrypts credentials with AES-256-GCM in `AndroidKeyStore`.

### KOReader kosync

`KoSyncHasher` matches KOReader's `partialMD5` chunk sampling (plus filename hashing as a fallback) and tracks the last observed server state so progress from my PocketBook Era triggers a conflict sheet instead of being silently overwritten. Offline updates queue in Room + `WorkManager` until the network is back.

## Where it's at

Noctu is MIT-licensed on [GitHub](https://github.com/RazorSiM/noctu) with signed `.apk` builds on [GitHub Releases](https://github.com/RazorSiM/noctu/releases). I already daily-drive it alongside `libris-rs` and my PocketBook Era, and the v2 UI pass from Doop is wrapping up next.

---
title: 'From Hono and Redis to Rust and Postgres: building Libris'
date: 2026-12-09
description: How I built Libris as a self-hosted ebook manager in TypeScript and Hono, then rewrote the backend in Rust with PostgreSQL as the only dependency.
category: software
accent: libris
featured: true
order: 3
cardImage: /blog/libris-and-libris-rs/library-grid.webp
ctaLabel: Read build log
specs:
  - label: Scale
    value: 100,000 books benchmarked
  - label: Footprint
    value: 24.1 MiB idle RAM
  - label: Stack
    value: Rust, Axum, Postgres, Vue 3
stack: [Rust, Axum 0.8, SQLx, Postgres 17, Vue 3]
repos:
  - label: libris
    url: https://github.com/RazorSiM/libris
  - label: libris-rs
    url: https://github.com/RazorSiM/libris-rs
tags: [Rust, TypeScript, Postgres, Self-Hosting]
cover: /blog/libris-and-libris-rs/cover.webp
draft: false
---

I built [Libris](https://github.com/RazorSiM/libris) because I wanted a self-hosted ebook manager that didn't feel like Calibre. Drop a book into an inbox folder, enrich it with metadata from Hardcover, organize it cleanly on disk, and serve it over OPDS with KOReader `kosync` built in.

::img-lightbox
---

alt: Libris logo and title banner
src: /blog/libris-and-libris-rs/cover.webp
width: 1024
height: 500
---

::

## Version one: Hono, Vue 3, Postgres and Redis

The TypeScript version of Libris is a pnpm monorepo running on [Vite+](https://viteplus.dev/). EPUB files land in an inbox folder (via upload or a [Chokidar](https://github.com/paulmillr/chokidar) watcher), get parsed for covers and metadata, and pull candidate metadata from [Hardcover](https://hardcover.app). You review the fields side-by-side, approve, and Libris embeds the updated metadata into the EPUB, moves it into `library/Author/Title/`, and exposes it over `/opds` and `/kosync` for my PocketBook Era and [Noctu](/blog/building-noctu).

::img-lightbox
---

alt: Libris inbox metadata review comparing file tags and Hardcover candidates
src: /blog/libris-and-libris-rs/inbox-review.webp
width: 1376
height: 1040
---

::

Under the hood, the backend uses [Hono](https://hono.dev/) with [@hono/zod-openapi](https://github.com/honojs/middleware/tree/main/packages/zod-openapi) so the Zod route schemas generate both the OpenAPI spec and a zero-codegen `hc` client for the [Vue 3](https://vuejs.org/) SPA ([Pinia Colada](https://pinia-colada.esm.dev/) and [Nuxt UI](https://ui.nuxt.com/)). Data lives in [PostgreSQL](https://www.postgresql.org/) 17 via [Drizzle](https://orm.drizzle.team/), background jobs run on [BullMQ](https://docs.bullmq.io/) and [Redis](https://redis.io/) 7, and [Better Auth](https://www.better-auth.com/) handles multi-user accounts plus scoped app passwords for e-readers.

::img-lightbox
---

alt: Libris library grid view
src: /blog/libris-and-libris-rs/library-grid.webp
width: 1376
height: 1040
---

::

## Why rewrite the backend in Rust

Hono and Drizzle were genuinely nice to work with, so the rewrite wasn't about developer ergonomics. What annoyed me was the operational footprint: a self-hosted book manager sitting idle at ~200 MiB of RAM (and peaking around 500 MiB under load), plus a separate Redis container just to push a handful of background jobs and pub/sub events.

So I kept the Vue 3 frontend as-is and rewrote the backend in pure Rust ([libris-rs](https://github.com/RazorSiM/libris-rs)) on [Axum](https://github.com/tokio-rs/axum) 0.8, [Tokio](https://tokio.rs/), [SQLx](https://github.com/launchbadge/sqlx) 0.8, and [utoipa](https://github.com/juhaku/utoipa). Without Hono's `hc` type inference, utoipa exports OpenAPI 3.1 directly from the Rust handlers and [@hey-api/openapi-ts](https://heyapi.dev/) regenerates the typed TypeScript client for the frontend. Everything compiles into a single binary with subcommands (`serve`, `worker`, `scheduler`, `inbox-watch`, `migrate`, `all`) baked alongside the static Vue bundle into one container image.

Building in Rust has also gotten much simpler with AI coding tools, which changes when it makes sense to reach for it. For a greenfield experiment where you're still figuring out the product, TypeScript is still faster to iterate in; for a project that's already specced with a clear architecture and scope, Rust's compiler and borrow checker turn into a guardrail that keeps everything honest.

## Replacing Redis with PostgreSQL 17

Dropping Redis meant PostgreSQL 17 became the only external dependency for data, queues, cron, sessions, and pub/sub.

### Job queue and scheduler

BullMQ became a `jobs` table in Postgres claimed with `FOR UPDATE SKIP LOCKED`, lease heartbeats, and atomic `scheduled_runs` rows for UTC cron jobs.

### Realtime over SSE

Instead of a Redis-backed WebSocket server, `SseHub` listens on PostgreSQL `LISTEN/NOTIFY` and fans events out over `GET /api/events` to Vue's native `EventSource`.

## Refactoring for 100,000 books

Porting handlers 1:1 from TypeScript to Rust would have only fixed the memory footprint. Benchmarking against 100,000 seeded books surfaced real bottlenecks, so the rewrite doubled as a performance pass.

### Lock-free read paths and zero-copy caching

`SmartPgSessionStore` still reads sessions straight from Postgres so logouts and bans apply immediately, while debouncing unchanged touches for 30 seconds to avoid per-`GET` row locks. For OPDS and API keys, `last_used_at` updates only fire in a background `tokio::spawn` when the timestamp is more than 60 seconds stale. Hot endpoints (`/api/stats`, `/api/library/facets`, `/opds/*`) sit behind an in-process [moka](https://github.com/moka-rs/moka) cache storing already-serialized `bytes::Bytes` payloads, invalidated across processes via Postgres `cache_epochs` and `LISTEN/NOTIFY`.

### Parallel queries and mimalloc

Independent read queries (like `COUNT(*)` plus the paginated library `SELECT`, or the five facet queries on a cache miss) run concurrently via `tokio::try_join!` instead of waiting sequentially, backed by a multi-threaded Tokio runtime and [mimalloc](https://github.com/microsoft/mimalloc) as the global allocator.

### Postgres indexes and prepared plans

At 100k rows, partial covering sort indexes (`WHERE status = 'organized'`) keep library pages fast, prefix autocomplete uses `COLLATE "C"` range bounds instead of `LIKE` so generic prepared plans stay on the index, and `to_tsquery` is materialized in a CTE so Postgres doesn't re-parse it for every matched row:

```sql [db/repos/book_search.rs]
WITH q AS MATERIALIZED (
  SELECT to_tsquery('english', $1) AS tsq
)
SELECT b.*
FROM books b, q
WHERE b.status = 'organized'
  AND b.search_vector @@ q.tsq
ORDER BY ts_rank(b.search_vector, q.tsq) DESC
LIMIT $2;
```

## Benchmarking 100,000 books

I ran [oha](https://github.com/hatoo/oha) (concurrency 50) against both backends on a Ryzen 9 5900X with the same 100,000-book PostgreSQL 17 dataset:

| Metric / Endpoint            | Node (Hono)            | Rust (Axum)               | Delta        |
| ---------------------------- | ---------------------- | ------------------------- | ------------ |
| Cold boot                    | 404 ms                 | 33 ms                     | 12.2x faster |
| Idle RAM                     | 200.6 MiB              | 24.1 MiB                  | 8.3x smaller |
| Peak RAM                     | 500.7 MiB              | 73.0 MiB                  | 6.9x smaller |
| `GET /api/library`           | 197 req/s (253 ms p50) | 2,018 req/s (24.8 ms p50) | 10.2x        |
| `GET /opds/books` (warm)     | 415 req/s              | 37,986 req/s              | 91.6x        |
| `GET /api/library/facets`    | 101 req/s              | 38,899 req/s              | 386.9x       |
| `PUT /kosync/syncs/progress` | 444 req/s              | 450 req/s                 | 1.01x        |

`PUT /kosync/syncs/progress` is basically a tie because it's write-bound in Postgres, while `/opds/books` and `/api/library/facets` pull far ahead thanks to the in-process `moka` cache.

## Where it's at

Both [Libris](https://github.com/RazorSiM/libris) (Node/Hono) and [libris-rs](https://github.com/RazorSiM/libris-rs) (Rust/Axum) are open source under MIT on GitHub. `libris-rs` is what runs my library every day alongside my PocketBook Era and [Noctu](/blog/building-noctu).

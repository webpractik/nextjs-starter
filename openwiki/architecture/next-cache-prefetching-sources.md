---
type: reference
title: Официальные источники Cache Components и Partial Prefetching
description: Официальные руководства Next.js по кешированию, предзагрузке и диагностике.
tags: [nextjs, app-router, cache-components, partial-prefetching, sources]
sources:
  - id: openwiki-source-50a18d054b596a7ed0eeffb0
    resource: repo://next.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Официальные источники Cache Components и Partial Prefetching

В стартере включены оба режима. Текущую версию Next.js смотрите в
[package.json](../../package.json), её документацию — в `node_modules/next/dist/docs/`.
Ссылки ниже ведут на текущую документацию Next.js.

| Задача | Раздел Next.js |
| --- | --- |
| Выбрать между кешируемым и динамическим рендерингом | [Caching](https://nextjs.org/docs/app/getting-started/caching) |
| Определить срок хранения и обновление данных после записи | [cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife) · [Revalidating](https://nextjs.org/docs/app/getting-started/revalidating) |
| Настроить предзагрузку маршрута | [Adopting Partial Prefetching](https://nextjs.org/docs/app/guides/adopting-partial-prefetching) · [Optimizing prefetching](https://nextjs.org/docs/app/guides/optimizing-prefetching) |
| Проверить, что видно до завершения перехода | [Instant navigation](https://nextjs.org/docs/app/guides/instant-navigation) |
| Настроить общее хранение кеша для реплик | [Cache Handlers](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers) |
| Перенести маршрут на Cache Components | [Migrating to Cache Components](https://nextjs.org/docs/app/guides/migrating-to-cache-components) |

Применение в проекте описано в [руководстве по кешированию](cache-and-streaming.md) и
[руководстве по навигации](next-partial-prefetching.md).

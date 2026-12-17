---
type: reference
title: Partial Prefetching и мгновенная навигация в App Router
description: Оболочка перехода, предзагрузка внутренних ссылок и production-проверка.
tags: [nextjs, app-router, partial-prefetching, instant-navigation, app-shell]
sources:
  - id: openwiki-source-50a18d054b596a7ed0eeffb0
    resource: repo://next.config.ts
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-c529e645d3caa8118b0c750b
    resource: repo://src/components/utilities/foresight-link/index.tsx
  - id: openwiki-source-ceefa4095552f57d55f4b2a1
    resource: repo://src/tests/e2e/foresight.spec.ts
  - id: openwiki-source-25b312c3a9f58f0e72fd1a8a
    resource: repo://tools/test-production-prefetch.mjs
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Partial Prefetching и мгновенная навигация

Partial Prefetching позволяет показать готовую оболочку маршрута, пока загружаются
динамические данные. В стартере этот режим включён вместе с Cache Components.
[Конфигурация Next.js](../../next.config.ts).

## Что показать во время перехода

Оставьте заголовок, навигацию и другие независимые части доступными сразу. Чтение
данных текущего запроса поместите под `Suspense` и задайте заглушку, по которой
пользователь поймёт, что ещё загружается.
[Руководство по кешированию и streaming](cache-and-streaming.md).

Для внутренних переходов используйте [ForesightLink](../ui/link-prefetching.md).
Он предзагружает маршрут по сигналу намерения пользователя. Для конкретной ссылки
это поведение отключается через `prefetch={false}`.

## Как проверить переход

1. Выполните `npm run test:e2e:production`. Команда собирает standalone-приложение,
   проверяет сетевую предзагрузку и переход, затем удаляет тестовые маршруты.
2. Для своего маршрута проверьте, какие блоки видны до ответа с динамическими данными,
   и что появляются нужные данные после завершения запроса. Повторите для уже
   посещённого маршрута, если сценарий зависит от клиентского кеша.

Тест сетевого запроса отвечает на вопрос, началась ли предзагрузка. Для проверки
состава оболочки проверьте видимый интерфейс до завершения перехода.
[Instant navigation](https://nextjs.org/docs/app/guides/instant-navigation) · [Production E2E](../testing/testing.md).

[Каталог источников Next.js](next-cache-prefetching-sources.md) содержит руководства
по стратегиям предзагрузки, диагностике и миграции.

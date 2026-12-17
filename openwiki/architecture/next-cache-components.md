---
type: reference
title: Cache Components в App Router
description: Границы общего кеша, сроки жизни и инвалидация в стартере.
tags: [nextjs, app-router, cache-components, caching, revalidation]
sources:
  - id: openwiki-source-50a18d054b596a7ed0eeffb0
    resource: repo://next.config.ts
  - id: openwiki-source-1e68d42a64277329833a9ba3
    resource: repo://src/api/cache-tags.ts
  - id: openwiki-source-c44b755fabdf8dc20103b25a
    resource: repo://src/api/codegen/cache-tags/pets.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Cache Components в App Router

В стартере включены Cache Components и Partial Prefetching. Приложение собирается
в режиме standalone. Начните с [выбора способа чтения данных](cache-and-streaming.md),
а настройки проверяйте в [конфигурации Next.js](../../next.config.ts).

## Что хранить в общем кеше

Кешируйте данные, которые можно переиспользовать в разных запросах. Чтение сессии,
авторизацию и получение персональных данных оставляйте за динамической границей.
Если общий кеш зависит от параметров запроса, передавайте только данные, безопасные
для переиспользования. Использование `'use cache: private'` в проекте считается
экспериментальным. [Правила проекта](../../AGENTS.md) · [Runtime APIs в Next.js](https://nextjs.org/docs/app/getting-started/caching#working-with-runtime-apis).

## Сроки cacheLife

Выберите профиль по допустимой давности данных. Проект использует стандартные
профили Next.js. Значения и их влияние на предзагрузку приведены в
[справочнике cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife).

## Инвалидация

Свяжите чтение и запись тегами из `#/api/cache-tags`. Сгенерированные функции
инвалидации вызывайте из Server Action. Если запись выполняет Route Handler,
выберите допустимый способ обновления по документации Next.js. Для клиентского
кеша TanStack Query применяйте собственную инвалидацию.
[Публичный вход cache-tags](../../src/api/cache-tags.ts) · [Инвалидация в Next.js](https://nextjs.org/docs/app/getting-started/revalidating).

## Развёртывание

При работе нескольких реплик отдельно настройте общее хранение и инвалидацию,
если сценарий требует согласованности кеша. Стартер не настраивает общий обработчик.
[Справочник cacheHandlers](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers).

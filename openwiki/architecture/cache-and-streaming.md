---
type: concept
title: Кеширование и streaming
description: Когда применять Server Components, кеш Next.js и TanStack Query.
tags: [nextjs, starter, concept]
sources:
  - id: openwiki-source-50a18d054b596a7ed0eeffb0
    resource: repo://next.config.ts
  - id: openwiki-source-efec11b1a4dae3b601863151
    resource: repo://src/api/client-config.ts
  - id: openwiki-source-7af572f37fba83d195f6b0a4
    resource: repo://src/api/codegen/query.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Cache Components и streaming

В шаблоне включены Cache Components и Partial Prefetching. Выбирайте способ чтения
данных по тому, кому они нужны и как долго остаются актуальными.
[Конфигурация Next.js](../../next.config.ts).

| Задача | Подход |
| --- | --- |
| Отобразить экран на сервере | Читайте данные в асинхронном Server Component |
| Показать заголовок и навигацию во время загрузки | Поместите ожидание данных под `Suspense` и задайте осмысленную заглушку |
| Переиспользовать результат для разных запросов | Используйте `'use cache'` и задайте срок жизни по допустимой давности |
| Обновлять данные по действию пользователя, по таймеру или после мутации | Используйте TanStack Query с [опциями из SDK](../development/api-codegen.md) |

## use cache

Общий кеш подходит для результата, который можно показать разным посетителям.
Чтение сессии и данных текущего запроса оставляйте за динамической границей.
Стандартный серверный транспорт может читать заголовки для моков. Для общего
кешируемого чтения используйте транспорт, которому не нужны заголовки запроса.
[Настройка кеша в Next.js](next-cache-components.md) · [Транспорт SDK](../../src/api/client-config.ts).

## После записи

Обновляйте каждый кеш, из которого интерфейс читает изменённые данные. Для серверного
кеша используйте теги, для TanStack Query — инвалидацию запроса. Сгенерированные
опции мутации оставляют выбор инвалидации вызывающему коду.

## Проверка

После изменения границ рендеринга выполните `npm run build`. Если изменение влияет
на переход, проверьте доступную сразу оболочку и динамические данные на production-сборке.
[Предзагрузка и переходы](next-partial-prefetching.md) · [Production E2E](../testing/testing.md).

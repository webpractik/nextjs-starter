---
type: workflow
title: Контракт и генерация API
description: Как изменить OpenAPI, обновить клиент и использовать публичный SDK.
tags: [nextjs, starter, workflow]
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-6ce26fe90f055e78a63e23dd
    resource: repo://src/api/client.ts
  - id: openwiki-source-0c50ec67dbf3a98ae2f6a63d
    resource: repo://src/api/generators/post-generate.ts
  - id: openwiki-source-a71ba66dd8c2bed4e943189e
    resource: repo://src/api/kubb.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:15:44.362Z
---

# Генерация API-клиента

## Как изменить контракт

1. Измените [OpenAPI 3.2](../../src/api/openapi/openapi.yaml) или файлы, подключённые
   через `$ref`. Сохраняйте уникальные `operationId`, осмысленные `summary` и теги.
   По ним генератор связывает операции, кеш и моки.
2. Выполните `npm run api:gen`. Команда проверяет и объединяет контракт через Redocly,
   запускает Kubb, обрабатывает и форматирует результат, проверяет типы.
3. Выполните `npm run api:test` и `npm run api:gen:check`. Первая команда проверяет SDK
   и генераторы в `tests/unit/src/api/`, вторая проверяет воспроизводимость генерации.

Изменяйте контракт или генератор. `src/api/codegen/` обновляйте через команду генерации.
Для новой конструкции OpenAPI отдельно проверьте, что она сохраняется в типах и работает
при обработке HTTP-ответа.
[Конфигурация Kubb](../../src/api/kubb.config.ts).

## Публичные импорты

| Нужно | Импорт |
| --- | --- |
| Операции и типы SDK | `#/api` |
| Настроить транспорт | `#/api/client` |
| Собрать Query или Mutation | `#/api/query` |
| Переиспользовать схему Zod | `#/api/schemas` |
| Сгенерировать тестовые данные или использовать мок-клиент | `#/api/mocks` |
| Связать чтение и инвалидацию на сервере | `#/api/cache-tags` |

## Контракт SDK

Передавайте параметры пути в `path`, строку запроса в `query`, JSON-тело в `body`.
Результат содержит `data`, `error` и `response`. Успешный JSON проверяется схемой Zod,
ошибка разбирается согласно контракту для статуса ответа. `throwOnError: true`
переводит ошибку в исключение. Ответ `204` даёт `data: undefined`.

Сгенерированные фабрики опций передавайте в хуки TanStack Query. После успешной
мутации инвалидируйте запросы, которые читает экран. При пагинации по смещению
используйте фактические параметры страницы.
[Руководство по кешированию](../architecture/cache-and-streaming.md) · [Режим моков](mock-mode.md).

---
type: guide
title: Runtime mocks
description: Как работать без backend, ограничить моки и проверить сценарии ответов.
tags: [nextjs, starter, guide]
sources:
  - id: openwiki-source-efec11b1a4dae3b601863151
    resource: repo://src/api/client-config.ts
  - id: openwiki-source-656b2f5f268fed6917e9ab64
    resource: repo://src/api/mock-client.ts
  - id: openwiki-source-16c5cb08094990fd837eb7df
    resource: repo://src/api/mock-scenarios.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Режим моков

Моки позволяют использовать тот же SDK без запущенного backend. Ответы следуют
OpenAPI. Мутации не сохраняют состояние, поэтому последующий `GET` возвращает
сгенерированные данные.

## Включите моки

| Цель | Настройка |
| --- | --- |
| Для сервера и браузера | `MOCK_MODE=true` и `NEXT_PUBLIC_MOCK_MODE=true` в `.env` |
| Только для сервера | `MOCK_MODE=true` и `NEXT_PUBLIC_MOCK_MODE=false` |
| Для текущего браузера при разработке | Cookie `mock-mode=true` для корневого пути |
| Для выбранных страниц при разработке | Правила в [src/mock-mode/config.ts](../../src/mock-mode/config.ts). Исключение имеет приоритет |

Если публичный флаг отсутствует, браузерная конфигурация использует значение
`MOCK_MODE`. После изменения `.env` перезапустите сервер разработки.
Для production явно задайте оба флага как `false`. Cookie включения и правила страниц
действуют только вне production. [Переменные окружения](../operations/environment.md).

## Настройте ответы

Выберите сценарий cookie `mock-scenario`. Его переопределения проверяются перед
сгенерированными ответами. При неизвестном сценарии применяется обычный ответ.
Чтобы добавить вариант, измените [таблицу сценариев](../../src/api/mock-scenarios.ts)
и используйте фабрики из `#/api/mocks`.

При изменении Proxy сохраните заголовок `x-url`: по нему сервер определяет страницу
для правил моков. [Маршрут запроса](../architecture/bff-proxy.md).

## Проверьте изменение

- Для логики выбора режима выполните `npm run test:unit -- tests/unit/src/mock-mode/`.
- Для ответов API выполните `npm run api:test`. После изменения OpenAPI заново
  [сгенерируйте SDK](api-codegen.md).
- Проверки CORS, аутентификации и сохранения данных проведите с реальным backend.

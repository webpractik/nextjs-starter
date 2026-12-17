---
type: architecture
title: BFF и API transport
description: Как сервер и браузер выбирают адрес API и как включаются моки.
tags: [nextjs, starter, architecture]
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
sources:
  - id: openwiki-source-50a18d054b596a7ed0eeffb0
    resource: repo://next.config.ts
  - id: openwiki-source-e942cb2f2c6b2538f046eef6
    resource: repo://proxy.ts
  - id: openwiki-source-efec11b1a4dae3b601863151
    resource: repo://src/api/client-config.ts
  - id: openwiki-source-5e84ab64ddf8a1f6dbb80b52
    resource: repo://src/mock-mode/runtime.ts
  - id: openwiki-source-60bc468a60b6d1b32461958e
    resource: repo://src/proxy/inject-headers.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
---

# Как API-запрос доходит до backend

SDK из `#/api` использует разные адреса в зависимости от среды.

| Где выполняется SDK | Куда идёт запрос |
| --- | --- |
| На сервере | Напрямую на `BACK_INTERNAL_URL` |
| В браузере при разработке | На `NEXT_PUBLIC_BFF_PATH`. Next.js перенаправляет запрос на `BACK_INTERNAL_URL` |
| В браузере в production | Напрямую на `NEXT_PUBLIC_BACK_URL` |

Если production API находится на другом origin, проверьте CORS, cookies и CSP. Для
серверных запросов явно передавайте необходимые данные аутентификации входящего запроса.

## Моки

Next.js Proxy передаёт `x-url`, по которому режим моков определяет маршрут страницы.
Подробности настройки приведены в [руководстве по мокам](../development/mock-mode.md).

## Где проверить настройки

- [Справочник окружения](../operations/environment.md) помогает заполнить адреса.
- [Конфигурация клиента](../../src/api/client-config.ts) выбирает адрес и транспорт.
- [Конфигурация Next.js](../../next.config.ts) задаёт перенаправление в development.
- [Документация SDK](../development/api-codegen.md) описывает запросы, ошибки и результаты.

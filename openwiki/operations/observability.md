---
type: operations
title: Логи, метрики и трассировка
description: Куда писать логи и как проверить доставку метрик и ошибок.
tags: [nextjs, observability, operations]
sources:
  - id: openwiki-source-cb8dbb28d49f672186ae4f68
    resource: repo://app/api/health/route.ts
  - id: openwiki-source-ead9e412d0eb2a577922aaa2
    resource: repo://app/api/metrics/route.ts
  - id: openwiki-source-17981c3cc1a8c3d86d7437a8
    resource: repo://app/api/ready/route.ts
  - id: openwiki-source-90acc2f3726ecf636a258b75
    resource: repo://headers.ts
  - id: openwiki-source-72e0e60a94ee9fdc1aea5900
    resource: repo://instrumentation-client.ts
  - id: openwiki-source-91f15b5ba54df65745493f6a
    resource: repo://instrumentation.ts
  - id: openwiki-source-250fd06397c0ea1a9c834d26
    resource: repo://src/proxy/request-logging.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Логи, метрики и трассировка

Импортируйте logger из `#/observability/logger` и записывайте только данные,
нужные для диагностики. Длительность в логе Proxy относится к обработке внутри
Proxy. Для задержки полного запроса используйте трассировку.
[Logger](../../src/observability/logger.ts) · [Логирование Proxy](../../src/proxy/request-logging.ts).

## Проверка метрик и доступности

| Endpoint | Что проверять |
| --- | --- |
| `/api/health` и `/api/ready` | Отвечает ли процесс. Доступность backend и хранилища проверяйте отдельным запросом |
| `/api/metrics` | Отдаёт ли каждый экземпляр данные Prometheus и получает ли их сборщик |

Ограничьте сетевой доступ к метрикам. При добавлении метрики используйте
[общий реестр](../../src/observability/metrics.ts) и проверьте изменение значения
при выполнении нужного сценария.

## Проверка Sentry и трассировки

1. Задайте [окружение](environment.md) и отправьте синтетическую ошибку из тестовой
   среды. Для браузерного Sentry используйте production-сборку.
2. Найдите событие в нужном проекте и окружении. Проверьте читаемость stack trace.
   Если событие из браузера не дошло, проверьте запрос в Network, CSP и доступность
   endpoint. Для Node проверьте сеть из процесса или контейнера.
3. Для OpenTelemetry проверьте получение трассы в сборщике и имя сервиса.

Перед выпуском проверьте, какие данные отправляются и какие правила семплирования
действуют в нужном окружении. [Серверная конфигурация](../../instrumentation.ts) ·
[Клиентская конфигурация](../../instrumentation-client.ts).

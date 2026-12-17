---
type: operations
title: Сборка и развёртывание
description: Как проверить production-сборку, контейнер и окружение развёртывания.
tags: [nextjs, starter, operations]
sources:
  - id: openwiki-source-bb1ebe868e35e9e500714501
    resource: repo://Dockerfile
  - id: openwiki-source-5e753d9d77984cb67aae1517
    resource: repo://playwright.config.ts
  - id: openwiki-source-cf45045e1d79371a26328263
    resource: repo://tools/start-standalone.mjs
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Сборка и развёртывание

## Локальная production-проверка

Подготовьте [.env](environment.md) и выполните сборку. Playwright запускает
собственный standalone-сервер. Для другого свободного порта задайте `FRONT_PORT`.

```bash
npm ci
npm run build
PLAYWRIGHT_SERVER_MODE=standalone npm run test:e2e
```

## Локальная сборка Docker

Для контейнерного развёртывания отдельно соберите и запустите образ. Передайте
переменные сборки, перечисленные в [Dockerfile](../../Dockerfile), а `SENTRY_AUTH_TOKEN`
подключите как BuildKit secret. Значения `NEXT_PUBLIC_*` задайте при сборке.
Серверные переменные передайте и при запуске по [справочнику окружения](environment.md).

Этот пример читает параметры сборки из Dockerfile и передаёт значения из локального `.env`.

```bash
node --env-file=.env --input-type=module <<'JS'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const args = [...readFileSync('Dockerfile', 'utf8').matchAll(/^ARG (\w+)/gm)]
    .map((match) => match[1])
    .filter((name) => name !== 'NODE_VERSION')
const result = spawnSync('docker', [
    'build',
    '--secret', 'id=SENTRY_AUTH_TOKEN,env=SENTRY_AUTH_TOKEN',
    ...args.flatMap((name) => ['--build-arg', name]),
    '-t', 'nextjs-starter:local', '.',
], { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
JS
```

```bash
docker run --detach --name nextjs-starter-local --env-file .env \
  -e PORT=3000 -e HOSTNAME=0.0.0.0 \
  -p 127.0.0.1:3118:3000 nextjs-starter:local
curl --fail http://localhost:3118/
curl --fail http://localhost:3118/api/health
curl --fail http://localhost:3118/api/ready
curl --fail http://localhost:3118/api/metrics
docker stop nextjs-starter-local
docker rm nextjs-starter-local
```

Выполняйте запросы после запуска контейнера. Пример использует порт контейнера `3000`.

## Перед выпуском

- Выполните `npm run verify` и при обновлении контракта — `npm run api:gen:check`.
- Проверьте ключевой пользовательский сценарий через реальный ingress, включая
  [CORS, CSP и cookies](../architecture/bff-proxy.md) для браузерного API.
- Проверьте доступность зависимостей отдельно от health/readiness, ограничьте доступ
  к метрикам и [проверьте доставку телеметрии](observability.md).

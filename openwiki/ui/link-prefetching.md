---
type: guide
title: "Предзагрузка ссылок через ForesightJS"
description: Когда использовать ForesightLink, как отключить и проверить предзагрузку.
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-c529e645d3caa8118b0c750b
    resource: repo://src/components/utilities/foresight-link/index.tsx
  - id: openwiki-source-ceefa4095552f57d55f4b2a1
    resource: repo://src/tests/e2e/foresight.spec.ts
  - id: openwiki-source-25b312c3a9f58f0e72fd1a8a
    resource: repo://tools/test-production-prefetch.mjs
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Предзагрузка ссылок через ForesightJS

Для внутренних переходов используйте `ForesightLink` из
`#/components/utilities/foresight-link`. Он предзагружает маршрут по намерению
пользователя. Для внешних адресов используйте обычный `<a>`.

Передайте `prefetch={false}`, если предзагрузка ссылки не нужна. Видимость ссылки
сама по себе не запускает запрос. Предзагрузка пропускается для ссылок вида
`#section`, скачиваний и переходов в другое окно.
[Публичные props](../../src/components/utilities/foresight-link/index.tsx).

## Как проверить

- `npm run test:component -- tests/component/src/components/utilities/foresight-link`
  проверяет поведение компонента в браузере.
- `npm run test:e2e:production` проверяет сетевую предзагрузку, переход и отключение
  предзагрузки в desktop- и touch-сценариях. Команда создаёт временные маршруты
  и собирает проект. Запускайте её отдельно от dev server и других сборок в
  том же рабочем каталоге.

При проверке своего маршрута дополнительно посмотрите, какие части интерфейса
доступны, пока загружаются динамические данные.
[Partial Prefetching в стартере](../architecture/next-partial-prefetching.md).

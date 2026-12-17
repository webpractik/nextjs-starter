---
type: guide
title: "Мутационное тестирование со Stryker"
description: Как проверить, обнаруживают ли unit-тесты изменения в исходном коде.
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-197b7a9ee4f34bfc00501091
    resource: repo://stryker.config.json
  - id: openwiki-source-fbadcd8591b65031efaaedce
    resource: repo://vitest.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Мутационное тестирование со Stryker

Выполните `npm run test:mutation`, чтобы проверить, обнаруживают ли unit-тесты
небольшие изменения кода. Эта команда запускается отдельно от `npm run test`
и `npm run verify`. Набор исходников задаёт [stryker.config.json](../../stryker.config.json).
Vitest использует unit-проект и `.env.example`.

Чтобы проверить один файл, переопределите список исходников.

```bash
npm run test:mutation -- --mutate src/proxy/inject-headers.ts
```

Для повторных прогонов используйте `npm run test:mutation -- --incremental`.
Stryker сохраняет состояние между прогонами отдельно от отчётов в `coverage/stryker/`.

## Как читать результат

Откройте `coverage/stryker/index.html`. Для автоматической обработки используйте
`coverage/stryker/mutation.json`.

- `Killed`. Тест обнаружил изменение.
- `Survived`. Тест выполнил изменённый код и прошёл. Если изменился важный результат,
  добавьте проверку этого результата.
- `NoCoverage`. Unit-тесты не выполнили изменённый участок.

Успешный выход команды означает, что проверка выполнилась. Оцените пропущенные
изменения по отчёту: проект не требует минимального mutation score.

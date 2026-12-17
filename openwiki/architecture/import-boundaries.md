---
type: reference
title: Автоматическая проверка импортов
description: Проверка границ приложения и исправление ошибок импортов.
tags: [architecture, imports, boundaries, validation, clean-architecture]
sources:
  - id: openwiki-source-362e06c30ccfdafd87339cb0
    resource: repo://ARCHITECTURE.md
  - id: openwiki-source-72b816a72bb5f72d95b334ea
    resource: repo://lefthook.yml
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-13445c2f1001b83805761c34
    resource: repo://tests/unit/tools/check-imports.unit.test.ts
  - id: openwiki-source-5a9de896f4709eefddfc5d99
    resource: repo://tools/check-imports.mjs
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Автоматическая проверка импортов

Запустите `npm run check:imports` после изменения границы между частями приложения.
Команда входит в `npm run verify:fast` и pre-commit.

## Что контролирует проверка

- `app/` собирает сценарии из модулей и общих функций. Общий код не зависит от
  приложения и модулей, а модули не импортируют друг друга.
- Общие UI-примитивы не зависят от API, окружения и бизнес-модулей.
- Внешний код использует публичные точки входа модулей, API и компонентов. UI,
  принадлежащий одному маршруту, остаётся внутри него. `src/tests/` используется в тестах.
- `domain` и `application` не импортируют фреймворк и инфраструктуру. `domain` не
  зависит от `application`. Начинайте чистые файлы вне этих каталогов с
  `/** @architecture domain */` или `/** @architecture application */`.

Проверка учитывает зависимости, проходящие через локальные файлы. Полные правила
и допустимые импорты перечислены в [архитектурном контракте](../../ARCHITECTURE.md).

## Как разобрать ошибку

Откройте файл и импорт из сообщения. Для транзитивного нарушения пройдите по указанной
цепочке. Используйте публичную точку входа или перенесите I/O в адаптер, который
подключает владелец сценария. Затем повторите команду. Поведение на сервере и в браузере
проверяйте отдельно по [руководству по тестированию](../testing/testing.md).

Если меняете саму проверку, выполните `npm run test:unit -- tests/unit/tools/check-imports.unit.test.ts`.
[Исходник проверки](../../tools/check-imports.mjs).

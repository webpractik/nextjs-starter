---
type: guide
title: "Проверка свойств с fast-check"
description: Запуск проверки свойств, выбор генераторов и повтор контрпримера.
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-deb0851cca608d25183fd0e3
    resource: repo://tests/unit/src/api/client.property.unit.test.ts
  - id: openwiki-source-65dd5ff1a9cd53ea2f474f4c
    resource: repo://tests/unit/src/mock-mode/runtime.property.unit.test.ts
  - id: openwiki-source-fbadcd8591b65031efaaedce
    resource: repo://vitest.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Проверка свойств с fast-check

Используйте проверку свойств, когда правило должно выполняться для разных входных
данных. Например, после кодирования и чтения cookie значение должно совпасть
с исходной строкой.

1. Добавьте файл `*.property.unit.test.ts` в `tests/unit/` с зеркальным путём исходника.
2. Выберите генераторы для нужного набора входных данных. Опишите ожидаемое
   свойство через `it.prop` из `@fast-check/vitest`. Возьмите за образец
   [чтение cookie и заголовков](../../tests/unit/src/mock-mode/runtime.property.unit.test.ts)
   или [сериализацию параметров API](../../tests/unit/src/api/client.property.unit.test.ts).
3. Выполните `npm run test:property`. Проверки свойств также выполняются в
   `npm run test:unit` и `npm run test`.

## Как повторить сбой

1. Скопируйте параметры из сообщения о контрпримере: `seed`, `path` и `endOnFailure`.
2. Временно передайте их вторым аргументом `it.prop`. Запустите один тест через фильтр
   по имени, например `npm run test:property -- -t 'восстанавливает исходное значение'`.
3. После исправления уберите параметры повтора и запустите тесты снова.

[Интеграция с Vitest](https://fast-check.dev/docs/get-started/setting-up-your-test-environment/property-based-testing-with-vitest/) ·
[Чтение отчёта](https://fast-check.dev/docs/get-started/quick-start/read-test-reports/).

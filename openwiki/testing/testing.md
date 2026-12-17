---
type: workflow
title: Тесты и проверка качества
description: Как выбрать проверку, разместить тесты и запустить их локально.
tags: [nextjs, starter, workflow]
sources:
  - id: openwiki-source-808b9ff10fba3d7819aa09ab
    resource: repo://.storybook/main.ts
  - id: openwiki-source-72b816a72bb5f72d95b334ea
    resource: repo://lefthook.yml
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-5e753d9d77984cb67aae1517
    resource: repo://playwright.config.ts
  - id: openwiki-source-213b041a521bfb74f76bc155
    resource: repo://src/tests/allure-labels.ts
  - id: openwiki-source-22df64ef67f337cc601445d9
    resource: repo://src/tests/setup-allure-component.ts
  - id: openwiki-source-b333c6e46143ea4db8da3227
    resource: repo://src/tests/setup-allure-unit.ts
  - id: openwiki-source-8c1c6fe3dc524dd1d72fbfb7
    resource: repo://tests/unit/src/api/schemas.test.ts
  - id: openwiki-source-af56594a1a698e5b1e7a2049
    resource: repo://tools/check-structure.mjs
  - id: openwiki-source-cf45045e1d79371a26328263
    resource: repo://tools/start-standalone.mjs
  - id: openwiki-source-fbadcd8591b65031efaaedce
    resource: repo://vitest.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:15:44.362Z
---

# Тестирование

| Что нужно проверить | Команда |
| --- | --- |
| Бизнес-правило, чистую функцию или транспорт | `npm run test:unit`. Unit-тесты работают в Node |
| Ввод, фокус, клавиатуру или видимые состояния компонента | `npm run test:component`. Тесты работают в Chromium |
| Переход, загрузку страницы или сквозной сценарий | `npm run test:e2e`. Playwright поднимет сервер |
| Визуальные состояния общего компонента | `npm run storybook` и при необходимости `npm run build-storybook` |
| Валидацию и работу сгенерированного SDK | [Проверка API](../development/api-codegen.md) |
| Свойство для множества входных данных или устойчивость теста к изменениям | [fast-check](fast-check.md) и [Stryker](stryker.md) |

Для одного файла передайте его путь после `--`, например
`npm run test:unit -- tests/unit/src/mock-mode/runtime.unit.test.ts`.
Оба проекта Vitest запускает `npm run test`. Перед первым браузерным запуском
установите Chromium через `npx playwright install chromium`. На Linux при
необходимости используйте `npx playwright install --with-deps chromium`.

## Где разместить файлы

| Файл | Каталог |
| --- | --- |
| Unit-тест `*.test.ts(x)` | `tests/unit/` |
| Компонентный тест `*.test.ts(x)` | `tests/component/` |
| Story общего компонента | `stories/src/components/` |
| E2E, общая тестовая инфраструктура, фикстуры и моки | `src/tests/` |

В unit- и component-тестах повторяйте путь исходника, включая `app/` или `src/`.
Для story повторяйте путь исходника из `src/components/`. Для новых компонентов в
`src/components/` и `app/**/_components/` нужен тест с тем же базовым именем.
Stories обязательны для компонентов из `src/components/`.
`npm run check:structure` проверяет эти правила и размещение CSS Modules.
[Правила проекта](../../AGENTS.md).

## Production E2E

```bash
npm run build
PLAYWRIGHT_SERVER_MODE=standalone npm run test:e2e
```

Playwright запускает собственный сервер. Для него нужен свободный порт, который
можно выбрать через `FRONT_PORT`. При обычном локальном запуске используется
development server. Для сетевой предзагрузки выполните `npm run test:e2e:production`.
[Настройки Playwright](../../playwright.config.ts) · [Проверка ForesightLink](../ui/link-prefetching.md).

## Что выполнить перед завершением

1. При исправлении ошибки сначала подтвердите падение минимального регрессионного
   теста. После исправления запустите его снова.
2. Запустите узкие тесты и `npm run verify:fast`. Команда включает структуру, импорты,
   форматирование, lint и TypeScript. Её также запускает pre-commit.
3. Для полного локального прогона используйте `npm run verify`. Команда дополнительно
   запускает Knip, JSCPD, Vitest и Playwright. Для маршрутов, конфигурации, env и proxy
   проверьте также свежую production-сборку.

## Окружение и отчёты

Используйте существующие моки и фикстуры для изоляции сети. Настройки тестового
окружения описаны в [vitest.config.ts](../../vitest.config.ts) и
[playwright.config.ts](../../playwright.config.ts). Обычные отчёты сохраняются в
`test-results/` и `allure-results/`. Общие метки Allure задаёт
[тестовая инфраструктура](../../src/tests/allure-labels.ts). Если меняете отчётность,
проверьте сами артефакты после прогона.

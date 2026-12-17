---
type: workflow
title: Быстрый старт и навигация
description: Как запустить стартер и найти инструкцию для своей задачи.
tags: [nextjs, starter, workflow]
sources:
  - id: openwiki-source-7437def7410a3f1ed2549b16
    resource: repo://.node-version
  - id: openwiki-source-8037e2358a2c4f9b2c722a11
    resource: repo://AGENTS.md
  - id: openwiki-source-362e06c30ccfdafd87339cb0
    resource: repo://ARCHITECTURE.md
  - id: openwiki-source-8f2fa3c7cdb9e50628621d36
    resource: repo://COMPONENTS.md
  - id: openwiki-source-ca9eabc24825e6ff0edc2967
    resource: repo://DESIGN.md
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:15:44.362Z
---

# Быстрый старт и навигация

Если репозиторий уже склонирован, используйте Node.js из [.node-version](../.node-version)
и npm из диапазона, указанного в [package.json](../package.json). Чтобы создать
новый проект на основе шаблона, воспользуйтесь [инструкцией README](../README.md#быстрый-старт).

```bash
npm ci
test -e .env || cp .env.example .env
npx lefthook install
npm run dev
```

Откройте [localhost:3000](http://localhost:3000). Для работы без backend настройте
[моки](development/mock-mode.md).

## Что вы хотите сделать

| Задача | Инструкция |
| --- | --- |
| Определить, куда добавить код | [Архитектура](architecture/overview.md) · [Вертикальный срез](development/vertical-slice.md) · [Границы импортов](architecture/import-boundaries.md) |
| Изменить контракт или вызвать API | [Генерация SDK](development/api-codegen.md) · [Маршрут запроса](architecture/bff-proxy.md) |
| Собрать экран или форму | [Общие компоненты](ui/core.md) · [Формы](ui/forms.md) · [Внутренние ссылки](ui/link-prefetching.md) |
| Выбрать кеширование и предзагрузку | [Загрузка данных](architecture/cache-and-streaming.md) · [Cache Components](architecture/next-cache-components.md) · [Partial Prefetching](architecture/next-partial-prefetching.md) |
| Запустить проверки | [Тестирование](testing/testing.md) · [fast-check](testing/fast-check.md) · [Stryker](testing/stryker.md) |
| Подготовить продукт или обновить зависимости | [Адаптация стартера](development/adapting-starter.md) · [Taze](development/dependencies.md) |
| Настроить окружение и выпустить приложение | [Переменные](operations/environment.md) · [Развёртывание](operations/deployment.md) · [Наблюдаемость](operations/observability.md) |

## Источники правил

Перед архитектурными изменениями сверяйтесь с [ARCHITECTURE.md](../ARCHITECTURE.md).
Перед изменением UI прочитайте [COMPONENTS.md](../COMPONENTS.md) и [DESIGN.md](../DESIGN.md).
Общие правила работы с проектом собраны в [AGENTS.md](../AGENTS.md).
Актуальное поведение определяют код и конфигурация.

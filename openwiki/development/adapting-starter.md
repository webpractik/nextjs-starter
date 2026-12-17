---
type: workflow
title: Адаптация стартера под продукт
description: Подготовка интерфейса, API и окружения к первому релизу продукта.
tags: [starter, onboarding, design, metadata]
sources:
  - id: openwiki-source-8037e2358a2c4f9b2c722a11
    resource: repo://AGENTS.md
  - id: openwiki-source-850cd942fe1e04537aa0d1df
    resource: repo://app/layout.tsx
  - id: openwiki-source-8ca4b277204ba6faeb44050d
    resource: repo://app/manifest.ts
  - id: openwiki-source-4791b0fabfc1634fdd5db7ed
    resource: repo://app/robots.ts
  - id: openwiki-source-194b6fdfb0ae1c3f25c84f0d
    resource: repo://app/sitemap.ts
  - id: openwiki-source-362e06c30ccfdafd87339cb0
    resource: repo://ARCHITECTURE.md
  - id: openwiki-source-8f2fa3c7cdb9e50628621d36
    resource: repo://COMPONENTS.md
  - id: openwiki-source-ca9eabc24825e6ff0edc2967
    resource: repo://DESIGN.md
  - id: openwiki-source-af56594a1a698e5b1e7a2049
    resource: repo://tools/check-structure.mjs
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Адаптация стартера под продукт

## Подготовьте публичный интерфейс

1. Замените стартовые название, описание и иконки. Проверьте
   [layout](../../app/layout.tsx), [manifest](../../app/manifest.ts) и главную страницу.
2. Для публичного сайта откройте индексацию в [robots.ts](../../app/robots.ts) и
   оставьте в [sitemap.ts](../../app/sitemap.ts) только публичные адреса. Для закрытого
   стенда отдельно настройте доступ.
3. Перед изменением общего UI прочитайте [карту компонентов](../../COMPONENTS.md)
   и [правила оформления](../../DESIGN.md). Обновляйте карту при изменении состава
   общих компонентов, дизайн — при изменении общих стилей. Для общих компонентов
   используйте зеркальные пути stories и тестов. Их размещение проверяет
   `npm run check:structure`.

## Подключите продуктовый сценарий

1. Начните рядом с маршрутом. Вынесите общий модуль, когда возможность понадобится
   нескольким маршрутам. Выделяйте use case там, где появляется бизнес-правило.
   [Архитектурный контракт](../../ARCHITECTURE.md) · [Вертикальный срез](vertical-slice.md).
2. Замените пример Petstore контрактом продукта и [перегенерируйте SDK](api-codegen.md).
3. Задайте [публичные адреса и серверные переменные](../operations/environment.md).
   Для релиза выключите оба флага моков. Проверьте [CORS, CSP и cookies](../architecture/bff-proxy.md)
   для браузерных запросов и [доставку телеметрии](../operations/observability.md).

## Проверьте перед публикацией

Пройдите проверки для изменённых частей по [руководству по тестированию](../testing/testing.md)
и [инструкции по развёртыванию](../operations/deployment.md). На production-сборке
откройте страницу, `/robots.txt`, `/sitemap.xml` и `/manifest.webmanifest`. Проверьте
публичный адрес и доступность нужного сценария.

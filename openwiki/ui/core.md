---
type: guide
title: UI и типизированные формы
description: Как выбрать, использовать и проверить общие компоненты стартера.
tags: [nextjs, starter, guide]
sources:
  - id: openwiki-source-dc148dcfd63a2eebc35c0f06
    resource: repo://.storybook/preview.tsx
  - id: openwiki-source-8037e2358a2c4f9b2c722a11
    resource: repo://AGENTS.md
  - id: openwiki-source-850cd942fe1e04537aa0d1df
    resource: repo://app/layout.tsx
  - id: openwiki-source-8f2fa3c7cdb9e50628621d36
    resource: repo://COMPONENTS.md
  - id: openwiki-source-ca9eabc24825e6ff0edc2967
    resource: repo://DESIGN.md
  - id: openwiki-source-3d6d5d4c036e5f9639633a58
    resource: repo://src/components/ui/attachment/attachment.tsx
  - id: openwiki-source-82ba1b7f06b79d12e5fb0204
    resource: repo://src/components/ui/form/form.tsx
  - id: openwiki-source-b339303bda7d0dcc3966aa9b
    resource: repo://src/components/ui/form/index.ts
  - id: openwiki-source-5f2672458e0c4489200e59f8
    resource: repo://src/components/utilities/responsive.tsx
  - id: openwiki-source-7a6a4f0982c83e0b31c445fc
    resource: repo://src/hooks/use-responsive.ts
  - id: openwiki-source-af56594a1a698e5b1e7a2049
    resource: repo://tools/check-structure.mjs
  - id: openwiki-source-fbadcd8591b65031efaaedce
    resource: repo://vitest.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Общие компоненты и формы

Найдите готовый компонент в [COMPONENTS.md](../../COMPONENTS.md), оформление
сверьте с [DESIGN.md](../../DESIGN.md). Общий UI импортируйте через
`#/components/ui/<каталог>`. Доступные экспорты задаёт публичный индекс компонента.
UI для одного сценария размещайте [рядом с маршрутом](../architecture/overview.md#как-выбрать-место-для-кода).

## Добавление общего компонента

1. Найдите общий контракт и используйте существующие примитивы Base UI и токены.
2. Сохраните доступное имя, управление с клавиатуры, фокус и состояния ошибки.
3. Обновите карту компонентов, добавьте зеркальные story и тест. В истории
   подключите необходимые провайдеры и моки. Контекст корневого layout там отсутствует.
4. Проверьте файлы через `npm run check:structure`, визуальные состояния — через
   `npm run storybook`, взаимодействия — [компонентными тестами](../testing/testing.md).

## Сценарии

- **Форма.** Используйте `useAppForm`, готовые поля и `SubmitButton`.
  [Как собрать форму и обработать ошибки](forms.md).
- **HTML из API или CMS.** Передавайте его в `SanitizedHtml` и задавайте лимит
  размера на границе получения данных. [Публичный компонент](../../src/components/ui/sanitized-html/index.ts).
- **Адаптивность.** Обёртки по минимальной ширине могут отобразиться одновременно.
  Для переключения оформления используйте CSS. [Адаптивные обёртки](../../src/components/utilities/responsive.tsx).
- **Ошибка.** Для сбоя рендера клиентского поддерева используйте ErrorBoundary с
  безопасным сообщением. Для сбоя запроса покажите ошибку операции и предусмотрите
  повтор запроса по месту. [Компонент ErrorBoundary](../../src/components/utilities/error-boundary/).
- **Вложение.** Передавайте в Attachment состояние и прогресс. Выбор файла,
  ограничения, отправку и отмену организуйте в сценарии.
  [Истории Attachment](../../stories/src/components/ui/attachment/).

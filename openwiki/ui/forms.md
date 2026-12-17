---
type: "Справочник"
title: "Форма от ввода до ответа API"
description: Как собрать типизированную форму, обработать ответ API и проверить отправку.
tags: [forms, validation, api, testing]
openwiki_generated: true
sources:
  - id: openwiki-source-1f76089dfa89409f9655104e
    resource: repo://src/components/ui/form/fields/date-field/date-field.tsx
  - id: openwiki-source-74ae7b618f3930b4cf2ef266
    resource: repo://src/components/ui/form/fields/number-field/number-field.tsx
  - id: openwiki-source-78cb40229fe4e8f262ffdb2b
    resource: repo://src/components/ui/form/fields/phone-field/phone-field.tsx
  - id: openwiki-source-82ba1b7f06b79d12e5fb0204
    resource: repo://src/components/ui/form/form.tsx
  - id: openwiki-source-af01806e951845576366a18b
    resource: repo://src/components/ui/form/submit-button/submit-button.tsx
  - id: openwiki-source-0dd1141b15e6dd6453f96fa4
    resource: repo://stories/src/components/ui/form/form.stories.tsx
  - id: openwiki-source-3da932d18f0baefdb2aca57e
    resource: repo://tests/component/src/components/ui/form/form.component.test.tsx
  - id: openwiki-source-fbadcd8591b65031efaaedce
    resource: repo://vitest.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Форма от ввода до ответа API

## Соберите форму

1. Выберите поля в [карте компонентов](../../COMPONENTS.md). Создайте форму через
   `useAppForm` из `#/components/ui/form` и передайте схему Zod напрямую.
2. Используйте нативный `<form>`. В обработчике submit вызовите `preventDefault()`
   и `void form.handleSubmit()`. Поля подключайте через `form.AppField`, кнопку
   `SubmitButton` — внутри `form.AppForm`.
3. Согласуйте значения полей со схемой запроса. Дата и телефон остаются
   форматированными строками. Пустое числовое поле по умолчанию возвращает `undefined`.
   Если API ожидает другой формат, преобразуйте значение при отправке.

[Рабочие примеры в Storybook](../../stories/src/components/ui/form/form.stories.tsx).

## Обработайте результат

Повторите валидацию и проверку прав на сервере. Привязывайте ошибки backend к полям,
если контракт позволяет однозначно определить поле. Общую ошибку покажите рядом с
формой и сохраните ввод. После успеха обновите используемые кеши и сбросьте форму,
если сценарий это предусматривает.
[Контракт результата SDK](../development/api-codegen.md) · [Инвалидация](../architecture/cache-and-streaming.md).

## Проверьте поведение

В Chromium проверьте ввод с клавиатуры, сообщение об ошибке, состояние кнопки
во время отправки и результат после успеха. Кнопка по умолчанию учитывает готовность
формы к отправке. Добавьте проверку сохранения ввода при ошибке API.
Тесты формы размещайте в `tests/component/` с зеркальным путём. Для общих
форм добавляйте зеркальные истории в `stories/src/components/`.
[Как запускать компонентные тесты](../testing/testing.md).

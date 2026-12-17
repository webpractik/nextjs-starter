---
type: workflow
title: Обновление зависимостей через Taze
description: Как проверить и установить обновления npm-пакетов.
sources:
  - id: openwiki-source-466eb0d7a73ecb9fa3c99255
    resource: repo://.npmrc
  - id: openwiki-source-5093b074f16e0b77479219b2
    resource: repo://package-lock.json
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-f9d95234df0a5ae47634d8f5
    resource: repo://taze.config.ts
generated: { by: "codex", at: "2026-12-17T15:07:48.284Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-12-17T15:07:48.284Z
---

# Обновление зависимостей через Taze

1. Выполните `npm run deps:check`. Команда покажет patch- и minor-обновления,
   включая пакеты с точными версиями. Для мажорных версий добавьте `-- major`.
2. Выполните `npm run deps:update`, выберите пакеты и подтвердите запись в
   `package.json`. Taze запустит установку и обновит `package-lock.json`.
   Чтобы ограничить выбор, используйте `npm run deps:update -- --include react,react-dom`.
3. Проверьте изменения в обоих файлах и выполните `npm run verify:fast`.

[Taze config](../../taze.config.ts) задаёт период ожидания для свежих версий
и исключает Node.js, GitHub Actions и `overrides` из обновления. Прямые ссылки на архивы
и записи `overrides` изменяйте в `package.json`, затем выполните `npm install`.

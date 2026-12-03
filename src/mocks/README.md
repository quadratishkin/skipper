# Mocks

Единая точка включения моков — `USE_MOCKS` из `src/mocks/config.ts`.

- В production по умолчанию моки отключены: `.env.production` содержит `VITE_USE_MOCKS=false`, запросы идут в API. Для ручного включения моков поставить `true` и пересобрать проект.
- В development режим задаётся константой `USE_MOCKS_IN_DEV` в `src/mocks/config.ts`: `true` — моки, `false` — API.
- Роль mock-пользователя задаётся в `src/mocks/config.ts` или переменной окружения `VITE_MOCK_ROLE=mentee|mentor|admin`. По умолчанию — ментор.

## Как добавить новый мок

1. Положить мок-данные и функции для них в `src/mocks/`.
2. Добавить экспорт в `src/mocks/index.ts`.
3. В API-слое или feature-модуле проверить `USE_MOCKS` и вернуть мок вместо запроса.

Так все моки остаются управляемыми из одного места.

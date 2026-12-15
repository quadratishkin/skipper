# Skipper

Сервис поиска экспертов и заявок на консультацию: каталог экспертов, создание и ведение заявок, переписка, личный кабинет.

## Стек

- React 19 + TypeScript
- Vite
- React Router
- react-hook-form + zod — формы и валидация
- SCSS (БЭМ)

## Скрипты

- `npm run dev` — dev-сервер Vite
- `npm run build` — проверка типов (`tsc -b`) и прод-сборка в `dist/`
- `npm run preview` — локальный предпросмотр прод-сборки
- `npm run lint` — ESLint
- `npm run format` — форматирование Prettier
- `npm run format:check` — проверка форматирования

## API

- **local dev**: `API_URL = "/api"` — запросы проксируются на `https://dev.tskipper.ru` через `server.proxy` в `vite.config.ts`; прокси действует только на локальном dev-сервере.
- **dev/prod стенды**: `API_URL = "/api"` — один и тот же образ обращается к API на своём домене: `dev.tskipper.ru/api` и `tskipper.ru/api`. На сервере `/api` и `/api/ws` должны проксироваться на бэкенд.

## Моки

В development режим задаётся константой `USE_MOCKS_IN_DEV` в `src/mocks/config.ts`:

- `true` — все разделы, для которых есть моки, берут данные из `src/mocks`;
- `false` — запросы идут в API.

В production моки по умолчанию отключены: в `.env.production` стоит `VITE_USE_MOCKS=false`, поэтому идут запросы к API. При необходимости моки можно включить вручную, поставив `true` и пересобрав проект.

Новые моки добавляются в `src/mocks` и подключаются через `USE_MOCKS` из `src/mocks/config.ts`.

## Структура

- `src/api/` — запросы к API, работа с токеном, валидация ответов
- `src/components/` — переиспользуемые компоненты
- `src/pages/` — страницы
- `src/data/` — статические данные для страниц
- `src/mocks/` — мок-данные и переключатель `USE_MOCKS_IN_DEV` для development
- `src/global/` — глобальные стили, SCSS-переменные и миксины
- `src/images/` — статические ассеты

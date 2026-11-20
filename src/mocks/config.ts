/**
 * Переключатель моков.
 *
 * true — брать данные из src/mocks.
 * false — обращаться к API.
 *
 * В development используется USE_MOCKS_IN_DEV.
 * В production — VITE_USE_MOCKS из .env.production:
 * false по умолчанию, true включает моки вручную.
 */
const USE_MOCKS_IN_DEV = false;

export const USE_MOCKS = import.meta.env.DEV
  ? USE_MOCKS_IN_DEV
  : import.meta.env.VITE_USE_MOCKS === "true";

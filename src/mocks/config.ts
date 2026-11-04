/**
 * Переключатель моков для development.
 *
 * true — брать данные из src/mocks.
 * false — обращаться к API.
 *
 * В production используется VITE_USE_MOCKS из .env.production:
 * false — API, true — моки (меняется вручную).
 */
const USE_MOCKS_IN_DEV = true;

export const USE_MOCKS = import.meta.env.DEV
  ? USE_MOCKS_IN_DEV
  : import.meta.env.VITE_USE_MOCKS === "true";

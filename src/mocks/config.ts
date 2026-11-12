/**
 * Переключатель моков.
 *
 * true — в development брать данные из src/mocks.
 * false — обращаться к API.
 *
 * В production моки не используются.
 */
const USE_MOCKS_IN_DEV = true;

export const USE_MOCKS = import.meta.env.DEV && USE_MOCKS_IN_DEV;

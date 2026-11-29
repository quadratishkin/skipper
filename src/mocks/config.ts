import { UserRole } from "../types/user";

/**
 * Все переключатели моков собраны здесь.
 *
 * USE_MOCKS_IN_DEV:
 * true — брать данные из src/mocks.
 * false — обращаться к API.
 *
 * В production используется VITE_USE_MOCKS из .env.production:
 * false по умолчанию, true включает моки вручную.
 */
const USE_MOCKS_IN_DEV = true;

export const USE_MOCKS = import.meta.env.DEV
  ? USE_MOCKS_IN_DEV
  : import.meta.env.VITE_USE_MOCKS === "true";

/**
 * Роль mock-пользователя для проверки интерфейса.
 *
 * Допустимые значения:
 * - UserRole.MENTEE  ("mentee")
 * - UserRole.MENTOR  ("mentor")
 * - UserRole.ADMIN   ("admin")
 *
 * После изменения значения перезагрузите страницу.
 */
export const role: UserRole = UserRole.MENTOR;

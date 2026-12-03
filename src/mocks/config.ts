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

/** ID пользователя, от имени которого работают все моки. */
export const MOCK_CURRENT_USER_ID = 42;

export const USE_MOCKS = import.meta.env.DEV
  ? USE_MOCKS_IN_DEV
  : import.meta.env.VITE_USE_MOCKS === "true";

/**
 * Роль mock-пользователя для проверки интерфейса.
 *
 * По умолчанию — ментор. Можно переопределить без правки кода:
 * VITE_MOCK_ROLE=mentee|mentor|admin.
 *
 * Допустимые значения:
 * - UserRole.MENTEE  ("mentee")
 * - UserRole.MENTOR  ("mentor")
 * - UserRole.ADMIN   ("admin")
 *
 * После изменения значения перезагрузите страницу.
 */
const isUserRole = (value: unknown): value is UserRole =>
  Object.values(UserRole).includes(value as UserRole);

export const role: UserRole = isUserRole(import.meta.env.VITE_MOCK_ROLE)
  ? import.meta.env.VITE_MOCK_ROLE
  : UserRole.MENTOR;

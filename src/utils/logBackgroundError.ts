/**
 * Логирует фоновые ошибки только в development.
 * Пользователю такие сбои не показываем и production-консоль не засоряем.
 */
export const logBackgroundError = (message: string, error: unknown) => {
  if (!import.meta.env.DEV) return;

  console.warn(message, error);
};

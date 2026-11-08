import { INVALID_RESPONSE_MESSAGE } from "../api/consts";

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Неверный email или пароль",
  invalid_refresh_token: "Сессия истекла. Войдите снова",
  account_already_exists:
    "Пользователь с таким email или телефоном уже зарегистрирован",
  validation_error: "Проверьте правильность заполнения полей",
  unauthorized: "Нужно войти в систему",
  user_not_found: "Пользователь не найден",
  too_many_requests: "Слишком много попыток. Попробуйте позже",
  internal_error: "Сервер не отвечает. Попробуйте позже",
  internal_server_error: "Сервер не отвечает. Попробуйте позже",
  service_unavailable: "Сервис временно недоступен. Попробуйте позже",
  invalid_response: INVALID_RESPONSE_MESSAGE,
};

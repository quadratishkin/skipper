import { USE_MOCKS } from "../../mocks/config";
import { getMappedErrorMessage } from "../createErrorMessageGetter";
import { parseJsonResponse } from "../parseJsonResponse";
import { validateResponse } from "../validateResponse";
import { authFetch } from "./session";

export type AvatarResponse = {
  avatar_url: string;
};

const isAvatarResponse = (value: unknown): value is AvatarResponse => {
  if (typeof value !== "object" || value === null) return false;

  return typeof (value as Partial<AvatarResponse>).avatar_url === "string";
};

const AVATAR_ERROR_MESSAGES: Record<string, string> = {
  validation_error: "Некорректное изображение. Выберите JPEG или PNG.",
  unauthorized: "Требуется авторизация. Войдите в аккаунт.",
  invalid_refresh_token: "Требуется авторизация. Войдите в аккаунт.",
  user_not_found: "Пользователь не найден. Попробуйте войти заново.",
  payload_too_large: "Файл больше 5 МБ. Выберите изображение меньше.",
  image_is_too_big: "Файл больше 5 МБ. Выберите изображение меньше.",
  unsupported_media_type: "Неподдерживаемый формат. Выберите JPEG или PNG.",
  unsupported_image_format: "Неподдерживаемый формат. Выберите JPEG или PNG.",
  upload_expired: "Время загрузки истекло. Попробуйте ещё раз.",
  invalid_request: "Неподдерживаемый формат. Выберите JPEG или PNG.",
};

export const getAvatarErrorMessage = (error: unknown): string =>
  getMappedErrorMessage(
    error,
    AVATAR_ERROR_MESSAGES,
    "Не удалось загрузить фото",
  );

export const uploadAvatar = async (file: File): Promise<string> => {
  if (USE_MOCKS) return URL.createObjectURL(file);

  const formData = new FormData();
  formData.append("file", file);

  const response = await authFetch("/user/avatar", {
    method: "POST",
    body: formData,
  });
  const data = await parseJsonResponse(response, isAvatarResponse);

  return data.avatar_url;
};

export const deleteAvatar = async (): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await authFetch("/user/avatar", {
    method: "DELETE",
  });

  await validateResponse(response);
};

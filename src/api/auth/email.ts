import { MIN_PASSWORD_LENGTH } from "../../constants/values";
import { USE_MOCKS } from "../../mocks/config";
import { ApiError } from "../ApiError";
import { API_URL } from "../consts";
import { getMappedErrorMessage } from "../createErrorMessageGetter";
import { validateResponse } from "../validateResponse";

export type EmailRequest = {
  email: string;
};

export type VerifyEmailRequest = {
  token: string;
};

export type ResetPasswordRequest = {
  token: string;
  new_password: string;
};

export const requestPasswordReset = async (email: string): Promise<void> => {
  const normalizedEmail = email.trim();

  if (!normalizedEmail) {
    throw new ApiError("validation_error", "Введите email.");
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: normalizedEmail } satisfies EmailRequest),
  });

  await validateResponse(response);
};

export const resetPassword = async (
  token: string,
  newPassword: string,
): Promise<void> => {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    throw new ApiError("validation_error", "Ссылка недействительна.");
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Минимум ${MIN_PASSWORD_LENGTH} символов.`,
    );
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      token: normalizedToken,
      new_password: newPassword,
    } satisfies ResetPasswordRequest),
  });

  await validateResponse(response);
};

export const verifyEmail = async (token: string): Promise<void> => {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    throw new ApiError("validation_error", "Ссылка недействительна.");
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/verify-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      token: normalizedToken,
    } satisfies VerifyEmailRequest),
  });

  await validateResponse(response);
};

export const resendEmailVerification = async (email: string): Promise<void> => {
  const normalizedEmail = email.trim();

  if (!normalizedEmail) {
    throw new ApiError("validation_error", "Введите email.");
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/resend-verification`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: normalizedEmail } satisfies EmailRequest),
  });

  await validateResponse(response);
};

const AUTH_FLOW_ERROR_MESSAGES: Record<string, string> = {
  email_already_verified: "Email уже подтверждён.",
  invalid_email_verification_token: "Ссылка недействительна или устарела.",
  invalid_reset_token: "Ссылка недействительна или устарела.",
  invalid_token: "Ссылка недействительна или устарела.",
  too_many_requests: "Слишком много запросов. Попробуйте позже.",
  validation_error: "Проверьте правильность заполнения.",
};

export const getAuthFlowErrorMessage = (
  error: unknown,
  fallback: string,
): string => getMappedErrorMessage(error, AUTH_FLOW_ERROR_MESSAGES, fallback);

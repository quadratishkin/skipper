import { USE_MOCKS } from "../../mocks/config";
import { requestJson, requestVoid } from "../client";
import type { LoginForm, RegisterForm } from "./authSchema";
import { isTokenResponse } from "./refresh";
import { setAccessToken } from "./token";

export const login = async ({ email, password }: LoginForm): Promise<void> => {
  if (USE_MOCKS) return;

  const data = await requestJson("/auth/login", isTokenResponse, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
    auth: false,
  });

  setAccessToken(data.access_token);
};

export const register = async ({
  email,
  password,
  name,
  last_name,
}: Omit<
  RegisterForm,
  "passwordRepeat" | "agreement" | "distributionAgreement"
>): Promise<void> => {
  if (USE_MOCKS) return;

  await requestVoid("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      email,
      name,
      last_name,
      password,
    }),
    auth: false,
  });
};

export const logout = async (): Promise<void> => {
  if (USE_MOCKS) {
    setAccessToken(null);
    return;
  }

  try {
    await requestVoid("/auth/logout", {
      method: "POST",
      credentials: "include",
      auth: false,
    });
  } finally {
    setAccessToken(null);
  }
};

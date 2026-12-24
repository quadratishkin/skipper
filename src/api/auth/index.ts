export { login, logout, register } from "./session";
export { authFetch } from "./authFetch";
export { refresh } from "./refresh";

export {
  deleteAccount,
  getDeleteAccountErrorMessage,
  getMe,
  updateMe,
} from "./user";

export type { UpdateUserPayload, User } from "./user";

export { deleteAvatar, getAvatarErrorMessage, uploadAvatar } from "./avatar";

export type { AvatarResponse } from "./avatar";

export { loginSchema, registerSchema } from "./authSchema";

export type { AuthFormData, LoginForm, RegisterForm } from "./authSchema";

export { getAccessToken, setAccessToken } from "./token";

export {
  deleteAuthSession,
  getAuthSessions,
  getLogoutAllErrorMessage,
  getSessionDeleteErrorMessage,
  getSessionsErrorMessage,
  logoutAllSessions,
} from "./sessions";

export type { AuthSession } from "./sessions";

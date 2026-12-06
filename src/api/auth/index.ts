export { authFetch, login, logout, refresh, register } from "./session";

export {
  getAuthFlowErrorMessage,
  requestPasswordReset,
  resetPassword,
} from "./email";

export type { EmailRequest, ResetPasswordRequest } from "./email";

export {
  deleteAccount,
  getDeleteAccountErrorMessage,
  getMe,
  updateMe,
} from "./user";

export type { UpdateUserPayload, User } from "./user";

export { deleteAvatar, getAvatarErrorMessage, uploadAvatar } from "./avatar";

export type { AvatarResponse } from "./avatar";

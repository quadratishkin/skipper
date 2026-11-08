import type { IconType } from "react-icons";

import type { RegisterForm } from "../../api/authSchema";

export type AuthMode = "login" | "register";

export type AuthFieldName = keyof RegisterForm;

export type AuthField = {
  name: AuthFieldName;
  label: string;
  type: "text" | "email" | "password";
  placeholder: string;
  icon: IconType;
  autoComplete?: string;
  registerOnly?: boolean;
};

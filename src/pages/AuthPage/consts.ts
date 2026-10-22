import { RiLockLine, RiMailLine, RiUser3Line } from "react-icons/ri";

import type { AuthMode } from "./types";
import type { RegisterForm } from "../../api/authSchema";

export const DEFAULT_MODE: AuthMode = "login";

export const AUTH_TOGGLE_ITEMS: { mode: AuthMode; label: string }[] = [
  { mode: "login", label: "Войти" },
  { mode: "register", label: "Регистрация" },
];

export const EMPTY_FORM = {
  email: "",
  name: "",
  last_name: "",
  password: "",
  passwordRepeat: "",
};

export type AuthFieldName = keyof RegisterForm;

interface AuthField {
  name: AuthFieldName;
  label: string;
  type: "text" | "email" | "password";
  placeholder: string;
  icon: typeof RiMailLine;
  autoComplete?: string;
  registerOnly?: boolean;
}

export const AUTH_FIELDS: AuthField[] = [
  {
    name: "email",
    label: "Телефон или адрес почты",
    type: "text",
    placeholder: "name@example.ru",
    icon: RiMailLine,
    autoComplete: "username",
  },
  {
    name: "name",
    label: "Имя",
    type: "text",
    placeholder: "Иван",
    icon: RiUser3Line,
    autoComplete: "given-name",
    registerOnly: true,
  },
  {
    name: "last_name",
    label: "Фамилия",
    type: "text",
    placeholder: "Иванов",
    icon: RiUser3Line,
    autoComplete: "family-name",
    registerOnly: true,
  },
  {
    name: "password",
    label: "Пароль",
    type: "password",
    placeholder: "••••••••",
    icon: RiLockLine,
    autoComplete: "current-password",
  },
  {
    name: "passwordRepeat",
    label: "Повторите пароль",
    type: "password",
    placeholder: "••••••••",
    icon: RiLockLine,
    autoComplete: "new-password",
    registerOnly: true,
  },
];

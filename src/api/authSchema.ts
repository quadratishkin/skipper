import { z } from "zod";

import { MIN_PASSWORD_LENGTH } from "../constants/values";

/* ============================================================
   ПРОВЕРКИ
   ============================================================ */

const isEmail = (value: string) =>
  /^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/i.test(value);

const emailSchema = z
  .string()
  .trim()
  .min(1, "Введите email")
  .refine(isEmail, "Некорректный email");

/* ============================================================
   ВХОД
   ============================================================ */

export const loginSchema = z.object({
  email: emailSchema,

  password: z
    .string()
    .min(1, "Введите пароль")
    .min(MIN_PASSWORD_LENGTH, `Минимум ${MIN_PASSWORD_LENGTH} символов`),
});

export type LoginForm = z.infer<typeof loginSchema>;

/* ============================================================
   РЕГИСТРАЦИЯ
   ============================================================ */

export const registerSchema = z
  .object({
    email: emailSchema,

    name: z.string().trim().min(1, "Введите имя"),

    last_name: z.string().trim().min(1, "Введите фамилию"),

    password: z
      .string()
      .min(1, "Введите пароль")
      .min(MIN_PASSWORD_LENGTH, `Минимум ${MIN_PASSWORD_LENGTH} символов`),

    passwordRepeat: z.string().min(1, "Повторите пароль"),

    agreement: z
      .boolean()
      .refine((value) => value, "Необходимо согласиться с документами"),

    distributionAgreement: z
      .boolean()
      .refine(
        (value) => value,
        "Необходимо согласие на распространение данных",
      ),
  })
  .refine((data) => data.password === data.passwordRepeat, {
    message: "Пароли не совпадают",
    path: ["passwordRepeat"],
  });

export type RegisterForm = z.infer<typeof registerSchema>;

/* ============================================================
   ВОССТАНОВЛЕНИЕ ПАРОЛЯ И ПОДТВЕРЖДЕНИЕ EMAIL
   ============================================================ */

export const emailRequestSchema = z.object({
  email: emailSchema,
});

export type EmailRequestForm = z.infer<typeof emailRequestSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, "Введите новый пароль")
      .min(MIN_PASSWORD_LENGTH, `Минимум ${MIN_PASSWORD_LENGTH} символов`),

    passwordRepeat: z.string().min(1, "Повторите пароль"),
  })
  .refine((data) => data.newPassword === data.passwordRepeat, {
    message: "Пароли не совпадают",
    path: ["passwordRepeat"],
  });

export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

/* ============================================================
   ОБЩИЙ ТИП
   ============================================================ */

export type AuthFormData = LoginForm | RegisterForm;

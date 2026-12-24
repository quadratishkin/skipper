import { z } from "zod";

import { MIN_PASSWORD_LENGTH } from "../../constants/values";

/* ============================================================
   ПРОВЕРКИ
   ============================================================ */

const isEmail = (value: string) =>
  /^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/i.test(value);

const emailSchema = z
  .string()
  .trim()
  .min(1, "Введите email")
  .max(255, "Не более 255 символов")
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

    name: z
      .string()
      .trim()
      .min(1, "Введите имя")
      .max(50, "Не более 50 символов"),

    last_name: z
      .string()
      .trim()
      .min(1, "Введите фамилию")
      .max(50, "Не более 50 символов"),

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
   ОБЩИЙ ТИП
   ============================================================ */

export type AuthFormData = LoginForm | RegisterForm;

import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Введите имя").max(50, "Не более 50 символов"),

  surname: z
    .string()
    .trim()
    .min(1, "Введите фамилию")
    .max(50, "Не более 50 символов"),

  date: z.string(),

  email: z.string(),

  // Телефон временно скрыт в форме профиля. Вернём валидацию вместе с полем.
  // phone: z
  //   .string()
  //   .trim()
  //   .refine(
  //     (value) => value === "" || /^(\+7|8)\d{10}$/.test(value),
  //     "Формат: +7XXXXXXXXXX или 8XXXXXXXXXX",
  //   ),
  phone: z.string(),
});

export type ProfileForm = z.infer<typeof profileSchema>;

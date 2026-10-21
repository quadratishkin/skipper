import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Минимум 2 символа"),

  surname: z.string().trim().min(2, "Минимум 2 символа"),

  date: z
    .string()
    .min(1, "Укажите дату рождения")
    .refine((value) => {
      const birth = new Date(value);
      const today = new Date();
      const age =
        today.getFullYear() -
        birth.getFullYear() -
        (today <
        new Date(today.getFullYear(), birth.getMonth(), birth.getDate())
          ? 1
          : 0);
      return age >= 14;
    }, "Возраст должен быть не меньше 14 лет"),

  email: z.string().trim().min(1, "Введите email").email("Некорректный email"),

  phone: z
    .string()
    .trim()
    .min(1, "Введите телефон")
    .regex(/^(\+7|8)\d{10}$/, "Формат: +7XXXXXXXXXX или 8XXXXXXXXXX"),

  acceptingNewClients: z.boolean(),
});

export type ProfileForm = z.infer<typeof profileSchema>;

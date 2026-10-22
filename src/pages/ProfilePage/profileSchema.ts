import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Минимум 2 символа"),

  surname: z.string().trim().min(2, "Минимум 2 символа"),

  date: z.string(),

  email: z.string(),

  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^(\+7|8)\d{10}$/.test(value),
      "Формат: +7XXXXXXXXXX или 8XXXXXXXXXX",
    ),

  acceptingNewClients: z.boolean(),
});

export type ProfileForm = z.infer<typeof profileSchema>;

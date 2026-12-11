import { z } from "zod";

export const createRequestSchema = z
  .object({
    title: z.string().trim().min(3, "Укажите название заявки"),
    industry: z.string().trim().min(2, "Укажите отрасль или направление"),
    description: z
      .string()
      .trim()
      .min(10, "Опишите задачу подробнее — минимум 10 символов"),
    deadline: z.string().optional(),
    budget: z.string().optional(),
    budgetUnknown: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.budgetUnknown) return;

    const budget = data.budget?.trim() ? Number(data.budget) : null;

    if (budget !== null && (!Number.isInteger(budget) || budget < 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["budget"],
        message: "Укажите корректную стоимость в рублях",
      });
    }
  });

export type CreateRequestForm = z.infer<typeof createRequestSchema>;

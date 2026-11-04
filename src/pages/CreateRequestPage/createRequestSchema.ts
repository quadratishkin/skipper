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
    budgetFrom: z.string().optional(),
    budgetTo: z.string().optional(),
    budgetUnknown: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.budgetUnknown) return;

    const from = data.budgetFrom?.trim() ? Number(data.budgetFrom) : undefined;
    const to = data.budgetTo?.trim() ? Number(data.budgetTo) : undefined;

    if (from !== undefined && (!Number.isFinite(from) || from < 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["budgetFrom"],
        message: "Укажите корректную стоимость",
      });
    }

    if (to !== undefined && (!Number.isFinite(to) || to < 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["budgetTo"],
        message: "Укажите корректную стоимость",
      });
    }

    if (from !== undefined && to !== undefined && from > to) {
      ctx.addIssue({
        code: "custom",
        path: ["budgetTo"],
        message: "Стоимость «до» не может быть меньше стоимости «от»",
      });
    }
  });

export type CreateRequestForm = z.infer<typeof createRequestSchema>;

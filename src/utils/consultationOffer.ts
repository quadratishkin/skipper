import { formatCurrency, pluralizeRu } from "./formatters";
import type { ConsultationType } from "../api/consultationOffers";

export const CONSULTATION_TYPE_LABELS: Record<ConsultationType, string> = {
  single: "Разовая",
  series: "Серия",
  goal: "До достижения цели",
};

export const getConsultationTypeLabel = (
  type: ConsultationType,
  sessionsCount?: number,
): string => {
  if (type === "series") {
    const count = Math.max(1, sessionsCount ?? 1);

    return `Серия из ${count} ${pluralizeRu(count, [
      "встречи",
      "встреч",
      "встреч",
    ])}`;
  }

  return CONSULTATION_TYPE_LABELS[type];
};

/** Принимает стоимость в копейках, как её отдаёт API. */
export const formatOfferPrice = (
  price: number | null | undefined,
): string | null => {
  if (price === null || price === undefined) return null;

  return formatCurrency(price / 100);
};

import type { ConsultationOfferStatus } from "../../api/consultationOffers";
import type { ConsultationStatus } from "../../api/consultations";

export const OFFER_STATUS_LABELS: Record<ConsultationOfferStatus, string> = {
  pending: "Ожидает ответа",
  accepted: "Принято",
  rejected: "Отклонено",
};

export const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, string> = {
  active: "Активна",
  completed: "Выполнена",
  cancelled: "Отменена",
  rejected: "Отклонена",
};

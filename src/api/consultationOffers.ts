import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import {
  OFFER_DURATION_MAX_MINUTES,
  SESSIONS_MAX_COUNT,
} from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import {
  acceptMockConsultationOffer,
  createMockConsultationOffer,
  getMockConsultationOffers,
  rejectMockConsultationOffer,
} from "../mocks/consultationOffers";

export type ConsultationOfferStatus = "pending" | "accepted" | "rejected";

/**
 * single — разовая консультация;
 * series — серия из нескольких встреч;
 * goal — работа до достижения цели, длительность не фиксируется.
 */
export type ConsultationType = "single" | "series" | "goal";

export type ConsultationOffer = {
  id: number;
  chat_id: number;
  title: string;
  description: string;
  starts_at: string | null;
  duration_minutes: number | null;
  mentor_id: number;
  mentee_id: number;
  status: ConsultationOfferStatus;
  created_at: string;
  decided_at: string | null;
  /**
   * Стоимость в копейках. null — стоимость не зафиксирована.
   * Для series это общая цена всех встреч серии.
   */
  price: number | null;
  consultation_type: ConsultationType;
  sessions_count: number;
};

type ConsultationOfferApi = Omit<
  ConsultationOffer,
  "duration_minutes" | "price" | "consultation_type" | "sessions_count"
> & {
  duration_minutes?: number | null;
  price?: number | null;
  consultation_type?: ConsultationType;
  sessions_count?: number;
};

type ConsultationOffersResponse = {
  items: ConsultationOfferApi[];
};

export type CreateConsultationOfferRequest = {
  chat_id: number;
  title: string;
  description: string;
  /** Необязательная дата и время начала. Если указана, должна быть в будущем. */
  starts_at?: string;
  /** Необязательная длительность в минутах. */
  duration_minutes?: number;
  /** Стоимость в копейках. Для series — общая цена всех встреч. */
  price?: number;
  consultation_type?: ConsultationType;
  /** Обязательно только для series; для single и goal не передаётся. */
  sessions_count?: number;
};

const isConsultationOfferStatus = (
  value: unknown,
): value is ConsultationOfferStatus =>
  value === "pending" || value === "accepted" || value === "rejected";

const isConsultationType = (value: unknown): value is ConsultationType =>
  value === "single" || value === "series" || value === "goal";

export const isConsultationOffer = (
  value: unknown,
): value is ConsultationOfferApi => {
  if (typeof value !== "object" || value === null) return false;

  const offer = value as Partial<ConsultationOfferApi>;
  const consultationType = offer.consultation_type ?? "single";

  return (
    typeof offer.id === "number" &&
    typeof offer.chat_id === "number" &&
    typeof offer.title === "string" &&
    typeof offer.description === "string" &&
    (offer.starts_at === null ||
      offer.starts_at === undefined ||
      (typeof offer.starts_at === "string" &&
        !Number.isNaN(Date.parse(offer.starts_at)))) &&
    (offer.duration_minutes === undefined ||
      offer.duration_minutes === null ||
      (Number.isInteger(offer.duration_minutes) &&
        offer.duration_minutes > 0 &&
        offer.duration_minutes <= OFFER_DURATION_MAX_MINUTES)) &&
    typeof offer.mentor_id === "number" &&
    typeof offer.mentee_id === "number" &&
    isConsultationOfferStatus(offer.status) &&
    typeof offer.created_at === "string" &&
    (offer.decided_at === null ||
      offer.decided_at === undefined ||
      typeof offer.decided_at === "string") &&
    (offer.price === undefined ||
      offer.price === null ||
      (Number.isInteger(offer.price) && offer.price >= 0)) &&
    isConsultationType(consultationType) &&
    (consultationType === "series"
      ? typeof offer.sessions_count === "number" &&
        Number.isInteger(offer.sessions_count) &&
        offer.sessions_count >= 2 &&
        offer.sessions_count <= SESSIONS_MAX_COUNT
      : offer.sessions_count === undefined ||
        (Number.isInteger(offer.sessions_count) &&
          offer.sessions_count >= 1 &&
          offer.sessions_count <= SESSIONS_MAX_COUNT))
  );
};

const toConsultationOffer = (
  offer: ConsultationOfferApi,
): ConsultationOffer => ({
  ...offer,
  starts_at: offer.starts_at ?? null,
  decided_at: offer.decided_at ?? null,
  duration_minutes: offer.duration_minutes ?? null,
  price: offer.price ?? null,
  consultation_type: offer.consultation_type ?? "single",
  sessions_count: offer.sessions_count ?? 1,
});

export const normalizeConsultationOffer = (
  value: unknown,
): ConsultationOffer | null =>
  isConsultationOffer(value) ? toConsultationOffer(value) : null;

const isConsultationOffersResponse = (
  value: unknown,
): value is ConsultationOffersResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ConsultationOffersResponse>;

  return Array.isArray(data.items) && data.items.every(isConsultationOffer);
};

export const getConsultationOffers = async (): Promise<ConsultationOffer[]> => {
  if (USE_MOCKS) return getMockConsultationOffers();

  const response = await authFetch("/consultation-offers", { method: "GET" });

  const data = await parseJsonResponse(response, isConsultationOffersResponse);

  return data.items.map(toConsultationOffer);
};

export const createConsultationOffer = async (
  payload: CreateConsultationOfferRequest,
): Promise<ConsultationOffer> => {
  if (USE_MOCKS) return createMockConsultationOffer(payload);

  const response = await authFetch("/consultation-offers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse(response, isConsultationOffer).then(
    toConsultationOffer,
  );
};

const postConsultationOfferAction = async (
  id: number,
  action: "accept" | "reject",
): Promise<ConsultationOffer> => {
  const response = await authFetch(`/consultation-offers/${id}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  return parseJsonResponse(response, isConsultationOffer).then(
    toConsultationOffer,
  );
};

export const acceptConsultationOffer = async (
  id: number,
): Promise<ConsultationOffer> => {
  if (USE_MOCKS) {
    const offer = acceptMockConsultationOffer(id);

    if (!offer) {
      throw new ApiError("invalid_state", "Предложение недоступно.");
    }

    return offer;
  }

  return postConsultationOfferAction(id, "accept");
};

export const rejectConsultationOffer = async (
  id: number,
): Promise<ConsultationOffer> => {
  if (USE_MOCKS) {
    const offer = rejectMockConsultationOffer(id);

    if (!offer) {
      throw new ApiError("invalid_state", "Предложение недоступно.");
    }

    return offer;
  }

  return postConsultationOfferAction(id, "reject");
};

const getConsultationOfferErrorCodeMessage = (
  error: unknown,
  action: "create" | "accept" | "reject",
): string | null => {
  if (!(error instanceof ApiError)) return null;

  if (error.code === "conflict" && action === "create") {
    return "В чате уже есть ожидающее предложение.";
  }

  if (error.code === "active_consultation_exists") {
    return "В чате уже есть активная консультация.";
  }

  if (error.code === "offer_unavailable") {
    return "Ментор сейчас недоступен для принятия предложения.";
  }

  if (error.code === "chat_not_found" || error.code === "not_found") {
    return "Чат или предложение не найдены.";
  }

  if (error.code === "forbidden") {
    return "Недостаточно прав для этого действия.";
  }

  return null;
};

export const getCreateConsultationOfferErrorMessage = (
  error: unknown,
): string => {
  return (
    getConsultationOfferErrorCodeMessage(error, "create") ??
    getApiErrorMessage(error, "Не удалось отправить предложение консультации.")
  );
};

export const getConsultationOfferActionErrorMessage = (
  error: unknown,
): string => {
  if (error instanceof ApiError && error.message.trim()) {
    return (
      getConsultationOfferErrorCodeMessage(error, "accept") ?? error.message
    );
  }

  return getApiErrorMessage(error, "Не удалось изменить статус предложения.");
};

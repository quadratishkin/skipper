import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import { USE_MOCKS } from "../mocks/config";
import {
  acceptMockConsultationOffer,
  createMockConsultationOffer,
  getMockConsultationOffers,
  rejectMockConsultationOffer,
} from "../mocks/consultationOffers";

export type ConsultationOfferStatus = "pending" | "accepted" | "rejected";

export type ConsultationOffer = {
  id: number;
  chat_id: number;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
  mentor_id: number;
  mentee_id: number;
  status: ConsultationOfferStatus;
  created_at: string;
  decided_at: string | null;
};

type ConsultationOffersResponse = {
  items: ConsultationOffer[];
};

export type CreateConsultationOfferRequest = {
  chat_id: number;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
};

const isConsultationOfferStatus = (
  value: unknown,
): value is ConsultationOfferStatus =>
  value === "pending" || value === "accepted" || value === "rejected";

export const isConsultationOffer = (
  value: unknown,
): value is ConsultationOffer => {
  if (typeof value !== "object" || value === null) return false;

  const offer = value as Partial<ConsultationOffer>;

  return (
    typeof offer.id === "number" &&
    typeof offer.chat_id === "number" &&
    typeof offer.title === "string" &&
    typeof offer.description === "string" &&
    typeof offer.starts_at === "string" &&
    typeof offer.duration_minutes === "number" &&
    typeof offer.mentor_id === "number" &&
    typeof offer.mentee_id === "number" &&
    isConsultationOfferStatus(offer.status) &&
    typeof offer.created_at === "string" &&
    (offer.decided_at === null || typeof offer.decided_at === "string")
  );
};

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

  return data.items;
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

  return parseJsonResponse(response, isConsultationOffer);
};

const postConsultationOfferAction = async (
  id: number,
  action: "accept" | "reject",
): Promise<ConsultationOffer> => {
  const response = await authFetch(`/consultation-offers/${id}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  return parseJsonResponse(response, isConsultationOffer);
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

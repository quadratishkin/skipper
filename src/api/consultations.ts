import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { INVALID_RESPONSE_MESSAGE } from "./consts";
import {
  normalizeConsultationOffer,
  type ConsultationOffer,
} from "./consultationOffers";
import { getMappedErrorMessage } from "./createErrorMessageGetter";
import type { DisputeState } from "./disputes";
import { parseJsonResponse } from "./parseJsonResponse";
import {
  CONSULTATION_REASON_MAX_LENGTH,
  SESSIONS_MAX_COUNT,
} from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import {
  cancelMockConsultation,
  changeMockConsultationProgress,
  conductMockConsultation,
  confirmMockConsultation,
  disputeMockConsultation,
  getMockConsultations,
} from "../mocks/consultations";

export type ConsultationStatus =
  "active" | "disputed" | "completed" | "cancelled";

type ConsultationApiStatus =
  | "scheduled"
  | "awaiting_confirmation"
  | "disputed"
  | "completed"
  | "cancelled";

export type Consultation = {
  id: number;
  offer: ConsultationOffer;
  status: ConsultationStatus;
  isAwaitingConfirmation: boolean;
  sessions_count: number;
  completed_sessions_count: number;
  created_at: string;
  awaiting_since: string | null;
  completed_at: string | null;
  cancellation_reason: string | null;
  dispute?: DisputeState | null;
  dispute_reason: string | null;
};

type ConsultationResponse = Omit<
  Consultation,
  | "status"
  | "isAwaitingConfirmation"
  | "sessions_count"
  | "completed_sessions_count"
  | "dispute_reason"
> & {
  status: ConsultationApiStatus;
  sessions_count?: number;
  completed_sessions_count?: number;
  dispute?: DisputeState | null;
  dispute_reason?: string | null;
};

type ConsultationsResponse = {
  items: ConsultationResponse[];
};

const isConsultationApiStatus = (
  value: unknown,
): value is ConsultationApiStatus =>
  value === "scheduled" ||
  value === "awaiting_confirmation" ||
  value === "disputed" ||
  value === "completed" ||
  value === "cancelled";

const toConsultationStatus = (
  status: ConsultationApiStatus,
): ConsultationStatus => {
  if (status === "scheduled" || status === "awaiting_confirmation") {
    return "active";
  }

  return status;
};

const toConsultation = (consultation: ConsultationResponse): Consultation => {
  const offer = normalizeConsultationOffer(consultation.offer);

  if (!offer) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  const isSeries = offer.consultation_type === "series";
  const sessionsCount = isSeries
    ? Math.max(2, consultation.sessions_count ?? offer.sessions_count)
    : 1;
  const completedSessions = isSeries
    ? Math.min(
        sessionsCount,
        Math.max(
          0,
          consultation.completed_sessions_count ??
            (consultation.status === "completed" ? sessionsCount : 0),
        ),
      )
    : consultation.status === "completed"
      ? 1
      : 0;

  return {
    ...consultation,
    offer,
    status: toConsultationStatus(consultation.status),
    isAwaitingConfirmation: consultation.status === "awaiting_confirmation",
    sessions_count: sessionsCount,
    completed_sessions_count: completedSessions,
    dispute: consultation.dispute ?? null,
    dispute_reason: consultation.dispute_reason ?? null,
  };
};

const isConsultation = (value: unknown): value is ConsultationResponse => {
  if (typeof value !== "object" || value === null) return false;

  const consultation = value as Partial<ConsultationResponse>;

  return (
    typeof consultation.id === "number" &&
    normalizeConsultationOffer(consultation.offer) !== null &&
    isConsultationApiStatus(consultation.status) &&
    typeof consultation.created_at === "string" &&
    (consultation.awaiting_since === null ||
      typeof consultation.awaiting_since === "string") &&
    (consultation.completed_at === null ||
      typeof consultation.completed_at === "string") &&
    (consultation.cancellation_reason === null ||
      typeof consultation.cancellation_reason === "string") &&
    (consultation.dispute === undefined ||
      consultation.dispute === null ||
      (typeof consultation.dispute === "object" &&
        typeof consultation.dispute.id === "number" &&
        (consultation.dispute.status === "open" ||
          consultation.dispute.status === "closed"))) &&
    (consultation.dispute_reason === undefined ||
      consultation.dispute_reason === null ||
      typeof consultation.dispute_reason === "string") &&
    (consultation.sessions_count === undefined ||
      (Number.isInteger(consultation.sessions_count) &&
        consultation.sessions_count >= 1 &&
        consultation.sessions_count <= SESSIONS_MAX_COUNT)) &&
    (consultation.completed_sessions_count === undefined ||
      (Number.isInteger(consultation.completed_sessions_count) &&
        consultation.completed_sessions_count >= 0 &&
        consultation.completed_sessions_count <= SESSIONS_MAX_COUNT))
  );
};

const isConsultationsResponse = (
  value: unknown,
): value is ConsultationsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ConsultationsResponse>;

  return Array.isArray(data.items) && data.items.every(isConsultation);
};

export const getConsultations = async (): Promise<Consultation[]> => {
  if (USE_MOCKS) return getMockConsultations();

  const response = await authFetch("/consultations", { method: "GET" });
  const data = await parseJsonResponse(response, isConsultationsResponse);

  return data.items.map(toConsultation);
};

const postConsultationAction = async (
  id: number,
  action: "conduct" | "confirm" | "cancel" | "dispute",
  body?: Record<string, unknown>,
): Promise<Consultation> => {
  const response = await authFetch(`/consultations/${id}/${action}`, {
    method: "POST",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await parseJsonResponse(response, isConsultation);

  return toConsultation(data);
};

export const conductConsultation = async (
  id: number,
): Promise<Consultation> => {
  if (USE_MOCKS) {
    const consultation = conductMockConsultation(id);

    if (!consultation) {
      throw new ApiError("invalid_state", "Нельзя отметить консультацию");
    }

    return consultation;
  }

  return postConsultationAction(id, "conduct");
};

export const confirmConsultation = async (
  id: number,
): Promise<Consultation> => {
  if (USE_MOCKS) {
    const consultation = confirmMockConsultation(id);

    if (!consultation) {
      throw new ApiError("invalid_state", "Нельзя подтвердить консультацию");
    }

    return consultation;
  }

  return postConsultationAction(id, "confirm");
};

export const disputeConsultation = async (
  id: number,
  reason: string,
): Promise<Consultation> => {
  const normalizedReason = reason.trim();

  if (
    !normalizedReason ||
    normalizedReason.length > CONSULTATION_REASON_MAX_LENGTH
  ) {
    throw new ApiError("validation_error", "Укажите причину возражения.");
  }

  if (USE_MOCKS) {
    const consultation = disputeMockConsultation(id, normalizedReason);

    if (!consultation) {
      throw new ApiError("invalid_state", "Нельзя оспорить консультацию");
    }

    return consultation;
  }

  return postConsultationAction(id, "dispute", {
    reason: normalizedReason,
  });
};

export const cancelConsultation = async (
  id: number,
  reason: string,
): Promise<Consultation> => {
  const normalizedReason = reason.trim();

  if (
    !normalizedReason ||
    normalizedReason.length > CONSULTATION_REASON_MAX_LENGTH
  ) {
    throw new ApiError("validation_error", "Укажите причину отмены.");
  }

  if (USE_MOCKS) {
    const consultation = cancelMockConsultation(id, normalizedReason);

    if (!consultation) {
      throw new ApiError("invalid_state", "Нельзя отменить консультацию");
    }

    return consultation;
  }

  return postConsultationAction(id, "cancel", { reason: normalizedReason });
};

export const changeConsultationProgress = async (
  id: number,
  completedSessionsCount: number,
): Promise<Consultation> => {
  if (USE_MOCKS) {
    const consultation = changeMockConsultationProgress(
      id,
      completedSessionsCount,
    );

    if (!consultation) {
      throw new ApiError(
        "invalid_state",
        "Нельзя изменить прогресс консультации",
      );
    }

    return consultation;
  }

  const response = await authFetch(`/consultations/${id}/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      completed_sessions_count: completedSessionsCount,
    }),
  });
  const data = await parseJsonResponse(response, isConsultation);

  return toConsultation(data);
};

const CONSULTATION_ACTION_ERROR_MESSAGES: Record<string, string> = {
  active_consultation_exists: "В чате уже есть активная консультация.",
  cancellation_deadline_passed:
    "Отменить консультацию можно только более чем за 24 часа до начала.",
  consultation_not_finished: "Плановое время консультации ещё не закончилось.",
  consultation_not_found: "Консультация не найдена.",
};

export const getConsultationActionErrorMessage = (error: unknown): string =>
  getMappedErrorMessage(
    error,
    CONSULTATION_ACTION_ERROR_MESSAGES,
    "Не удалось изменить консультацию.",
  );

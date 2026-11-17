import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import type { ConsultationOffer } from "./consultationOffers";
import { parseJsonResponse } from "./parseJsonResponse";
import { USE_MOCKS } from "../mocks/config";
import {
  cancelMockConsultation,
  conductMockConsultation,
  confirmMockConsultation,
  getMockConsultations,
} from "../mocks/consultations";

export type ConsultationStatus =
  "active" | "completed" | "cancelled" | "rejected";

type ConsultationApiStatus =
  | "scheduled"
  | "awaiting_confirmation"
  | "active"
  | "completed"
  | "cancelled"
  | "rejected";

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
};

type ConsultationResponse = Omit<
  Consultation,
  "status" | "sessions_count" | "completed_sessions_count"
> & {
  status: ConsultationApiStatus;
  sessions_count?: number;
  completed_sessions_count?: number;
};

type ConsultationsResponse = {
  items: ConsultationResponse[];
};

const isConsultationApiStatus = (
  value: unknown,
): value is ConsultationApiStatus =>
  value === "scheduled" ||
  value === "awaiting_confirmation" ||
  value === "active" ||
  value === "completed" ||
  value === "cancelled" ||
  value === "rejected";

const toConsultationStatus = (
  status: ConsultationApiStatus,
): ConsultationStatus => {
  if (status === "scheduled" || status === "awaiting_confirmation") {
    return "active";
  }

  return status;
};

const toConsultation = (consultation: ConsultationResponse): Consultation => {
  const sessionsCount = Math.max(1, consultation.sessions_count ?? 1);
  const completedSessions = Math.min(
    sessionsCount,
    Math.max(
      0,
      consultation.completed_sessions_count ??
        (consultation.status === "completed" ? sessionsCount : 0),
    ),
  );

  return {
    ...consultation,
    status: toConsultationStatus(consultation.status),
    isAwaitingConfirmation: consultation.status === "awaiting_confirmation",
    sessions_count: sessionsCount,
    completed_sessions_count: completedSessions,
  };
};

const isConsultation = (value: unknown): value is ConsultationResponse => {
  if (typeof value !== "object" || value === null) return false;

  const consultation = value as Partial<ConsultationResponse>;

  return (
    typeof consultation.id === "number" &&
    typeof consultation.offer === "object" &&
    consultation.offer !== null &&
    isConsultationApiStatus(consultation.status) &&
    typeof consultation.created_at === "string" &&
    (consultation.awaiting_since === null ||
      typeof consultation.awaiting_since === "string") &&
    (consultation.completed_at === null ||
      typeof consultation.completed_at === "string") &&
    (consultation.cancellation_reason === null ||
      typeof consultation.cancellation_reason === "string") &&
    (consultation.sessions_count === undefined ||
      (Number.isInteger(consultation.sessions_count) &&
        consultation.sessions_count > 0)) &&
    (consultation.completed_sessions_count === undefined ||
      (Number.isInteger(consultation.completed_sessions_count) &&
        consultation.completed_sessions_count >= 0))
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
  action: "conduct" | "confirm" | "cancel",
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

export const cancelConsultation = async (
  id: number,
  reason: string,
): Promise<Consultation> => {
  if (USE_MOCKS) {
    const consultation = cancelMockConsultation(id, reason);

    if (!consultation) {
      throw new ApiError("invalid_state", "Нельзя отменить консультацию");
    }

    return consultation;
  }

  return postConsultationAction(id, "cancel", { reason });
};

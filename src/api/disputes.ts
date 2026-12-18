import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import { DISPUTE_REASON_MAX_LENGTH } from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import {
  claimMockAdminDispute,
  closeMockAdminDispute,
  disputeMockReview,
  getMockAdminDisputes,
  getMockDispute,
  getMockMyDisputes,
} from "../mocks/disputes";

export type DisputeStatus = "open" | "closed";
export type DisputeDecision = "upheld" | "rejected";
export type DisputeTargetType = "consultation" | "review";

export type DisputeReviewRequest = {
  reason: string;
  comment?: string;
};

export type DisputeState = {
  id: number;
  status: DisputeStatus;
  mentor_chat_id?: number;
  mentee_chat_id?: number;
  decision?: DisputeDecision;
  decision_comment?: string;
};

export type Dispute = {
  id: number;
  target_type: DisputeTargetType;
  target_id: number;
  status: DisputeStatus;
  mentor_id: number;
  mentee_id?: number;
  opened_by: number;
  admin_id?: number;
  mentor_chat_id?: number;
  mentee_chat_id?: number;
  chat_id?: number;
  reason: string;
  comment?: string;
  created_at: string;
  closed_at?: string;
  decision?: DisputeDecision;
  decision_comment?: string;
};

type DisputesResponse = {
  items: Dispute[];
};

const isDisputeTargetType = (value: unknown): value is DisputeTargetType =>
  value === "consultation" || value === "review";

const isDisputeStatus = (value: unknown): value is DisputeStatus =>
  value === "open" || value === "closed";

const isDisputeDecision = (value: unknown): value is DisputeDecision =>
  value === "upheld" || value === "rejected";

const isOptionalNumber = (value: unknown): value is number | undefined =>
  value === undefined || (typeof value === "number" && Number.isInteger(value));

const isOptionalString = (value: unknown): value is string | undefined =>
  value === undefined || typeof value === "string";

export const isDispute = (value: unknown): value is Dispute => {
  if (typeof value !== "object" || value === null) return false;

  const dispute = value as Partial<Dispute>;

  return (
    typeof dispute.id === "number" &&
    isDisputeTargetType(dispute.target_type) &&
    typeof dispute.target_id === "number" &&
    isDisputeStatus(dispute.status) &&
    typeof dispute.mentor_id === "number" &&
    (dispute.mentee_id === undefined ||
      typeof dispute.mentee_id === "number") &&
    typeof dispute.opened_by === "number" &&
    isOptionalNumber(dispute.admin_id) &&
    isOptionalNumber(dispute.mentor_chat_id) &&
    isOptionalNumber(dispute.mentee_chat_id) &&
    isOptionalNumber(dispute.chat_id) &&
    typeof dispute.reason === "string" &&
    isOptionalString(dispute.comment) &&
    typeof dispute.created_at === "string" &&
    isOptionalString(dispute.closed_at) &&
    (dispute.decision === undefined || isDisputeDecision(dispute.decision)) &&
    isOptionalString(dispute.decision_comment)
  );
};

const isDisputesResponse = (value: unknown): value is DisputesResponse => {
  if (typeof value !== "object" || value === null) return false;

  return (
    Array.isArray((value as Partial<DisputesResponse>).items) &&
    (value as DisputesResponse).items.every(isDispute)
  );
};

export const getMyDisputes = async (): Promise<Dispute[]> => {
  if (USE_MOCKS) return getMockMyDisputes();

  const response = await authFetch("/disputes", {
    method: "GET",
    cache: "no-store",
  });

  const data = await parseJsonResponse(response, isDisputesResponse);

  return data.items;
};

export const getDispute = async (id: number): Promise<Dispute> => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID спора.");
  }

  if (USE_MOCKS) {
    const dispute = getMockDispute(id);

    if (!dispute) {
      throw new ApiError("not_found", "Спор не найден.");
    }

    return dispute;
  }

  const response = await authFetch(`/disputes/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonResponse(response, isDispute);
};

export const getAdminDisputes = async (
  status: DisputeStatus = "open",
): Promise<Dispute[]> => {
  if (USE_MOCKS) return getMockAdminDisputes(status);

  const response = await authFetch(`/admin/disputes?status=${status}`, {
    method: "GET",
    cache: "no-store",
  });

  const data = await parseJsonResponse(response, isDisputesResponse);

  return data.items;
};

export const getAdminDisputeByConsultation = async (
  consultationId: number,
): Promise<Dispute | null> => {
  const findMatch = (items: Dispute[]) =>
    items.find(
      (dispute) =>
        dispute.target_type === "consultation" &&
        dispute.target_id === consultationId,
    ) ?? null;

  const openDisputes = await getAdminDisputes("open");
  const openMatch = findMatch(openDisputes);

  if (openMatch) return openMatch;

  const closedDisputes = await getAdminDisputes("closed");

  return findMatch(closedDisputes);
};

export const disputeReview = async (
  reviewId: number,
  payload: DisputeReviewRequest,
): Promise<Dispute> => {
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    throw new ApiError("validation_error", "Некорректный ID отзыва.");
  }

  const reason = payload.reason.trim();
  const comment = payload.comment?.trim();

  if (!reason || reason.length > DISPUTE_REASON_MAX_LENGTH) {
    throw new ApiError("validation_error", "Укажите причину спора.");
  }

  if (comment && comment.length > 3000) {
    throw new ApiError("validation_error", "Комментарий слишком длинный.");
  }

  if (USE_MOCKS) {
    const dispute = disputeMockReview(reviewId, reason, comment);

    if (!dispute) {
      throw new ApiError("not_found", "Отзыв не найден.");
    }

    return dispute;
  }

  const response = await authFetch(`/reviews/${reviewId}/dispute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      reason,
      ...(comment ? { comment } : {}),
    } satisfies DisputeReviewRequest),
  });

  return parseJsonResponse(response, isDispute);
};

export const closeAdminDispute = async (
  id: number,
  decision: DisputeDecision,
  comment: string,
): Promise<Dispute> => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID спора.");
  }

  const normalizedComment = comment.trim();

  if (!normalizedComment) {
    throw new ApiError("validation_error", "Укажите обоснование решения.");
  }

  if (USE_MOCKS) {
    const dispute = closeMockAdminDispute(id, decision, normalizedComment);

    if (!dispute) {
      throw new ApiError(
        "invalid_state",
        "Закрыть можно только открытый спор.",
      );
    }

    return dispute;
  }

  const response = await authFetch(`/admin/disputes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "close",
      decision,
      comment: normalizedComment,
    }),
  });

  return parseJsonResponse(response, isDispute);
};

export const claimAdminDispute = async (id: number): Promise<Dispute> => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID спора.");
  }

  if (USE_MOCKS) {
    const dispute = claimMockAdminDispute(id);

    if (!dispute) {
      throw new ApiError("conflict", "Спор уже взят другим администратором.");
    }

    return dispute;
  }

  const response = await authFetch(`/admin/disputes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "claim" }),
  });

  return parseJsonResponse(response, isDispute);
};

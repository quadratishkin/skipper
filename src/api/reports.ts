import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { createErrorMessageGetter } from "./createErrorMessageGetter";
import { parseJsonResponse } from "./parseJsonResponse";
import { REVIEW_REPORT_REASON_MAX_LENGTH } from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import { createMockReviewReport } from "../mocks/reports";

export type ReportReceipt = {
  id: number;
  status: "new";
  created_at: string;
};

type CreateReportRequest = {
  target_type: "review";
  target_id: number;
  reason: string;
};

const isReportReceipt = (value: unknown): value is ReportReceipt => {
  if (typeof value !== "object" || value === null) return false;

  const receipt = value as Partial<ReportReceipt>;

  return (
    typeof receipt.id === "number" &&
    receipt.status === "new" &&
    typeof receipt.created_at === "string"
  );
};

export const createReviewReport = async (
  reviewId: number,
  reason: string,
): Promise<ReportReceipt> => {
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    throw new ApiError("validation_error", "Некорректный ID отзыва.");
  }

  const normalizedReason = reason.trim();

  if (!normalizedReason) {
    throw new ApiError("validation_error", "Укажите причину жалобы.");
  }

  if (normalizedReason.length > REVIEW_REPORT_REASON_MAX_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Причина жалобы не должна превышать ${REVIEW_REPORT_REASON_MAX_LENGTH} символов.`,
    );
  }

  if (USE_MOCKS) {
    const receipt = createMockReviewReport(reviewId, normalizedReason);

    if (!receipt) {
      throw new ApiError(
        "report_already_open",
        "Жалоба на этот отзыв уже отправлена.",
      );
    }

    return receipt;
  }

  const response = await authFetch("/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      target_type: "review",
      target_id: reviewId,
      reason: normalizedReason,
    } satisfies CreateReportRequest),
  });

  return parseJsonResponse(response, isReportReceipt);
};

const REPORT_ERROR_MESSAGES: Record<string, string> = {
  forbidden: "Нельзя пожаловаться на собственный отзыв.",
  report_already_open: "Жалоба на этот отзыв уже отправлена.",
};

export const getReviewReportErrorMessage = createErrorMessageGetter(
  REPORT_ERROR_MESSAGES,
  "Не удалось отправить жалобу.",
);

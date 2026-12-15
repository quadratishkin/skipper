import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { createErrorMessageGetter } from "./createErrorMessageGetter";
import { parseJsonResponse } from "./parseJsonResponse";
import { REVIEW_REPORT_REASON_MAX_LENGTH } from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import { createMockReport } from "../mocks/reports";

export type ReportTargetType = "profile" | "review";

export type ReportReceipt = {
  id: number;
  status: "new";
  created_at: string;
};

type CreateReportRequest = {
  target_type: ReportTargetType;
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

const createReport = async (
  targetType: ReportTargetType,
  targetId: number,
  reason: string,
): Promise<ReportReceipt> => {
  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw new ApiError("validation_error", "Некорректный объект жалобы.");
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
    const receipt = createMockReport(targetType, targetId, normalizedReason);

    if (!receipt) {
      throw new ApiError(
        "report_already_open",
        "Жалоба на этот объект уже отправлена.",
      );
    }

    return receipt;
  }

  const response = await authFetch("/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      target_type: targetType,
      target_id: targetId,
      reason: normalizedReason,
    } satisfies CreateReportRequest),
  });

  return parseJsonResponse(response, isReportReceipt);
};

export const createReviewReport = (
  reviewId: number,
  reason: string,
): Promise<ReportReceipt> => createReport("review", reviewId, reason);

export const createProfileReport = (
  profileId: number,
  reason: string,
): Promise<ReportReceipt> => createReport("profile", profileId, reason);

const REPORT_ERROR_MESSAGES: Record<string, string> = {
  forbidden: "Нельзя пожаловаться на собственный объект.",
  report_already_open: "Жалоба на этот объект уже отправлена.",
};

export const getReportErrorMessage = createErrorMessageGetter(
  REPORT_ERROR_MESSAGES,
  "Не удалось отправить жалобу.",
);

import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import {
  createErrorMessageGetter,
  getMappedErrorMessage,
} from "./createErrorMessageGetter";
import { parseJsonResponse } from "./parseJsonResponse";
import { REPORT_REASON_MAX_LENGTH } from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import {
  createMockReport,
  getMockAdminReport,
  getMockAdminReports,
  getMockMyReport,
  getMockMyReports,
  updateMockAdminReport,
} from "../mocks/reports";

export type ReportTargetType = "profile" | "review" | "article";
export type ReportStatus = "new" | "in_review" | "closed";
export type ReportDecisionAction =
  | "dismiss"
  | "reset_profile_fields"
  | "delete_review"
  | "hide_article"
  | "request_article_edit";

export type ReportDecisionField = "name" | "avatar" | "description";

export type ReportDecisionInput = {
  action: ReportDecisionAction;
  comment: string;
  fields?: ReportDecisionField[];
};

export type ReportReceipt = {
  id: number;
  status: "new";
  created_at: string;
};

export type CreateReportRequest = {
  target_type: ReportTargetType;
  target_id: number;
  reason: string;
};

export type MyReportSummary = {
  id: number;
  target_type: ReportTargetType;
  target_id: number;
  status: ReportStatus;
  created_at: string;
};

export type MyReportDecision = {
  action: ReportDecisionAction;
  comment: string;
  fields?: ReportDecisionField[];
  decided_at: string;
};

export type MyReport = MyReportSummary & {
  reason: string;
  decision: MyReportDecision | null;
};

export type AdminReportListItem = MyReportSummary & {
  admin_id: number | null;
};

export type AdminReportDecision = ReportDecisionInput & {
  admin_id: number;
  decided_at: string;
};

export type AdminReport = AdminReportListItem & {
  reporter_id: number;
  reason: string;
  decision: AdminReportDecision | null;
};

export type UpdateAdminReportRequest = {
  status: "in_review" | "closed";
  decision?: ReportDecisionInput;
};

type MyReportsResponse = {
  items: MyReportSummary[];
};

type AdminReportListResponse = {
  items: AdminReportListItem[];
};

const isReportTargetType = (value: unknown): value is ReportTargetType =>
  value === "profile" || value === "review" || value === "article";

const isReportStatus = (value: unknown): value is ReportStatus =>
  value === "new" || value === "in_review" || value === "closed";

const isReportDecisionAction = (
  value: unknown,
): value is ReportDecisionAction =>
  value === "dismiss" ||
  value === "reset_profile_fields" ||
  value === "delete_review" ||
  value === "hide_article" ||
  value === "request_article_edit";

const isReportReceipt = (value: unknown): value is ReportReceipt => {
  if (typeof value !== "object" || value === null) return false;

  const receipt = value as Partial<ReportReceipt>;

  return (
    typeof receipt.id === "number" &&
    receipt.status === "new" &&
    typeof receipt.created_at === "string"
  );
};

const isAdminReportListItem = (
  value: unknown,
): value is AdminReportListItem => {
  if (typeof value !== "object" || value === null) return false;

  const report = value as Partial<AdminReportListItem>;

  return (
    typeof report.id === "number" &&
    isReportStatus(report.status) &&
    isReportTargetType(report.target_type) &&
    typeof report.target_id === "number" &&
    typeof report.created_at === "string" &&
    (report.admin_id === null || typeof report.admin_id === "number")
  );
};

const isDecisionFields = (value: unknown): value is ReportDecisionField[] =>
  Array.isArray(value) &&
  value.every(
    (field) =>
      field === "name" || field === "avatar" || field === "description",
  );

const isAdminReportDecision = (
  value: unknown,
): value is AdminReportDecision => {
  if (typeof value !== "object" || value === null) return false;

  const decision = value as Partial<AdminReportDecision>;

  return (
    isReportDecisionAction(decision.action) &&
    typeof decision.comment === "string" &&
    typeof decision.admin_id === "number" &&
    typeof decision.decided_at === "string" &&
    (decision.fields === undefined || isDecisionFields(decision.fields))
  );
};

const isAdminReport = (value: unknown): value is AdminReport => {
  if (typeof value !== "object" || value === null) return false;
  if (!isAdminReportListItem(value)) return false;

  const report = value as Partial<AdminReport>;

  return (
    typeof report.reporter_id === "number" &&
    typeof report.reason === "string" &&
    (report.decision === null ||
      report.decision === undefined ||
      isAdminReportDecision(report.decision))
  );
};

const isAdminReportListResponse = (
  value: unknown,
): value is AdminReportListResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<AdminReportListResponse>;

  return Array.isArray(data.items) && data.items.every(isAdminReportListItem);
};

const isMyReportSummary = (value: unknown): value is MyReportSummary => {
  if (typeof value !== "object" || value === null) return false;

  const report = value as Partial<MyReportSummary>;

  return (
    typeof report.id === "number" &&
    isReportTargetType(report.target_type) &&
    typeof report.target_id === "number" &&
    isReportStatus(report.status) &&
    typeof report.created_at === "string"
  );
};

const isMyReportDecision = (value: unknown): value is MyReportDecision => {
  if (typeof value !== "object" || value === null) return false;

  const decision = value as Partial<MyReportDecision>;

  return (
    isReportDecisionAction(decision.action) &&
    typeof decision.comment === "string" &&
    typeof decision.decided_at === "string" &&
    (decision.fields === undefined || isDecisionFields(decision.fields))
  );
};

const isMyReport = (value: unknown): value is MyReport => {
  if (!isMyReportSummary(value)) return false;

  const report = value as Partial<MyReport>;

  return (
    typeof report.reason === "string" &&
    (report.decision === null ||
      report.decision === undefined ||
      isMyReportDecision(report.decision))
  );
};

const isMyReportsResponse = (value: unknown): value is MyReportsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<MyReportsResponse>;

  return Array.isArray(data.items) && data.items.every(isMyReportSummary);
};

export const createReport = async (
  payload: CreateReportRequest,
): Promise<ReportReceipt> => {
  const reason = payload.reason.trim();

  if (!isReportTargetType(payload.target_type)) {
    throw new ApiError("validation_error", "Некорректный объект жалобы.");
  }

  if (!Number.isInteger(payload.target_id) || payload.target_id <= 0) {
    throw new ApiError("validation_error", "Некорректный объект жалобы.");
  }

  if (!reason || reason.length > REPORT_REASON_MAX_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Укажите причину жалобы (до ${REPORT_REASON_MAX_LENGTH} символов).`,
    );
  }

  if (USE_MOCKS) {
    const receipt = createMockReport({
      ...payload,
      reason,
    });

    if (!receipt) {
      throw new ApiError(
        "report_already_open",
        "Открытая жалоба на этот объект уже существует.",
      );
    }

    return receipt;
  }

  const response = await authFetch("/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      reason,
    } satisfies CreateReportRequest),
  });

  return parseJsonResponse(response, isReportReceipt);
};

export const getMyReports = async (): Promise<MyReportSummary[]> => {
  if (USE_MOCKS) return getMockMyReports();

  const response = await authFetch("/reports", {
    method: "GET",
    cache: "no-store",
  });
  const data = await parseJsonResponse(response, isMyReportsResponse);

  return data.items;
};

export const getMyReport = async (id: number): Promise<MyReport> => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID жалобы.");
  }

  if (USE_MOCKS) {
    const report = getMockMyReport(id);

    if (!report) {
      throw new ApiError("report_not_found", "Жалоба не найдена.");
    }

    return report;
  }

  const response = await authFetch(`/reports/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonResponse(response, isMyReport);
};

export const getAdminReports = async (
  params: {
    status?: ReportStatus;
    target_type?: ReportTargetType;
    limit?: number;
    offset?: number;
  } = {},
): Promise<AdminReportListItem[]> => {
  if (USE_MOCKS) return getMockAdminReports(params);

  const searchParams = new URLSearchParams();

  if (params.status) searchParams.set("status", params.status);
  if (params.target_type) {
    searchParams.set("target_type", params.target_type);
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }
  if (params.offset !== undefined) {
    searchParams.set("offset", String(params.offset));
  }

  const query = searchParams.toString();
  const response = await authFetch(
    `/admin/reports${query ? `?${query}` : ""}`,
    { method: "GET", cache: "no-store" },
  );
  const data = await parseJsonResponse(response, isAdminReportListResponse);

  return data.items;
};

export const getAdminReport = async (id: number): Promise<AdminReport> => {
  if (USE_MOCKS) {
    const report = getMockAdminReport(id);

    if (!report) {
      throw new ApiError("report_not_found", "Обращение не найдено.");
    }

    return report;
  }

  const response = await authFetch(`/admin/reports/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonResponse(response, isAdminReport);
};

export const getAdminReportsByTargets = async (
  targetTypes: ReportTargetType[],
): Promise<AdminReportListItem[]> => {
  if (targetTypes.length === 0) return [];

  const pages = await Promise.all(
    targetTypes.map((targetType) =>
      getAdminReports({ target_type: targetType, limit: 100 }),
    ),
  );

  return pages.flat().sort((first, second) => {
    const dateDifference =
      new Date(first.created_at).getTime() -
      new Date(second.created_at).getTime();

    return dateDifference !== 0 ? dateDifference : first.id - second.id;
  });
};

export const updateAdminReport = async (
  id: number,
  payload: UpdateAdminReportRequest,
): Promise<AdminReport> => {
  if (USE_MOCKS) {
    const report = updateMockAdminReport(id, payload);

    if (!report) {
      throw new ApiError("invalid_state", "Обращение уже изменило статус.");
    }

    return report;
  }

  const response = await authFetch(`/admin/reports/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse(response, isAdminReport);
};

const REPORT_ERROR_MESSAGES: Record<string, string> = {
  consultation_not_completed:
    "Жалобу на консультацию можно подать только после её завершения.",
  forbidden: "Недостаточно прав для этого действия.",
  report_already_open: "Вы уже подали жалобу на этот объект.",
};

const ADMIN_REPORT_ERROR_MESSAGES: Record<string, string> = {
  forbidden: "Недостаточно прав для этого действия.",
  invalid_state: "Обращение уже изменило статус.",
  report_not_found: "Обращение не найдено.",
};

export const getCreateReportErrorMessage = createErrorMessageGetter(
  REPORT_ERROR_MESSAGES,
  "Не удалось отправить жалобу.",
);

export const getReportErrorMessage = getCreateReportErrorMessage;

export const createReviewReport = (
  reviewId: number,
  reason: string,
): Promise<ReportReceipt> =>
  createReport({
    target_type: "review",
    target_id: reviewId,
    reason,
  });

export const createProfileReport = (
  profileId: number,
  reason: string,
): Promise<ReportReceipt> =>
  createReport({
    target_type: "profile",
    target_id: profileId,
    reason,
  });

export const getAdminReportErrorMessage = (
  error: unknown,
  fallback = "Не удалось загрузить обращение",
): string =>
  getMappedErrorMessage(error, ADMIN_REPORT_ERROR_MESSAGES, fallback);

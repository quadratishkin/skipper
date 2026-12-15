import { MOCK_CURRENT_USER_ID } from "./config";
import type {
  AdminReport,
  AdminReportDecision,
  AdminReportListItem,
  CreateReportRequest,
  MyReport,
  MyReportSummary,
  ReportReceipt,
  ReportStatus,
  ReportTargetType,
  UpdateAdminReportRequest,
} from "../api/reports";

let nextReportId = 5;

let mockReports: AdminReport[] = [
  {
    id: 1,
    status: "new",
    target_type: "profile",
    target_id: 3,
    reporter_id: 12,
    created_at: "2026-11-28T08:30:00.000Z",
    reason:
      "В описании профиля указаны чужие контактные данные и недостоверный опыт.",
    admin_id: null,
    decision: null,
  },
  {
    id: 2,
    status: "new",
    target_type: "article",
    target_id: 42,
    reporter_id: 13,
    created_at: "2026-11-29T10:15:00.000Z",
    reason: "Статья содержит недостоверные сведения и нарушает правила.",
    admin_id: null,
    decision: null,
  },
  {
    id: 3,
    status: "closed",
    target_type: "profile",
    target_id: 2,
    reporter_id: 14,
    created_at: "2026-11-20T14:05:00.000Z",
    reason: "Профиль содержит оскорбительные высказывания.",
    admin_id: MOCK_CURRENT_USER_ID,
    decision: {
      action: "dismiss",
      comment: "Нарушение не подтвердилось.",
      admin_id: MOCK_CURRENT_USER_ID,
      decided_at: "2026-11-21T09:20:00.000Z",
    },
  },
  {
    id: 4,
    status: "closed",
    target_type: "review",
    target_id: 1,
    reporter_id: MOCK_CURRENT_USER_ID,
    created_at: "2026-12-01T11:40:00.000Z",
    reason:
      "В отзыве указаны недостоверные сведения о проведённой консультации.",
    admin_id: MOCK_CURRENT_USER_ID,
    decision: {
      action: "dismiss",
      comment: "Нарушение не подтверждено.",
      admin_id: MOCK_CURRENT_USER_ID,
      decided_at: "2026-12-02T09:00:00.000Z",
    },
  },
];

const cloneReport = (report: AdminReport): AdminReport => ({
  ...report,
  decision: report.decision
    ? {
        ...report.decision,
        fields: report.decision.fields
          ? [...report.decision.fields]
          : undefined,
      }
    : null,
});

const toListItem = (report: AdminReport): AdminReportListItem => ({
  id: report.id,
  status: report.status,
  target_type: report.target_type,
  target_id: report.target_id,
  created_at: report.created_at,
  admin_id: report.admin_id,
});

const toMyReportSummary = (report: AdminReport): MyReportSummary => ({
  id: report.id,
  target_type: report.target_type,
  target_id: report.target_id,
  status: report.status,
  created_at: report.created_at,
});

export const getMockMyReports = (): MyReportSummary[] =>
  mockReports
    .filter((report) => report.reporter_id === MOCK_CURRENT_USER_ID)
    .sort(
      (first, second) =>
        new Date(second.created_at).getTime() -
          new Date(first.created_at).getTime() || second.id - first.id,
    )
    .map(toMyReportSummary);

export const getMockMyReport = (id: number): MyReport | null => {
  const report = mockReports.find(
    (item) => item.id === id && item.reporter_id === MOCK_CURRENT_USER_ID,
  );

  if (!report) return null;

  return {
    ...toMyReportSummary(report),
    reason: report.reason,
    decision: report.decision
      ? {
          action: report.decision.action,
          comment: report.decision.comment,
          fields: report.decision.fields
            ? [...report.decision.fields]
            : undefined,
          decided_at: report.decision.decided_at,
        }
      : null,
  };
};

export const createMockReport = (
  payload: CreateReportRequest,
): ReportReceipt | null => {
  const hasOpenReport = mockReports.some(
    (report) =>
      report.reporter_id === MOCK_CURRENT_USER_ID &&
      report.target_type === payload.target_type &&
      report.target_id === payload.target_id &&
      report.status !== "closed",
  );

  if (hasOpenReport) return null;

  const report: AdminReport = {
    id: nextReportId++,
    status: "new",
    target_type: payload.target_type,
    target_id: payload.target_id,
    reporter_id: MOCK_CURRENT_USER_ID,
    created_at: new Date().toISOString(),
    reason: payload.reason,
    admin_id: null,
    decision: null,
  };

  mockReports = [report, ...mockReports];

  return {
    id: report.id,
    status: "new",
    created_at: report.created_at,
  };
};

export const getMockAdminReports = (
  params: {
    status?: ReportStatus;
    target_type?: ReportTargetType;
    limit?: number;
    offset?: number;
  } = {},
): AdminReportListItem[] => {
  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;

  return mockReports
    .filter((report) => !params.status || report.status === params.status)
    .filter(
      (report) =>
        !params.target_type || report.target_type === params.target_type,
    )
    .sort(
      (first, second) =>
        new Date(first.created_at).getTime() -
        new Date(second.created_at).getTime(),
    )
    .slice(offset, offset + limit)
    .map(toListItem);
};

export const getMockAdminReport = (id: number): AdminReport | null => {
  const report = mockReports.find((item) => item.id === id);

  return report ? cloneReport(report) : null;
};

export const updateMockAdminReport = (
  id: number,
  payload: UpdateAdminReportRequest,
): AdminReport | null => {
  const report = mockReports.find((item) => item.id === id);

  if (!report) return null;
  if (payload.status === "closed" && !payload.decision) return null;
  if (report.status === "closed") return null;

  report.status = payload.status;
  report.admin_id = MOCK_CURRENT_USER_ID;

  if (payload.status === "closed" && payload.decision) {
    const decision: AdminReportDecision = {
      action: payload.decision.action,
      comment: payload.decision.comment,
      fields: payload.decision.fields,
      admin_id: MOCK_CURRENT_USER_ID,
      decided_at: new Date().toISOString(),
    };

    report.decision = decision;
  }

  return cloneReport(report);
};

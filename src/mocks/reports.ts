import { MOCK_CURRENT_USER_ID } from "./config";
import type { ReportReceipt, ReportTargetType } from "../api/reports";

type MockReport = {
  id: number;
  targetType: ReportTargetType;
  targetId: number;
  reporterId: number;
  reason: string;
  created_at: string;
};

const openReports = new Map<string, MockReport>();
let nextReportId = 1;

const getReportKey = (targetType: ReportTargetType, targetId: number) =>
  `${targetType}:${targetId}`;

export const createMockReport = (
  targetType: ReportTargetType,
  targetId: number,
  reason: string,
): ReportReceipt | null => {
  const key = getReportKey(targetType, targetId);

  if (openReports.has(key)) return null;

  const report: MockReport = {
    id: nextReportId++,
    targetType,
    targetId,
    reporterId: MOCK_CURRENT_USER_ID,
    reason,
    created_at: new Date().toISOString(),
  };

  openReports.set(key, report);

  return {
    id: report.id,
    status: "new",
    created_at: report.created_at,
  };
};

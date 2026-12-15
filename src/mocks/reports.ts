import { MOCK_CURRENT_USER_ID } from "./config";
import type { ReportReceipt } from "../api/reports";

type MockReviewReport = {
  id: number;
  reviewId: number;
  reporterId: number;
  reason: string;
  created_at: string;
};

const openReports = new Map<number, MockReviewReport>();
let nextReportId = 1;

export const createMockReviewReport = (
  reviewId: number,
  reason: string,
): ReportReceipt | null => {
  if (openReports.has(reviewId)) return null;

  const report: MockReviewReport = {
    id: nextReportId++,
    reviewId,
    reporterId: MOCK_CURRENT_USER_ID,
    reason,
    created_at: new Date().toISOString(),
  };

  openReports.set(reviewId, report);

  return {
    id: report.id,
    status: "new",
    created_at: report.created_at,
  };
};

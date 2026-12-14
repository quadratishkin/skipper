import type { ReportDecisionAction, ReportDecisionField } from "../api/reports";

export type NotificationType = "report_result" | "content_report_result";

export type NotificationTargetType = "profile" | "review" | "article";

export type NotificationStatus = "closed";

type NotificationBase = {
  id: number;
  type: NotificationType;
  target_type: NotificationTargetType;
  status: NotificationStatus;
  is_read: boolean;
  created_at: string;
};

export type ReportResultNotification = NotificationBase & {
  type: "report_result";
  report_id: number;
};

export type ContentReportResultNotification = NotificationBase & {
  type: "content_report_result";
  target_id: number;
  action: ReportDecisionAction;
  message: string;
  consultation_id?: number;
  reason?: string;
  can_review_again?: boolean;
  fields?: ReportDecisionField[];
};

export type AppNotification =
  ReportResultNotification | ContentReportResultNotification;

export type NotificationsResponse = {
  items: AppNotification[];
  unread_count: number;
};

export type NotificationReadResult = {
  notification: AppNotification;
  unread_count: number;
};

export type NotificationDeleteResult = {
  notification_id: number;
  unread_count: number;
};

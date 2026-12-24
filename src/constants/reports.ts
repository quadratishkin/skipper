import type {
  ReportDecisionAction,
  ReportStatus,
  ReportTargetType,
} from "../api/moderation";

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  new: "Новое",
  in_review: "На рассмотрении",
  closed: "Закрыто",
};

export const REPORT_TARGET_LABELS: Record<ReportTargetType, string> = {
  profile: "Профиль",
  review: "Отзыв",
};

export const REPORT_DECISION_LABELS: Record<ReportDecisionAction, string> = {
  dismiss: "Обращение отклонено",
  reset_profile_fields: "Сброшены поля профиля",
  delete_review: "Отзыв удалён",
};

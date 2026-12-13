import type { MentorApplicationStatus } from "../api/mentorApplications";

export const MENTOR_APPLICATION_STATUS_LABELS: Record<
  MentorApplicationStatus,
  string
> = {
  new: "Новая",
  pending: "На рассмотрении",
  approved: "Принято",
  rejected: "Отклонено",
};

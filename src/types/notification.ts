export type NotificationKind = "report" | "consultation" | "request";

export type AppNotification = {
  id: number;
  kind: NotificationKind;
  title: string;
  description: string;
  created_at: string;
  is_read: boolean;
};

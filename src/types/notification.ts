export type NotificationKind = "report";

export type AppNotificationLink = {
  url: string;
  label: string;
};

export type AppNotification = {
  id: number;
  kind: NotificationKind;
  title: string;
  description: string;
  created_at: string;
  is_read: boolean;
  admin_comment?: string | null;
  link?: AppNotificationLink | null;
};

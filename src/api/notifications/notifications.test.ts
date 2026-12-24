import { describe, expect, it } from "vitest";

import {
  deleteNotification,
  getNotifications,
  setNotificationRead,
} from "./notifications";

describe("notifications API (mock)", () => {
  it("читает, фильтрует и удаляет уведомления", async () => {
    const initial = await getNotifications();

    expect(initial.items.length).toBeGreaterThan(0);
    expect(initial.unread_count).toBe(
      initial.items.filter((notification) => !notification.is_read).length,
    );

    const target = initial.items.find((notification) => !notification.is_read);

    if (!target) throw new Error("Нет непрочитанного уведомления");

    const readResult = await setNotificationRead(target.id, true);

    expect(readResult.notification.id).toBe(target.id);
    expect(readResult.notification.is_read).toBe(true);
    expect(readResult.unread_count).toBe(initial.unread_count - 1);

    const unreadOnly = await getNotifications({ is_read: false });

    expect(
      unreadOnly.items.every((notification) => !notification.is_read),
    ).toBe(true);
    expect(unreadOnly.unread_count).toBe(readResult.unread_count);

    const deleteResult = await deleteNotification(target.id);

    expect(deleteResult.notification_id).toBe(target.id);
    expect(deleteResult.unread_count).toBe(readResult.unread_count);

    const afterDelete = await getNotifications();

    expect(
      afterDelete.items.some((notification) => notification.id === target.id),
    ).toBe(false);
  });
});

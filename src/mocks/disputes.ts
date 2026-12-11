import { MOCK_CURRENT_USER_ID, role } from "./config";
import type { Dispute } from "../api/disputes";
import { UserRole } from "../types/user";

const mockDisputes: Dispute[] = [
  {
    id: 1,
    target_type: "consultation",
    target_id: 1,
    status: "open",
    mentor_id: 15,
    mentee_id: MOCK_CURRENT_USER_ID,
    opened_by: MOCK_CURRENT_USER_ID,
    mentee_chat_id: 103,
    reason: "Не согласен с итогом консультации.",
    created_at: "2026-12-10T09:00:00.000Z",
  },
];

export const getMockMyDisputes = (): Dispute[] => {
  if (role === UserRole.ADMIN) return [];

  return mockDisputes;
};

export const getMockDispute = (id: number): Dispute | null =>
  getMockMyDisputes().find((dispute) => dispute.id === id) ?? null;

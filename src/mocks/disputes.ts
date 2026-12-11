import { MOCK_CURRENT_USER_ID, role } from "./config";
import type { Dispute, DisputeDecision, DisputeStatus } from "../api/disputes";
import { UserRole } from "../types/user";

const MOCK_MENTOR_ID = 15;
const MOCK_MENTEE_ID = 2;
const MOCK_MENTOR_CHAT_ID = 201;
const MOCK_MENTEE_CHAT_ID = 202;

const mockDisputes: Dispute[] = [
  {
    id: 1,
    target_type: "consultation",
    target_id: 1,
    status: "open",
    mentor_id: MOCK_MENTOR_ID,
    mentee_id: MOCK_CURRENT_USER_ID,
    opened_by: MOCK_CURRENT_USER_ID,
    mentee_chat_id: 103,
    reason: "Не согласен с итогом консультации.",
    created_at: "2026-12-10T09:00:00.000Z",
  },
  {
    id: 2,
    target_type: "consultation",
    target_id: 5,
    status: "open",
    mentor_id: MOCK_MENTOR_ID,
    mentee_id: MOCK_MENTEE_ID,
    opened_by: MOCK_MENTEE_ID,
    reason:
      "Ментор не подключился к консультации, но отметил встречу проведённой.",
    created_at: "2026-11-29T10:15:00.000Z",
  },
];

const cloneDispute = (dispute: Dispute): Dispute => ({ ...dispute });

const hidePrivateChatIds = (dispute: Dispute): Dispute => {
  const clone = cloneDispute(dispute);

  if (clone.admin_id !== MOCK_CURRENT_USER_ID) {
    delete clone.mentor_chat_id;
    delete clone.mentee_chat_id;
    delete clone.chat_id;
  }

  return clone;
};

export const getMockMyDisputes = (): Dispute[] => {
  if (role === UserRole.ADMIN) return [];

  return mockDisputes
    .filter(
      (dispute) =>
        dispute.mentor_id === MOCK_CURRENT_USER_ID ||
        dispute.mentee_id === MOCK_CURRENT_USER_ID,
    )
    .map(cloneDispute);
};

export const getMockDispute = (id: number): Dispute | null => {
  if (role === UserRole.ADMIN) {
    const dispute = mockDisputes.find((item) => item.id === id);

    return dispute ? hidePrivateChatIds(dispute) : null;
  }

  const dispute = getMockMyDisputes().find((item) => item.id === id);

  return dispute ?? null;
};

export const getMockAdminDisputes = (
  status: DisputeStatus = "open",
): Dispute[] =>
  mockDisputes
    .filter((dispute) => dispute.status === status)
    .map(hidePrivateChatIds);

export const claimMockAdminDispute = (id: number): Dispute | null => {
  const dispute = mockDisputes.find((item) => item.id === id);

  if (
    !dispute ||
    dispute.status === "closed" ||
    (dispute.admin_id !== undefined &&
      dispute.admin_id !== MOCK_CURRENT_USER_ID)
  ) {
    return null;
  }

  dispute.admin_id = MOCK_CURRENT_USER_ID;
  dispute.mentor_chat_id = MOCK_MENTOR_CHAT_ID;
  dispute.mentee_chat_id = MOCK_MENTEE_CHAT_ID;

  return hidePrivateChatIds(dispute);
};

export const closeMockAdminDispute = (
  id: number,
  decision: DisputeDecision,
  comment: string,
): Dispute | null => {
  const dispute = mockDisputes.find((item) => item.id === id);

  if (
    !dispute ||
    dispute.status === "closed" ||
    dispute.admin_id !== MOCK_CURRENT_USER_ID
  ) {
    return null;
  }

  dispute.status = "closed";
  dispute.decision = decision;
  dispute.decision_comment = comment;
  dispute.closed_at = new Date().toISOString();

  return hidePrivateChatIds(dispute);
};

import { MOCK_CURRENT_USER_ID, role } from "./config";
import { getMockReviewById } from "./reviews";
import type { Dispute, DisputeStatus } from "../api/moderation";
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
  {
    id: 3,
    target_type: "consultation",
    target_id: 2,
    status: "closed",
    mentor_id: MOCK_MENTOR_ID,
    mentee_id: MOCK_MENTEE_ID,
    opened_by: MOCK_MENTEE_ID,
    admin_id: MOCK_CURRENT_USER_ID,
    reason: "Консультация прошла не в полном объёме.",
    created_at: "2026-11-20T12:00:00.000Z",
    closed_at: "2026-11-22T09:30:00.000Z",
    decision: "rejected",
    decision_comment: "Нарушений и оснований для возврата не выявлено.",
  },
];

let nextDisputeId =
  Math.max(0, ...mockDisputes.map((dispute) => dispute.id)) + 1;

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

export const disputeMockReview = (
  reviewId: number,
  reason: string,
  comment?: string,
): Dispute | null => {
  const existingDispute = mockDisputes.find(
    (dispute) =>
      dispute.target_type === "review" && dispute.target_id === reviewId,
  );

  if (existingDispute) return cloneDispute(existingDispute);

  const review = getMockReviewById(reviewId);

  if (!review) return null;

  const dispute: Dispute = {
    id: nextDisputeId++,
    target_type: "review",
    target_id: reviewId,
    status: "open",
    mentor_id: MOCK_CURRENT_USER_ID,
    mentee_id: review.author.id,
    opened_by: MOCK_CURRENT_USER_ID,
    chat_id: MOCK_MENTOR_CHAT_ID,
    reason,
    ...(comment ? { comment } : {}),
    created_at: new Date().toISOString(),
  };

  mockDisputes.push(dispute);

  return cloneDispute(dispute);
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

export const closeMockAdminDispute = (
  id: number,
  decision: Dispute["decision"],
  comment: string,
): Dispute | null => {
  const dispute = mockDisputes.find((item) => item.id === id);

  if (
    !dispute ||
    dispute.status === "closed" ||
    dispute.admin_id !== MOCK_CURRENT_USER_ID ||
    !decision
  ) {
    return null;
  }

  dispute.status = "closed";
  dispute.closed_at = new Date().toISOString();
  dispute.decision = decision;
  dispute.decision_comment = comment;

  return hidePrivateChatIds(dispute);
};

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

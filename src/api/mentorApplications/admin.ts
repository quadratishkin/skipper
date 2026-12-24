import type { AdminMentorApplicationCard, MentorApplication } from "./types";
import {
  isAdminMentorApplicationCardsResponse,
  isMentorApplication,
} from "./validators";
import { ADMIN_COMMENT_MAX_LENGTH } from "../../constants/values";
import { USE_MOCKS } from "../../mocks/config";
import {
  approveMockMentorApplication,
  getMockAdminMentorApplications,
  rejectMockMentorApplication,
  startMockMentorApplicationReview,
} from "../../mocks/mentorApplicationStore";
import { requestJson } from "../client";
import { ApiError, getMappedErrorMessage } from "../core";

export const getAdminMentorApplications = async (): Promise<
  AdminMentorApplicationCard[]
> => {
  if (USE_MOCKS) return getMockAdminMentorApplications();

  const data = await requestJson(
    "/admin/mentor-applications",
    isAdminMentorApplicationCardsResponse,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  return data.items;
};

const postAdminApplicationAction = async (
  id: number,
  action: "start-review" | "approve" | "reject",
  body?: Record<string, unknown>,
): Promise<MentorApplication> => {
  return requestJson(
    `/admin/mentor-applications/${id}/${action}`,
    isMentorApplication,
    {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    },
  );
};

export const startMentorApplicationReview = async (
  id: number,
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = startMockMentorApplicationReview(id);

    if (!application) {
      throw new ApiError(
        "invalid_state",
        "Взять на рассмотрение можно только новую заявку.",
      );
    }

    return application;
  }

  return postAdminApplicationAction(id, "start-review");
};

export const approveMentorApplication = async (
  id: number,
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = approveMockMentorApplication(id);

    if (!application) {
      throw new ApiError(
        "invalid_state",
        "Одобрить можно только заявку на рассмотрении.",
      );
    }

    return application;
  }

  return postAdminApplicationAction(id, "approve");
};

export const rejectMentorApplication = async (
  id: number,
  comment: string,
): Promise<MentorApplication> => {
  const normalizedComment = comment.trim();

  if (!normalizedComment) {
    throw new ApiError("validation_error", "Укажите комментарий к отказу.");
  }

  if (normalizedComment.length > ADMIN_COMMENT_MAX_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Комментарий не должен превышать ${ADMIN_COMMENT_MAX_LENGTH} символов.`,
    );
  }

  if (USE_MOCKS) {
    const application = rejectMockMentorApplication(id, normalizedComment);

    if (!application) {
      throw new ApiError(
        "invalid_state",
        "Отклонить можно только заявку на рассмотрении.",
      );
    }

    return application;
  }

  return postAdminApplicationAction(id, "reject", {
    comment: normalizedComment,
  });
};

const ADMIN_APPLICATION_ERROR_MESSAGES: Record<string, string> = {
  invalid_state: "Действие недоступно в текущем статусе заявки.",
  mentor_application_not_found: "Заявка не найдена.",
  specialization_already_approved: "Направление уже подтверждено.",
  qualification_limit_exceeded: "Превышен лимит направлений или навыков.",
};

export const getAdminMentorApplicationErrorMessage = (
  error: unknown,
  fallback = "Не удалось изменить заявку",
): string =>
  getMappedErrorMessage(error, ADMIN_APPLICATION_ERROR_MESSAGES, fallback);

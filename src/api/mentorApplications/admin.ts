import { ADMIN_COMMENT_MAX_LENGTH } from "../../constants/values";
import {
  approveMockMentorApplication,
  getMockAdminMentorApplications,
  rejectMockMentorApplication,
  startMockMentorApplicationReview,
} from "../../mocks/adminMentorApplications";
import { USE_MOCKS } from "../../mocks/config";
import { ApiError } from "../ApiError";
import { authFetch } from "../auth";
import { getMappedErrorMessage } from "../createErrorMessageGetter";
import { parseJsonResponse } from "../parseJsonResponse";
import type { AdminMentorApplicationCard, MentorApplication } from "./types";
import {
  isAdminMentorApplicationCardsResponse,
  isMentorApplication,
} from "./validators";

export const getAdminMentorApplications = async (): Promise<
  AdminMentorApplicationCard[]
> => {
  if (USE_MOCKS) return getMockAdminMentorApplications();

  const response = await authFetch("/admin/mentor-applications", {
    method: "GET",
    cache: "no-store",
  });

  const data = await parseJsonResponse(
    response,
    isAdminMentorApplicationCardsResponse,
  );

  return data.items;
};

const postAdminApplicationAction = async (
  id: number,
  action: "start-review" | "approve" | "reject",
  body?: Record<string, unknown>,
): Promise<MentorApplication> => {
  const response = await authFetch(
    `/admin/mentor-applications/${id}/${action}`,
    {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    },
  );

  return parseJsonResponse(response, isMentorApplication);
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

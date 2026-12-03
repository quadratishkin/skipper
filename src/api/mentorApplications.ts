import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import type { PublicProfileReference, PublicProfileSkill } from "./profile";
import { getAccessToken } from "./token";
import { validateResponse } from "./validateResponse";
import { ADMIN_COMMENT_MAX_LENGTH } from "../constants/values";
import {
  approveMockMentorApplication,
  getMockAdminMentorApplication,
  getMockAdminMentorApplications,
  rejectMockMentorApplication,
  startMockMentorApplicationReview,
} from "../mocks/adminMentorApplications";
import { USE_MOCKS } from "../mocks/config";

export type MentorApplicationStatus =
  "new" | "pending" | "approved" | "rejected";

export type MentorApplicationWorkExperience = {
  company_name: string;
  position: string;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

export type MentorApplicationDetailsPayload = {
  industry_id: number;
  skill_ids: number[];
  date_of_birth: string;
  applicant_comment?: string;
  work_experience: MentorApplicationWorkExperience[];
};

export type CreateMentorApplicationPayload = MentorApplicationDetailsPayload;

export type MentorApplicationIndustry = PublicProfileReference;
export type MentorApplicationSkill = PublicProfileSkill;

export type MentorApplicationAttachment = {
  id: number;
  filename: string;
  download_url: string;
};

export type UpdateMentorApplicationPayload = MentorApplicationDetailsPayload & {
  remove_attachment_ids?: number[];
};

export type MentorApplication = {
  id: number;
  user_id: number;
  industry: MentorApplicationIndustry;
  skills: MentorApplicationSkill[];
  work_experience: MentorApplicationWorkExperience[];
  attachments: MentorApplicationAttachment[];
  status: MentorApplicationStatus;
  date_of_birth?: string | null;
  applicant_comment?: string | null;
  comment?: string | null;
  reviewer_id?: number | null;
  created_at: string;
  reviewed_at?: string | null;
};

export type AdminMentorApplicationAuthor = {
  id: number;
  name: string;
  last_name: string;
  avatar_url: string | null;
};

export type AdminMentorApplicationCard = {
  id: number;
  author: AdminMentorApplicationAuthor;
  industry: MentorApplicationIndustry;
  skills: MentorApplicationSkill[];
  status: MentorApplicationStatus;
  reviewer_id: number | null;
  created_at: string;
  reviewed_at: string | null;
};

const isMentorApplicationStatus = (
  value: unknown,
): value is MentorApplicationStatus =>
  value === "new" ||
  value === "pending" ||
  value === "approved" ||
  value === "rejected";

type MentorApplicationsResponse = {
  items: MentorApplication[];
};

type AdminMentorApplicationCardsResponse = {
  items: AdminMentorApplicationCard[];
};

const isMentorApplicationsResponse = (
  value: unknown,
): value is MentorApplicationsResponse => {
  if (typeof value !== "object" || value === null) return false;

  return Array.isArray((value as Partial<MentorApplicationsResponse>).items);
};

const isMentorApplication = (value: unknown): value is MentorApplication => {
  if (typeof value !== "object" || value === null) return false;

  const application = value as Partial<MentorApplication>;

  return (
    typeof application.id === "number" &&
    typeof application.user_id === "number" &&
    (application.date_of_birth === null ||
      application.date_of_birth === undefined ||
      typeof application.date_of_birth === "string") &&
    typeof application.industry === "object" &&
    application.industry !== null &&
    typeof application.industry.id === "number" &&
    typeof application.industry.name === "string" &&
    Array.isArray(application.skills) &&
    application.skills.every(
      (skill) =>
        typeof skill === "object" &&
        skill !== null &&
        typeof skill.id === "number" &&
        typeof skill.name === "string",
    ) &&
    Array.isArray(application.work_experience) &&
    application.work_experience.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.company_name === "string" &&
        typeof item.position === "string" &&
        typeof item.start_date === "string",
    ) &&
    Array.isArray(application.attachments) &&
    application.attachments.every(
      (attachment) =>
        typeof attachment === "object" &&
        attachment !== null &&
        typeof attachment.id === "number" &&
        typeof attachment.filename === "string" &&
        typeof attachment.download_url === "string",
    ) &&
    (application.applicant_comment === null ||
      application.applicant_comment === undefined ||
      typeof application.applicant_comment === "string") &&
    (application.comment === null ||
      application.comment === undefined ||
      typeof application.comment === "string") &&
    (application.reviewer_id === null ||
      application.reviewer_id === undefined ||
      typeof application.reviewer_id === "number") &&
    isMentorApplicationStatus(application.status) &&
    typeof application.created_at === "string" &&
    (application.reviewed_at === null ||
      application.reviewed_at === undefined ||
      typeof application.reviewed_at === "string")
  );
};

const isAdminMentorApplicationCard = (
  value: unknown,
): value is AdminMentorApplicationCard => {
  if (typeof value !== "object" || value === null) return false;

  const card = value as Partial<AdminMentorApplicationCard>;

  return (
    typeof card.id === "number" &&
    typeof card.author === "object" &&
    card.author !== null &&
    typeof card.author.id === "number" &&
    typeof card.author.name === "string" &&
    typeof card.author.last_name === "string" &&
    (card.author.avatar_url === null ||
      typeof card.author.avatar_url === "string") &&
    typeof card.industry === "object" &&
    card.industry !== null &&
    typeof card.industry.id === "number" &&
    typeof card.industry.name === "string" &&
    Array.isArray(card.skills) &&
    card.skills.every(
      (skill: PublicProfileSkill | undefined) =>
        typeof skill === "object" &&
        skill !== null &&
        typeof skill.id === "number" &&
        typeof skill.name === "string" &&
        Array.isArray(skill.synonyms),
    ) &&
    isMentorApplicationStatus(card.status) &&
    (card.reviewer_id === null || typeof card.reviewer_id === "number") &&
    typeof card.created_at === "string" &&
    (card.reviewed_at === null || typeof card.reviewed_at === "string")
  );
};

const isAdminMentorApplicationCardsResponse = (
  value: unknown,
): value is AdminMentorApplicationCardsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<AdminMentorApplicationCardsResponse>;

  return (
    Array.isArray(data.items) && data.items.every(isAdminMentorApplicationCard)
  );
};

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

export const getMentorApplications = async (): Promise<MentorApplication[]> => {
  const response = await authFetch("/mentor-applications", {
    method: "GET",
    cache: "no-store",
  });

  const data = await parseJsonResponse(response, isMentorApplicationsResponse);

  return data.items;
};

export const getMentorApplication = async (
  id: number,
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = getMockAdminMentorApplication(id);

    if (!application) {
      throw new ApiError("mentor_application_not_found", "Заявка не найдена.");
    }

    return application;
  }

  const response = await authFetch(`/mentor-applications/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonResponse(response, isMentorApplication);
};

export const createMentorApplication = async (
  payload: CreateMentorApplicationPayload,
): Promise<void> => {
  const response = await authFetch("/mentor-applications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  await validateResponse(response);
};

export const updateMentorApplication = async (
  id: number,
  payload: UpdateMentorApplicationPayload,
): Promise<void> => {
  const response = await authFetch(`/mentor-applications/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  // Ответ содержит обновлённую заявку, но она не используется.
  await validateResponse(response);
};

export const deleteMentorApplication = async (id: number): Promise<void> => {
  const response = await authFetch(`/mentor-applications/${id}`, {
    method: "DELETE",
  });

  await validateResponse(response);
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
): string => {
  if (error instanceof ApiError) {
    const knownMessage = ADMIN_APPLICATION_ERROR_MESSAGES[error.code];

    if (knownMessage) return knownMessage;
  }

  return getApiErrorMessage(error, fallback);
};

export const downloadMentorApplicationAttachment = async (
  attachment: MentorApplicationAttachment,
): Promise<void> => {
  const createDownloadLink = (url: string) => {
    const link = document.createElement("a");

    link.href = url;
    link.download = attachment.filename;
    document.body.append(link);
    link.click();
    link.remove();
  };

  if (attachment.download_url.startsWith("data:")) {
    createDownloadLink(attachment.download_url);
    return;
  }

  const token = getAccessToken();
  const response = await fetch(attachment.download_url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    credentials: "include",
  });

  if (!response.ok) {
    throw new ApiError(
      "attachment_download_failed",
      "Не удалось скачать документ.",
    );
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  createDownloadLink(objectUrl);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};

import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { INVALID_RESPONSE_MESSAGE } from "./consts";
import { validateResponse } from "./validateResponse";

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

export type MentorApplicationIndustry = {
  id: number;
  name: string;
};

export type MentorApplicationSkill = {
  id: number;
  name: string;
  industry: string | null;
  synonyms: string[];
};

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

type MentorApplicationsResponse = {
  items: MentorApplication[];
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
    typeof application.industry === "object" &&
    application.industry !== null &&
    typeof application.industry.id === "number" &&
    typeof application.industry.name === "string" &&
    typeof application.status === "string"
  );
};

export const getMentorApplications = async (): Promise<MentorApplication[]> => {
  const response = await authFetch("/mentor-applications", {
    method: "GET",
    cache: "no-store",
  });

  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isMentorApplicationsResponse(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data.items;
};

export const getMentorApplication = async (
  id: number,
): Promise<MentorApplication> => {
  const response = await authFetch(`/mentor-applications/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isMentorApplication(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data;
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

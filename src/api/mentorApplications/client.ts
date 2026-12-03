import { getMockAdminMentorApplication } from "../../mocks/adminMentorApplications";
import { USE_MOCKS } from "../../mocks/config";
import { ApiError } from "../ApiError";
import { authFetch } from "../auth";
import { parseJsonResponse } from "../parseJsonResponse";
import { validateResponse } from "../validateResponse";
import type {
  CreateMentorApplicationPayload,
  MentorApplication,
  UpdateMentorApplicationPayload,
} from "./types";
import {
  isMentorApplication,
  isMentorApplicationsResponse,
} from "./validators";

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

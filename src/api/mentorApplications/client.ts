import { USE_MOCKS } from "../../mocks/config";
import {
  addMockMentorApplicationAttachments,
  createMockMentorApplication,
  deleteMockMentorApplication,
  getMockMentorApplication,
  getMockMentorApplications,
  removeMockMentorApplicationAttachments,
  updateMockMentorApplication,
} from "../../mocks/mentorApplicationStore";
import { requestJson, requestVoid } from "../client";
import { ApiError } from "../core";
import type {
  CreateMentorApplicationPayload,
  MentorApplication,
  UpdateMentorApplicationPayload,
} from "./types";
import {
  isMentorApplication,
  isMentorApplicationsResponse,
} from "./validators";

const toApplicationFormData = (payload: CreateMentorApplicationPayload) => {
  const formData = new FormData();

  formData.append(
    "application",
    new Blob([JSON.stringify(payload)], { type: "application/json" }),
  );

  return formData;
};

export const getMentorApplications = async (): Promise<MentorApplication[]> => {
  if (USE_MOCKS) return getMockMentorApplications();

  const data = await requestJson(
    "/mentor-applications",
    isMentorApplicationsResponse,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  return data.items;
};

export const getMentorApplication = async (
  id: number,
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = getMockMentorApplication(id);

    if (!application) {
      throw new ApiError("mentor_application_not_found", "Заявка не найдена.");
    }

    return application;
  }

  return requestJson(`/mentor-applications/${id}`, isMentorApplication, {
    method: "GET",
    cache: "no-store",
  });
};

export const createMentorApplication = async (
  payload: CreateMentorApplicationPayload,
  files: File[] = [],
): Promise<MentorApplication> => {
  if (USE_MOCKS) return createMockMentorApplication(payload, files);

  const hasFiles = files.length > 0;
  let body: BodyInit;

  if (hasFiles) {
    const formData = toApplicationFormData(payload);

    files.forEach((file) => formData.append("files", file));
    body = formData;
  } else {
    body = JSON.stringify(payload);
  }

  return requestJson("/mentor-applications", isMentorApplication, {
    method: "POST",
    headers: hasFiles ? undefined : { "Content-Type": "application/json" },
    body,
  });
};

export const updateMentorApplication = async (
  id: number,
  payload: UpdateMentorApplicationPayload,
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = updateMockMentorApplication(id, payload);

    if (!application) {
      throw new ApiError("mentor_application_not_found", "Заявка не найдена.");
    }

    return application;
  }

  return requestJson(`/mentor-applications/${id}`, isMentorApplication, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const addMentorApplicationAttachments = async (
  id: number,
  files: File[],
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = addMockMentorApplicationAttachments(id, files);

    if (!application) {
      throw new ApiError("mentor_application_not_found", "Заявка не найдена.");
    }

    return application;
  }

  const formData = new FormData();

  files.forEach((file) => formData.append("files", file));

  return requestJson(`/mentor-applications/${id}`, isMentorApplication, {
    method: "PATCH",
    body: formData,
  });
};

export const removeMentorApplicationAttachments = async (
  id: number,
  attachmentIds: number[],
): Promise<MentorApplication> => {
  if (USE_MOCKS) {
    const application = removeMockMentorApplicationAttachments(
      id,
      attachmentIds,
    );

    if (!application) {
      throw new ApiError("mentor_application_not_found", "Заявка не найдена.");
    }

    return application;
  }

  return requestJson(`/mentor-applications/${id}`, isMentorApplication, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ remove_attachment_ids: attachmentIds }),
  });
};

export const deleteMentorApplication = async (id: number): Promise<void> => {
  if (USE_MOCKS) {
    if (!deleteMockMentorApplication(id)) {
      throw new ApiError("mentor_application_not_found", "Заявка не найдена.");
    }

    return;
  }

  await requestVoid(`/mentor-applications/${id}`, {
    method: "DELETE",
  });
};

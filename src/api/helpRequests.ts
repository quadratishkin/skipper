import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import { validateResponse } from "./validateResponse";
import { USE_MOCKS } from "../mocks/config";
import {
  createMockHelpRequest,
  deleteMockHelpRequest,
  getMockHelpRequest,
  getMockHelpRequests,
  updateMockHelpRequest,
} from "../mocks/helpRequests";
import type { ReviewAuthor } from "../types/review";

export type HelpRequestStatus = "open" | "closed";

export type HelpRequestIndustry = {
  id: number;
  name: string;
};

export type HelpRequest = {
  id: number;
  author: ReviewAuthor;
  title: string;
  description: string;
  budget: number | null;
  industry: HelpRequestIndustry | null;
  deadline: string | null;
  status: HelpRequestStatus;
  created_at: string;
};

export type CreateHelpRequestPayload = {
  title: string;
  description: string;
  budget: number | null;
  industry_id: number | null;
  deadline: string | null;
};

export type UpdateHelpRequestPayload = Partial<CreateHelpRequestPayload> & {
  status?: "closed";
};

type HelpRequestsResponse = {
  items: HelpRequest[];
};

const isHelpRequestStatus = (value: unknown): value is HelpRequestStatus =>
  value === "open" || value === "closed";

const isReviewAuthor = (value: unknown): value is ReviewAuthor => {
  if (typeof value !== "object" || value === null) return false;

  const author = value as Partial<ReviewAuthor>;

  return (
    typeof author.id === "number" &&
    typeof author.name === "string" &&
    typeof author.last_name === "string" &&
    (author.avatar_url === null || typeof author.avatar_url === "string")
  );
};

const isHelpRequestIndustry = (
  value: unknown,
): value is HelpRequestIndustry => {
  if (typeof value !== "object" || value === null) return false;

  const industry = value as Partial<HelpRequestIndustry>;

  return typeof industry.id === "number" && typeof industry.name === "string";
};

export const isHelpRequest = (value: unknown): value is HelpRequest => {
  if (typeof value !== "object" || value === null) return false;

  const request = value as Partial<HelpRequest>;

  return (
    typeof request.id === "number" &&
    isReviewAuthor(request.author) &&
    typeof request.title === "string" &&
    typeof request.description === "string" &&
    (request.budget === null || typeof request.budget === "number") &&
    (request.industry === null || isHelpRequestIndustry(request.industry)) &&
    (request.deadline === null || typeof request.deadline === "string") &&
    isHelpRequestStatus(request.status) &&
    typeof request.created_at === "string"
  );
};

const isHelpRequestsResponse = (
  value: unknown,
): value is HelpRequestsResponse => {
  if (typeof value !== "object" || value === null) return false;

  return (
    Array.isArray((value as Partial<HelpRequestsResponse>).items) &&
    (value as HelpRequestsResponse).items.every(isHelpRequest)
  );
};

const assertValidId = (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID заявки.");
  }
};

export const getHelpRequests = async (): Promise<HelpRequest[]> => {
  if (USE_MOCKS) return getMockHelpRequests();

  const response = await authFetch("/help-requests", {
    method: "GET",
    cache: "no-store",
  });

  const data = await parseJsonResponse(response, isHelpRequestsResponse);

  return data.items;
};

export const getHelpRequest = async (id: number): Promise<HelpRequest> => {
  assertValidId(id);

  if (USE_MOCKS) {
    const request = getMockHelpRequest(id);

    if (!request) {
      throw new ApiError("not_found", "Заявка не найдена.");
    }

    return request;
  }

  const response = await authFetch(`/help-requests/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonResponse(response, isHelpRequest);
};

export const createHelpRequest = async (
  payload: CreateHelpRequestPayload,
): Promise<HelpRequest> => {
  if (USE_MOCKS) return createMockHelpRequest(payload);

  const response = await authFetch("/help-requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse(response, isHelpRequest);
};

export const updateHelpRequest = async (
  id: number,
  payload: UpdateHelpRequestPayload,
): Promise<HelpRequest> => {
  assertValidId(id);

  if (USE_MOCKS) {
    const request = updateMockHelpRequest(id, payload);

    if (!request) {
      throw new ApiError("not_found", "Заявка не найдена.");
    }

    return request;
  }

  const response = await authFetch(`/help-requests/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse(response, isHelpRequest);
};

export const deleteHelpRequest = async (id: number): Promise<void> => {
  assertValidId(id);

  if (USE_MOCKS) {
    if (!deleteMockHelpRequest(id)) {
      throw new ApiError("not_found", "Заявка не найдена.");
    }

    return;
  }

  const response = await authFetch(`/help-requests/${id}`, {
    method: "DELETE",
  });

  await validateResponse(response);
};

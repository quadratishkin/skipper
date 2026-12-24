import {
  createMockService,
  deleteMockService,
  getMockServices,
  updateMockService,
  USE_MOCKS,
} from "../../mocks";
import { requestJson, requestVoid } from "../client";
import { ApiError, getApiErrorMessage } from "../core";
import type { PublicProfileService } from "./profile";

export type UpsertServicePayload = {
  title: string;
  description: string;
  sessions_count?: number;
  session_duration_minutes?: number;
  price_amount: number;
  currency: string;
  is_active?: boolean;
};

type ServicesResponse = {
  services: PublicProfileService[];
};

const isPublicProfileService = (
  value: unknown,
): value is PublicProfileService => {
  if (typeof value !== "object" || value === null) return false;

  const service = value as Partial<PublicProfileService>;

  return (
    typeof service.id === "number" &&
    typeof service.title === "string" &&
    typeof service.description === "string" &&
    typeof service.sessions_count === "number" &&
    typeof service.session_duration_minutes === "number" &&
    typeof service.price_amount === "number" &&
    typeof service.currency === "string" &&
    typeof service.is_active === "boolean"
  );
};

const isServicesResponse = (value: unknown): value is ServicesResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ServicesResponse>;

  return (
    Array.isArray(data.services) && data.services.every(isPublicProfileService)
  );
};

export const getMyServices = async (): Promise<PublicProfileService[]> => {
  if (USE_MOCKS) return getMockServices();

  const data = await requestJson("/user/services", isServicesResponse, {
    method: "GET",
  });

  return data.services;
};

const saveService = async (
  path: string,
  method: "POST" | "PATCH",
  payload: UpsertServicePayload,
): Promise<PublicProfileService> => {
  return requestJson(path, isPublicProfileService, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const createMyService = async (
  payload: UpsertServicePayload,
): Promise<PublicProfileService> => {
  if (USE_MOCKS) return createMockService(payload);

  return saveService("/user/services", "POST", payload);
};

export const updateMyService = async (
  id: number,
  payload: UpsertServicePayload,
): Promise<PublicProfileService> => {
  if (USE_MOCKS) {
    const service = updateMockService(id, payload);

    if (!service) {
      throw new ApiError("service_not_found", "Service not found");
    }

    return service;
  }

  return saveService(`/user/services/${id}`, "PATCH", payload);
};

export const deleteMyService = async (id: number): Promise<void> => {
  if (USE_MOCKS) {
    if (!deleteMockService(id)) {
      throw new ApiError("service_not_found", "Service not found");
    }

    return;
  }

  await requestVoid(`/user/services/${id}`, {
    method: "DELETE",
  });
};

export const getMyServicesErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "forbidden") {
    return "Раздел услуг доступен только менторам.";
  }

  if (error instanceof ApiError && error.code === "unauthorized") {
    return "Войдите, чтобы посмотреть свои услуги.";
  }

  return getApiErrorMessage(error, "Не удалось загрузить услуги");
};

export const getMyServiceSaveErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "forbidden") {
    return "Управлять услугами может только ментор.";
  }

  return getApiErrorMessage(error, "Не удалось сохранить услугу");
};

export const getMyServiceDeleteErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "forbidden") {
    return "Управлять услугами может только ментор.";
  }

  return getApiErrorMessage(error, "Не удалось удалить услугу");
};

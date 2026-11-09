import type { PublicProfileService } from "../api/profile";
import type { UpsertServicePayload } from "../api/services";
import { PROFILE_SERVICES_MOCK } from "../data/ProfileServicesData";

let services: PublicProfileService[] = PROFILE_SERVICES_MOCK.map((service) => ({
  ...service,
}));

let nextServiceId = Math.max(0, ...services.map((service) => service.id)) + 1;

export const getMockServices = (): PublicProfileService[] =>
  services.map((service) => ({ ...service }));

export const createMockService = (
  payload: UpsertServicePayload,
): PublicProfileService => {
  const service: PublicProfileService = {
    id: nextServiceId++,
    title: payload.title,
    description: payload.description,
    sessions_count: payload.sessions_count ?? 0,
    session_duration_minutes: payload.session_duration_minutes ?? 0,
    price_amount: payload.price_amount,
    currency: payload.currency,
    is_active: payload.is_active ?? true,
  };

  services = [...services, service];

  return { ...service };
};

export const updateMockService = (
  id: number,
  payload: UpsertServicePayload,
): PublicProfileService | null => {
  const current = services.find((service) => service.id === id);

  if (!current) return null;

  const updated: PublicProfileService = {
    ...current,
    ...payload,
    sessions_count: payload.sessions_count ?? current.sessions_count,
    session_duration_minutes:
      payload.session_duration_minutes ?? current.session_duration_minutes,
    is_active: payload.is_active ?? current.is_active,
  };

  services = services.map((service) => (service.id === id ? updated : service));

  return { ...updated };
};

export const deleteMockService = (id: number): boolean => {
  if (!services.some((service) => service.id === id)) return false;

  services = services.filter((service) => service.id !== id);

  return true;
};

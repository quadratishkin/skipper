import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { getJson } from "./getJson";
import { parseJsonResponse } from "./parseJsonResponse";
import { USE_MOCKS } from "../mocks/config";
import {
  getMockPublicProfile,
  updateMockContacts,
  updateMockPublicProfile,
} from "../mocks/profile";
import type { ProfileReview } from "../types/review";

export type PublicProfileReference = {
  id: number;
  name: string;
};

export type PublicProfileSkill = PublicProfileReference & {
  industry: string | null;
  synonyms: string[];
};

export type PublicProfileWorkExperience = {
  company_name: string;
  position: string;
  start_date: string;
  end_date?: string | null;
  description?: string | null;
};

export type PublicProfileStats = {
  completed_sessions_count?: number;
  reviews_count?: number;
  rating_average?: number;
};

export type PublicProfileService = {
  id: number;
  title: string;
  description: string;
  sessions_count: number;
  session_duration_minutes: number;
  /** Стоимость сессии в рублях */
  price_amount: number;
  currency: string;
  is_active: boolean;
};

export type ProfileContact = Record<string, string>;

export type PublicMentorProfile = {
  headline?: string | null;
  about?: string | null;
  skills?: PublicProfileSkill[] | null;
  help_topics?: string[] | null;
  industries?: PublicProfileReference[] | null;
  work_experience?: PublicProfileWorkExperience[] | null;
  accepting_new_clients?: boolean;
  stats?: PublicProfileStats | null;
  services?: PublicProfileService[] | null;
  reviews?: ProfileReview[] | null;
};

export type PublicProfile = {
  id: number;
  name: string;
  last_name: string;
  contacts?: ProfileContact[] | null;
  avatar_url?: string | null;
  is_online?: boolean | null;
  last_seen_at?: string | null;
  mentor_profile?: PublicMentorProfile | null;
};

export type UpdateMentorProfilePayload = {
  mentor_profile: {
    headline?: string;
    about?: string;
    work_experience?: PublicProfileWorkExperience[];
    accepting_new_clients?: boolean;
    help_topics?: string[];
  };
};

export type UpdateMyContactsPayload = {
  contacts: ProfileContact[];
};

const isPublicProfile = (value: unknown): value is PublicProfile => {
  if (typeof value !== "object" || value === null) return false;

  const profile = value as Partial<PublicProfile>;

  return (
    typeof profile.id === "number" &&
    typeof profile.name === "string" &&
    typeof profile.last_name === "string"
  );
};

export const getUserProfile = async (id: number): Promise<PublicProfile> => {
  if (USE_MOCKS) return getMockPublicProfile(id);

  const data = await getJson(`/user/profile/${id}`, isPublicProfile, {
    method: "GET",
    // Публичный endpoint, но cookies нужны для Basic Auth на dev-стенде
    credentials: "include",
  });

  return data;
};

export const updateMyProfile = async (
  payload: UpdateMentorProfilePayload,
): Promise<PublicProfile> => {
  if (USE_MOCKS) return updateMockPublicProfile(payload);

  const response = await authFetch("/user/profile/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse(response, isPublicProfile);
};

const isProfileContacts = (value: unknown): value is ProfileContact[] =>
  Array.isArray(value) &&
  value.every(
    (contact) =>
      typeof contact === "object" &&
      contact !== null &&
      Object.values(contact).every((item) => typeof item === "string"),
  );

type MyContactsResponse = {
  contacts: ProfileContact[];
};

const isMyContactsResponse = (value: unknown): value is MyContactsResponse => {
  if (typeof value !== "object" || value === null) return false;

  return isProfileContacts((value as { contacts?: unknown }).contacts);
};

export const updateMyContacts = async (
  contacts: ProfileContact[],
): Promise<ProfileContact[]> => {
  if (USE_MOCKS) return updateMockContacts(contacts).contacts ?? [];

  const response = await authFetch("/user/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contacts,
    } satisfies UpdateMyContactsPayload),
  });

  const data = await parseJsonResponse(response, isMyContactsResponse);

  return data.contacts;
};

export const getUserProfileErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "user_not_found") {
    return "Ментор не найден";
  }

  return getApiErrorMessage(error, "Не удалось загрузить профиль ментора");
};

export const getUpdateProfileErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "forbidden") {
    return "Недостаточно прав для редактирования профиля.";
  }

  return getApiErrorMessage(error, "Не удалось сохранить профиль");
};

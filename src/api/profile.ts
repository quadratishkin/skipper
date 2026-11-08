import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { getJson } from "./getJson";
import { validateResponse } from "./validateResponse";

export type PublicProfileReference = {
  id: number;
  name: string;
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
  description?: string | null;
  sessions_count?: number;
  session_duration_minutes?: number;
  /** Стоимость сессии в рублях */
  price_amount?: number;
  currency?: string;
  is_active?: boolean;
};

export type PublicMentorProfile = {
  headline?: string | null;
  about?: string | null;
  help_description?: string | null;
  skills?: PublicProfileReference[] | null;
  help_topics?: PublicProfileReference[] | null;
  industries?: PublicProfileReference[] | null;
  work_experience?: PublicProfileWorkExperience[] | null;
  accepting_new_clients?: boolean;
  stats?: PublicProfileStats | null;
  services?: PublicProfileService[] | null;
};

export type PublicProfile = {
  id: number;
  name: string;
  last_name: string;
  avatar_url?: string | null;
  is_online?: boolean;
  last_seen_at?: string | null;
  mentor_profile?: PublicMentorProfile | null;
};

export type UpdateMentorProfilePayload = {
  mentor_profile: {
    headline?: string;
    about?: string;
    help_description?: string;
    work_experience?: PublicProfileWorkExperience[];
    accepting_new_clients?: boolean;
    help_topics?: string[];
  };
};

const isPublicProfileReference = (
  value: unknown,
): value is PublicProfileReference => {
  if (typeof value !== "object" || value === null) return false;

  const reference = value as Partial<PublicProfileReference>;

  return typeof reference.id === "number" && typeof reference.name === "string";
};

const normalizeHelpTopics = (
  value: unknown,
): PublicProfileReference[] | null | undefined => {
  if (value == null) return value as null | undefined;
  if (!Array.isArray(value)) return undefined;

  return value.flatMap((item, index) => {
    if (typeof item === "string") {
      return item.trim() ? [{ id: -(index + 1), name: item }] : [];
    }

    return isPublicProfileReference(item) ? [item] : [];
  });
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

const normalizePublicProfile = (data: PublicProfile): PublicProfile => {
  if (!data.mentor_profile) return data;

  return {
    ...data,
    mentor_profile: {
      ...data.mentor_profile,
      help_topics: normalizeHelpTopics(data.mentor_profile.help_topics),
    },
  };
};

export const getUserProfile = async (id: number): Promise<PublicProfile> => {
  const data = await getJson(`/user/profile/${id}`, isPublicProfile, {
    method: "GET",
    // Публичный endpoint, но cookies нужны для Basic Auth на dev-стенде
    credentials: "include",
  });

  return normalizePublicProfile(data);
};

export const updateMyProfile = async (
  payload: UpdateMentorProfilePayload,
): Promise<PublicProfile> => {
  const response = await authFetch("/user/profile/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isPublicProfile(data)) {
    throw new ApiError(
      "invalid_response",
      "Сервер вернул некорректный профиль",
    );
  }

  return normalizePublicProfile(data);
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

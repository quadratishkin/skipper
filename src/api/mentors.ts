import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { API_URL } from "./consts";
import { validateResponse } from "./validateResponse";
import type { Mentor } from "../types/mentor";

export type MentorReference = {
  id: number;
  name: string;
};

export type MentorStats = {
  completed_sessions_count?: number;
  reviews_count?: number;
  rating_average?: number;
};

export type MentorListItem = {
  id: number;
  name: string;
  last_name: string;
  avatar_url?: string | null;
  headline?: string | null;
  industries: MentorReference[];
  skills: MentorReference[];
  accepting_new_clients?: boolean;
  stats?: MentorStats | null;
};

type MentorsResponse = {
  items: MentorListItem[];
};

export const getMentorsErrorMessage = (error: unknown): string => {
  if (
    error instanceof ApiError &&
    (error.code === "not_found" || error.message.toLowerCase() === "not found")
  ) {
    return "Каталог менторов пока недоступен.";
  }

  return getApiErrorMessage(error, "Не удалось загрузить менторов");
};

export const getMentors = async (): Promise<MentorListItem[]> => {
  const response = await fetch(`${API_URL}/mentors`, {
    method: "GET",
    credentials: "include",
  });

  await validateResponse(response);

  const data = (await response.json()) as MentorsResponse;

  return Array.isArray(data.items) ? data.items : [];
};

export const mapMentorListItem = (item: MentorListItem): Mentor => ({
  id: String(item.id),
  firstName: item.name,
  lastName: item.last_name,
  avatar: item.avatar_url ?? undefined,
  rating: item.stats?.rating_average ?? 0,
  completedWorks: item.stats?.completed_sessions_count ?? 0,
  industries: (item.industries ?? []).map((industry) => industry.name),
  skills: (item.skills ?? []).map((skill) => skill.name),
});

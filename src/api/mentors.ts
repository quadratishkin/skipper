import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { getJson } from "./getJson";
import type {
  PublicProfileReference,
  PublicProfileSkill,
  PublicProfileStats,
} from "./profile";
import { MOCK_MENTORS, USE_MOCKS } from "../mocks";
import type { Mentor } from "../types/mentor";

export type MentorReference = PublicProfileReference;
export type MentorStats = PublicProfileStats;

export type MentorListItem = {
  id: number;
  name: string;
  last_name: string;
  avatar_url?: string | null;
  headline?: string | null;
  industries: MentorReference[];
  skills: PublicProfileSkill[];
  accepting_new_clients?: boolean;
  stats?: MentorStats | null;
};

type MentorsResponse = {
  items: MentorListItem[];
};

const isMentorsResponse = (value: unknown): value is MentorsResponse => {
  if (typeof value !== "object" || value === null) return false;

  return Array.isArray((value as Partial<MentorsResponse>).items);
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
  if (USE_MOCKS) {
    return MOCK_MENTORS.map(mapMockMentorToList);
  }

  const data = await getJson("/mentors", isMentorsResponse, {
    method: "GET",
    // Публичный endpoint, но cookies нужны для Basic Auth на dev-стенде
    credentials: "include",
  });

  return data.items;
};

const toMentorReference = (
  name: string,
  index: number,
): PublicProfileReference => ({
  id: index + 1,
  name,
});

const toSkill = (name: string, index: number): PublicProfileSkill => ({
  id: index + 1,
  name,
  industry: null,
  synonyms: [],
});

const mapMockMentorToList = (mentor: Mentor): MentorListItem => ({
  id: Number(mentor.id),
  name: mentor.firstName,
  last_name: mentor.lastName,
  avatar_url: mentor.avatar ?? null,
  headline: mentor.industries[0] ?? null,
  industries: mentor.industries.map(toMentorReference),
  skills: mentor.skills.map(toSkill),
  accepting_new_clients: true,
  stats: {
    completed_sessions_count: mentor.completedWorks,
    reviews_count:
      mentor.completedWorks > 0
        ? Math.max(1, Math.round(mentor.completedWorks * 0.4))
        : 0,
    rating_average: mentor.rating,
  },
});

export const mapMentorListItem = (item: MentorListItem): Mentor => ({
  id: String(item.id),
  firstName: item.name,
  lastName: item.last_name,
  avatar: item.avatar_url ?? undefined,
  rating: item.stats?.rating_average ?? 0,
  reviewsCount: item.stats?.reviews_count ?? 0,
  completedWorks: item.stats?.completed_sessions_count ?? 0,
  industries: (item.industries ?? []).map((industry) => industry.name),
  skills: (item.skills ?? []).map((skill) => skill.name),
});

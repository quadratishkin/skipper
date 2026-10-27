import type { MatchMode } from "../../components/MatchModeSelect/types";
import type { SortOption } from "../../components/SortSelect/types";
import type { FilterGroupData } from "../../data/FilterGroupsData";
import type { Mentor } from "../../types/mentor";

export const createGroupOpenState = (
  groups: FilterGroupData[],
  isOpen: boolean,
): Record<string, boolean> =>
  Object.fromEntries(groups.map((group) => [group.title, isOpen]));

export const toggleGroupOpenState = (
  state: Record<string, boolean>,
  title: string,
  defaultValue = false,
): Record<string, boolean> => ({
  ...state,
  [title]: !(state[title] ?? defaultValue),
});

export const filterGroupsByQuery = (
  groups: FilterGroupData[],
  query: string,
): FilterGroupData[] => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) return groups;

  return groups
    .map((group) => ({
      ...group,
      options: group.options.filter(
        (option) =>
          option.label.toLowerCase().includes(normalizedQuery) ||
          option.value.toLowerCase().includes(normalizedQuery),
      ),
    }))
    .filter((group) => group.options.length > 0);
};

export const getSelectedSkillLabels = (
  groups: FilterGroupData[],
  selectedFilters: string[],
): string[] =>
  Array.from(
    new Set(
      groups
        .flatMap((group) => group.options)
        .filter((option) => selectedFilters.includes(option.value))
        .map((option) => option.label.toLowerCase()),
    ),
  );

type MentorFilterOptions = {
  query: string;
  skillLabels: string[];
  matchMode: MatchMode;
};

export const filterMentors = (
  mentors: Mentor[],
  { query, skillLabels, matchMode }: MentorFilterOptions,
): Mentor[] => {
  const normalizedQuery = query.trim().toLowerCase();

  return mentors.filter((mentor) => {
    const fullName = `${mentor.firstName} ${mentor.lastName}`.toLowerCase();

    if (normalizedQuery && !fullName.includes(normalizedQuery)) return false;
    if (skillLabels.length === 0) return true;

    const mentorSkills = new Set(
      mentor.skills.map((skill) => skill.toLowerCase()),
    );

    return matchMode === "all"
      ? skillLabels.every((label) => mentorSkills.has(label))
      : skillLabels.some((label) => mentorSkills.has(label));
  });
};

export const sortMentors = (mentors: Mentor[], sortBy: SortOption): Mentor[] =>
  [...mentors].sort((first, second) => {
    if (sortBy === "rating") {
      return (
        second.rating - first.rating ||
        second.completedWorks - first.completedWorks
      );
    }

    return (
      second.completedWorks - first.completedWorks ||
      second.rating - first.rating
    );
  });

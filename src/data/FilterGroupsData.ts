import { INDUSTRIES_WITH_SKILLS_DATA } from "./industriesWithSkills";
import type { IndustryWithSkillData } from "./industriesWithSkills";

export type FilterGroupData = {
  title: string;
  options: Array<{ value: string; label: string }>;
};

// Единый список фильтров из справочника отраслей и навыков.
export const buildFilterGroups = (
  industriesWithSkills: IndustryWithSkillData[],
): FilterGroupData[] =>
  industriesWithSkills.map(({ industry, skills }) => ({
    title: industry,
    options: skills.map((skill) => ({
      value: `${industry}::${skill.name}`,
      label: skill.name,
    })),
  }));

// Пять основных направлений в сайдбаре. Остальные доступны в модалке.
const TOP_FILTER_TITLES = [
  "Фронтенд-разработчик",
  "Бэкенд-разработчик",
  "Аналитик данных",
  "UI/UX-дизайнер",
  "DevOps/SRE-инженер",
];

export const buildTopFilterGroups = (
  groups: FilterGroupData[],
): FilterGroupData[] =>
  TOP_FILTER_TITLES.map((title) =>
    groups.find((group) => group.title === title),
  ).filter((group): group is FilterGroupData => Boolean(group));

export const FILTER_GROUPS: FilterGroupData[] = buildFilterGroups(
  INDUSTRIES_WITH_SKILLS_DATA,
);

export const TOP_FILTER_GROUPS = buildTopFilterGroups(FILTER_GROUPS);

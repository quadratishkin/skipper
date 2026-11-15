import { INDUSTRIES_WITH_SKILLS_DATA } from "./industriesWithSkills";

export type FilterGroupData = {
  title: string;
  options: Array<{ value: string; label: string }>;
};

// Единый список фильтров из справочника отраслей и навыков.
export const FILTER_GROUPS: FilterGroupData[] = INDUSTRIES_WITH_SKILLS_DATA.map(
  ({ industry, skills }) => ({
    title: industry,
    options: skills.map((skill) => ({
      value: `${industry}::${skill.name}`,
      label: skill.name,
    })),
  }),
);

// Пять основных направлений в сайдбаре. Остальные доступны в модалке.
const TOP_FILTER_TITLES = [
  "Фронтенд-разработчик",
  "Бэкенд-разработчик",
  "Аналитик данных",
  "UI/UX-дизайнер",
  "DevOps/SRE-инженер",
];

export const TOP_FILTER_GROUPS = TOP_FILTER_TITLES.map((title) =>
  FILTER_GROUPS.find((group) => group.title === title),
).filter((group): group is FilterGroupData => Boolean(group));

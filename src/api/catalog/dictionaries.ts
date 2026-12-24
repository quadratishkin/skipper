import { INDUSTRIES } from "../../data/industries";
import type { Industry } from "../../data/industries";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../../data/industriesWithSkills";
import type { IndustryWithSkillData } from "../../data/industriesWithSkills";
import { USE_MOCKS } from "../../mocks/config";
import { getJson } from "../client";

type DictionarySkill = {
  id: number;
  name: string;
  synonyms: string[];
};

type IndustryWithSkillsResponseItem = {
  id: number;
  industry: string;
  skills: DictionarySkill[];
};

type IndustriesResponse = {
  industries: Industry[];
};

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isDictionarySkill = (value: unknown): value is DictionarySkill => {
  if (typeof value !== "object" || value === null) return false;

  const skill = value as Partial<DictionarySkill>;

  return (
    typeof skill.id === "number" &&
    typeof skill.name === "string" &&
    isStringArray(skill.synonyms)
  );
};

const isIndustryWithSkillsItem = (
  value: unknown,
): value is IndustryWithSkillsResponseItem => {
  if (typeof value !== "object" || value === null) return false;

  const item = value as Partial<IndustryWithSkillsResponseItem>;

  return (
    typeof item.id === "number" &&
    typeof item.industry === "string" &&
    Array.isArray(item.skills) &&
    item.skills.every(isDictionarySkill)
  );
};

const isIndustriesWithSkillsResponse = (
  value: unknown,
): value is IndustryWithSkillsResponseItem[] =>
  Array.isArray(value) && value.every(isIndustryWithSkillsItem);

const isIndustry = (value: unknown): value is Industry => {
  if (typeof value !== "object" || value === null) return false;

  const industry = value as Partial<Industry>;

  return typeof industry.id === "number" && typeof industry.name === "string";
};

const isIndustriesResponse = (value: unknown): value is IndustriesResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<IndustriesResponse>;

  return Array.isArray(data.industries) && data.industries.every(isIndustry);
};

let cachedRequest: Promise<IndustryWithSkillData[]> | null = null;
let cachedIndustriesRequest: Promise<Industry[]> | null = null;

const loadIndustriesWithSkills = async (): Promise<IndustryWithSkillData[]> => {
  if (USE_MOCKS) return INDUSTRIES_WITH_SKILLS_DATA;

  try {
    const data = await getJson(
      "/dictionaries/industries-with-skills",
      isIndustriesWithSkillsResponse,
      { method: "GET", cache: "no-store" },
    );

    return data.map(({ id, industry, skills }) => ({
      id,
      industry,
      skills: skills.map(({ id: skillId, name }) => ({
        id: skillId,
        name,
      })),
    }));
  } catch {
    return INDUSTRIES_WITH_SKILLS_DATA;
  }
};

/**
 * Справочник направлений и навыков с бэкенда.
 * При ошибке запроса возвращает локальный справочник как fallback.
 */
export const getIndustriesWithSkills = (): Promise<IndustryWithSkillData[]> => {
  if (!cachedRequest) {
    cachedRequest = loadIndustriesWithSkills().catch((error: unknown) => {
      cachedRequest = null;
      throw error;
    });
  }

  return cachedRequest;
};

const loadIndustries = async (): Promise<Industry[]> => {
  if (USE_MOCKS) return INDUSTRIES;

  try {
    const data = await getJson(
      "/dictionaries/industries",
      isIndustriesResponse,
      { method: "GET", cache: "no-store" },
    );

    return data.industries;
  } catch {
    return INDUSTRIES;
  }
};

/** Справочник отраслей с бэкенда. При ошибке — локальный fallback. */
export const getIndustries = (): Promise<Industry[]> => {
  if (!cachedIndustriesRequest) {
    cachedIndustriesRequest = loadIndustries().catch((error: unknown) => {
      cachedIndustriesRequest = null;
      throw error;
    });
  }

  return cachedIndustriesRequest;
};

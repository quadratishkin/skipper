import { useAsyncData } from "./useAsyncData";
import { getIndustriesWithSkills } from "../api/catalog";

export const useIndustriesWithSkills = () =>
  useAsyncData(() => getIndustriesWithSkills(), {
    requestKey: "dictionaries:industries-with-skills",
    errorMessage: "Не удалось загрузить справочник отраслей и навыков",
  });

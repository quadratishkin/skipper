import { useAsyncData } from "./useAsyncData";
import { getIndustriesWithSkills } from "../api/dictionaries";

export const useIndustriesWithSkills = () =>
  useAsyncData(() => getIndustriesWithSkills(), {
    requestKey: "dictionaries:industries-with-skills",
    errorMessage: "Не удалось загрузить справочник отраслей и навыков",
  });

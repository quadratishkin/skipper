import { useAsyncData } from "./useAsyncData";
import { getIndustries } from "../api/dictionaries";

export const useIndustries = () =>
  useAsyncData(() => getIndustries(), {
    requestKey: "dictionaries:industries",
    errorMessage: "Не удалось загрузить справочник отраслей",
  });

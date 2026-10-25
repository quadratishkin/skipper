import { API_URL } from "./consts";
import { validateResponse } from "./validateResponse";

export type IndustryWithSkills = {
  industry: string;
  skills: string[];
};

export const getIndustriesWithSkills = async (): Promise<
  IndustryWithSkills[]
> => {
  const response = await fetch(
    `${API_URL}/dictionaries/industries-with-skills`,
    {
      method: "GET",
      credentials: "include",
    },
  );

  await validateResponse(response);

  const data = (await response.json()) as IndustryWithSkills[];

  return Array.isArray(data) ? data : [];
};

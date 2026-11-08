import type { PublicProfileWorkExperience } from "../../../api/profile";

export type AboutFormState = {
  headline: string;
  about: string;
  helpDescription: string;
  helpTopics: string[];
  workExperiences: PublicProfileWorkExperience[];
  acceptingNewClients: boolean;
};

export type AboutFormErrors = {
  headline?: string;
  helpDescription?: string;
};

import type { PublicProfileWorkExperience } from "../../../api/profile";

export type ContactDraft = {
  id: string;
  key: string;
  value: string;
  isCustom: boolean;
};

export type AboutFormState = {
  headline: string;
  about: string;
  helpTopics: string[];
  workExperiences: PublicProfileWorkExperience[];
  contacts: ContactDraft[];
  acceptingNewClients: boolean;
};

export type AboutFormErrors = {
  headline?: string;
  about?: string;
};
